import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function validateWebsite(site) {
  if (!site || typeof site.domain !== 'string' || typeof site.url !== 'string') throw new Error('Een website heeft een domein en HTTPS-URL nodig.');
  const url = new URL(site.url);
  if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)*\.[a-z]{2,}$/i.test(site.domain) || url.protocol !== 'https:' || url.username || url.password || url.port || url.hostname !== site.domain || url.search || url.hash) throw new Error('Een website-URL moet HTTPS gebruiken en bij het opgegeven domein horen.');
  if (site.ga4PropertyId !== undefined && !/^\d+$/.test(site.ga4PropertyId)) throw new Error('GA4 property-ID bevat alleen cijfers.');
  return { domain: site.domain, url: url.href, ...(site.ga4PropertyId ? { ga4PropertyId: site.ga4PropertyId } : {}) };
}

export function websiteTargets(projects) {
  return projects.flatMap(project => (project.websites || (project.url ? [project] : [])).map(site => ({ ...site, id: site.url === project.url ? project.id : `${project.id}-${site.domain}`, projectId: project.id, ga4PropertyId: site.ga4PropertyId || (site.url === project.url ? project.ga4PropertyId : undefined) })));
}

export function validateProjects(input) {
  if (!Array.isArray(input) || input.length < 1 || input.length > 100) throw new Error('De projectlijst moet 1 tot 100 projecten bevatten.');
  const ids = new Set();
  const result = input.map(project => {
    if (!project || typeof project !== 'object' || !/^[a-z][a-z0-9-]{0,39}$/.test(project.id || '') || ids.has(project.id) || typeof project.name !== 'string' || !project.name.trim() || project.name.length > 100) throw new Error('Ieder project heeft een unieke veilige id en een naam nodig.');
    ids.add(project.id);
    for (const key of ['domain', 'description', 'ga4PropertyId', 'appGa4PropertyId']) if (project[key] !== undefined && (typeof project[key] !== 'string' || project[key].length > 500)) throw new Error('Ongeldig projectveld.');
    for (const key of ['aliases', 'workspaces']) if (project[key] !== undefined && (!Array.isArray(project[key]) || project[key].some(value => typeof value !== 'string' || !value.trim() || value.length > 1000))) throw new Error('Aliases en workspaces moeten lijsten met tekst zijn.');
    if (project.aliases?.some(value => !/[a-z0-9]/i.test(value))) throw new Error('Een tekstalias moet letters of cijfers bevatten.');
    if (project.color !== undefined && !/^#[0-9a-f]{6}$/i.test(project.color)) throw new Error('Gebruik een hex-kleur zoals #599cff.');
    if (project.ga4PropertyId && !/^\d+$/.test(project.ga4PropertyId)) throw new Error('GA4 property-ID bevat alleen cijfers.');
    if (project.appGa4PropertyId && !/^\d+$/.test(project.appGa4PropertyId)) throw new Error('GA4 app-property-ID bevat alleen cijfers.');
    if (project.url) validateWebsite(project);
    if (project.websites !== undefined && (!Array.isArray(project.websites) || project.websites.length > 20)) throw new Error('Websites moeten een lijst met maximaal 20 websites zijn.');
    const websites = (project.websites || (project.url ? [project] : [])).map(validateWebsite);
    if (new Set(websites.map(site => site.domain)).size !== websites.length) throw new Error('Een websitedomein mag maar eenmaal per project voorkomen.');
    if (project.url && !websites.some(site => site.url === new URL(project.url).href)) throw new Error('Neem de hoofdwebsite op in de websitelijst.');
    return { ...project, ...(project.url ? { url: new URL(project.url).href } : {}), websites, name: project.name.trim(), domain: project.domain || '', description: project.description || '', color: project.color || '#599cff', aliases: project.aliases || [project.name], workspaces: project.workspaces || [] };
  });
  if (!ids.has('overig')) throw new Error('Behoud het project overig als veilige terugval voor onbekende bronnen.');
  return result;
}

export function loadProjects(path = process.env.PROJECTS_FILE || fileURLToPath(new URL('./projects.json', import.meta.url))) {
  return validateProjects(JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, '')));
}

export function projectFor(text, projects = loadProjects()) {
  const value = String(text).toLowerCase().replace(/[^a-z0-9]/g, '');
  const matches = projects.filter(project => project.id !== 'overig' && project.aliases.some(alias => value.includes(alias.toLowerCase().replace(/[^a-z0-9]/g, ''))));
  return matches.length === 1 ? matches[0].id : 'overig';
}

export function projectForWorkspace({ cwd, claudeDirectory, text = '' }, projects = loadProjects()) {
  const normalize = value => value.replace(/\\/g, '/').replace(/\/+$/, '').toLowerCase();
  const encoded = value => value.replace(/[^a-z0-9]/gi, '-').toLowerCase();
  const matches = [];
  for (const project of projects) {
    for (const workspace of project.workspaces) {
      if (cwd && (normalize(cwd) === normalize(workspace) || normalize(cwd).startsWith(normalize(workspace) + '/'))) matches.push({ id: project.id, length: normalize(workspace).length });
      if (!cwd && claudeDirectory && (claudeDirectory.toLowerCase() === encoded(workspace) || claudeDirectory.toLowerCase().startsWith(encoded(workspace) + '-'))) matches.push({ id: project.id, length: workspace.length });
    }
  }
  if (matches.length) {
    const longest = Math.max(...matches.map(match => match.length));
    const ids = new Set(matches.filter(match => match.length === longest).map(match => match.id));
    return ids.size === 1 ? [...ids][0] : 'overig';
  }
  if (cwd && claudeDirectory) return projectForWorkspace({ claudeDirectory, text }, projects);
  return projectFor(text, projects);
}
