import { readFileSync, writeFileSync, existsSync, readdirSync, lstatSync, mkdirSync, renameSync, createReadStream } from 'node:fs';
import { join, resolve, basename, dirname, relative } from 'node:path';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isIP } from 'node:net';
import { createInterface } from 'node:readline';
import { loadProjects, validateProjects, projectForWorkspace } from './project-config.mjs';
import { appInventory } from './app-inventory.mjs';

export { projectFor } from './project-config.mjs';

const digest = value => createHash('sha256').update(value).digest('hex');
export function redact(text) {
  return text.replace(/-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?-----END [^-]*PRIVATE KEY-----/g, '[PRIVÉSLEUTEL VERWIJDERD]')
    .replace(/\bsk-[A-Za-z0-9_-]{15,}\b/g, '[API-SLEUTEL VERWIJDERD]')
    .replace(/\bAIza[A-Za-z0-9_-]{30,}\b/g, '[GOOGLE-API-SLEUTEL VERWIJDERD]')
    .replace(/\b\d{6,12}:[A-Za-z0-9_-]{25,}\b/g, '[BOT-TOKEN VERWIJDERD]')
    .replace(/\b(?:Bearer|Basic)\s+[A-Za-z0-9_+/=.\-]{16,}/gi, '[AUTORISATIE VERWIJDERD]')
    .replace(/\b(password|wachtwoord|api[_ -]?key|client[_ -]?secret|access[_ -]?token)\s*[:=]\s*["']?[^\s"',;]{6,}/gi, '$1=[GEHEIM VERWIJDERD]');
}

export function parseConversation(text, origin, { since = -Infinity, fallbackTimestamp = NaN } = {}) {
  const messages = [];
  for (const line of text.split(/\r?\n/)) {
    let record;
    try { record = JSON.parse(line); } catch { continue; }
    let message;
    if (origin === 'Codex' && record.type === 'response_item' && record.payload?.type === 'message') message = record.payload;
    if (origin === 'Claude Code' && ['user', 'assistant'].includes(record.type)) message = record.message;
    if (!message || !['user', 'assistant'].includes(message.role) || (message.role === 'assistant' && message.channel && !['final', 'commentary'].includes(message.channel))) continue;
    const recorded = Date.parse(record.timestamp);
    if ((Number.isFinite(recorded) ? recorded : fallbackTimestamp) < since) continue;
    const content = typeof message.content === 'string' ? message.content : Array.isArray(message.content) ? message.content.filter(block => ['text', 'input_text', 'output_text'].includes(block.type)).map(block => block.text || '').join('\n') : '';
    if (!content.trim() || /^(?:# AGENTS\.md|<environment_context>|<external_codex_apps_|<permissions instructions>)/.test(content.trim())) continue;
    messages.push({ role: message.role, text: redact(content), at: record.timestamp || '' });
  }
  return messages;
}

export function conversationChunks(messages, limit = 10000) {
  if (!Number.isInteger(limit) || limit < 2 || limit > 10000) throw new Error('Chat-chunks mogen maximaal 10.000 tekens bevatten.');
  const chunks = [];
  let current = '';
  for (const message of messages) {
    let text = `${message.role === 'user' ? 'GEBRUIKER' : 'ASSISTENT'}${message.at ? ' · ' + message.at : ''}\n${message.text}\n\n`;
    while (text.length) {
      let room = limit - current.length;
      if (/[\uD800-\uDBFF]/.test(text[room - 1] || '') && /[\uDC00-\uDFFF]/.test(text[room] || '')) room -= 1;
      if (room === 0) { chunks.push(current); current = ''; continue; }
      current += text.slice(0, room);
      text = text.slice(room);
      if (current.length >= limit) { chunks.push(current); current = ''; }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function validateEndpoint(value) {
  const url = new URL(value);
  if (url.username || url.password || !['https:', 'http:'].includes(url.protocol) || url.search || url.hash || !['', '/'].includes(url.pathname)) throw new Error('Gebruik alleen de basis-URL zonder wachtwoorden, pad of parameters.');
  const host = url.hostname.toLowerCase();
  const privateIP = isIP(host) === 4 && (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host));
  const privateHost = host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal') || privateIP;
  if (url.protocol === 'http:' && !privateHost) throw new Error('Onversleutelde verbindingen zijn alleen toegestaan naar een lokaal netwerkadres. Gebruik anders HTTPS.');
  return url.origin;
}

const ignored = new Set(['node_modules', '.git', '.dart_tool', '.gradle', 'build', 'dist', 'cache', '.cache', 'vendor', 'subagents']);
function findFiles(root, predicate, maxDepth, depth = 0, found = []) {
  if (!existsSync(root) || depth > maxDepth) return found;
  let entries;
  try { entries = readdirSync(root, { withFileTypes: true }); } catch { return found; }
  for (const entry of entries) {
    const path = join(root, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) {
      if (predicate(path, entry)) found.push(path);
      if (!ignored.has(entry.name)) findFiles(path, predicate, maxDepth, depth + 1, found);
    } else if (entry.isFile() && predicate(path, entry)) found.push(path);
  }
  return found;
}

export function createBridge(config, token, statePath) {
  const endpoint = validateEndpoint(config.endpoint);
  if (!token || token.length < 32) throw new Error('Een geldige logger-sleutel is vereist.');
  const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : { files: {}, commits: {}, lastSuccess: null };
  const historyDays = Number(config.historyDays ?? 14);
  if (!Number.isInteger(historyDays) || historyDays < 1 || historyDays > 3650) throw new Error('historyDays moet een geheel aantal dagen van 1 tot 3650 zijn.');
  if (!state.initialCutoff || state.historyDays !== historyDays) {
    state.initialCutoff = new Date(Date.now() - historyDays * 86400000).toISOString();
    state.historyDays = historyDays;
  }
  const cutoff = Date.parse(state.initialCutoff);
  let projectList = validateProjects(config.projects || loadProjects());
  const save = () => {
    mkdirSync(dirname(statePath), { recursive: true });
    writeFileSync(statePath + '.tmp', JSON.stringify(state), { mode: 0o600 });
    renameSync(statePath + '.tmp', statePath);
  };
  const send = async input => {
    const response = await fetch(endpoint + '/api/logger/ingest', { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000), headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
    if (!response.ok) throw new Error(`De NAS-logger antwoordt met HTTP ${response.status}.`);
    return response.json();
  };
  const cycle = async () => {
    let warnings = 0;
    let changedFiles = 0;
    const registry = await fetch(endpoint + '/api/logger/projects', { redirect: 'error', signal: AbortSignal.timeout(20000), headers: { Authorization: `Bearer ${token}` } });
    if (registry.ok) projectList = validateProjects((await registry.json()).projects);
    else if (registry.status === 404) warnings += 1;
    else throw new Error(`Projectlijst niet beschikbaar (HTTP ${registry.status}). Er is geen chatinhoud verstuurd.`);
    const sources = config.sources || [ { name: 'Codex', directory: join(homedir(), '.codex', 'sessions') }, { name: 'Claude Code', directory: join(homedir(), '.claude', 'projects') } ];
    let knownChats = 0;
    for (const project of projectList.filter(project => project.trackApp)) {
      await send({ inventory: true, project: project.id, apps: appInventory(project) });
    }
    for (const source of sources) {
      if (!['Codex', 'Claude Code'].includes(source.name)) continue;
      const files = findFiles(resolve(source.directory), path => path.endsWith('.jsonl'), 7);
      knownChats += files.length;
      for (const path of files) {
        const info = lstatSync(path);
        const fileId = digest(path);
        const fingerprint = `${info.size}:${info.mtimeMs}`;
        if (state.files[fileId] === fingerprint || changedFiles >= 40) continue;
        if (info.mtimeMs < cutoff && !state.files[fileId]) continue;
        const messages = [];
        let cwd = null;
        const reader = createInterface({ input: createReadStream(path, { encoding: 'utf8' }), crlfDelay: Infinity });
        for await (const line of reader) {
          if (source.name === 'Codex' && !cwd) {
            try {
              const metadata = JSON.parse(line);
              if (metadata.type === 'session_meta' && typeof metadata.payload?.cwd === 'string') cwd = metadata.payload.cwd;
            } catch {}
          }
          messages.push(...parseConversation(line, source.name, { since: cutoff, fallbackTimestamp: info.mtimeMs }));
        }
        if (!messages.length) { state.files[fileId] = fingerprint; continue; }
        const first = messages.find(message => message.role === 'user') || messages[0];
        const title = first.text.replace(/\s+/g, ' ').slice(0, 120);
        const claudeDirectory = source.name === 'Claude Code' ? relative(resolve(source.directory), path).split(/[\\/]/)[0] : null;
        const project = projectForWorkspace({ cwd, claudeDirectory, text: messages.map(message => message.text).join(' ').slice(0, 10000) }, projectList);
        const chunks = conversationChunks(messages);
        for (let index = 0; index < chunks.length; index += 1) await send({ project, title: `${title} · deel ${index + 1}`, source: `${source.name} · lokale chat`, externalId: `${fileId}:${index}`, content: chunks[index] });
        state.files[fileId] = fingerprint;
        changedFiles += 1;
        save();
      }
    }
    const repositories = new Set();
    for (const directory of config.repositoryRoots || [join(homedir(), 'websiteklus')]) {
      if (existsSync(join(directory, '.git'))) repositories.add(resolve(directory));
      for (const path of findFiles(resolve(directory), (path, entry) => entry.isDirectory() && existsSync(join(path, '.git')), 3)) repositories.add(path);
    }
    for (const repository of repositories) {
      let lines;
      try { lines = execFileSync('git', ['-C', repository, 'log', '--all', `--since-as-filter=${state.initialCutoff}`, '--format=%H%x09%cI%x09%s'], { encoding: 'utf8', timeout: 10000, maxBuffer: 10000000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n'); }
      catch { warnings += 1; continue; }
      for (const line of lines.reverse()) {
        const [commit, date, ...subjectParts] = line.trim().split('\t');
        if (!/^[0-9a-f]{40,64}$/.test(commit || '')) continue;
        if (!Number.isFinite(Date.parse(date)) || Date.parse(date) < cutoff) continue;
        const commitId = digest(repository + commit);
        if (state.commits[commitId]) continue;
        let changes = '';
        try { changes = execFileSync('git', ['-C', repository, 'show', '--format=', '--stat', '--no-renames', commit], { encoding: 'utf8', timeout: 10000, maxBuffer: 512000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }); }
        catch { changes = 'Bestandsstatistieken niet beschikbaar.'; }
        await send({ project: projectForWorkspace({ cwd: repository, text: basename(repository) }, projectList), title: `Commit: ${redact(subjectParts.join('\t')).slice(0, 140)}`, source: `Git · ${basename(repository)}`.slice(0, 100), externalId: commitId, content: redact(`LOKALE GIT-COMMIT\nCommit: ${commit}\nDatum: ${date}\nOnderwerp: ${subjectParts.join('\t')}\n\n${changes.slice(0, 20000)}\n\nDit bewijst alleen een lokale commit. Push, tests en publicatie zijn niet gecontroleerd.`) });
        state.commits[commitId] = true;
        save();
      }
      try {
        const status = execFileSync('git', ['-C', repository, 'status', '--short'], { encoding: 'utf8', timeout: 10000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
        if (status.trim()) {
          const changes = execFileSync('git', ['-C', repository, 'diff', '--stat'], { encoding: 'utf8', timeout: 10000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
          const staged = execFileSync('git', ['-C', repository, 'diff', '--cached', '--stat'], { encoding: 'utf8', timeout: 10000, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
          await send({ project: projectForWorkspace({ cwd: repository, text: basename(repository) }, projectList), title: `Werkmapwijzigingen · ${basename(repository)}`.slice(0, 180), source: `Git werkmap · ${basename(repository)}`.slice(0, 100), externalId: digest(repository) + ':worktree', content: redact(`NIET-GECOMMITTE WIJZIGINGEN\n${status.slice(0, 15000)}\n\nStatistieken:\n${changes.slice(0, 10000)}\n\nKlaargezet voor commit:\n${staged.slice(0, 10000)}\n\nAlleen bestandsnamen en statistieken. Geen bewijs van tests, push of publicatie.`) });
        }
      } catch { warnings += 1; }
    }
    await send({ heartbeat: true, chats: knownChats, repositories: repositories.size, warnings, historyDays });
    state.lastSuccess = new Date().toISOString();
    save();
    return { knownChats, changedFiles, repositories: repositories.size, warnings };
  };
  return { cycle };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const configPath = process.argv[2];
  if (!configPath) { console.error('Gebruik: node logger-bridge.mjs pad-naar-config.json'); process.exit(1); }
  try {
    const config = JSON.parse(readFileSync(configPath, 'utf8').replace(/^\uFEFF/, ''));
    const bridge = createBridge(config, process.env.PROJECT_LOGGER_TOKEN, join(dirname(configPath), 'bridge-state.json'));
    console.log('Pc-logger gestart. Alleen ondersteunde chatbestanden en Git-metadata worden gelezen.');
    let stopping = false;
    for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { stopping = true; });
    while (!stopping) {
      try { const result = await bridge.cycle(); console.log(`${new Date().toISOString()} · ${result.changedFiles} gewijzigde chats, ${result.repositories} Git-bronnen, ${result.warnings} waarschuwingen.`); }
      catch (error) { console.error(`${new Date().toISOString()} · ${error.message} Opnieuw proberen over 15 minuten.`); }
      if (!stopping) await new Promise(resolveWait => setTimeout(resolveWait, 15 * 60000));
    }
  } catch (error) { console.error(error.message); process.exit(1); }
}
