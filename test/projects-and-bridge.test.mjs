import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, utimesSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { validateProjects, projectForWorkspace, loadProjects } from '../project-config.mjs';
import { createBridge } from '../logger-bridge.mjs';

const registry = [
  { id: 'alpha', name: 'Alpha', aliases: ['Alpha'], workspaces: ['C:/Work/alphaapp'] },
  { id: 'beta', name: 'Beta', aliases: ['Beta'], workspaces: ['C:/Work/betaapp'] },
  { id: 'overig', name: 'Overig', aliases: [], workspaces: [] }
];
const daysAgo = days => new Date(Date.now() - days * 86400000).toISOString();

function temporary(context) {
  const directory = mkdtempSync(join(tmpdir(), 'projectcontrol-bridge-test-'));
  context.after(() => {
    assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + '\\') || resolve(directory).startsWith(resolve(tmpdir()) + '/'));
    rmSync(directory, { recursive: true, force: true });
  });
  return directory;
}

function capture(context, projects = registry) {
  const previous = globalThis.fetch;
  const records = [];
  context.after(() => { globalThis.fetch = previous; });
  globalThis.fetch = async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer ' + 'b'.repeat(64));
    if (url.endsWith('/api/logger/projects')) return Response.json({ projects });
    records.push(JSON.parse(options.body));
    return Response.json({ ok: true, id: records.length });
  };
  return records;
}

function codexMessage(text, timestamp) {
  return { timestamp, type: 'response_item', payload: { type: 'message', role: 'user', content: [{ type: 'input_text', text }] } };
}

test('workspace assignment wins over conflicting chat text, with path boundaries', () => {
  const projects = validateProjects(registry);
  assert.equal(projectForWorkspace({ cwd: 'c:\\work\\ALPHAAPP\\src', text: 'Beta is belangrijk' }, projects), 'alpha');
  assert.equal(projectForWorkspace({ cwd: 'C:/Work/alphaapp-copy', text: 'Beta' }, projects), 'beta');
  assert.equal(projectForWorkspace({ cwd: 'C:/Unknown', text: 'Alpha en Beta' }, projects), 'overig');
});

test('Claude Code encoded project-directory assignment wins over text', () => {
  assert.equal(projectForWorkspace({ claudeDirectory: 'C--Work-alphaapp', text: 'Beta' }, validateProjects(registry)), 'alpha');
});

test('the most specific workspace wins; equally specific ambiguity is not guessed', () => {
  const nested = validateProjects([registry[0], { ...registry[1], workspaces: ['C:/Work/alphaapp/nested'] }, registry[2]]);
  assert.equal(projectForWorkspace({ cwd: 'C:/Work/alphaapp/nested/src', text: 'Alpha' }, nested), 'beta');
  const ambiguous = validateProjects([registry[0], { ...registry[1], workspaces: registry[0].workspaces }, registry[2]]);
  assert.equal(projectForWorkspace({ cwd: 'C:/Work/alphaapp', text: 'Beta' }, ambiguous), 'overig');
});

test('project configuration is loadable and validated rather than a fixed project array', context => {
  const path = join(temporary(context), 'projects.json');
  writeFileSync(path, JSON.stringify(registry));
  assert.equal(loadProjects(path)[0].id, 'alpha');
  assert.throws(() => validateProjects([registry[0], registry[0], registry[2]]));
  assert.throws(() => validateProjects([registry[0]]));
  assert.throws(() => validateProjects([{ ...registry[0], aliases: ['---'] }, registry[2]]));
});

test('first logger import defaults to 14 days and filters individual messages, not only file mtime', async context => {
  const directory = temporary(context);
  const source = join(directory, 'sessions');
  mkdirSync(source);
  const old = join(source, 'old.jsonl');
  writeFileSync(old, JSON.stringify(codexMessage('OLD FILE', daysAgo(40))) + '\n');
  utimesSync(old, new Date(daysAgo(40)), new Date(daysAgo(40)));
  const recent = [ { type: 'session_meta', payload: { cwd: 'C:/Work/alphaapp' } }, codexMessage('OLD MESSAGE in recently modified file', daysAgo(40)), codexMessage('Beta is genoemd, maar dit hoort bij de Alpha-werkmap.', daysAgo(1)) ];
  writeFileSync(join(source, 'recent.jsonl'), recent.map(JSON.stringify).join('\n'));
  const records = capture(context);
  const bridge = createBridge({ endpoint: 'http://127.0.0.1:3080', projects: registry, sources: [{ name: 'Codex', directory: source }], repositoryRoots: [] }, 'b'.repeat(64), join(directory, 'state.json'));
  await bridge.cycle();
  const chats = records.filter(record => record.content);
  assert.equal(chats.length, 1);
  assert.equal(chats[0].project, 'alpha');
  assert.equal(chats[0].content.includes('OLD'), false);
  assert.match(chats[0].content, /Beta is genoemd/);
  const state = JSON.parse(readFileSync(join(directory, 'state.json'), 'utf8'));
  assert.equal(state.historyDays, 14);
  const boundary = Date.now() - Date.parse(state.initialCutoff);
  assert.ok(Math.abs(boundary - 14 * 86400000) < 10000);
  records.length = 0;
  await bridge.cycle();
  assert.equal(records.filter(record => record.content).length, 0);
});

test('historyDays is configurable, the cutoff survives restart, and unsupported values fail', async context => {
  const directory = temporary(context);
  const source = join(directory, 'sessions');
  mkdirSync(source);
  const old = join(source, 'month-old.jsonl');
  writeFileSync(old, JSON.stringify(codexMessage('Alpha van een maand geleden', daysAgo(30))) + '\n');
  utimesSync(old, new Date(daysAgo(30)), new Date(daysAgo(30)));
  const records = capture(context);
  const config = { endpoint: 'http://127.0.0.1:3080', projects: registry, historyDays: 45, sources: [{ name: 'Codex', directory: source }], repositoryRoots: [] };
  const statePath = join(directory, 'state.json');
  await createBridge(config, 'b'.repeat(64), statePath).cycle();
  assert.equal(records.filter(record => record.content).length, 1);
  const initial = JSON.parse(readFileSync(statePath, 'utf8')).initialCutoff;
  await createBridge(config, 'b'.repeat(64), statePath).cycle();
  assert.equal(JSON.parse(readFileSync(statePath, 'utf8')).initialCutoff, initial);
  assert.throws(() => createBridge({ ...config, historyDays: 0 }, 'b'.repeat(64), statePath), /historyDays/);
});

test('Claude Code source folders and NAS-provided custom projects are honored', async context => {
  const directory = temporary(context);
  const source = join(directory, 'projects');
  const projectDirectory = join(source, 'C--Work-alphaapp');
  mkdirSync(projectDirectory, { recursive: true });
  writeFileSync(join(projectDirectory, 'chat.jsonl'), JSON.stringify({ timestamp: daysAgo(1), type: 'user', message: { role: 'user', content: 'Dit noemt alleen Beta.' } }) + '\n');
  const records = capture(context, registry);
  const bridge = createBridge({ endpoint: 'http://127.0.0.1:3080', sources: [{ name: 'Claude Code', directory: source }], repositoryRoots: [] }, 'b'.repeat(64), join(directory, 'state.json'));
  await bridge.cycle();
  assert.equal(records.find(record => record.content).project, 'alpha');
});

test('first Git import excludes old commits and uses commit time rather than author time', async context => {
  const directory = temporary(context);
  const repository = join(directory, 'alphaapp');
  mkdirSync(repository);
  const git = (args, env = {}) => execFileSync('git', ['-C', repository, ...args], { encoding: 'utf8', windowsHide: true, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  git(['init', '--quiet']);
  git(['config', 'user.name', 'Test User']);
  git(['config', 'user.email', 'test@example.invalid']);
  git(['commit', '--allow-empty', '--quiet', '-m', 'Old history'], { GIT_AUTHOR_DATE: daysAgo(40), GIT_COMMITTER_DATE: daysAgo(40) });
  git(['commit', '--allow-empty', '--quiet', '-m', 'Recently committed with an older author date'], { GIT_AUTHOR_DATE: daysAgo(40), GIT_COMMITTER_DATE: daysAgo(1) });
  const projects = validateProjects([{ ...registry[0], workspaces: [repository] }, registry[1], registry[2]]);
  const records = capture(context, projects);
  const bridge = createBridge({ endpoint: 'http://127.0.0.1:3080', projects, sources: [], repositoryRoots: [repository] }, 'b'.repeat(64), join(directory, 'state.json'));
  await bridge.cycle();
  const commits = records.filter(record => record.source?.startsWith('Git ·'));
  assert.equal(commits.length, 1);
  assert.equal(commits[0].project, 'alpha');
  assert.match(commits[0].title, /Recently committed/);
  assert.equal(commits[0].content.includes('Old history'), false);
});
