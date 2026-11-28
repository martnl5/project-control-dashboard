import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { projects } from '../integrations.mjs';

function harness() {
  const nodes = new Map();
  const getElementById = id => {
    if (!nodes.has(id)) nodes.set(id, { innerHTML: '', textContent: '', hidden: false, className: '', querySelectorAll() { return []; }, addEventListener() {}, setAttribute() {}, classList: { remove() {}, toggle() {} }, focus() {} });
    return nodes.get(id);
  };
  const sandbox = { document: { getElementById, addEventListener() {}, querySelector(selector) { return selector === '.mobile-overview-refresh' ? getElementById('mobile-overview-refresh') : null; }, querySelectorAll() { return []; }, hidden: false }, window: { addEventListener() {}, matchMedia() { return { matches: false }; } }, location: { hash: '' }, setInterval() {}, setTimeout() {}, clearTimeout() {}, console, Intl, Date, FormData, fetch() { return new Promise(() => {}); } };
  vm.createContext(sandbox);
  vm.runInContext(readFileSync(new URL('../public/app.js', import.meta.url), 'utf8'), sandbox);
  sandbox.fixture = { projects, tasks: [], logs: [], memories: [], events: [], sources: Object.fromEntries(['shopify', 'bol', 'google', 'email', 'telegram', 'logger-bridge', 'web-aluvio', 'web-klus'].map(id => [id, { id, data: null, status: 'unconfigured', success: null }])), connections: ['shopify', 'bol', 'google', 'email', 'telegram', 'ai', 'logger'].map(id => ({ id, name: id, configured: false })), ai: { used: 0, limit: 30, month: '2026-11', configured: false }, logger: { enabled: false, pending: 0 } };
  return { sandbox, nodes };
}

test('Instagram shows the actual Reel permission error and keeps missing metrics incomplete', () => {
  const { sandbox } = harness();
  sandbox.fixture.sources.meta = { status: 'partial', data: { accounts: { klusrekentools: { instagram: { id: '1', reels: [{ views: null, reach: null, insightsError: 'Meta HTTP 400: (#10) Application does not have permission for this action' }] } } } } };
  const html = vm.runInContext('snapshot = fixture; metaGrowthBoard()', sandbox);
  assert.match(html, /\(#10\) Application does not have permission/);
  assert.match(html, /Inzichten niet volledig/);
  delete sandbox.fixture.sources.meta.data.accounts.klusrekentools.instagram.reels[0].insightsError;
  assert.match(vm.runInContext('metaGrowthBoard()', sandbox), /Inzichten niet volledig/);
});

test('overview shows live mail and social growth for the selected period', () => {
  const { sandbox } = harness();
  sandbox.fixture.sources.meta = { status: 'connected', data: { accounts: { klusrekentools: { instagram: { followers: 22 } }, aluvioStore: { instagram: { followers: 29 } } } } };
  sandbox.fixture.socialGrowth = { periods: { '30': { klusrekentools: { followers: 2, likes: 4, reelsCompared: 1 }, aluvioStore: { followers: 3, likes: 6, reelsCompared: 2 } } } };
  sandbox.fixtureMail = { accounts: [{ enabled: true, configured: true, checked: '2026-11-11T20:00:00Z', counts: { unread: 4 } }] };
  const html = vm.runInContext('snapshot = fixture; mailOverview = fixtureMail; salesDays = 30; overviewSocialAndMail()', sandbox);
  assert.match(html, /href="\/mail"/);
  assert.match(html, /4 ongelezen berichten/);
  assert.match(html, /\+2 in 30 dagen/);
  assert.match(html, /\+6 in 30 dagen/);
});

test('overview title and date use the top bar without a duplicate page heading', () => {
  const { sandbox, nodes } = harness();
  vm.runInContext("snapshot = fixture; currentView = 'overview'; render();", sandbox);
  assert.equal(nodes.get('overview-topbar').hidden, false);
  assert.equal(nodes.get('topbar-breadcrumb').hidden, true);
  assert.match(nodes.get('overview-date').textContent, /\d{4}/);
  assert.doesNotMatch(nodes.get('main').innerHTML, /<h1>Projectoverzicht<\/h1>/);
  const shell = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.match(shell, /class="button primary overview-topbar-task" data-action="new-task"/);
  vm.runInContext("currentView = 'growth'; render();", sandbox);
  assert.equal(nodes.get('overview-topbar').hidden, true);
  assert.equal(nodes.get('topbar-breadcrumb').hidden, false);
});

test('central leads stay separate by website and missing months remain unknown', () => {
  const { sandbox } = harness();
  sandbox.fixture.affiliates = [{ domain: 'klusrekentools.nl', date: new Date().toISOString().slice(0, 7) + '-01', status: 'pending' }];
  const result = vm.runInContext("snapshot = fixture; portfolioMeasure = 'leads'; portfolioSeries()", sandbox);
  assert.equal(result.series.length, 3);
  assert.equal(result.series[0].values.at(-1), 1);
  assert.equal(result.series[1].values.at(-1), null);
  assert.match(vm.runInContext('portfolioChart()', sandbox), /Slimster/);
  for (const mode of ['visitors', 'searchClicks']) {
    assert.equal(vm.runInContext(`portfolioMeasure = '${mode}'; Array.isArray(portfolioSeries().series)`, sandbox), true);
  }
});

test('forecast requires recent consecutive full months and task selection follows filter and search', () => {
  const { sandbox } = harness();
  sandbox.fixture.sources.bol.data = { sales: { range: { start: '2020-01-01', end: new Date().toISOString().slice(0, 10) }, daily: {} } };
  assert.equal(vm.runInContext("snapshot = fixture; portfolioMeasure = 'units'; forecastSeries().find(row => row.id === 'bol').projections.length", sandbox), 3);
  sandbox.fixture.sources.bol.data.sales.range.start = new Date().toISOString().slice(0, 10);
  assert.equal(vm.runInContext("forecastSeries().find(row => row.id === 'bol').projections.length", sandbox), 0);
  sandbox.fixture.tasks = [{ id: 1, project: 'klus', title: 'SEO', done: false }, { id: 2, project: 'klus', title: 'SEO', done: true }, { id: 3, project: 'klus', title: 'Anders', done: false }];
  assert.equal(vm.runInContext("selectedTaskIds.add(1); selectedTaskIds.add(2); selectedTaskIds.add(3); search = 'seo'; taskFilter = 'open'; selectedVisibleTasks().map(row => row.id).join(',')", sandbox), '1');
});

test('all views render with unconfigured sources', () => {
  const { sandbox, nodes } = harness();
  for (const view of ['overview', 'sales', 'leads', 'growth', 'projects', 'tasks', 'connections', 'logger', 'ai', 'activity']) {
    vm.runInContext(`snapshot = fixture; currentView = '${view}'; render();`, sandbox);
    assert.ok(nodes.get('main').innerHTML.length > 100);
    assert.equal(nodes.get('main').innerHTML.includes('NaN'), false);
    if (view === 'overview') assert.match(nodes.get('main').innerHTML, /Automatische controle elke 30 min\./);
  }
});

test('Bing renders separate sites, extra account sites and preparation without inventing zero', () => {
  const { sandbox } = harness();
  sandbox.fixture.sources.bing = { data: { sites: {
    klus: { domain: 'klusrekentools.nl', status: 'connected', daily: [{ date: '2026-11-08', clicks: 4, impressions: 40 }] },
    'bing-martnl.nl': { domain: 'martnl.nl', siteUrl: 'https://www.martnl.nl/', status: 'preparing', daily: [] }
  } } };
  const html = vm.runInContext('snapshot = fixture; bingGrowthBoard()', sandbox);
  assert.match(html, /martnl.nl/);
  assert.match(html, /Bing bereidt gegevens voor/);
  assert.match(html, /data-id="bing-klus"/);
  assert.match(html, /<strong>4<\/strong>/);
  assert.equal(html.includes('<strong>0</strong>'), false);
  assert.equal(html.includes('Historische samenvatting'), false);
});

test('total installs shows cumulative device events and their 28 day increase', () => {
  const { sandbox } = harness();
  sandbox.fixture.sources.play = { data: { growth: { apps: { nas: { range: { start: '2020-01-01', end: '2026-11-09' }, daily: [
    { date: '2026-10-12', installs: 1, totalUsers: 0, totalDeviceInstalls: 57 },
    { date: '2026-11-09', installs: 2, totalUsers: 0, totalDeviceInstalls: 112 }
  ] } } } } };
  const html = vm.runInContext('snapshot = fixture; appGrowthBoard(true)', sandbox);
  assert.match(html, /Totaal aantal installaties<\/span><strong>112<\/strong>/);
  assert.match(html, /\+55 in de laatste 28 rapportdagen/);
  assert.match(html, /Totaal aantal installaties per dag/);
});

test('affiliate board keeps unknown figures empty and separates paid commission and currencies', () => {
  const { sandbox, nodes } = harness();
  vm.runInContext("snapshot = fixture; currentView = 'leads'; render();", sandbox);
  assert.match(nodes.get('main').innerHTML, /Nog geen Slimster-rapport geïmporteerd/);
  assert.equal(nodes.get('main').innerHTML.includes('<strong>0</strong>'), false);
  sandbox.fixture.affiliates = [
    { source: 'slimster', domain: 'klusrekentools.nl', date: '2026-11-01', externalId: '<script>', status: 'approved', currency: 'EUR', commissionCents: 1250 },
    { source: 'slimster', domain: 'klusrekentools.nl', date: '2026-11-01', externalId: 'paid-1', status: 'paid', currency: 'USD', commissionCents: 780 }
  ];
  vm.runInContext("affiliateDays = 'all'; render();", sandbox);
  const html = nodes.get('main').innerHTML;
  assert.match(html, /12,50/);
  assert.match(html, /7,80/);
  assert.match(html, /&lt;script&gt;/);
  assert.equal(html.includes('20,30'), false);
  assert.match(html, /affiliate-paid/);
});

test('traffic and app growth preserve each website and show real comparisons without infinite percentages', () => {
  const { sandbox, nodes } = harness();
  sandbox.fixture.sources.google = { status: 'connected', data: { sites: {
    klus: { search: { clicks: 20, impressions: 100, previous: { clicks: 10, impressions: 100, range: { start: '2026-09-01', end: '2026-09-28' } }, range: { start: '2026-09-29', end: '2026-10-26' }, daily: [{ date: '2026-10-20', clicks: 2, impressions: 10 }] } }
  } } };
  vm.runInContext("snapshot = fixture; currentView = 'growth'; render();", sandbox);
  const html = nodes.get('main').innerHTML;
  for (const domain of ['klusrekentools.nl', 'klusrekentools.be', 'heimwerkrechner.de']) assert.ok(html.includes(domain));
  assert.match(html, /\+100%/);
  assert.match(html, /statistiekrapport voor deze app ontbreekt/);
  assert.equal(vm.runInContext("growthMetric('Test', 2, 0)", sandbox).includes('Infinity'), false);
  assert.match(vm.runInContext("growthMetric('Test', 0, 0)", sandbox), /Gelijk/);
});

test('sales distinguish unknown data from measured zero and keep native currencies separate', () => {
  const { sandbox, nodes } = harness();
  vm.runInContext("snapshot = fixture; currentView = 'sales'; render();", sandbox);
  assert.match(nodes.get('main').innerHTML, /Koppeling nodig/);
  assert.equal(nodes.get('main').innerHTML.includes('<strong>0</strong>'), false);
  sandbox.fixture.sources.play = {
    status: 'connected', stale: false, success: '2026-11-09T12:00:00Z',
    data: {
      basis: 'Rapport', missingMonths: [],
      apps: {
        nas: {
          range: { start: '2026-10-13', end: '2026-11-09' },
          daily: { '2026-11-08': { units: 2, refunds: 1, amounts: { USD: 7.65, EUR: 7.49 } } }
        }
      }
    }
  };
  vm.runInContext("salesMeasures.nas = 'amount'; render();", sandbox);
  const html = nodes.get('main').innerHTML;
  assert.match(html, /<strong>2<\/strong>/);
  assert.match(html, /7,49/);
  assert.match(html, /7,65/);
  assert.equal(html.includes('15,14'), false);
  assert.match(html, /sales-line/);
  assert.equal(html.includes('style='), false);
});

test('sales period filters dates, missing report months remain unknown, and product names are escaped', () => {
  const { sandbox, nodes } = harness();
  sandbox.fixture.sources.bol = { status: 'connected', stale: false, success: '2026-11-09T12:00:00Z', data: { openOrders: 1, sales: { range: { start: '2026-10-13', end: '2026-11-09' }, daily: { '2026-10-20': { units: 4, revenue: 30 }, '2026-11-08': { units: 2, revenue: 15 } }, products: [{ title: '<img src=x onerror=alert(1)>', units: 6 }] } } };
  sandbox.fixture.sources.play = { status: 'partial', data: { missingMonths: ['2026-11'], apps: { nas: { range: { start: '2026-10-13', end: '2026-11-09' }, daily: {} } } } };
  vm.runInContext("snapshot = fixture; salesDays = 7; currentView = 'sales'; render();", sandbox);
  const html = nodes.get('main').innerHTML;
  assert.match(html, /<strong>2<\/strong>/);
  assert.equal(html.includes('<strong>4</strong>'), false);
  assert.equal(html.includes('<img src=x'), false);
  assert.match(html, /&lt;img/);
  assert.equal(vm.runInContext("salesTotals('nas')", sandbox), null);
  vm.runInContext("salesDays = 'all'; render();", sandbox);
  assert.equal(vm.runInContext("salesTotals('aluvio').units", sandbox), 6);
  assert.match(nodes.get('main').innerHTML, /Alle beschikbare historie/);
});

test('task titles and log source labels cannot inject HTML', () => {
  const { sandbox, nodes } = harness();
  sandbox.fixture.tasks = [{ id: 1, title: '<img src=x onerror=alert(1)>', project: 'klus', priority: 'hoog', done: 0 }];
  vm.runInContext("snapshot = fixture; currentView = 'tasks'; render();", sandbox);
  assert.equal(nodes.get('main').innerHTML.includes('<img src=x'), false);
  assert.ok(nodes.get('main').innerHTML.includes('&lt;img'));
  sandbox.fixture.logs = [{ id: 1, project: 'klus', title: '<script>alert(1)</script>', source: 'Fake <img>', created: '2026-11-08T00:00:00Z' }];
  vm.runInContext("snapshot = fixture; currentView = 'logger'; render();", sandbox);
  assert.equal(nodes.get('main').innerHTML.includes('<script>'), false);
});

test('real source data renders a real graph and currency without invented growth', () => {
  const { sandbox, nodes } = harness();
  sandbox.fixture.sources.shopify = { data: { range: { start: '2026-10-11', end: '2026-11-07' }, orders: 1, revenue: 12.5, currency: 'EUR', daily: { '2026-11-01': 12.5 } }, success: '2026-11-08T00:00:00Z' };
  vm.runInContext("snapshot = fixture; currentView = 'overview'; render();", sandbox);
  const html = nodes.get('main').innerHTML;
  assert.match(html, /polyline/);
  assert.match(html, /EUR/);
  assert.equal(html.includes('2.45M'), false);
});
test('regional websites show distinct measurements and app websites link to their projects', () => {
  const { sandbox, nodes } = harness();
  sandbox.fixture.sources['web-klus'] = { data: { online: true } };
  sandbox.fixture.sources['web-klus-klusrekentools.be'] = { data: { online: false } };
  vm.runInContext("snapshot = fixture; currentView = 'projects'; render();", sandbox);
  const html = nodes.get('main').innerHTML;
  for (const domain of ['filestonas.com', 'filestoeuro.eu', 'scantonas.eu', 'heimwerkrechner.de']) assert.ok(html.includes('href="https://' + domain + '/"'));
  assert.match(html, /klusrekentools\.be<\/a><span[^>]*>Controle mislukt/);
  assert.match(html, /klusrekentools\.nl<\/a><span[^>]*>Bereikbaar/);
});
test('an active pc logger is shown as connected even with AI extraction disabled', () => {
  const { sandbox, nodes } = harness();
  sandbox.fixture.sources['logger-bridge'] = { success: '2026-11-08T00:00:00Z', stale: false };
  vm.runInContext("snapshot = fixture; currentView = 'connections'; render();", sandbox);
  assert.match(nodes.get('main').innerHTML, /Pc-logger actief/);
  sandbox.fixture.sources['logger-bridge'].stale = true;
  vm.runInContext("render();", sandbox);
  assert.match(nodes.get('main').innerHTML, /Pc-logger verouderd/);
});
