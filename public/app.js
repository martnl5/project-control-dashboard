const icons = {
  appNas: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01M11 7.5h6M11 16.5h6"/>',
  appEuro: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5a4.5 4.5 0 1 0 0 7M7 11h6.5M7 13.5h6.5"/>',
  appScan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>',
  appKlus: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 14.5h.01M12 14.5h.01M8 18h.01M12 18h.01M16 14.5V18"/>',
  appHome: '<path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6"/>',
  overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  projects: '<path d="M3 7h6l2-3h9a1 1 0 0 1 1 1v14H3z"/><path d="M3 9h18"/>',
  tasks: '<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 3h6v4H9zM8 12l2 2 5-5M8 18h8"/>',
  connections: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2"/>',
  logger: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  ai: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5zM20 2v4M18 4h4"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  revenue: '<path d="M12 2v20M17 6H9a4 4 0 0 0 0 8h6a3 3 0 0 1 0 6H6"/>',
  orders: '<path d="M3 4h2l3 12h11l2-8H6M10 20h.01M18 20h.01"/>',
  users: '<circle cx="10" cy="8" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M16 4a4 4 0 0 1 0 8M20 21v-3a6 6 0 0 0-3-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5M6 6a8 8 0 0 1 14 6M18 18a8 8 0 0 1-14-6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  chart: '<path d="M3 3v18h18M7 16l4-5 4 2 6-8"/>',
  sales: '<path d="M3 3v18h18M7 17V11M12 17V6M17 17V9"/>',
  growth: '<path d="M3 17l6-6 4 3 8-10M15 4h6v6"/>',
  email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  telegram: '<path d="m21 3-5 18-5-7-8-3zM11 14l10-11"/>',
  google: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5 5l14 14M19 5 5 19"/>',
  shopify: '<path d="M5 7h14l2 14H3zM8 8V6a4 4 0 0 1 8 0v2"/>',
  bol: '<path d="M7 3v17M7 12a6 6 0 1 1 0 6"/>',
  export: '<path d="M12 3v12m-4-4 4 4 4-4M4 15v6h16v-6"/>',
  upload: '<path d="M12 16V4m-4 4 4-4 4 4M4 14v6h16v-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.projects}</svg>`;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const element = id => document.getElementById(id);
const integer = value => Number(value).toLocaleString('nl-NL');
const formatTime = value => value ? new Intl.DateTimeFormat('nl-NL', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Amsterdam' }).format(new Date(value)) : 'Nog niet bijgewerkt';
const names = { overview: 'Overzicht', sales: 'Verkoop', growth: 'Verkeer en groei', projects: 'Projecten', tasks: 'Taken & prioriteiten', logger: 'Logger & geheugen', connections: 'Koppelingen', ai: 'AI-assistent', activity: 'Activiteiten' };
names.leads = 'Leads & commissies';
const descriptions = {
  shopify: 'Orders en huidige orderbedragen over 28 volledige dagen. Geen winstberekening of automatische voorraadwijzigingen.',
  bol: 'Open orders en verzonden artikelen, verkoopwaarde per dag en productverdeling. Verzenddatum bepaalt de periode.',
  play: 'Pro-verkopen en terugbetalingen van FilesToNAS, FilesToEuro en ScanToNAS. Automatisch uit de Google Play-verkooprapporten.',
  google: 'Search Console en GA4 voor websites; daarnaast unieke actieve Android-appgebruikers waar Firebase-appdata beschikbaar is.',
  bing: 'Bing Webmaster-vertoningen en klikken per dag voor alle geverifieerde websites in je account.',
  metaads: 'Meta-advertenties: unieke kijkers, weergaven, linkklikken en uitgaven per periode, plus de grootste campagnes.',
  awin: 'Awin-affiliate: commissie en transacties van deze maand, per status (in afwachting of goedgekeurd).',
  meta: 'Facebook unieke mediakijkers en weergaven; Instagram Reels-weergaven en bereikte accounts voor beide portfolio’s.',
  email: 'Automatische INBOX-telling via web0171.zxcs.nl. Berichtinhoud en bijlagen worden niet ingelezen.',
  telegram: 'Automatisch privéberichten loggen, projecttaken en notities toevoegen, afvinken en een dagbericht. Alleen jouw toegestane user-ID.',
  ai: 'Gemini, OpenAI of Claude voor vragen en korte analyses. Standaard Gemini 2.5 Flash-Lite met betaalde API; geen verzoeken zonder configuratie.',
  logger: 'Automatische chatopslag via de pc-logger en het dashboard. Optionele AI-extractie van besluiten, acties en blokkades.'
};
let csrf = '';
let snapshot = null;
let mailOverview = null;
let freelanceMail = null;
let bingClicksChanged = false;
let currentView = 'overview';
let currentProject = '';
let currentAnchor = '';
function scrollToAnchor() { if (!currentAnchor) return; setTimeout(() => document.getElementById('anchor-' + currentAnchor)?.scrollIntoView({ block: 'start' }), 200); }
function applyHash() {
  const key = location.hash.slice(1);
  const [base, anchor = ''] = key.split(':');
  currentAnchor = anchor;
  currentProject = base.startsWith('project-') ? base.slice(8) : '';
  currentView = currentProject ? 'project' : Object.hasOwn(names, key) ? key : 'overview';
}
let search = '';
let taskFilter = 'open';
const selectedTaskIds = new Set();
function visibleTasks() { return filteredTasks().filter(task => taskFilter === 'all' || (taskFilter === 'done' ? task.done : !task.done)); }
function selectedVisibleTasks() { return visibleTasks().filter(task => selectedTaskIds.has(task.id)); }
let toastTimer;
let refreshBusy = false;
let aiAnswer = '';
let aiBusy = false;
let settingsSnapshot = null;
let salesDays = 7;
const salesMeasures = {};
const salesCurrencies = {};
const trafficMeasures = {};
const trafficPeriods = {};
const trafficGranularities = {};
const growthSelections = {};
const salesSelections = {};
let portfolioMeasure = 'units';
const portfolioPeriodStorageKey = 'project-dashboard-portfolio-period';
function loadPortfolioPeriod() {
  try {
    const value = localStorage.getItem(portfolioPeriodStorageKey);
    return ['day', 'week', 'month', 'year'].includes(value) ? value : 'month';
  } catch { return 'month'; }
}
function savePortfolioPeriod() { try { localStorage.setItem(portfolioPeriodStorageKey, portfolioPeriod); } catch {} }
let portfolioPeriod = loadPortfolioPeriod();
let appWidgetEditMode = false;
function loadAppWidgetPrefs() {
  try {
    const parsed = JSON.parse(localStorage.getItem('project-dashboard-app-widgets') || '{}');
    return Object.fromEntries(Object.entries(parsed).map(([id, value]) => [id, { visible: value?.visible !== false, size: ['small', 'medium', 'large'].includes(value?.size) ? value.size : 'small', order: Number.isInteger(value?.order) && value.order >= 0 ? value.order : null }]));
  } catch { return {}; }
}
const appWidgetPrefs = loadAppWidgetPrefs();
function saveAppWidgetPrefs() { try { localStorage.setItem('project-dashboard-app-widgets', JSON.stringify(appWidgetPrefs)); } catch {} }
function saveAppWidgetOrder(ids) {
  ids.forEach((id, order) => { appWidgetPrefs[id] = { ...(appWidgetPrefs[id] || { visible: true, size: 'small' }), order }; });
  saveAppWidgetPrefs();
}
function currentAppWidgetOrder() {
  const ids = ['nas', 'euro', 'scan', 'klus', 'woningonderhoud'].filter(id => snapshot.projects.some(project => project.id === id));
  return ids.sort((a, b) => (appWidgetPrefs[a]?.order ?? ids.indexOf(a)) - (appWidgetPrefs[b]?.order ?? ids.indexOf(b)));
}
function moveAppWidget(id, direction) {
  const ids = currentAppWidgetOrder();
  const index = ids.indexOf(id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= ids.length) return;
  [ids[index], ids[target]] = [ids[target], ids[index]];
  saveAppWidgetOrder(ids);
  render();
}
let affiliateDays = 28;
let appGrowthPeriod = 28;
let appGrowthMeasure = 'totalInstalls';
let portfolioSelection = null;
const portfolioHidden = new Set();

const portfolioColors = ['#55a7ff', '#40d6b4', '#b08cff', '#ffb454', '#f27c9b', '#70d6df', '#d9cf71', '#8b9cff', '#ff8b62', '#9bd77b'];
function portfolioLatestDate() {
  const today = new Date().toISOString().slice(0, 10);
  const dates = [];
  const addRange = range => { if (range?.end && /^\d{4}-\d{2}-\d{2}$/.test(range.end) && range.end <= today) dates.push(range.end); };
  if (portfolioMeasure === 'leads') {
    for (const row of snapshot.affiliates || []) if (/^\d{4}-\d{2}-\d{2}$/.test(row.date) && row.date <= today) dates.push(row.date);
  } else if (['units', 'amount'].includes(portfolioMeasure)) {
    addRange(snapshot.sources.shopify?.data?.range);
    addRange(snapshot.sources.bol?.data?.sales?.range);
    for (const app of Object.values(snapshot.sources.play?.data?.apps || {})) addRange(app.range);
  }
  return dates.length ? dates.sort().at(-1) : today;
}
function portfolioBuckets(period = portfolioPeriod) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (period === 'day') return Array.from({ length: 28 }, (_, index) => {
    const date = new Date(today); date.setUTCDate(date.getUTCDate() - 28 + index);
    const key = date.toISOString().slice(0, 10);
    return { key, label: new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date), start: key, end: key };
  });
  if (period === 'week') {
    const end = new Date(portfolioLatestDate() + 'T00:00:00Z');
    end.setUTCDate(end.getUTCDate() - end.getUTCDay());
    return Array.from({ length: 26 }, (_, index) => {
      const last = new Date(end); last.setUTCDate(last.getUTCDate() - (25 - index) * 7);
      const first = new Date(last); first.setUTCDate(first.getUTCDate() - 6);
      const firstMonth = new Intl.DateTimeFormat('nl-NL', { month: 'short', timeZone: 'UTC' }).format(first);
      const lastMonth = new Intl.DateTimeFormat('nl-NL', { month: 'short', timeZone: 'UTC' }).format(last);
      const label = firstMonth === lastMonth ? `${first.getUTCDate()}–${last.getUTCDate()} ${lastMonth}` : `${first.getUTCDate()} ${firstMonth}–${last.getUTCDate()} ${lastMonth}`;
      return { key: first.toISOString().slice(0, 10), label, start: first.toISOString().slice(0, 10), end: last.toISOString().slice(0, 10) };
    });
  }
  if (period === 'year') return Array.from({ length: 5 }, (_, index) => {
    const year = today.getUTCFullYear() - 4 + index;
    return { key: String(year), label: String(year), start: `${year}-01-01`, end: `${year}-12-31` };
  });
  return Array.from({ length: 16 }, (_, index) => {
    const date = new Date(today); date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth() - 15 + index);
    const key = date.toISOString().slice(0, 7);
    const last = new Date(date); last.setUTCMonth(last.getUTCMonth() + 1); last.setUTCDate(0);
    return { key, label: new Intl.DateTimeFormat('nl-NL', { month: 'short', year: '2-digit', timeZone: 'UTC' }).format(date), start: `${key}-01`, end: last.toISOString().slice(0, 10) };
  });
}
function portfolioSeries(period = portfolioPeriod) {
  const buckets = portfolioBuckets(period);
  const keys = buckets.map(bucket => bucket.key);
  if (portfolioMeasure === 'offers') {
    const sites = Object.values(snapshot.sources.google?.data?.sites || {}).filter(site => site.leads);
    const clicks = sites.flatMap(site => site.leads.events.filter(row => row.event === 'lead_cta_click'));
    const range = sites.map(site => site.leads.range).reduce((all, r) => ({ start: !all.start || r.start < all.start ? r.start : all.start, end: !all.end || r.end > all.end ? r.end : all.end }), {});
    const slugs = [...new Set(clicks.map(row => row.path.replace(/^\/|\/$/g, '').replace(/-(per-m2-)?berekenen$/, '') || 'home'))].sort();
    return { months: keys, buckets, series: slugs.map(slug => ({
      id: 'offer-' + slug, label: slug.charAt(0).toUpperCase() + slug.slice(1), colorIndex: Math.abs(hashCode(slug)) % portfolioColors.length, unit: 'offerteklikken',
      values: buckets.map(bucket => {
        if (!range.start || bucket.end < range.start || bucket.start > range.end) return null;
        return clicks.filter(row => (row.path.replace(/^\/|\/$/g, '').replace(/-(per-m2-)?berekenen$/, '') || 'home') === slug && row.date >= bucket.start && row.date <= bucket.end).reduce((sum, row) => sum + row.count, 0);
      })
    })) };
  }
  if (portfolioMeasure === 'leads') {
    const rows = snapshot.affiliates || [];
    const domains = ['klusrekentools.nl', 'klusrekentools.be', 'heimwerkrechner.de'];
    return { months: keys, buckets, series: domains.map((domain, index) => ({
      id: 'leads-' + domain, label: domain, colorIndex: index + 5, unit: 'leads',
      values: buckets.map(bucket => {
        const available = rows.filter(row => row.domain === domain && row.date >= bucket.start && row.date <= bucket.end);
        return available.length ? available.length : null;
      })
    })) };
  }
  if (portfolioMeasure === 'visitors' || portfolioMeasure === 'searchClicks') {
    const sites = snapshot.sources.google?.data?.sites || {};
    return { months: keys, buckets, series: snapshot.projects.flatMap(project => project.websites.map(site => {
      const key = site.url === project.url ? project.id : project.id + '-' + site.domain;
      const source = sites[key];
      const data = portfolioMeasure === 'visitors' ? source?.analytics?.monthly || [] : source?.search?.history || [];
      const byMonth = new Map();
      for (const row of data) {
        const month = row.month || row.date?.slice(0, 7);
        const value = Number(portfolioMeasure === 'visitors' ? row.visitors || 0 : row.clicks || 0);
        if (month) byMonth.set(month, (byMonth.get(month) || 0) + value);
      }
      return { id: key, label: site.domain, colorIndex: Math.abs(hashCode(key)) % portfolioColors.length, unit: portfolioMeasure === 'visitors' ? 'GA4-actieve gebruikers' : 'Search Console-klikken', values: buckets.map(bucket => {
        if (period === 'day' || period === 'week') return null;
        const monthsInBucket = period === 'year' ? [...byMonth.keys()].filter(month => month.startsWith(bucket.key)) : [bucket.key];
        const found = monthsInBucket.filter(month => byMonth.has(month));
        return found.length ? found.reduce((sum, month) => sum + byMonth.get(month), 0) : null;
      }) };
    })) };
  }
  const datasets = [];
  const addDaily = (id, label, color, daily, range, field, currency = null, missingMonths = []) => {
    if (!range || !daily) return;
    const values = buckets.map(bucket => {
      if (bucket.end < range.start || bucket.start > range.end || missingMonths.some(month => month >= bucket.start.slice(0, 7) && month <= bucket.end.slice(0, 7))) return null;
      return Object.entries(daily).reduce((sum, [date, row]) => {
        if (date < bucket.start || date > bucket.end) return sum;
        return sum + Number(typeof row === 'number' ? row : currency ? row?.amounts?.[currency] ?? row?.[field] ?? 0 : row?.[field] || 0);
      }, 0);
    });
    datasets.push({ id, label, colorIndex: portfolioColors.indexOf(color), unit: currency || (id === 'bol' ? 'verzonden artikelen' : id === 'shopify' ? 'bestellingen' : 'Pro-aankopen'), values });
  };
  if (portfolioMeasure === 'units') {
    const shop = snapshot.sources.shopify?.data;
    addDaily('shopify', 'Shopify · bestellingen', portfolioColors[0], shop?.dailyOrders, shop?.range, 'orders');
    const bol = snapshot.sources.bol?.data?.sales;
    addDaily('bol', 'bol · verzonden artikelen', portfolioColors[1], bol?.daily, bol?.range, 'units');
    for (const [id, index] of [['nas', 2], ['euro', 3], ['scan', 4]]) {
      const play = snapshot.sources.play?.data;
      addDaily('play-' + id, projectName(id) + ' · Google Play', portfolioColors[index], play?.apps?.[id]?.daily, play?.apps?.[id]?.range, 'units', null, play?.missingMonths || []);
    }
  } else {
    const shop = snapshot.sources.shopify?.data;
    if (shop?.currency) addDaily('shopify-' + shop.currency, 'Shopify · ' + shop.currency, portfolioColors[0], shop.daily, shop.range, 'revenue', shop.currency);
    const bol = snapshot.sources.bol?.data?.sales;
    if (bol) addDaily('bol-EUR', 'bol · EUR', portfolioColors[1], bol.daily, bol.range, 'revenue', 'EUR');
    for (const [id, index] of [['nas', 2], ['euro', 3], ['scan', 4]]) {
      const play = snapshot.sources.play?.data;
      const app = play?.apps?.[id];
      const currencies = [...new Set(Object.values(app?.daily || {}).flatMap(day => Object.keys(day.amounts || {})))];
      for (const currency of currencies) addDaily('play-' + id + '-' + currency, projectName(id) + ' · ' + currency, portfolioColors[index], app.daily, app.range, 'amount', currency, play?.missingMonths || []);
    }
  }
  return { months: keys, buckets, series: datasets };
}

function hashCode(value) { let hash = 0; for (const char of value) hash = ((hash << 5) - hash + char.charCodeAt(0)) | 0; return hash; }

function forecastSeries() {
  if (!['units', 'amount'].includes(portfolioMeasure)) return [];
  const { months, series } = portfolioSeries('month');
  const currentMonth = new Date().toISOString().slice(0, 7);
  return series.map(item => {
    const source = item.id.startsWith('shopify') ? snapshot.sources.shopify?.data
      : item.id.startsWith('bol') ? snapshot.sources.bol?.data?.sales
      : snapshot.sources.play?.data?.apps?.[item.id.split('-')[1]];
    const range = source?.range;
    const history = months.flatMap((month, index) => {
      const end = new Date(month + '-01T00:00:00Z');
      end.setUTCMonth(end.getUTCMonth() + 1); end.setUTCDate(0);
      const complete = range && range.start <= month + '-01' && range.end >= end.toISOString().slice(0, 10);
      return month < currentMonth && complete && item.values[index] != null ? [{ month, value: item.values[index] }] : [];
    });
    const last = history.slice(-6);
    const recent = new Date(currentMonth + '-01T00:00:00Z'); recent.setUTCMonth(recent.getUTCMonth() - 1);
    const consecutive = last.every((row, index) => !index || months.indexOf(row.month) === months.indexOf(last[index - 1].month) + 1);
    if (last.length < 3 || !consecutive || last.at(-1).month !== recent.toISOString().slice(0, 7)) return { ...item, projections: [], observed: last.length };
    const mean = last.reduce((sum, row) => sum + row.value, 0) / last.length;
    const mid = (last.length - 1) / 2;
    const slope = last.reduce((sum, row, index) => sum + (index - mid) * (row.value - mean), 0) / last.reduce((sum, _, index) => sum + (index - mid) ** 2, 0);
    return { ...item, observed: last.length, projections: [0, 1, 2].map(index => {
      const month = new Date(currentMonth + '-01T00:00:00Z'); month.setUTCMonth(month.getUTCMonth() + index);
      return { month: month.toISOString().slice(0, 7), value: Math.max(0, mean + slope * (last.length + index - mid)) };
    }) };
  });
}

// Forecast always stays beside the chart (no layout jump); outside sales views it shows the sales (units) forecast.
function forecastPanel() {
  const saved = portfolioMeasure;
  if (!['units', 'amount'].includes(saved)) portfolioMeasure = 'units';
  try { return forecastPanelContent(); } finally { portfolioMeasure = saved; }
}
function forecastPanelContent() {
  const series = forecastSeries();
  return `<section class="panel forecast-panel"><div class="panel-heading"><h2>Groeiverwachting</h2><span class="pill warning">Indicatie</span></div><div class="panel-body"><p class="muted">Komende drie maanden · per verkoopkanaal</p>${series.length ? series.map(item => `<div class="forecast-row"><strong>${escapeHtml(item.label)}</strong>${item.projections.length ? `<div class="forecast-values">${item.projections.map(row => `<div><span>${escapeHtml(row.month)}</span><b>${portfolioMeasure === 'amount' ? money(row.value, item.unit) : integer(Math.round(row.value))}</b></div>`).join('')}</div>` : '<p class="muted">Nog onvoldoende volledige maandhistorie voor een betrouwbare trendindicatie.</p>'}</div>`).join('') : '<p class="muted">Verbind een verkoopbron om historische cijfers te verzamelen.</p>'}<p class="forecast-method">Rekenkundige extrapolatie van de laatste 3–6 aaneengesloten, volledige maanden. Geen AI-aanroep. Exclusief seizoenen, campagnes en toekomstige prijswijzigingen. Geen garantie of statistisch betrouwbaarheidsinterval; ontbrekende maanden worden niet geschat.</p></div></section>`;
}

function portfolioPresentation() {
  return `<div class="portfolio-analysis-layout">${portfolioChart()}${mobileFold('forecast','Groeiverwachting','Indicatie uit de beschikbare verkoopgeschiedenis',forecastPanel())}</div>`;
}

function portfolioChart() {
  const visitorMode = portfolioMeasure === 'visitors';
  const searchMode = portfolioMeasure === 'searchClicks';
  const leadMode = portfolioMeasure === 'leads' || portfolioMeasure === 'offers';
  const offerMode = portfolioMeasure === 'offers';
  const { months, buckets, series } = portfolioSeries();
  const visible = series.filter(item => !portfolioHidden.has(item.id));
  const allValues = visible.flatMap(item => item.values.filter(value => value != null));
  const max = Math.max(...allValues, 1);
  const min = Math.min(...allValues, 0);
  const y = value => 186 - (value - min) / (max - min || 1) * 148;
  const x = index => 64 + index * 872 / Math.max(months.length - 1, 1);
  const grid = [0, .5, 1].map(part => {
    const value = min + (max - min) * part;
    return `<line x1="62" y1="${y(value)}" x2="944" y2="${y(value)}" class="portfolio-gridline"/><text x="54" y="${y(value) + 4}" text-anchor="end">${new Intl.NumberFormat('nl-NL', { notation: 'compact', maximumFractionDigits: 1 }).format(value)}</text>`;
  }).join('');
  const lines = visible.map(item => {
    const sections = [];
    let points = [];
    item.values.forEach((value, index) => {
      if (value == null) { if (points.length) sections.push(points); points = []; }
      else points.push([x(index), y(value), value, index]);
    });
    if (points.length) sections.push(points);
    const colorClass = `portfolio-series-${item.colorIndex}`;
    return sections.map(part => `<polyline points="${part.map(point => point.slice(0, 2).join(',')).join(' ')}" fill="none" class="${colorClass}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${part.map(([cx, cy, value, index]) => { const bucket = buckets[index]; const key = bucket.key; const selected = portfolioSelection?.id === item.id && portfolioSelection?.month === key; const display = visitorMode || searchMode || leadMode ? integer(value) + ' ' + item.unit : portfolioMeasure === 'amount' ? money(value, item.unit) : integer(value) + ' ' + item.unit; return `<circle cx="${cx}" cy="${cy}" r="12" class="chart-hit portfolio-hit ${selected ? 'selected' : ''}" data-action="portfolio-month" data-id="${escapeHtml(item.id)}" data-month="${key}" role="button" tabindex="0" aria-label="${escapeHtml(item.label)} · ${escapeHtml(bucket.label)}: ${escapeHtml(display)}"><title>${item.label} · ${bucket.label} · ${display}</title></circle><circle cx="${cx}" cy="${cy}" r="${selected ? 6 : 4}" class="${colorClass} portfolio-point ${selected ? 'selected' : ''}" pointer-events="none"/>`; }).join('')}`).join('');
  }).join('');
  const promos = (snapshot.changes || []).filter(row => row.type === 'promotie');
  const promoMarks = buckets.map((bucket, index) => {
    const hits = promos.filter(row => bucket.start ? row.date >= bucket.start && row.date <= bucket.end : row.date.startsWith(bucket.key));
    if (!hits.length) return '';
    const tip = hits.map(row => `${row.date} · ${projectName(row.project)}: ${row.text}`).join('\n');
    return `<g class="portfolio-promo"><title>${escapeHtml(tip)}</title><line x1="${x(index)}" y1="30" x2="${x(index)}" y2="186"/><circle cx="${x(index)}" cy="30" r="4"/></g>`;
  }).join('');
  const labelIndexes = new Set([0, buckets.length - 1]);
  const visibleLabelCount = Math.min(5, buckets.length);
  for (let index = 1; index < visibleLabelCount - 1; index++) labelIndexes.add(Math.round(index * (buckets.length - 1) / (visibleLabelCount - 1)));
  const labels = buckets.map((bucket, index) => labelIndexes.has(index) ? `<text x="${x(index)}" y="211" text-anchor="middle">${escapeHtml(bucket.label)}</text>` : '').join('');
  const selectedValue = portfolioSelection ? series.find(item => item.id === portfolioSelection.id)?.values[months.indexOf(portfolioSelection.month)] : null;
  const selectedItem = portfolioSelection ? series.find(item => item.id === portfolioSelection.id) : null;
  const selectedBucket = buckets.find(bucket => bucket.key === portfolioSelection?.month);
  const selection = selectedItem && selectedValue != null ? `<div class="chart-selection"><strong>${escapeHtml(selectedItem.label)} · ${escapeHtml(selectedBucket?.label || portfolioSelection.month)}</strong><span>${visitorMode || searchMode || leadMode ? integer(selectedValue) + ' ' + selectedItem.unit : portfolioMeasure === 'amount' ? money(selectedValue, selectedItem.unit) : integer(selectedValue) + ' ' + selectedItem.unit}</span></div>` : '';
  const periodAllowed = offerMode ? ['day', 'week'] : ['visitors', 'searchClicks'].includes(portfolioMeasure) ? ['month', 'year'] : ['day', 'week', 'month', 'year'];
  const periodChoices = [['day', 'Dagen'], ['week', 'Weken'], ['month', 'Maanden'], ['year', 'Jaren']];
  const periodLabel = { day: 'Laatste 28 dagen', week: 'Laatste 26 volledige weken', month: 'Laatste 16 maanden', year: 'Laatste 5 jaren' }[portfolioPeriod];
  const controls = `<div class="portfolio-controls"><div class="segmented" aria-label="Cijferoverzicht">${[['units', 'Verkoop · aantallen'], ['amount', 'Verkoop · bedragen'], ['visitors', 'GA4 · bezoekers'], ['searchClicks', 'Search Console · klikken'], ['offers', 'Offertes · klikken'], ['leads', 'Slimster · leads']].map(([key, label]) => `<button data-action="portfolio-measure" data-value="${key}" aria-pressed="${portfolioMeasure === key}">${label}</button>`).join('')}</div><div class="portfolio-period-control"><span>Weergave</span><div class="segmented" aria-label="Tijdseenheid">${periodChoices.map(([key, label]) => `<button data-action="portfolio-period" data-value="${key}" aria-pressed="${portfolioPeriod === key}"${periodAllowed.includes(key) ? '' : ' disabled title="Niet beschikbaar voor deze meting"'}>${label}</button>`).join('')}</div><span class="portfolio-period">${periodLabel} · brondata kan korter zijn</span></div></div>`;
  const promoLegend = promos.length ? '<span class="portfolio-legend-item portfolio-promo-legend">┆ Promotie geplaatst</span>' : '';
  const legend = series.length ? `<div class="portfolio-legend">${promoLegend}${series.map(item => `<button class="portfolio-legend-item portfolio-series-${item.colorIndex} ${portfolioHidden.has(item.id) ? 'muted' : ''}" data-action="portfolio-series" data-id="${escapeHtml(item.id)}" aria-pressed="${!portfolioHidden.has(item.id)}"><span></span>${escapeHtml(item.label)}</button>`).join('')}</div>` : '';
  const note = offerMode ? 'Klikken op de offerteknop per offerte, uit GA4 (laatste 28 dagen incl. vandaag, voorlopig). Alleen bezoekers met cookietoestemming. Details per offerte onder Leads & commissies.' : leadMode ? 'Rapportage nog niet gekoppeld. Leads verschijnen na ontvangst van echte rapportgegevens. Zonder bevestigde rapportdekking blijven lege maanden onbekend; commissies staan apart onder Leads & commissies.' : visitorMode ? 'GA4 actieve gebruikers. Maand- en jaartotalen kunnen dezelfde persoon in meerdere perioden meetellen; dagdata staat per website onder Verkeer en groei.' : searchMode ? 'Search Console-klikken per website. Lege of ontbrekende perioden worden niet als nul gepresenteerd.' : portfolioMeasure === 'units' ? 'Aantallen tonen bestellingen, verzonden artikelen en app-aankopen apart; het zijn verschillende meeteenheden.' : 'Bedragen blijven per valuta gescheiden. De grafiek telt geen euro’s, dollars of andere valuta bij elkaar op.';
  const emptyMessage = offerMode ? 'Nog geen offerteklikken in GA4 in de laatste 28 dagen.' : leadMode ? 'Nog geen Slimster-leadgegevens ontvangen.' : visitorMode ? 'Koppel GA4 aan je websites om de maandtrend te zien.' : searchMode ? 'Search Console-klikken worden getoond zodra de property toegang heeft.' : 'Verbind Shopify, bol of Google Play om maandelijkse verkoopdata te tonen.';
  const periodName = { day: 'dag', week: 'week', month: 'maand', year: 'jaar' }[portfolioPeriod];
  return `<section class="panel portfolio-panel"><div class="portfolio-heading"><div><span class="eyebrow">CENTRAAL GROEIOVERZICHT</span><h2>${visitorMode || searchMode || leadMode ? (offerMode ? 'Offerteklikken per ' + periodName : leadMode ? 'Leads per website' : 'Websitegroei per ' + periodName) : 'Verkopen per ' + periodName}</h2><p>${visitorMode || searchMode || leadMode ? (offerMode ? 'Per offerte, zodat je ziet welke offerte bezoekers aanklikken.' : leadMode ? 'Slimster-leads van je Klusrekentools-websites, per bronwebsite.' : 'Per website, zodat groei in Nederland, Vlaanderen en Duitsland zichtbaar blijft.') : 'Shopify, bol en Google Play · elke lijn blijft apart aanklikbaar.'}</p></div><span class="pill blue-pill">${offerMode ? 'GA4 · offerteklikken' : visitorMode ? 'GA4 · actieve gebruikers' : searchMode ? 'Search Console · klikken' : portfolioMeasure === 'amount' ? 'Valuta gescheiden' : 'Per verkoopkanaal'}</span></div>${controls}<div class="portfolio-chart-wrap">${allValues.length ? `<figure class="portfolio-figure"><svg viewBox="0 0 980 230" role="img" aria-label="${visitorMode ? 'Websitebezoekers per ' + periodName : searchMode ? 'Search Console-klikken per ' + periodName : 'Verkopen per kanaal per ' + periodName}">${grid}${promoMarks}${lines}${labels}</svg></figure>` : `<div class="portfolio-empty">${icon('chart')}<strong>${emptyMessage}</strong><span>${['visitors', 'searchClicks'].includes(portfolioMeasure) && ['day', 'week'].includes(portfolioPeriod) ? 'Deze bron is in dit overzicht alleen per maand of jaar beschikbaar.' : 'Ontbrekende perioden blijven leeg; er worden geen cijfers geschat.'}</span></div>`}${selection}</div>${legend}<p class="portfolio-note">${note}</p></section>`;
}

function toast(message, error = false) {
  element('toast').textContent = message;
  element('toast').className = error ? 'visible error' : 'visible';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element('toast').className = ''; }, 6000);
}

async function api(path, options = {}) {
  if (window.ProjectControlDemo?.enabled() && options.method && options.method !== 'GET' && !['login', 'logout'].includes(path)) throw new Error('Demo-modus: er wordt niets opgeslagen.');
  const response = await fetch('/api/' + path, { ...options, headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf, ...(options.headers || {}) }, ...(options.body ? { body: JSON.stringify(options.body) } : {}) });
  const payload = await response.json();
  if (response.status === 401 && path !== 'login') showLogin();
  if (!response.ok) throw new Error(payload.error || 'De aanvraag is mislukt.');
  return payload;
}

function showLogin() {
  csrf = '';
  element('application').hidden = true;
  element('login-screen').hidden = false;
}

function showApplication() {
  element('login-screen').hidden = true;
  element('application').hidden = false;
}

function projectName(id) { return snapshot.projects.find(project => project.id === id)?.name || id; }
function isConfigured(id) { return Boolean(snapshot.connections.find(connection => connection.id === id)?.configured); }
function sourcePill(id) {
  const source = snapshot.sources[id];
  if (id === 'logger') {
    const bridge = snapshot.sources['logger-bridge'];
    if (!bridge?.success) return '<span class="pill">Wacht op pc-logger</span>';
    if (bridge.stale) return '<span class="pill warning">Pc-logger verouderd</span>';
    return '<span class="pill success">Pc-logger actief</span>';
  }
  if (!isConfigured(id)) return '<span class="pill">Niet gekoppeld</span>';
  if (id === 'ai') return '<span class="pill blue-pill">Ingesteld · betaald gebruik</span>';
  if (!source?.attempted) return '<span class="pill warning">Nog niet getest</span>';
  if (source.status === 'error') return '<span class="pill error">Controle mislukt</span>';
  if (source.status === 'partial') return '<span class="pill warning">Gedeeltelijke data</span>';
  if (source.stale) return '<span class="pill warning">Oudere meting</span>';
  return '<span class="pill success"><span class="green-dot"></span>Verbonden</span>';
}

function heading(title, subtitle, actions = '', meta = '') {
  return `<div class="page-heading ${currentView === 'overview' ? 'overview-heading' : ''}"><div><h1>${escapeHtml(title)}</h1>${currentView === 'overview' ? meta : ''}<p>${escapeHtml(subtitle)}</p>${currentView === 'overview' ? '' : meta}</div><div class="heading-actions">${actions}</div></div>`;
}
function mobileFold(key, title, detail, content) {
  if (!window.matchMedia('(max-width: 700px)').matches) return content;
  return `<details class="mobile-fold" data-mobile-fold="${escapeHtml(key)}"><summary><span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(detail)}</small></span><span class="mobile-fold-indicator" aria-hidden="true"></span></summary><div class="mobile-fold-content">${content}</div></details>`;
}
function taskButton() { return `<button class="button primary" data-action="new-task">${icon('plus')} Nieuwe taak</button>`; }
function appWidgetEditButton() { return ''; }
function empty(title, detail, name = 'chart') { return `<div class="empty-state">${icon(name)}<strong>${escapeHtml(title)}</strong><p>${escapeHtml(detail)}</p></div>`; }
function filteredTasks() { return snapshot.tasks.filter(task => `${task.title} ${projectName(task.project)}`.toLowerCase().includes(search)); }
function taskRow(task) {
  const deadline = task.due ? ` · ${escapeHtml(new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' }).format(new Date(task.due)))}` : '';
  return `<div class="task-row ${task.done ? 'done' : ''}">${currentView === 'tasks' ? `<input class="task-select" type="checkbox" data-task-select="${task.id}" ${selectedTaskIds.has(task.id) ? 'checked' : ''} aria-label="Selecteer taak ${escapeHtml(task.title)}">` : ''}<button class="task-check" data-action="toggle-task" data-id="${task.id}" data-done="${task.done ? '0' : '1'}" aria-label="${task.done ? 'Heropen' : 'Voltooi'} taak ${escapeHtml(task.title)}">${task.done ? '✓' : ''}</button><div class="task-text"><strong>${escapeHtml(task.title)}</strong><div class="task-details"><span>${escapeHtml(projectName(task.project))}${deadline}</span><span class="${task.priority === 'hoog' ? 'priority-high' : ''}">${escapeHtml(task.priority)}</span></div></div><span class="task-id">#${task.id}</span></div>`;
}
function eventRows(limit = 5) {
  return snapshot.events.slice(0, limit).map(event => `<div class="event-row"><span class="event-bullet ${escapeHtml(event.type)}"></span><div class="event-content">${escapeHtml(event.message)}<div class="event-time">${formatTime(event.at)}</div></div></div>`).join('');
}
function renderNotifications() {
  const host = element('notification-center');
  if (!host) return;
  const items = snapshot?.notifications || [];
  host.hidden = false;
  const status = ['bol', 'shopify'].map(id => {
    const item = snapshot.orderStatus?.[id];
    const count = item?.count;
    const urgent = Number(count) > 0;
    const unknown = count == null || item?.stale;
    return '<a class="order-status ' + (urgent ? 'orders-pending' : unknown ? 'orders-unknown' : 'orders-clear') + '" href="#sales"><strong>' + '<span class="brand-' + id + '">' + (id === 'bol' ? 'bol' : 'Shopify') + '</span>: ' + (count == null ? 'controle nodig' : count + ' open') + '</strong><small>' + (item?.checked ? formatTime(item.checked) : 'Nog niet gecontroleerd') + (unknown && count != null ? ' · controle nodig' : '') + '</small></a>';
  }).join('');
  const topbarHost = document.getElementById('overview-topbar');
  if (topbarHost && typeof topbarHost.querySelector === 'function' && typeof document.createElement === 'function') {
    let box = topbarHost.querySelector('.topbar-orders');
    if (!box) { box = document.createElement('div'); box.className = 'topbar-orders'; box.setAttribute('aria-label', 'Open bestellingen'); topbarHost.append(box); }
    box.innerHTML = status;
  }
  const bolSource = salesData('aluvio');
  const bolSales = bolSource.data;
  // Earnings for the chosen period: bol (EUR) + Google Play (any currency), converted to EUR with the server's daily rates.
  const earnRange = (days) => {
    const rates = snapshot.income?.rates || {};
    const today = new Date().toISOString().slice(0, 10);
    const startDay = days === 'all' ? '0000-01-01' : new Date(Date.parse(today + 'T00:00:00Z') - (Number(days) - 1) * 86400000).toISOString().slice(0, 10);
    const inRange = day => day >= startDay && day <= today;
    const byCurrency = { bol: {}, play: {} };
    const add = (channel, currency, value) => { if (Number.isFinite(Number(value))) byCurrency[channel][currency] = (byCurrency[channel][currency] || 0) + Number(value); };
    let partial = false;
    for (const [day, row] of Object.entries(bolSales?.daily || {})) if (inRange(day)) { add('bol', 'EUR', row.revenue); if (bolSource.source?.data?.missingMonths?.includes(day.slice(0, 7))) partial = true; }
    for (const app of Object.values(snapshot.sources.play?.data?.apps || {})) for (const [day, row] of Object.entries(app.daily || {})) if (inRange(day)) for (const [currency, value] of Object.entries(row.amounts || {})) add('play', currency, value);
    const leadAmounts = {};
    for (const lead of snapshot.affiliates || []) if (['approved', 'paid'].includes(lead.status) && Number.isFinite(Number(lead.commissionCents)) && /^\d{4}-\d{2}-\d{2}$/.test(lead.date || '') && inRange(lead.date)) leadAmounts[lead.currency || 'EUR'] = (leadAmounts[lead.currency || 'EUR'] || 0) + Number(lead.commissionCents) / 100;
    const missing = new Set();
    const toEur = amounts => Object.entries(amounts).reduce((sum, [currency, value]) => { const rate = currency === 'EUR' ? 1 : Number(rates[currency]); if (!(rate > 0)) { if (value) missing.add(currency); return sum; } return sum + value / rate; }, 0);
    const bolEur = Math.round(toEur(byCurrency.bol) * 100) / 100;
    const playEur = Math.round(toEur(byCurrency.play) * 100) / 100;
    if (!bolSales?.daily && !snapshot.sources.play?.data?.apps) return null;
    const leadsEur = Math.round(toEur(leadAmounts) * 100) / 100;
    return { total: Math.round((bolEur + playEur) * 100) / 100, bolEur, playEur, leadsEur, playAmounts: byCurrency.play, missing: [...missing], partial };
  };
  const earnOptions = [[7, '7 dagen'], [30, '30 dagen'], [90, '90 dagen'], ['all', 'Alles']];
  const earnResult = earnRange(salesDays);
  const foreign = earnResult ? Object.entries(earnResult.playAmounts).filter(([currency, value]) => currency !== 'EUR' && value).map(([currency, value]) => money(value, currency)) : [];
  const earnDetail = earnResult
    ? 'bol ' + money(earnResult.bolEur, 'EUR') + ' · Google Play ' + money(earnResult.playEur, 'EUR') + (foreign.length ? ' (' + foreign.join(' + ') + ' omgerekend)' : '')
      + (earnResult.missing.length ? ' · koers ontbreekt voor ' + earnResult.missing.join(', ') : '') + (earnResult.partial ? ' · deels onvolledig' : '') + ' · Shopify per periode niet beschikbaar'
    : 'Nog geen verkoopgegevens beschikbaar';
  const earnings = '<div class="earnings-period"><div class="segmented" aria-label="Periode verdiensten">' + earnOptions.map(([value, label]) => '<button class="' + (salesDays === value ? 'active' : '') + '" type="button" data-action="earn-period" data-value="' + value + '" aria-pressed="' + (salesDays === value) + '">' + label + '</button>').join('') + '</div></div>';
  const income = snapshot.income;
  const amount = value => value == null ? 'Koers ontbreekt' : money(value, 'EUR');
  const channels = [['bol','bol'],['shopify','Shopify'],['google','Google Play'],['leads','Leads']];
  const byPeriod = salesDays !== 'all' && earnResult;
  const footnoteParts = [];
  if (byPeriod) footnoteParts.push('Shopify: laatste 28 dagen');
  if (foreign.length) footnoteParts.push('Google Play omgerekend uit ' + foreign.join(' + ') + (snapshot.income?.rateDate ? ' (koers ' + new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' }).format(new Date(snapshot.income.rateDate)) + ')' : ''));
  if (earnResult?.missing?.length) footnoteParts.push('koers ontbreekt voor ' + earnResult.missing.join(', '));
  const footnote = footnoteParts.length ? '* ' + footnoteParts.join(' · ') : '';
  const periodValue = id => !byPeriod ? income?.totals?.[id] : id === 'bol' ? earnResult.bolEur : id === 'google' ? earnResult.playEur : id === 'leads' ? earnResult.leadsEur : income?.totals?.shopify;
  const periodTotal = !byPeriod ? income?.total : (income?.totals?.shopify == null ? null : Math.round((earnResult.bolEur + earnResult.playEur + earnResult.leadsEur + income.totals.shopify) * 100) / 100);
  const figures = channels.map(([id, title]) => '<a href="' + (id === 'leads' ? '#leads' : id === 'google' ? '#sales' : '#project-aluvio') + '" class="income-figure"><small class="brand-' + id + '">' + title + ((byPeriod && id === 'shopify') || (id === 'google' && foreign.length) ? '*' : '') + '</small><strong>' + escapeHtml(amount(periodValue(id))) + '</strong></a>').join('');
  const periods = (income?.periods || []).map(period => period.source + ': ' + period.start + ' t/m ' + period.end).join(' · ');
  const newCommerce = snapshot.notifications?.some(item => item.type === 'order' || item.type === 'sale');
  const summary = '<div class="commerce-summary' + (newCommerce ? ' has-activity' : '') + '">' + status + earnings + '<div class="income-grid">' + figures + '<div class="income-figure income-total"><small>Totaal in euro' + (byPeriod ? ' · ' + salesDays + ' dagen' : ' · alles') + '</small><strong>' + escapeHtml(amount(periodTotal)) + '</strong></div></div>' + (footnote ? '<p class="income-footnote">' + escapeHtml(footnote) + '</p>' : '') + '<details class="income-summary"><summary>Omzetdetails en wisselkoers</summary><p>Omzet vóór belastingen en platformkosten, na gerapporteerde terugbetalingen. Leads: goedgekeurde en betaalde commissies, elk één keer geteld. Zonder opbrengst staat er € 0,00. Beschikbare historie; ontbrekende oudere rapporten zijn niet inbegrepen.</p><p>' + escapeHtml(periods) + '</p><p>' + (income?.rateDate ? 'Omrekening tegen dagkoers van ' + formatTime(income.rateDate) + (income.rateStale ? ' · koers is verouderd' : '') : 'Wisselkoers wordt opgehaald') + '. Indicatieve eurobedragen; de bankuitbetaling kan afwijken. <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer">Rates By Exchange Rate API</a></p>' + (income?.missingCurrencies?.length ? '<p>Koers ontbreekt voor ' + escapeHtml(income.missingCurrencies.join(', ')) + '; het totaal wordt pas getoond zodra de omrekening compleet is.</p>' : '') + '</details></div>';
  const updates = Object.entries(snapshot.sources).filter(([id,s]) => ['bol','shopify','google','play','bing','meta'].includes(id) && s.success).map(([,s]) => s.success).sort();
  document.querySelectorAll('.last-updated-inline').forEach(node => node.remove());
  const updated = updates.at(-1);
  document.querySelectorAll('button[data-action="sync"], #refresh').forEach(button => {
    const mobileRefresh = button.classList.contains('mobile-overview-refresh');
    const label = document.createElement('time'); label.className = 'last-updated-inline' + (mobileRefresh ? ' mobile-refresh-time' : ''); label.hidden = mobileRefresh && button.hidden; label.textContent = mobileRefresh ? (updated ? new Intl.DateTimeFormat('nl-NL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(updated)) : '—') : updated ? 'Gegevens bijgewerkt: ' + formatTime(updated) : 'Nog geen gegevenscontrole'; if (updated) { label.dateTime = updated; label.title = 'Gegevens bijgewerkt: ' + formatTime(updated); } button.before(label);
  });
  const failureBanner = sourceFailureBanner();
  if (!items.length) { host.innerHTML = failureBanner + (currentView === 'overview' ? summary : ''); return; }
  const latestId = Math.max(...items.map(item => Number(item.id) || 0));
  const cards = items.slice(0, 3).map(item => {
    const destination = item.type === 'order'
      ? '<a class="notification-action" href="https://partner.bol.com/" target="_blank" rel="noopener noreferrer">Bol openen ↗</a>'
      : item.type === 'lead'
        ? '<a class="notification-action" href="#leads">Offertes bekijken →</a>'
      : item.type === 'alert'
        ? '<a class="notification-action" href="#connections">Koppelingen openen →</a>'
      : item.type === 'social'
        ? '<a class="notification-action" href="#growth">Groei bekijken →</a>'
      : item.type === 'install'
        ? '<a class="notification-action" href="#growth">Installaties bekijken →</a>'
        : '<a class="notification-action" href="#sales">Verkoop bekijken →</a>';
    const title = item.type === 'order' ? 'Nieuwe bol-bestelling' : item.type === 'install' ? 'Nieuwe app-installaties' : item.type === 'alert' ? 'Koppeling werkt niet' : item.type === 'lead' ? 'Nieuwe offerteaanvraag' : item.type === 'social' ? 'Nieuwe volgers of likes' : 'Nieuwe verkoop';
    return `<article class="notification-item notification-${escapeHtml(item.type)}"><span class="notification-dot" aria-hidden="true"></span><div class="notification-copy"><strong>${title}</strong><span>${escapeHtml(item.message)}</span><small>${formatTime(item.at)}</small></div>${destination}</article>`;
  }).join('');
  const more = items.length > 3 ? `<span class="notification-more">+${items.length - 3} meer</span>` : '';
  const actionNeeded = items.some(item => item.type === 'order' || item.type === 'alert');
  host.innerHTML = failureBanner + (currentView === 'overview' ? summary : '') + `<div class="notification-ribbon${actionNeeded ? '' : ' notification-info'}"><div class="notification-label">${icon('activity')}<span><strong>${actionNeeded ? 'Actie nodig' : 'Nieuw'}</strong><small>${items.length} nieuwe melding${items.length === 1 ? '' : 'en'}</small></span></div><div class="notification-items">${cards}${more}</div><button class="button subtle notification-read" type="button" data-notifications-read="${latestId}">Gezien</button></div>`;
}
// Persistent warning when a connection (bol, Shopify, Google, ...) fails to fetch data.
function sourceFailureBanner() {
  const names = { shopify: 'Shopify', bol: 'bol', google: 'Google', bing: 'Bing Webmaster', awin: 'Awin', metaads: 'Meta · Advertenties', play: 'Google Play-verkoop', meta: 'Meta · Facebook en Instagram', email: 'E-mail', telegram: 'Telegram', ai: 'AI-assistent' };
  const allFailing = Object.entries(snapshot.sources || {}).filter(([id, source]) => source.status === 'error' && names[id]);
  // Closing the banner hides it for 24 hours per connection; it returns if the connection still fails after that,
  // and a connection that works again is forgotten so a new failure shows at once.
  let dismissed = {};
  try { dismissed = JSON.parse(localStorage.getItem('project-control-alert-dismissed') || '{}') || {}; } catch { dismissed = {}; }
  const stillFailing = new Set(allFailing.map(([id]) => id));
  const pruned = Object.fromEntries(Object.entries(dismissed).filter(([id, at]) => stillFailing.has(id) && Number.isFinite(at)));
  if (Object.keys(pruned).length !== Object.keys(dismissed).length) { try { localStorage.setItem('project-control-alert-dismissed', JSON.stringify(pruned)); } catch {} }
  const failing = allFailing.filter(([id]) => !(Date.now() - (pruned[id] || 0) < 24 * 3600000));
  if (!failing.length) return '';
  const since = source => source.success ? 'laatste goede meting ' + formatTime(source.success) : 'nog nooit gelukt';
  return `<div class="source-alert" role="alert"><span class="source-alert-icon" aria-hidden="true">!</span><div class="source-alert-copy"><strong>${failing.length === 1 ? 'Een koppeling werkt niet' : failing.length + ' koppelingen werken niet'}</strong><span>${failing.map(([id, source]) => `${escapeHtml(names[id])} (${escapeHtml(since(source))})`).join(' · ')}. De getoonde cijfers kunnen verouderd zijn.</span></div><a class="notification-action" href="#connections">Koppelingen openen →</a><button class="source-alert-close" type="button" data-action="dismiss-source-alert" data-ids="${failing.map(([id]) => id).join(',')}" aria-label="Melding sluiten" title="Sluiten · komt over 24 uur terug als het niet is opgelost">×</button></div>`;
}
function metric(label, value, detail, name, color = '', link = '', extra = '') {
  return `<article class="metric ${color}"${link ? ` data-card-link="${link}"` : ''}><div class="metric-icon">${icon(name)}</div><div class="metric-label">${escapeHtml(label)}</div><div class="metric-value">${value == null ? '—' : escapeHtml(value)}</div>${extra}<div class="metric-meta">${escapeHtml(detail)}</div></article>`;
}
// Trend vs. previous period and top 3 websites, from data the Google connection already returns.
function googleBreakdown(kind, key) {
  const sites = Object.entries(snapshot.sources.google?.data?.sites || {}).filter(([, site]) => site[kind]);
  if (!sites.length) return '';
  const current = sites.reduce((sum, [, site]) => sum + Number(site[kind][key] || 0), 0);
  let trend = '';
  if (sites.every(([, site]) => site[kind].previous && site[kind].previous[key] != null)) {
    const previous = sites.reduce((sum, [, site]) => sum + Number(site[kind].previous[key] || 0), 0);
    if (previous > 0) {
      const pct = Math.round((current - previous) / previous * 100);
      trend = `<span class="metric-trend ${pct > 0 ? 'up' : pct < 0 ? 'down' : ''}">${pct > 0 ? '+' : ''}${pct}% t.o.v. vorige periode</span>`;
    }
  }
  const top = sites.map(([id, site]) => [siteProject(id), Number(site[kind][key] || 0)])
    .filter(([, value]) => value > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const list = top.length ? `<ul class="metric-top">${top.map(([project, value]) => `<li><a href="#project-${escapeHtml(project.id)}"><span>${escapeHtml(project.name)}</span><strong>${escapeHtml(integer(value))}</strong></a></li>`).join('')}</ul>` : '';
  return trend + list;
}
function googleSum(kind, key) {
  const source = snapshot.sources.google;
  const available = Object.values(source.data?.sites || {}).filter(site => site[kind]);
  return { value: available.length ? available.reduce((sum, site) => sum + Number(site[kind][key] || 0), 0) : null, count: available.length, total: snapshot.projects.reduce((total, project) => total + project.websites.length, 0) };
}

function revenueChart() {
  const source = snapshot.sources.shopify;
  const data = source.data;
  const grids = [22, 64, 106, 148].map(position => `<line x1="0" y1="${position}" x2="400" y2="${position}" stroke="#1c2d45" stroke-width="1" stroke-dasharray="3 5"/>`).join('');
  let plot = '';
  if (data) {
    const days = [];
    for (let index = 0; index < 28; index += 1) {
      const day = new Date(data.range.start + 'T12:00:00Z');
      day.setUTCDate(day.getUTCDate() + index);
      days.push(Number(data.daily[day.toISOString().slice(0, 10)] || 0));
    }
    const maximum = Math.max(...days, 1);
    const points = days.map((amount, index) => `${(index * 400 / 27).toFixed(1)},${(160 - amount * 130 / maximum).toFixed(1)}`).join(' ');
    plot = `<defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#286deb" stop-opacity=".4"/><stop offset="100%" stop-color="#286deb" stop-opacity="0"/></linearGradient></defs><polygon points="0,175 ${points} 400,175" fill="url(#chart-fill)"/><polyline points="${points}" fill="none" stroke="#568fff" stroke-width="2.5"/>`;
  }
  return `<div class="chart-legend"><span class="legend-dot"></span> Shopify · huidige orderbedragen ${data?.currency ? '(' + escapeHtml(data.currency) + ')' : ''}</div><div class="chart"><svg viewBox="0 0 400 180" preserveAspectRatio="none">${grids}${plot}</svg>${!data ? `<div class="chart-empty">${icon('chart')}<strong>Ruimte voor jouw groei</strong><span>Koppel Shopify voor echte verkoopcijfers.</span></div>` : ''}</div><div class="chart-caption"><span>${data ? escapeHtml(data.range.start) : 'Laatste 28 volledige dagen'}</span><span>${data ? escapeHtml(data.range.end) + ' · UTC' : 'Geen voorbeelddata'}</span></div>`;
}

function taskDonut() {
  const open = snapshot.tasks.filter(task => !task.done);
  const colors = ['#35d5b0', '#599cff', '#b194ff', '#f6bb61', '#a8b4c8'];
  let offset = 0;
  const circumference = 345.6;
  const rings = snapshot.projects.map((project, index) => {
    const count = open.filter(task => task.project === project.id).length;
    const length = open.length ? count / open.length * circumference : 0;
    const ring = `<circle cx="75" cy="75" r="55" fill="none" stroke="${colors[index % colors.length]}" stroke-width="15" stroke-dasharray="${length} ${circumference}" stroke-dashoffset="${-offset}"/>`;
    offset += length;
    return ring;
  }).join('');
  const legend = snapshot.projects.filter(project => project.id !== 'overig').map(project => `<div class="legend-item"><span class="dot ${project.id}"></span>${escapeHtml(project.name === 'klusrekentools.nl' ? 'Klusrekentools' : project.name)}<strong>${open.filter(task => task.project === project.id).length}</strong></div>`).join('');
  return `<div class="project-donut"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="55" fill="none" stroke="#1b2b43" stroke-width="15"/>${rings}</svg><div class="donut-center"><strong>${open.length}</strong><span>open taken</span></div></div><div class="legend-list">${legend}</div>`;
}

function projectCards() {
  return snapshot.projects.filter(project => project.id !== 'overig' && `${project.name} ${project.description}`.toLowerCase().includes(search)).map(project => {
    const links = project.websites.map(site => {
      const sourceId = site.url === project.url ? project.id : project.id + '-' + site.domain;
      const data = snapshot.sources['web-' + sourceId]?.data;
      const label = data ? (data.online ? 'Bereikbaar' : 'Controle mislukt') : 'Nog geen meting';
      const locales = Object.entries(data?.locales || {}).map(([code, url]) => `<a href="${escapeHtml(url)}" target="_blank" rel="noreferrer">${escapeHtml(code.toUpperCase())}</a>`).join(' · ');
      const checked = snapshot.sources['web-' + sourceId]?.success;
      return `<div class="project-site"><a href="${escapeHtml(site.url)}" target="_blank" rel="noreferrer">${escapeHtml(site.domain)}</a><span class="pill ${data && !snapshot.sources['web-' + sourceId]?.stale ? (data.online ? 'success' : 'warning') : ''}">${snapshot.sources['web-' + sourceId]?.stale && data ? 'Verouderd' : label}</span></div><small>${locales} ${checked ? ' · ' + formatTime(checked) : ''}</small>`;
    }).join('');
    const inventory = snapshot.sources['app-' + project.id];
    const appInfo = !project.trackApp ? '' : `<div class="project-site"><strong>Android · werkmap</strong></div>` + (inventory?.data?.apps?.length ? inventory.data.apps.map(app => `<p>${escapeHtml(app.folder)} · ${escapeHtml(app.version)}<br><small>${escapeHtml(app.languages.map(code => code.toUpperCase()).join(' · ') || 'Talen niet uitgelezen')}</small></p>`).join('') + `<small>${inventory.stale ? 'Verouderd · ' : ''}${formatTime(inventory.success)}</small>` : '<small>Nog geen appversie gemeten</small>');
    const count = snapshot.tasks.filter(task => task.project === project.id && !task.done).length;
    return `<article class="panel project-card" data-project="${project.id}"><div class="project-title"><span class="project-initial ${project.id}">${escapeHtml(project.name.slice(0, 1))}</span><div><strong>${escapeHtml(project.name)}</strong><small>${escapeHtml(project.domain)}</small></div></div><p class="project-description">${escapeHtml(project.description)}</p><div class="project-subsection"><h3>Websites</h3>${links || '<small>Geen website gekoppeld</small>'}</div>${appInfo ? `<div class="project-subsection">${appInfo}</div>` : ''}<div class="project-card-bottom"><span>${count} open ${count === 1 ? 'taak' : 'taken'}</span><button class="text-button" data-action="project-tasks" data-id="${project.id}">Taken bekijken →</button></div></article>`;
  }).join('') || '<div class="result-empty">Geen projecten gevonden.</div>';
}

function money(value, currency) {
  return value == null ? '—' : new Intl.NumberFormat('nl-NL', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
}

function salesData(id) {
  const source = snapshot.sources[id === 'aluvio' ? 'bol' : 'play'];
  return { source, data: id === 'aluvio' ? source?.data?.sales : source?.data?.apps?.[id] };
}

function salesSeries(id) {
  const { source, data } = salesData(id);
  if (!data?.range) return [];
  const end = new Date(data.range.end + 'T00:00:00Z');
  const start = salesDays === 'all' ? new Date(data.range.start + 'T00:00:00Z') : new Date(end);
  if (salesDays !== 'all') start.setUTCDate(start.getUTCDate() - salesDays + 1);
  const rows = [];
  for (let date = start; date <= end; date.setUTCDate(date.getUTCDate() + 1)) {
    const day = date.toISOString().slice(0, 10);
    const available = day >= data.range.start && (id === 'aluvio' || !source.data.missingMonths?.includes(day.slice(0, 7)));
    const measured = data.daily?.[day];
    rows.push({ date: day, units: available ? measured?.units || 0 : null, refunds: available ? measured?.refunds || 0 : null, amounts: available ? id === 'aluvio' ? { EUR: measured?.revenue || 0 } : measured?.amounts || {} : null });
  }
  return rows;
}

function salesTotals(id) {
  const rows = salesSeries(id);
  if (!rows.some(row => row.units != null)) return null;
  const amounts = {};
  for (const row of rows) for (const [currency, value] of Object.entries(row.amounts || {})) amounts[currency] = (amounts[currency] || 0) + value;
  return { units: rows.reduce((sum, row) => sum + (row.units || 0), 0), refunds: rows.reduce((sum, row) => sum + (row.refunds || 0), 0), amounts, partial: rows.some(row => row.units == null) };
}

function salesChart(id) {
  let rows = salesSeries(id);
  const totals = salesTotals(id);
  if (!totals) return empty('Verkoopgegevens nog niet beschikbaar', id === 'aluvio' ? 'Verzendhistorie wordt met de bol-koppeling opgehaald.' : 'Koppel Google Play om Pro-verkopen automatisch op te halen.', 'chart');
  const monthly = rows.length > 100;
  if (monthly) {
    const months = new Map();
    for (const row of rows) {
      const key = row.date.slice(0, 7) + '-01';
      const month = months.get(key) || { date: key, units: null, refunds: null, amounts: {} };
      if (row.units != null) {
        month.units = (month.units || 0) + row.units;
        month.refunds = (month.refunds || 0) + row.refunds;
        for (const [currency, value] of Object.entries(row.amounts)) month.amounts[currency] = (month.amounts[currency] || 0) + value;
      }
      months.set(key, month);
    }
    rows = [...months.values()];
  }
  const measure = salesMeasures[id] || 'units';
  const currencies = Object.keys(totals.amounts).sort();
  const currency = currencies.includes(salesCurrencies[id]) ? salesCurrencies[id] : currencies.includes('EUR') ? 'EUR' : currencies[0];
  const controls = `<div class="chart-controls"><div class="segmented" aria-label="Grafiek voor ${escapeHtml(projectName(id))}">${[['units', 'Aantallen'], ['amount', 'Omzet']].map(([key, title]) => `<button data-action="sales-measure" data-id="${id}" data-value="${key}" aria-pressed="${measure === key}">${title}</button>`).join('')}</div>${measure === 'amount' && currencies.length > 1 ? `<div class="segmented" aria-label="Valuta">${currencies.map(code => `<button data-action="sales-currency" data-id="${id}" data-value="${code}" aria-pressed="${currency === code}">${code}</button>`).join('')}</div>` : ''}</div>`;
  if (measure === 'amount' && !currency) return controls + '<div class="chart-message">Geen omzetbedragen gerapporteerd voor deze periode.</div>';
  const values = rows.map(row => row.units == null ? null : measure === 'units' ? row.units : row.amounts[currency] || 0);
  const maximum = Math.max(...values.filter(value => value != null), 1);
  const minimum = Math.min(...values.filter(value => value != null), 0);
  const y = value => 174 - (value - minimum) / (maximum - minimum) * 142;
  const x = index => 54 + index * 548 / Math.max(rows.length - 1, 1);
  const short = value => new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1, notation: 'compact' }).format(value);
  const unit = measure === 'units' ? 'artikelen' : currency;
  const grid = [minimum, (maximum + minimum) / 2, maximum].map(value => `<line x1="48" x2="612" y1="${y(value)}" y2="${y(value)}" class="sales-gridline"/><text x="39" y="${y(value) + 4}" text-anchor="end">${short(value)}</text>`).join('');
  const selectedDate = salesSelections[id];
  const bars = values.map((value, index) => value == null ? '' : `<rect x="${x(index) - 548 / rows.length * .29}" y="${Math.min(y(value), y(0))}" width="${548 / rows.length * .58}" height="${Math.max(Math.abs(y(value) - y(0)), .8)}" rx="2" class="sales-bar chart-hit ${selectedDate === rows[index].date ? 'selected' : ''}" data-action="sales-day" data-id="${id}" data-day="${rows[index].date}" role="button" tabindex="0" aria-label="${rows[index].date}: ${measure === 'units' ? integer(value) + ' artikelen' : money(value, currency)}"><title>${rows[index].date} · ${measure === 'units' ? integer(value) + ' artikelen' : money(value, currency)}</title></rect>`).join('');
  let segment = [];
  const segments = [];
  values.forEach((value, index) => {
    if (value == null) { if (segment.length) segments.push(segment.join(' ')); segment = []; }
    else segment.push(`${x(index)},${y(value)}`);
  });
  if (segment.length) segments.push(segment.join(' '));
  const lines = segments.map(points => `<polyline points="${points}" fill="none" class="sales-line"/>`).join('');
  const dots = measure === 'amount' ? values.map((value, index) => value == null ? '' : `<circle cx="${x(index)}" cy="${y(value)}" r="${selectedDate === rows[index].date ? 5 : 3}" class="sales-point chart-hit ${selectedDate === rows[index].date ? 'selected' : ''}" data-action="sales-day" data-id="${id}" data-day="${rows[index].date}" role="button" tabindex="0" aria-label="${rows[index].date}: ${money(value, currency)}"><title>${rows[index].date} · ${money(value, currency)}</title></circle>`).join('') : '';
  const labelIndices = [...new Set([0, Math.floor((rows.length - 1) / 2), rows.length - 1])];
  const labels = labelIndices.map(index => `<text x="${x(index)}" y="201" text-anchor="${index === 0 ? 'start' : index === rows.length - 1 ? 'end' : 'middle'}">${monthly ? rows[index].date.slice(5, 7) + '-' + rows[index].date.slice(0, 4) : rows[index].date.slice(8) + '-' + rows[index].date.slice(5, 7)}</text>`).join('');
  const selectedIndex = selectedDate ? rows.findIndex(row => row.date === selectedDate) : -1;
  const selectedValue = selectedIndex >= 0 ? values[selectedIndex] : null;
  return controls + `<figure class="sales-figure"><figcaption>${measure === 'units' ? id === 'aluvio' ? 'Verzonden artikelen' : 'Pro-aankopen' : 'Verkoopwaarde'}${id !== 'aluvio' && measure === 'amount' ? ' na terugbetalingen' : ''} per ${monthly ? 'maand' : 'dag'} · ${unit} · selecteer een ${monthly ? 'maand' : 'dag'}</figcaption><svg viewBox="0 0 640 216" role="img" aria-label="${escapeHtml(projectName(id))} · ${measure === 'units' ? 'aantallen' : 'omzet'} per ${monthly ? 'maand' : 'dag'}">${grid}${measure === 'units' ? bars : lines + dots}${labels}</svg></figure>${selectedIndex >= 0 ? `<div class="chart-selection"><strong>${selectedDate}</strong><span>${measure === 'units' ? integer(selectedValue) + ' ' + unit : money(selectedValue, currency)}</span></div>` : ''}<p class="chart-note">${rows[0].date} t/m ${salesData(id).data.range.end}${totals.partial ? ' · Onvolledige rapportperiode' : ''}</p>${values.every(value => value == null || value === 0) ? '<p class="chart-note">Geen verkopen in de beschikbare rapportregels voor deze periode.</p>' : ''}`;
}

function productChart(data) {
  if (!data?.products?.length) return '<p class="chart-note">Nog geen productverdeling beschikbaar.</p>';
  const start = salesSeries('aluvio')[0]?.date || data.range.start;
  const products = data.products.map(product => ({ ...product, units: product.daily ? Object.entries(product.daily).filter(([date]) => date >= start && date <= data.range.end).reduce((sum, [, units]) => sum + units, 0) : product.units })).filter(product => product.units > 0).sort((a, b) => b.units - a.units).slice(0, 5);
  if (!products.length) return '<p class="chart-note">Geen verzonden artikelen binnen de gekozen periode.</p>';
  const maximum = Math.max(...products.map(product => product.units), 1);
  return `<div class="product-chart"><h3>Artikelen · ${products.every(product => product.daily) ? 'gekozen periode' : 'volledige rapportperiode'}</h3>${products.map(product => `<div class="product-bar-row"><div><span title="${escapeHtml(product.title)}">${escapeHtml(product.title)}</span><strong>${integer(product.units)}</strong></div><svg class="product-bar-track" viewBox="0 0 100 5" preserveAspectRatio="none" aria-hidden="true"><rect width="${product.units / maximum * 100}" height="5" rx="1"/></svg></div>`).join('')}</div>`;
}

function salesPanel(id) {
  const project = snapshot.projects.find(project => project.id === id);
  if (!project) return '';
  const { source, data } = salesData(id);
  const totals = salesTotals(id);
  const connected = snapshot.connections.some(connection => connection.id === (id === 'aluvio' ? 'bol' : 'play') && connection.configured);
  const label = source?.status === 'error' || source?.stale && data ? 'Oudere meting' : totals?.partial || source?.status === 'partial' ? 'Onvolledig rapport' : data ? 'Gegevens ontvangen' : connected ? 'Wacht op gegevens' : 'Koppeling nodig';
  const amountText = totals ? Object.entries(totals.amounts).map(([currency, value]) => `<span>${escapeHtml(money(value, currency))}</span>`).join('') || '—' : '—';
  const projectTasks = snapshot.tasks.filter(task => task.project === id && !task.done).length;
  return `<article class="panel sales-panel" data-project="${id}"><header class="sales-panel-heading"><div><span class="sales-channel">${id === 'aluvio' ? 'BOL · ALUVIO' : 'GOOGLE PLAY'}</span><h2>${escapeHtml(project.name)}</h2></div><span class="pill ${data && source?.status === 'connected' && !source?.stale ? 'success' : 'warning'}">${label}</span></header><div class="sales-stat-grid"><div><span>${id === 'aluvio' ? 'Verzonden artikelen' : 'Pro-aankopen'}</span><strong>${totals ? integer(totals.units) : '—'}</strong></div><div><span>${id === 'aluvio' ? 'Open orders' : 'Volledige terugbetalingen'}</span><strong>${id === 'aluvio' ? source?.data?.openOrders == null ? '—' : integer(source.data.openOrders) : totals ? integer(totals.refunds) : '—'}</strong></div><div class="sales-amount"><span>${id === 'aluvio' ? 'Verkoopwaarde' : 'Bedrag per valuta'}</span><strong>${amountText}</strong></div></div>${salesChart(id)}${id === 'aluvio' ? productChart(data) : ''}<footer class="sales-panel-footer"><p>${escapeHtml(data ? id === 'aluvio' ? data.basis : source.data.basis : id === 'aluvio' ? source?.data?.salesError || 'Verkoopwaarde en aantallen volgen zodra de verzendhistorie beschikbaar is.' : 'Eenmalig financiële leesrechten in Play Console en het rapportadres instellen.')}</p><div><span>${data ? 'Opgehaald ' + formatTime(source.success) : 'Nog geen verkoopmeting'} · ${projectTasks} open taken</span><button class="text-button" data-action="configure" data-id="${id === 'aluvio' ? 'bol' : 'play'}">Koppeling beheren →</button></div></footer></article>`;
}

function salesBoard() {
  return `<div class="section-heading sales-section-heading"><div><h2>Verkoop per project</h2><p>${salesDays === 'all' ? 'Alle beschikbare historie' : salesDays + ' volledige dagen'} · aantallen en bedragen per verkoopkanaal</p></div><div class="segmented" aria-label="Verkoopperiode">${[7, 30, 90, 'all'].map(days => `<button data-action="sales-period" data-value="${days}" aria-pressed="${salesDays === days}">${days === 'all' ? 'Alle historie' : days + ' dagen'}</button>`).join('')}</div></div><section class="sales-board">${['aluvio', 'nas', 'euro', 'scan', 'klus', 'woningonderhoud'].map(salesPanel).join('')}</section>`;
}

// Mobile overview: compact clickable cards for sources that otherwise sit in the growth sections.
// Which channels have an unseen 'new order/sale/install' notification, derived from the notification texts.
function newActivity() {
  const found = new Set();
  for (const item of snapshot?.notifications || []) {
    const message = String(item.message || '');
    if (/bol-bestelling/i.test(message)) found.add('bol');
    if (/Shopify-bestelling/i.test(message)) found.add('shopify');
    if (/Google Play/i.test(message)) for (const project of snapshot.projects) if (message.includes(project.name + ' +')) found.add(project.id);
  }
  return found;
}
function newClass(id) { return newActivity().has(id) ? ' is-new' : ''; }

function siteProject(siteId) {
  const project = snapshot.projects.find(item => item.id === siteId) || snapshot.projects.find(item => siteId.startsWith(item.id + '-'));
  const domain = siteId.includes('-') ? siteId.slice(siteId.indexOf('-') + 1) : '';
  return { id: project?.id || siteId, name: (project?.name || siteId) + (domain && project ? ' · ' + domain : '') };
}
function topSiteLink(kind, key) {
  const sites = Object.entries(snapshot.sources.google?.data?.sites || {}).filter(([, site]) => site[kind]);
  const best = sites.sort((a, b) => Number(b[1][kind][key] || 0) - Number(a[1][kind][key] || 0))[0];
  return best ? '#project-' + siteProject(best[0]).id : '#projects';
}

// Extra facts per app, only from data the Play connection already returns; missing values are left out.
function appFacts(id) {
  const app = snapshot.sources.play?.data?.growth?.apps?.[id] || {};
  const daily = app.daily || [];
  const extra = snapshot.sources.play?.data?.metrics?.[id] || {};
  const facts = [];
  const total = [...daily].reverse().find(day => day.totalDeviceInstalls != null)?.totalDeviceInstalls;
  if (total != null) facts.push(['Totaal installaties', integer(total)]);
  const current = [...daily].reverse().find(day => day.currentDevices != null)?.currentDevices;
  if (current != null) facts.push(['Op apparaten nu', integer(current)]);
  const store = extra.storePerformance || [];
  const storeEnd = store.at(-1)?.date;
  if (storeEnd) {
    const start = new Date(Date.parse(storeEnd + 'T00:00:00Z') - 6 * 86400000).toISOString().slice(0, 10);
    const week = store.filter(row => row.date >= start && row.date <= storeEnd && row.visitors != null);
    if (week.length) facts.push(['Store-bezoekers · 7 d', integer(week.reduce((sum, row) => sum + Number(row.visitors || 0), 0))]);
  }
  const rating = [...(extra.ratings || [])].reverse().find(row => row.totalAverage != null)?.totalAverage;
  if (rating != null && Number.isFinite(Number(rating))) facts.push(['Beoordeling', new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 }).format(Number(rating)) + ' ★']);
  const pro = salesTotals(id);
  if (pro && !pro.partial && pro.units != null) facts.push(['Pro-aankopen · ' + (salesDays === 'all' ? 'alles' : salesDays + ' d'), integer(pro.units)]);
  return facts;
}
function bolPromotionCard() {
  // Publication status as reported by the campaign owner on 26 November 2026.
  const posts = [
    ['2026-11-26', 'D3 & K2 druppels', 'Facebook, Instagram en Pinterest', 'Gepubliceerd'],
    ['2026-11-28', 'Bundel Dagelijkse Ondersteuning', 'Facebook en Instagram 11:20, Pinterest 12:00', 'Ingepland'],
    ['2026-11-30', 'Magnesium Complex', 'Facebook en Instagram 11:21, Pinterest 12:00', 'Ingepland']
  ];
  const dateFormat = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const visits = bolFacts().find(([label]) => label.startsWith('Productbezoeken'));
  const rows = posts.map(([date, product, channels, status]) => `<li><time datetime="${date}">${dateFormat.format(new Date(date + 'T00:00:00Z'))}</time><div><strong>${escapeHtml(product)}</strong><small>${escapeHtml(channels)}</small></div><span class="pill">${status}</span></li>`).join('');
  return `<section class="panel bol-promotion"><div class="panel-heading"><h2>ALUVIO op bol</h2><a class="small-link" href="#project-aluvio:bezoeken">Productcijfers ↗</a></div><div class="panel-body"><p class="muted">Sociale promotie met bol-links · stand 26 november 2026 · tijden CET</p><ul class="bol-promotion-list">${rows}</ul><p class="muted">${visits ? escapeHtml(visits[1]) + ' productbezoeken in de laatste beschikbare week. ' : ''}Bol meet bezoeken en verkopen per product. De bijdrage van deze posts is daarin niet uitgesplitst.</p></div></section>`;
}

function bolFacts() {
  const sales = snapshot.sources.bol?.data?.sales;
  if (!sales) return [];
  const facts = [];
  if (Number.isFinite(Number(sales.orders))) facts.push(['Bestellingen · historie', integer(sales.orders)]);
  if (Number.isFinite(Number(sales.units))) facts.push(['Artikelen · historie', integer(sales.units)]);
  const visits = snapshot.sources.bol?.data?.productVisits?.products;
  if (visits?.length) facts.push(['Productbezoeken · laatste week', integer(visits.reduce((total, product) => total + (product.weeks.at(-1)?.total || 0), 0)), '#project-aluvio:bezoeken']);
  if (sales.range?.start) facts.push(['Historie vanaf', new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(sales.range.start + 'T00:00:00Z'))]);
  return facts;
}
function factList(facts) {
  return facts.length ? `<dl class="metric-facts">${facts.map(([label, value, href]) => `<div><dt>${escapeHtml(label)}</dt><dd>${href ? `<a class="fact-link" href="${href}">${escapeHtml(value)} →</a>` : escapeHtml(value)}</dd></div>`).join('')}</dl>` : '';
}

// One card per app: new installs (last 7 report days) with Pro purchases in the detail line.
function appCards() {
  const apps = snapshot.sources.play?.data?.growth?.apps || {};
  const colors = { nas: 'purple', euro: 'orange', scan: 'teal', klus: 'green', woningonderhoud: 'blue' };
  return ['nas', 'euro', 'scan', 'klus', 'woningonderhoud'].filter(id => snapshot.projects.some(project => project.id === id)).map(id => {
    const rows = (apps[id]?.daily || []).filter(day => day.installs != null).slice(-7);
    const installs = rows.length ? integer(rows.reduce((sum, day) => sum + Number(day.installs || 0), 0)) : null;
    const pro = salesTotals(id);
    const proText = pro && !pro.partial && pro.units != null ? `Pro-aankopen ${integer(pro.units)}` : '';
    const until = rows.length ? 't/m ' + new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(rows.at(-1).date + 'T00:00:00Z')) : '';
    const detail = rows.length ? `${proText ? proText + ' · ' : ''}installaties ${until}` : (proText ? proText + ' · ' : '') + 'Nog geen installatierapport';
    const appIcons = { nas: 'appNas', euro: 'appEuro', scan: 'appScan', klus: 'appKlus', woningonderhoud: 'appHome' };
    return metric(projectName(id), installs, rows.length ? 'Nieuwe installaties · 7 rapportdagen t/m ' + until.replace('t/m ', '') : 'Nog geen installatierapport', appIcons[id] || 'upload', (colors[id] || 'blue') + newClass(id), '#project-' + id, factList(appFacts(id)));
  }).join('') + appInstallSummaryCard(apps);
}

// Compact summary: new installs per app (last 7 report days), each row opens that app's project.
function appInstallSummaryCard(apps) {
  const rows = ['nas', 'euro', 'scan', 'klus', 'woningonderhoud'].filter(id => snapshot.projects.some(project => project.id === id)).map(id => {
    const days = (apps[id]?.daily || []).filter(day => day.installs != null).slice(-7);
    return { id, value: days.length ? days.reduce((sum, day) => sum + Number(day.installs || 0), 0) : null };
  });
  const known = rows.filter(row => row.value != null);
  const total = known.length ? integer(known.reduce((sum, row) => sum + row.value, 0)) : null;
  const list = `<ul class="metric-top metric-top-compact">${rows.map(row => `<li><a href="#project-${row.id}"><span>${escapeHtml(projectName(row.id))}</span><strong>${row.value == null ? '—' : escapeHtml(integer(row.value))}</strong></a></li>`).join('')}</ul>`;
  return metric('Installaties per app', total, '', 'upload', 'indigo compact-list', '', list);
}

// Offerte module (Slimster) on the websites: real GA4 lead events only, last 28 days incl. today.
const offerClicksSeenKey = 'project-control-offer-clicks-seen-v1';
let offerClicksSeen = {};
try { offerClicksSeen = JSON.parse(localStorage.getItem(offerClicksSeenKey) || '{}') || {}; } catch {}

function recentOfferClicks() {
  const sites = snapshot?.sources.google?.data?.sites || {};
  const cutoff = Date.now() - 2 * 86400000;
  const counts = {};
  for (const [site, data] of Object.entries(sites)) {
    for (const row of data.leads?.events || []) {
      if (row.event !== 'lead_cta_click' || !(Date.parse(row.date + 'T00:00:00Z') > cutoff)) continue;
      const key = JSON.stringify([site, row.date, row.path]);
      counts[key] = (counts[key] || 0) + Number(row.count);
    }
  }
  return counts;
}

function markOfferClicksSeen() {
  offerClicksSeen = recentOfferClicks();
  try { localStorage.setItem(offerClicksSeenKey, JSON.stringify(offerClicksSeen)); } catch {}
  document.querySelector('[data-card-link="#leads"].is-new')?.classList.remove('is-new');
}

function leadCard() {
  const sites = Object.entries(snapshot.sources.google?.data?.sites || {}).filter(([, site]) => site.leads);
  const events = sites.flatMap(([id, site]) => site.leads.events.map(row => ({ ...row, site: id })));
  const sum = name => events.filter(row => row.event === name).reduce((total, row) => total + row.count, 0);
  const clicks = events.filter(row => row.event === 'lead_cta_click');
  const last = clicks.map(row => row.date).sort().at(-1);
  const day = date => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));
  const facts = sites.length ? [['Offerteblok gezien', integer(sum('lead_cta_view'))], ['Formulier ingevuld', integer(sum('lead_form_start'))], ['Aanvraag verstuurd', integer(sum('lead_submit'))]] : [];
  const pages = Object.entries(clicks.reduce((map, row) => (map[row.path] = (map[row.path] || 0) + row.count, map), {})).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const list = pages.length ? `<ul class="metric-top overview-offer-top" aria-label="Meest aangeklikte offertes">${pages.map(([path, count]) => `<li><span>${escapeHtml(path.replace(/^\/|\/$/g, '').replaceAll('-', ' ') || 'Homepage')}</span><strong>${escapeHtml(integer(count))}</strong></li>`).join('')}</ul>` : '';
  const recent = Object.entries(recentOfferClicks()).some(([key, count]) => count > (offerClicksSeen[key] || 0));
  const detail = !sites.length ? 'Nog geen offertegegevens uit GA4' : last ? `28 dagen · laatste klik ${day(last)} · alleen met cookietoestemming` : '28 dagen · nog geen klik · alleen met cookietoestemming';
  return metric('Offerteklikken', sites.length ? integer(sum('lead_cta_click')) : null, detail, 'search', 'orange overview-offer-card' + (recent ? ' is-new' : ''), '#leads', factList(facts) + list);
}

// Changelog card: latest changes to websites and apps (own entries + Git commits), newest first.
function changesCard() {
  const rows = (snapshot.changes || []).slice(0, 6);
  const day = date => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z'));
  const list = rows.length ? `<ul class="changes-list">${rows.map(row => `<li><time>${escapeHtml(day(row.date))}</time><span class="changes-project">${escapeHtml(projectName(row.project))}</span><span class="changes-text">${row.type === 'promotie' ? '<b class="changes-promo">Promo</b> ' : ''}${escapeHtml(row.text)}</span>${row.kind === 'eigen' ? `<span class="changes-actions"><button class="changes-promo-toggle${row.type === 'promotie' ? ' on' : ''}" data-action="toggle-promo" data-id="${row.id}" data-promo="${row.type === 'promotie' ? '1' : '0'}" title="${row.type === 'promotie' ? 'Geen promotie meer' : 'Markeer als promotie'}" aria-label="${row.type === 'promotie' ? 'Promotie-markering weghalen' : 'Markeren als promotie'}" aria-pressed="${row.type === 'promotie'}">◆</button><button class="changes-delete" data-action="delete-change" data-id="${row.id}" aria-label="Wijziging verwijderen">×</button></span>` : '<small>Git</small>'}</li>`).join('')}</ul>` : '<p class="muted changes-empty">Nog geen wijzigingen. Voeg ze toe met de knop of via Telegram: /wijziging klus SEO-titels aangepast.</p>';
  return `<article class="metric changes-card"><div class="changes-head"><div class="metric-label">Wijzigingen websites &amp; apps</div><button class="button subtle changes-add" data-action="new-change">${icon('plus')} Wijziging</button></div>${list}</article>`;
}

function metricGroup(title, cards, extraClass = '') {
  return `<section class="metric-group ${extraClass}" aria-label="${escapeHtml(title)}"><h3 class="metric-group-title">${escapeHtml(title)}</h3><div class="metrics">${cards}</div></section>`;
}

function awinCard() {
  const source = snapshot.sources.awin;
  if (!source?.data && source?.status !== 'error') return '';
  const data = source.data;
  const totals = data?.totals?.EUR || { pending: 0, approved: 0, declined: 0, count: 0 };
  const euro = cents => money((cents || 0) / 100, 'EUR');
  const others = Object.keys(data?.totals || {}).filter(code => code !== 'EUR');
  const facts = data ? [['In afwachting', euro(totals.pending)], ['Goedgekeurd', euro(totals.approved)], ['Transacties', integer(totals.count)]] : [];
  const markets = ['DE', 'NL', 'BE', 'FR'];
  const clicks = data?.clicksByRegion;
  const total = markets.every(region => Number.isSafeInteger(clicks?.[region])) ? markets.reduce((sum, region) => sum + clicks[region], 0) : null;
  if (data) {
    facts.unshift(['Commissie', euro(totals.pending + totals.approved)]);
    for (const region of markets) facts.push(['Klikken · ' + region, clicks?.[region] == null ? '—' : integer(clicks[region])]);
  }
  const top = Object.entries(data?.advertisers || {}).sort((a, b) => b[1] - a[1])[0];
  const detail = data ? 'deze maand' + (top ? ' · beste: ' + top[0] : '') + (others.length ? ' · ook ' + others.join(', ') : '') : (source.error || 'Koppeling controleren');
  return metric('Awin · klikken', total == null ? null : integer(total), detail, 'appEuro', 'orange awin-on', '#connections', factList(facts));
}

function metaAdsCard() {
  const source = snapshot.sources.metaads;
  if (!source?.data && source?.status !== 'error') return '';
  const data = source.data;
  const period = data?.periods?.[String(salesDays)] || null;
  const label = salesDays === 'all' ? 'beschikbare historie' : salesDays + ' dagen';
  const euro = cents => money((cents || 0) / 100, data?.currency || 'EUR');
  const facts = period ? [['Weergaven', integer(period.impressions)], ['Linkklikken', integer(period.linkClicks)], ['Uitgegeven', euro(period.spend)]] : [];
  if (period && period.linkClicks > 0) facts.push(['Kosten per klik', euro(Math.round(period.spend / period.linkClicks))]);
  for (const campaign of (period?.campaigns || []).filter(item => item.reach > 0).slice(0, 2)) facts.push([campaign.name.slice(0, 26), integer(campaign.reach) + ' kijkers']);
  const detail = period ? label + ' · ' + (source.stale || source.status === 'error' ? 'Oudere meting · ' : '') + formatTime(source.success) : data ? 'Deze periode is niet beschikbaar' : (source.error || 'Koppeling controleren');
  return metric('Facebook-advertenties · kijkers', period ? integer(period.reach) : null, detail, 'users', 'blue ads-on', '#connections', factList(facts));
}

function bingClicks(source) {
  return Object.fromEntries(Object.entries(source?.data?.sites || {})
    .filter(([, site]) => Number.isFinite(site?.clicks))
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([id, site]) => [id, site.clicks]));
}
function bingClicksCard() {
  const counts = Object.values(bingClicks(snapshot.sources.bing));
  const changed = bingClicksChanged ? ' has-activity' : '';
  return metric('Bing · klikken', counts.length ? integer(counts.reduce((sum, count) => sum + count, 0)) : null, counts.length + ' websites' + (changed ? ' · gewijzigd' : ''), 'search', 'teal overview-bing-card' + changed, '#project-klus');
}

function shopifyOrdersCard() {
  const dailyOrders = snapshot.sources.shopify?.data?.dailyOrders;
  return metric('Shopify · bestellingen', dailyOrders ? integer(Object.values(dailyOrders).reduce((sum, count) => sum + Number(count || 0), 0)) : null, '28 dagen', 'shopify', 'orange' + newClass('shopify'), '#project-aluvio');
}

function freelanceRepliesCard() {
  const mailbox = mailOverview?.accounts?.find(account => account.id === 'martnl-info');
  const platforms = [
    ['Upwork', 'upwork.com', 'https://www.upwork.com/ab/messages/'],
    ['Freelancer.com', 'freelancer.com', 'https://www.freelancer.com/messages/'],
    ['Contra', 'contra.com', 'https://contra.com/']
  ];
  const replySubject = /\b(new message|sent you a message|replied|new reply|new response|responded|new proposal|new invitation|nieuw bericht|nieuwe reactie|heeft gereageerd|nieuwe uitnodiging)\b/i;
  const rows = platforms.map(([name, domain, url]) => {
    const count = mailbox?.enabled && mailbox.configured && mailbox.checked ? freelanceMail?.messages?.filter(message => {
      const sender = String(message.from || '').trim().match(/@([a-z0-9.-]+)>?$/i)?.[1]?.toLowerCase();
      return message.unread && (sender === domain || sender?.endsWith('.' + domain)) && replySubject.test(message.subject);
    }).length : null;
    return `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a><strong>${count == null ? '—' : integer(count)}</strong></li>`;
  }).join('');
  const detail = !mailOverview ? 'Mailboxstatus niet beschikbaar' : !mailbox?.configured || !mailbox.enabled ? 'Mailbox nog niet gekoppeld' : !mailbox.checked ? 'Wacht op de eerste mailcontrole' : !freelanceMail ? 'Mailmeldingen konden niet worden geladen' : 'Ongelezen berichtmeldingen uit recente mail';
  const activity = snapshot.notifications?.some(item => item.type === 'freelance');
  return `<section class="panel overview-freelance-card${activity ? ' has-activity' : ''}"><div class="panel-heading"><div><h2>Freelance-reacties</h2><small>info@martnl.nl</small></div><a class="small-link" href="/mail">Inbox ↗</a></div><div class="panel-body"><ul class="metric-top">${rows}</ul><p class="muted">${detail}</p></div></section>`;
}

function overviewSocialAndMail() {
  const period = snapshot.socialGrowth?.periods?.[String(salesDays)] || null;
  const profiles = [{ title: 'Klusrekentools', key: 'klusrekentools' }, { title: 'Aluvio.store', key: 'aluvioStore' }, { title: 'Martnl Apps', key: 'martnlApps' }];
  const periodLabel = salesDays === 'all' ? 'beschikbare historie' : salesDays + ' dagen';
  const socialCards = profiles.map(({ title, key }) => {
    const instagram = snapshot.sources.meta?.data?.accounts?.[key]?.instagram;
    const change = period?.[key];
    const followerDelta = change?.followers == null ? 'Nog geen vergelijkingsmeting' : `${change.followers > 0 ? '+' : ''}${integer(change.followers)} in ${periodLabel}`;
    const likeDelta = change?.likes == null ? 'Nog geen vergelijkingsmeting' : `${change.likes > 0 ? '+' : ''}${integer(change.likes)} in ${periodLabel}`;
    const link = key === 'martnlApps' ? '#growth' : key === 'aluvioStore' ? '#project-aluvio' : '#project-klus';
    const linkLabel = key === 'martnlApps' ? 'Groei' : 'Project';
    const facebook = snapshot.sources.meta?.data?.accounts?.[key]?.facebook;
    const facebookCard = `<article class="panel social-growth-card social-facebook" data-card-link="${link}" tabindex="0"><div class="panel-heading"><div><span class="sales-channel">FACEBOOK</span><h2>${escapeHtml(title)}</h2></div><a class="small-link" href="${link}">${linkLabel} ↗</a></div><div class="panel-body social-growth-stats"><div><span>Volgers nu</span><strong>${facebook?.followers == null ? '—' : integer(facebook.followers)}</strong><small>${facebook?.profileError ? 'Pagina niet bereikbaar' : facebook?.id ? 'Facebook-pagina' : 'Meta-toegang nodig'}</small></div></div></article>`;
    return `<article class="panel social-growth-card social-instagram" data-card-link="${link}" tabindex="0"><div class="panel-heading"><div><span class="sales-channel">INSTAGRAM</span><h2>${escapeHtml(title)}</h2></div><a class="small-link" href="${link}">${linkLabel} ↗</a></div><div class="panel-body social-growth-stats"><div><span>Volgers nu</span><strong>${instagram?.followers == null ? '—' : integer(instagram.followers)}</strong><small>${escapeHtml(followerDelta)}</small></div><div><span>Likes op recente Reels</span><strong>${change?.likes == null ? '—' : escapeHtml(likeDelta)}</strong><small>${change?.likes == null ? 'Vergelijking bouwt op via Meta-metingen' : `${integer(change.reelsCompared || 0)} Reels vergeleken`}</small></div></div></article>` + facebookCard;
  }).join('');
  const mastodon = snapshot.sources.mastodon?.data;
  const posts = mastodon?.posts || [];
  const mastodonCard = `<article class="panel social-growth-card" data-card-link="#growth" tabindex="0"><div class="panel-heading"><div><span class="sales-channel">MASTODON</span><h2>Martnl Apps</h2></div><a class="small-link" href="#growth">Groei ↗</a></div><div class="panel-body social-growth-stats"><div><span>Volgers</span><strong>${mastodon?.followers == null ? '—' : integer(mastodon.followers)}</strong></div><div><span>Recente berichten</span><strong>${mastodon ? integer(posts.length) : '—'}</strong><small>${posts[0] ? 'Laatste: ' + escapeHtml(formatTime(posts[0].date)) : 'Nog geen berichten opgehaald'}</small></div></div></article>`;
  const mailboxes = (mailOverview?.accounts || []).filter(account => account.enabled && account.configured);
  const checked = mailboxes.filter(account => account.checked && account.counts && Number.isFinite(Number(account.counts.unread)));
  const unread = checked.reduce((sum, account) => sum + Number(account.counts.unread), 0);
  const mailStatus = !mailboxes.length ? 'Geen mailboxen gekoppeld' : checked.length === mailboxes.length ? `${integer(unread)} ongelezen berichten` : 'Mailcontrole nog niet compleet';
  const checkedAt = checked.map(account => account.checked).sort().at(-1);
  const mailDetail = mailboxes.length ? `${mailboxes.length} zakelijke mailboxen${checkedAt ? ` · gecontroleerd ${formatTime(checkedAt)}` : ''}` : 'Mailboxen instellen en berichten aan projecten koppelen';
  return `<section class="overview-social-mail" aria-label="Sociale groei en e-mail"><div class="section-heading"><div><h2>Sociale groei en e-mail</h2><p>Volgers en veranderingen in Reel-likes · ${periodLabel}</p></div></div><div class="social-growth-grid">${socialCards}${mastodonCard}<a class="panel overview-email-card" href="/mail"><div class="panel-heading"><div><span class="sales-channel">PROJECTMAIL</span><h2>E-mail</h2></div><span aria-hidden="true">↗</span></div><div class="panel-body"><strong>${escapeHtml(mailStatus)}</strong><small>${escapeHtml(mailDetail)}</small></div><div class="panel-footer">Inbox openen · berichten aan projecten koppelen</div></a></div></section>`;
}

function growthMetric(title, current, previous) {
  let change = 'Vorige periode ontbreekt';
  const difference = current != null && previous != null ? current - previous : null;
  if (difference != null) {
    if (previous === 0) change = current === 0 ? 'Gelijk aan vorige periode' : '+' + integer(current) + ' · vorige periode 0';
    else change = (difference > 0 ? '+' : '') + integer(difference) + ' · ' + new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1, signDisplay: 'always' }).format(difference / previous * 100) + '%';
  }
  return `<div class="growth-metric"><span>${escapeHtml(title)}</span><strong>${current == null ? '—' : integer(current)}</strong><small class="${difference > 0 ? 'growth-up' : difference < 0 ? 'growth-down' : ''}">${current == null ? 'Nog geen meting' : escapeHtml(change)}</small></div>`;
}

function growthChart(rows, label, selectionKey, unitLabel) {
  if (!rows.length) return '<div class="growth-chart-empty">Nog geen daggegevens beschikbaar</div>';
  const maximum = Math.max(...rows.map(row => row.value), 1);
  const x = index => 30 + index * 340 / Math.max(rows.length - 1, 1);
  const y = value => 114 - value / maximum * 85;
  const points = rows.map((row, index) => `${x(index)},${y(row.value)}`).join(' ');
  const selected = rows.find(row => row.date === growthSelections[selectionKey]);
  const labelOf = row => row.label || row.date;
  const detailOf = row => row.detail || labelOf(row);
  return `<figure class="growth-figure"><figcaption>${escapeHtml(label)} · tik of klik op een punt voor details</figcaption><svg viewBox="0 0 400 150" aria-label="${escapeHtml(label)}"><line x1="30" y1="114" x2="370" y2="114" class="sales-gridline"/><line x1="30" y1="29" x2="370" y2="29" class="sales-gridline"/><text x="23" y="32" text-anchor="end">${integer(maximum)}</text><text x="23" y="117" text-anchor="end">0</text><polyline points="${points}" class="sales-line" fill="none"/>${rows.map((row, index) => `<circle cx="${x(index)}" cy="${y(row.value)}" r="11" class="growth-hit chart-hit ${growthSelections[selectionKey] === row.date ? 'selected' : ''}" data-action="growth-day" data-id="${escapeHtml(selectionKey)}" data-day="${row.date}" role="button" tabindex="0" aria-label="${escapeHtml(detailOf(row))}: ${integer(row.value)} ${escapeHtml(unitLabel)}"><title>${escapeHtml(detailOf(row))} · ${integer(row.value)} ${escapeHtml(unitLabel)}</title></circle><circle cx="${x(index)}" cy="${y(row.value)}" r="${growthSelections[selectionKey] === row.date ? 5 : 3.5}" class="sales-point ${growthSelections[selectionKey] === row.date ? 'selected' : ''}" pointer-events="none"/>`).join('')}<text x="30" y="140">${escapeHtml(labelOf(rows[0]))}</text><text x="370" y="140" text-anchor="end">${escapeHtml(labelOf(rows.at(-1)))}</text></svg></figure>${selected ? `<div class="chart-selection"><strong>${escapeHtml(detailOf(selected))}</strong><span>${integer(selected.value)} ${escapeHtml(unitLabel)}</span></div>` : ''}`;
}

// Key figures for the chosen period. 28 days uses the server's own totals (GA4 users are unique there);
// other periods sum the daily rows, with the previous equal window when the history covers it.
function trafficFigure(site, kind, field, period) {
  const data = site?.[kind];
  if (!data) return [null, null];
  if (period === 28) return [data[field] ?? null, data.previous?.[field] ?? null];
  const daily = kind === 'search' ? (data.history || data.daily || []) : (data.daily || []);
  if (!daily.length) return [null, null];
  const sum = (from, to) => daily.reduce((total, row) => row.date >= from && row.date <= to ? total + Number(row[field] || 0) : total, 0);
  const end = daily.at(-1).date;
  if (period === 'all') return [sum(daily[0].date, end), null];
  const day = offset => new Date(Date.parse(end + 'T00:00:00Z') - offset * 86400000).toISOString().slice(0, 10);
  const start = day(Number(period) - 1);
  const previousStart = day(2 * Number(period) - 1);
  return [sum(start, end), previousStart >= daily[0].date ? sum(previousStart, day(Number(period))) : null];
}

function trafficBoard() {
  const source = snapshot.sources.google;
  const targets = [{ id: 'klus', domain: 'klusrekentools.nl', name: 'Nederland' }, { id: 'klus-klusrekentools.be', domain: 'klusrekentools.be', name: 'Vlaanderen' }, { id: 'klus-heimwerkrechner.de', domain: 'heimwerkrechner.de', name: 'Duitsland' }, { id: 'klus-calcubati.fr', domain: 'calcubati.fr', name: 'Frankrijk' }];
  const cards = targets.map(target => {
    const site = source?.data?.sites?.[target.id] || {};
    const measure = trafficMeasures[target.id] || 'clicks';
    const data = measure === 'visitors' ? site.analytics : site.search;
    const title = { clicks: 'Google-klikken', impressions: 'Google-vertoningen', visitors: 'Actieve gebruikers' }[measure];
    const daily = measure === 'visitors' ? (data?.daily || []) : (data?.history || data?.daily || []);
    const rows = [];
    const period = trafficPeriods[target.id] || 28;
    const granularity = trafficGranularities[target.id] || 'day';
    const range = data?.historyRange || data?.range;
    if (range && daily.length) {
      const availableStart = daily[0].date;
      const end = daily.at(-1).date;
      const requestedStart = period === 'all' ? availableStart : new Date(Date.parse(end + 'T00:00:00Z') - (Number(period) - 1) * 86400000).toISOString().slice(0, 10);
      const start = requestedStart < availableStart ? availableStart : requestedStart;
      for (const date = new Date(start + 'T00:00:00Z'); date.toISOString().slice(0, 10) <= end; date.setUTCDate(date.getUTCDate() + 1)) {
        const day = date.toISOString().slice(0, 10);
        rows.push({ date: day, value: Number(daily.find(row => row.date === day)?.[measure] || 0) });
      }
    }
    if (granularity === 'week') {
      const weeks = new Map();
      for (const row of rows) {
        const date = new Date(row.date + 'T00:00:00Z'); date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
        const start = date.toISOString().slice(0, 10);
        const end = new Date(date); end.setUTCDate(end.getUTCDate() + 6);
        const key = start;
        const endKey = end.toISOString().slice(0, 10);
        const formatDate = value => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(value);
        const week = weeks.get(key) || { date: key, end: endKey, label: new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(date), detail: `${formatDate(date)} t/m ${formatDate(end)}`, value: 0 };
        week.value += row.value; weeks.set(key, week);
      }
      rows.splice(0, rows.length, ...weeks.values());
    }
    const periodControls = `<div class="growth-chart-controls"><div class="segmented" aria-label="Meetperiode">${[[7, '7 dagen'], [28, '28 dagen'], [90, '90 dagen'], [365, '12 maanden'], ['all', 'Alles']].map(([value, label]) => `<button data-action="traffic-period" data-id="${target.id}" data-value="${value}" aria-pressed="${String(period) === String(value)}">${label}</button>`).join('')}</div><div class="segmented" aria-label="Tijdseenheid">${[['day', 'Per dag'], ['week', 'Per week']].map(([value, label]) => `<button data-action="traffic-granularity" data-id="${target.id}" data-value="${value}" aria-pressed="${granularity === value}">${label}</button>`).join('')}</div></div>`;
    return `<article class="panel growth-panel" data-project="klus"><header><div><span>${target.name}</span><h3>${target.domain}</h3></div><span class="pill ${site.search || site.analytics ? source?.stale || source?.status === 'error' ? 'warning' : 'success' : 'warning'}">${site.search || site.analytics ? source?.stale || source?.status === 'error' ? 'Oudere meting' : 'Gegevens ontvangen' : 'Toegang nodig'}</span></header><div class="growth-metrics">${growthMetric('Klikken', ...trafficFigure(site, 'search', 'clicks', period))}${growthMetric('Vertoningen', ...trafficFigure(site, 'search', 'impressions', period))}${growthMetric(period === 28 ? 'Actieve gebruikers' : 'Actieve gebruikers (som per dag)', ...trafficFigure(site, 'analytics', 'visitors', period))}</div><div class="segmented">${[['clicks', 'Klikken'], ['impressions', 'Vertoningen'], ['visitors', 'Gebruikers']].map(([key, title]) => `<button data-action="traffic-measure" data-id="${target.id}" data-value="${key}" aria-pressed="${measure === key}">${title}</button>`).join('')}</div>${periodControls}${growthChart(rows, title + (granularity === 'day' ? ' per dag' : ' per week'), 'traffic-' + target.id, title.toLowerCase())}<footer>${site.searchError ? `<span class="integration-error">${escapeHtml(site.searchError)}</span><br>` : ''}${data?.range ? `${data.range.start} t/m ${data.range.end}<br>${data.previous ? 'Kerncijfers vergelijken ' + data.previous.range.start + ' t/m ' + data.previous.range.end : 'Vergelijking nog niet beschikbaar'}` : measure === 'visitors' ? 'GA4-property en leesrechten voor deze website instellen.' : escapeHtml(site.searchError || 'Search Console-property en leesrechten voor deze website instellen.')}<br>${data ? escapeHtml(data.basis || '') : ''}</footer></article>`;
  }).join('');
  return `<div class="section-heading"><div><h2>Klusrekentools · verkeer per website</h2><p>De grafiek is per dag of week instelbaar; kerncijfers volgen de gekozen periode en vergelijken met de periode ervoor.</p></div><button class="button subtle" data-action="configure" data-id="google">Google instellen</button></div><section class="growth-board traffic-sites">${cards}</section>`;
}

function mastodonGrowthBoard() {
  const source = snapshot.sources.mastodon;
  const data = source?.data;
  const rows = (data?.posts || []).map(post => `<tr><td>${escapeHtml(formatTime(post.date))}</td><td><a href="${escapeHtml(post.url)}" target="_blank" rel="noopener noreferrer">Bericht openen</a></td><td>${integer(post.likes)}</td><td>${integer(post.boosts)}</td><td>${integer(post.replies)}</td></tr>`).join('');
  return `<article class="panel growth-panel"><header><div><span>Mastodon</span><h3>@martnl@mastodon.social</h3></div></header><div class="growth-metrics"><div class="growth-metric"><span>Volgers</span><strong>${data?.followers == null ? '—' : integer(data.followers)}</strong></div></div><div class="affiliate-table-scroll"><table><thead><tr><th>Gepubliceerd</th><th>Bericht</th><th>Likes</th><th>Boosts</th><th>Reacties</th></tr></thead><tbody>${rows || '<tr><td colspan="5">Nog geen openbare berichten opgehaald.</td></tr>'}</tbody></table></div><footer>${escapeHtml(source?.error || (source?.success ? 'Opgehaald ' + formatTime(source.success) : 'Wacht op de eerste meting.'))}</footer></article>`;
}

function metaGrowthBoard() {
  const source = snapshot.sources.meta;
  const portfolios = [
    ['Klusrekentools', 'klusrekentools'],
    ['Aluvio.store', 'aluvioStore'],
    ['Martnl Apps', 'martnlApps']
  ];
  const groups = portfolios.map(([name, key]) => {
    const account = source?.data?.accounts?.[key] || {};
    const page = account.facebook || {};
    const insights = page.insights || {};
    const daily = insights.daily || [];
    const lastDate = daily.at(-1)?.date;
    const since = lastDate ? new Date(Date.parse(lastDate + 'T00:00:00Z') - 27 * 86400000).toISOString().slice(0, 10) : null;
    const recent = daily.filter(row => !since || row.date >= since);
    const pageViews = recent.filter(row => row.views != null);
    const latestViewers = [...(insights.uniqueViewers || [])].at(-1);
    const viewsTotal = pageViews.length ? pageViews.reduce((sum, row) => sum + Number(row.views), 0) : null;
    const pageErrors = [page.profileError, ...Object.values(insights.errors || {})].filter(Boolean);
    const pageStatus = pageErrors.length ? 'Inzichten niet volledig' : page.id ? source?.stale ? 'Oudere meting' : 'Gegevens ontvangen' : 'Toegang nodig';
    const pageState = pageErrors.length || !page.id ? 'warning' : source?.stale ? 'warning' : 'success';
    const facebookCard = `<article class="panel growth-panel"><header><div><span>Facebookpagina</span><h3>${escapeHtml(page.name || name)}</h3></div><span class="pill ${pageState}">${pageStatus}</span></header><div class="growth-metrics"><div class="growth-metric"><span>Unieke mediakijkers · laatste dag</span><strong>${latestViewers?.value == null ? '—' : integer(latestViewers.value)}</strong><small>${latestViewers?.date ? 'Per ' + latestViewers.date : 'Geen API-meting'}</small></div><div class="growth-metric"><span>Mediaweergaven · laatste 28 dagen</span><strong>${viewsTotal == null ? '—' : integer(viewsTotal)}</strong><small>Dagtotalen van de beschikbare metingen</small></div><div class="growth-metric"><span>Volgers</span><strong>${page.followers == null ? '—' : integer(page.followers)}</strong><small>Huidige profielstand</small></div></div>${growthChart(pageViews.map(row => ({ date: row.date, value: Number(row.views) })), 'Facebook-mediaweergaven per dag', 'meta-page-' + key, 'weergaven')}<footer>${pageErrors.map(error => `<span class="integration-error">${escapeHtml(error)}</span>`).join('<br>') || (page.id ? 'Unieke mediakijkers is Meta’s huidige vervangende maat voor oud Pagina-bereik; de definities zijn niet identiek.' : 'Meta-app, Facebook-pagina-ID en Insights-rechten instellen.')} ${page.id ? '· Opgehaald ' + formatTime(source?.success) : ''}</footer></article>`;
    const instagram = account.instagram || {};
    const reels = instagram.reels || [];
    const reelsViews = reels.filter(reel => reel.views != null).reduce((sum, reel) => sum + Number(reel.views), 0);
    const reelsViewCount = reels.filter(reel => reel.views != null).length;
    const reelRows = reels.map(reel => `<tr><td>${escapeHtml(reel.timestamp ? reel.timestamp.slice(0, 10) : '—')}</td><td>${escapeHtml(reel.caption || 'Reel')}</td><td>${reel.views == null ? '—' : integer(reel.views)}</td><td>${reel.reach == null ? '—' : integer(reel.reach)}</td><td>${reel.likes == null ? '—' : integer(reel.likes)} / ${reel.comments == null ? '—' : integer(reel.comments)}</td></tr>`).join('');
    const instagramErrors = [...new Set([instagram.errors?.link, instagram.errors?.profile, instagram.errors?.reels].filter(Boolean).map(error => /Unsupported get request|missing permissions|OAuthException/i.test(error) ? 'De Instagram SUAT kan dit profiel niet openen. Controleer of dit account als bedrijfsasset aan de Unified Login-configuratie is toegevoegd en of de app Insights-rechten heeft.' : error))];
    const reelErrors = reels.filter(reel => reel.insightsError || reel.views == null || reel.reach == null).length;
    const reelErrorMessages = [...new Set(reels.map(reel => reel.insightsError).filter(Boolean))];
    const instagramStatus = instagramErrors.length || reelErrors ? 'Inzichten niet volledig' : instagram.id ? source?.stale ? 'Oudere meting' : 'Gegevens ontvangen' : 'Toegang nodig';
    const instagramState = instagramErrors.length || reelErrors || !instagram.id ? 'warning' : source?.stale ? 'warning' : 'success';
    const instagramCard = `<article class="panel growth-panel"><header><div><span>Instagram-profiel</span><h3>${escapeHtml(instagram.username || name)}</h3></div><span class="pill ${instagramState}">${instagramStatus}</span></header><div class="growth-metrics"><div class="growth-metric"><span>Reels-weergaven · ${reelsViewCount} recente Reels</span><strong>${reelsViewCount ? integer(reelsViews) : '—'}</strong><small>Som van losse Reel-weergaven; geen uniek bereik</small></div><div class="growth-metric"><span>Volgers</span><strong>${instagram.followers == null ? '—' : integer(instagram.followers)}</strong><small>Huidige profielstand</small></div></div><div class="affiliate-table-scroll"><table><thead><tr><th>Datum</th><th>Reel</th><th>Weergaven</th><th>Accounts bereikt</th><th>Likes / reacties</th></tr></thead><tbody>${reelRows || '<tr><td colspan="5">Nog geen Reel-statistieken ontvangen.</td></tr>'}</tbody></table></div><footer>${instagramErrors.map(error => `<span class="integration-error">${escapeHtml(error)}</span>`).join('<br>') || 'Per Reel getoond; bereik is niet opgeteld omdat dezelfde persoon meerdere Reels kan bekijken.'}${reelErrors ? `<br>Voor ${reelErrors} Reel(s) gaf Meta geen volledig inzicht terug.` : ''}${reelErrorMessages.map(error => `<br><span class="integration-error">${escapeHtml(error)}</span>`).join('')}${instagram.id ? ' · Opgehaald ' + formatTime(source?.success) : ' · Meta-app, professioneel Instagram-profiel-ID en Insights-rechten instellen.'}</footer></article>`;
    return `<div class="section-heading"><div><h2>${name}</h2></div></div><section class="growth-board">${facebookCard}${instagramCard}</section>`;
  }).join('');
  return `<div class="section-heading"><div><h2>Meta-statistieken</h2><p>Facebook unieke mediakijkers en dagelijkse weergaven; Instagram Reels-weergaven, bereikt accountbereik en interacties per Reel. Geen aantallen worden over Reels opgeteld tot uniek bereik.</p></div><button class="button subtle" data-action="configure" data-id="meta">Meta instellen</button></div>${groups}`;
}

function bingGrowthBoard() {
  const source = snapshot.sources.bing;
  const data = source?.data;
  const sites = data?.sites || (data?.siteUrl ? { klus: { ...data, status: 'connected' } } : {});
  const targets = snapshot.projects.flatMap(project => (project.websites || (project.url ? [project] : [])).map(site => ({ ...site, id: site.url === project.url ? project.id : project.id + '-' + site.domain })));
  for (const [id, site] of Object.entries(sites)) if (!targets.some(target => target.id === id)) targets.push({ id, domain: site.domain, url: site.siteUrl });
  const cards = targets.map(target => {
    const site = sites[target.id];
    const key = 'bing-' + target.id;
    const measure = trafficMeasures[key] || 'clicks';
    const period = trafficPeriods[key] || 90;
    const available = site?.daily || [];
    const latest = available.at(-1)?.date;
    const earliest = period === 'all' || !latest ? null : new Date(Date.parse(latest + 'T00:00:00Z') - (Number(period) - 1) * 86400000).toISOString().slice(0, 10);
    const selected = available.filter(row => !earliest || row.date >= earliest);
    const rows = selected.map(row => ({ date: row.date, value: Number(row[measure]) }));
    const total = field => selected.length ? selected.reduce((sum, row) => sum + Number(row[field]), 0) : null;
    const status = site?.status === 'connected' ? 'Gegevens ontvangen' : site?.status === 'preparing' ? 'Bing bereidt gegevens voor' : site?.status === 'unverified' ? 'Verificatie nodig' : site?.status === 'error' ? 'Ophalen mislukt' : 'Koppeling nodig';
    const controls = `<div class="segmented">${[['clicks', 'Klikken'], ['impressions', 'Vertoningen']].map(([field, title]) => `<button data-action="traffic-measure" data-id="${key}" data-value="${field}" aria-pressed="${measure === field}">${title}</button>`).join('')}</div><div class="growth-chart-controls"><div class="segmented" aria-label="Bing-periode">${[[28, '28 d'], [90, '90 d'], [180, '6 m'], ['all', 'Alles']].map(([value, label]) => `<button data-action="traffic-period" data-id="${key}" data-value="${value}" aria-pressed="${String(period) === String(value)}">${label}</button>`).join('')}</div></div>`;
    return `<article class="panel growth-panel" data-project="${target.id}"><header><div><span>BING · ZOEKPRESTATIES</span><h3>${escapeHtml(target.domain)}</h3></div><span class="pill ${site?.status === 'connected' ? 'success' : 'warning'}">${source?.stale && site?.status === 'connected' ? 'Oudere meting' : status}</span></header><div class="growth-metrics">${growthMetric('Klikken', total('clicks'), null)}${growthMetric('Vertoningen', total('impressions'), null)}</div>${controls}${growthChart(rows, (measure === 'clicks' ? 'Klikken' : 'Vertoningen') + ' per dag', key, measure === 'clicks' ? 'klikken' : 'vertoningen')}<footer>${site?.range ? escapeHtml(site.range.start + ' t/m ' + site.range.end) + '<br>' : ''}${escapeHtml(site?.siteUrl || target.url)}<br>${escapeHtml(site?.error || source?.error || site?.basis || 'Dezelfde Bing-accountkoppeling wordt voor alle websites gebruikt.')}</footer></article>`;
  }).join('');
  return `<div class="section-heading"><div><h2>Bing Webmaster · alle websites</h2><p>Klikken en vertoningen per website. Websites zonder rapportgegevens blijven apart zichtbaar.</p></div><button class="button subtle" data-action="configure" data-id="bing">Bing instellen</button></div><section class="growth-board">${cards}</section>`;
}

function appGrowthBoard(customizable = false) {
  const appIds = ['nas', 'euro', 'scan', 'klus', 'woningonderhoud'].filter(id => snapshot.projects.some(project => project.id === id));
  const orderedAppIds = [...appIds].sort((a, b) => (appWidgetPrefs[a]?.order ?? appIds.indexOf(a)) - (appWidgetPrefs[b]?.order ?? appIds.indexOf(b)));
  const appNames = Object.fromEntries(appIds.map(id => [id, projectName(id)]));
  const cards = orderedAppIds.map(id => {
    const app = snapshot.sources.play?.data?.growth?.apps?.[id];
    const extraMetrics = snapshot.sources.play?.data?.metrics?.[id] || {};
    const daily = app?.daily || [];
    const imported = snapshot.playUsage?.[id] || {};
    const mauSeries = imported.monthlyActiveUsers?.daily || [];
    const dauSeries = imported.dailyActiveUsers?.daily || [];
    const importedDevices = imported.activeDevices?.daily || [];
    const bucketDevices = daily.filter(day => day.activeDevices != null).map(day => ({ date: day.date, value: Number(day.activeDevices) }));
    const latest = daily.at(-1)?.date;
    const currentStart = latest ? new Date(Date.parse(latest + 'T00:00:00Z') - 6 * 86400000).toISOString().slice(0, 10) : '';
    const previousStart = latest ? new Date(Date.parse(latest + 'T00:00:00Z') - 13 * 86400000).toISOString().slice(0, 10) : '';
    const current = daily.filter(day => day.date >= currentStart);
    const previous = daily.filter(day => day.date >= previousStart && day.date < currentStart);
    const sum = (rows, key) => rows.reduce((sum, row) => sum + row[key], 0);
    const currentDeviceRows = daily.filter(day => day.currentDevices != null).map(day => ({ date: day.date, value: Number(day.currentDevices) }));
    const activeDeviceRows = bucketDevices.length ? bucketDevices : importedDevices;
    const totalInstallRows = daily.filter(day => day.totalDeviceInstalls != null).map(day => ({ date: day.date, value: day.totalDeviceInstalls }));
    const metricRows = {
      ...(totalInstallRows.length ? { totalInstalls: totalInstallRows } : {}),
      installs: daily.map(day => ({ date: day.date, value: Number(day.installs || 0) })),
      dailyActiveUsers: dauSeries,
      monthlyActiveUsers: mauSeries,
      ...(currentDeviceRows.length ? { currentDevices: currentDeviceRows } : {}),
      ...(activeDeviceRows.length ? { activeDevices: activeDeviceRows } : {})
    };
    const metricNames = { ...(totalInstallRows.length ? { totalInstalls: 'Totaal aantal installaties' } : {}), installs: 'Nieuwe gebruikersinstallaties', dailyActiveUsers: 'Dagelijks actieve gebruikers', monthlyActiveUsers: 'Maandelijks actieve gebruikers', ...(currentDeviceRows.length ? { currentDevices: 'Huidige apparaatinstallaties' } : {}), ...(activeDeviceRows.length ? { activeDevices: 'Installaties op actieve apparaten' } : {}) };
    const chartMetric = Object.hasOwn(metricRows, appGrowthMeasure) ? appGrowthMeasure : 'installs';
    const chartData = metricRows[chartMetric];
    const rows = chartData.slice(appGrowthPeriod === 'all' ? 0 : -Number(appGrowthPeriod)).map(day => ({ date: day.date, value: Number(day.value || 0) }));
    const totalEnd = totalInstallRows.at(-1);
    const totalStartDate = totalEnd ? new Date(Date.parse(totalEnd.date + 'T00:00:00Z') - 28 * 86400000).toISOString().slice(0, 10) : '';
    const totalBaseline = [...totalInstallRows].reverse().find(day => day.date <= totalStartDate);
    const totalAdded = totalBaseline && totalEnd ? totalEnd.value - totalBaseline.value : null;
    const latestSnapshot = [...daily].reverse().find(day => day.currentDevices != null || day.currentUsers != null || day.totalUsers != null || day.activeDevices != null);
    const latestMau = mauSeries.at(-1);
    const latestDau = dauSeries.at(-1);
    const latestDevices = bucketDevices.at(-1)?.value ?? importedDevices.at(-1)?.value;
    const hasCurrentDeviceCount = latestSnapshot?.currentDevices != null;
    const deviceInstallCount = hasCurrentDeviceCount ? latestSnapshot.currentDevices : latestDevices;
    const deviceInstallTitle = hasCurrentDeviceCount ? 'Huidige apparaatinstallaties' : 'Installaties op actieve apparaten';
    const ratings = extraMetrics.ratings || [];
    const latestRating = [...ratings].reverse().find(row => row.totalAverage != null)?.totalAverage;
    const storeRows = extraMetrics.storePerformance || [];
    const storeEnd = storeRows.at(-1)?.date;
    const storeStart = storeEnd ? new Date(Date.parse(storeEnd + 'T00:00:00Z') - 27 * 86400000).toISOString().slice(0, 10) : '';
    const storePeriod = storeRows.filter(row => row.date >= storeStart && row.date <= storeEnd);
    const storeVisitors = storePeriod.length ? sum(storePeriod, 'visitors') : null;
    const storeAcquisitions = storePeriod.length ? sum(storePeriod, 'acquisitions') : null;
    const storeConversion = storeVisitors ? storeAcquisitions / storeVisitors * 100 : null;
    const measurementDays = Math.max(daily.length, mauSeries.length, dauSeries.length, currentDeviceRows.length, importedDevices.length);
    const noData = !daily.length;
    const chartMeasures = `<div class="segmented" aria-label="Appgrafiekmetric">${Object.entries(metricNames).map(([key, label]) => `<button data-action="app-growth-measure" data-value="${key}" aria-pressed="${chartMetric === key}">${label}</button>`).join('')}</div>`;
    const importedUsageAt = [imported.monthlyActiveUsers?.importedAt, imported.dailyActiveUsers?.importedAt].filter(Boolean).sort().at(-1);
    const sourceNote = importedUsageAt ? `DAU/MAU-export bijgewerkt ${formatTime(importedUsageAt)}. ` : snapshot.sources.play?.success ? `Play-bucket automatisch bijgewerkt ${formatTime(snapshot.sources.play.success)}. ` : 'Play-bucket wordt automatisch bijgewerkt. ';
    const extraMetric = (title, value, note) => `<div class="growth-metric"><span>${escapeHtml(title)}</span><strong>${value == null ? '—' : escapeHtml(value)}</strong><small>${escapeHtml(note)}</small></div>`;
    const prefs = appWidgetPrefs[id] || { size: 'small' };
    const editorTools = customizable && appWidgetEditMode ? `<div class="app-widget-tools" aria-label="Indeling ${escapeHtml(projectName(id))}"><button class="button subtle app-widget-drag" draggable="true" data-drag-handle="${id}" aria-label="Sleep ${escapeHtml(projectName(id))} naar een andere plek">⠿ <span>Sleep</span></button><button class="button subtle app-widget-move" data-action="app-widget-move" data-id="${id}" data-direction="-1" aria-label="Verplaats ${escapeHtml(projectName(id))} omhoog">↑ <span>Omhoog</span></button><button class="button subtle app-widget-move" data-action="app-widget-move" data-id="${id}" data-direction="1" aria-label="Verplaats ${escapeHtml(projectName(id))} omlaag">↓ <span>Omlaag</span></button><div class="segmented" aria-label="Blokgrootte ${escapeHtml(projectName(id))}">${[['small', 'Klein'], ['medium', 'Middel'], ['large', 'Groot']].map(([size, label]) => `<button data-action="app-widget-size" data-id="${id}" data-value="${size}" aria-pressed="${(prefs.size || 'small') === size}">${label}</button>`).join('')}</div></div>` : '';
    return `<article class="panel growth-panel app-widget app-widget-size-${prefs.size || 'small'} ${customizable && appWidgetEditMode ? 'app-widget-editable' : ''}" data-project="${id}" ${customizable && appWidgetEditMode ? `draggable="true" data-widget-card="${id}"` : ''}><header><div><span>GOOGLE PLAY · ${measurementDays} MEETDAGEN</span><h3>${escapeHtml(projectName(id))}</h3></div>${editorTools}</header><div class="growth-metrics"><div class="growth-metric"><span>Totaal aantal installaties</span><strong>${totalEnd ? integer(totalEnd.value) : '—'}</strong><small class="${totalAdded > 0 ? 'growth-up' : ''}">${totalAdded == null ? 'Opgeteld vanaf ' + escapeHtml(app?.range?.start || 'eerste beschikbare rapport') : (totalAdded > 0 ? '+' : '') + integer(totalAdded) + ' in de laatste 28 rapportdagen'}</small></div>${growthMetric('Nieuwe gebruikersinstallaties · 7 dagen', current.length ? sum(current, 'installs') : null, current.length === 7 && previous.length === 7 ? sum(previous, 'installs') : null)}${extraMetric(deviceInstallTitle, deviceInstallCount == null ? null : integer(deviceInstallCount), hasCurrentDeviceCount ? 'Huidige Google Play-momentopname' : 'Google Play-apparaten actief in de laatste 30 dagen')}${growthMetric('Maandelijks actieve gebruikers · Play', latestMau?.value ?? null, null)}${growthMetric('Dagelijks actieve gebruikers · Play', latestDau?.value ?? null, null)}${hasCurrentDeviceCount && latestDevices != null ? extraMetric('Installaties op actieve apparaten', integer(latestDevices), 'Google Play-apparaten actief in de laatste 30 dagen') : ''}${growthMetric('Gebruikers met installatie', latestSnapshot?.currentUsers ?? null, null)}${extraMetric('Storebezoekers · 28 dagen', storeVisitors == null ? null : integer(storeVisitors), storeEnd ? `${storeStart} t/m ${storeEnd}` : 'Geen winkelrapportmeting')}${extraMetric('Store-installaties · 28 dagen', storeAcquisitions == null ? null : integer(storeAcquisitions), storeEnd ? `${storeStart} t/m ${storeEnd}` : 'Geen winkelrapportmeting')}${extraMetric('Winkelconversie · 28 dagen', storeConversion == null ? null : new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 1 }).format(storeConversion) + '%', 'Store-installaties ÷ storebezoekers')}${extraMetric('Gemiddelde beoordeling', latestRating == null ? null : '★ ' + new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(latestRating), ratings.length ? 'Laatste totaalgemiddelde · ' + ratings.at(-1).date : 'Geen beoordelingenrapportmeting')}</div><div class="growth-chart-controls">${chartMeasures}<div class="segmented" aria-label="Appgrafiekperiode">${[[28, '28 d'], [90, '90 d'], [365, '12 m'], ['all', 'Alles']].map(([value, label]) => `<button data-action="app-growth-period" data-value="${value}" aria-pressed="${String(appGrowthPeriod) === String(value)}">${label}</button>`).join('')}</div></div>${growthChart(rows, metricNames[chartMetric] + ' per dag', 'app-' + id, metricNames[chartMetric].toLowerCase())}<footer>${sourceNote}${app?.basis || 'Play-statistiekrapport voor deze app ontbreekt.'}${noData ? ' Er zijn nog geen installatieregels voor deze app.' : ''} Winkelprestaties tonen de afgelopen 28 dagen van de beschikbare Play-rapporten; MAU/DAU blijft apart uit Play Console-CSV of GA4.</footer></article>`;
  }).join('');
  const editor = customizable && appWidgetEditMode ? `<section class="panel app-widget-editor"><div class="panel-body"><h3>Apps op de voorpagina</h3>${appIds.map(id => { const prefs = appWidgetPrefs[id] || { visible: true, size: 'small' }; return `<div class="app-widget-setting"><strong>${escapeHtml(appNames[id])}</strong><button class="button subtle" data-action="app-widget-toggle" data-id="${id}" aria-pressed="${prefs.visible !== false}">${prefs.visible === false ? 'Verborgen · tik om te tonen' : 'Zichtbaar · tik om te verbergen'}</button></div>`; }).join('')}<small>Desktop: sleep aan het Sleep-label. Telefoon/tablet: gebruik ↑ en ↓. Kies Klein, Middel of Groot op de kaart. Je indeling wordt op dit apparaat bewaard.</small></div></section>` : '';
  const editButton = customizable ? appWidgetEditButton('Apps bewerken') : `<button class="button subtle" data-action="configure" data-id="play">Play Console instellen</button>`;
  const importButton = '';
  return `<div class="section-heading"><div><h2>Apps · downloads en gebruik</h2><p>Installaties en actieve apparaten komen automatisch uit Google Play.</p></div><div class="section-heading-actions">${importButton}${editButton}</div></div>${editor}<section class="growth-board app-growth-board">${cards || '<p class="muted">Alle apps zijn verborgen. Kies “Apps bewerken” om apps weer zichtbaar te maken.</p>'}</section>`;
}

function connectionChips() {
  return snapshot.connections.filter(connection => connection.id !== 'logger').map(connection => {
    const source = snapshot.sources[connection.id];
    const indicator = connection.configured ? source?.status === 'error' ? 'error' : source?.status === 'connected' ? 'connected' : 'pending' : '';
    const label = !connection.configured ? 'Niet gekoppeld' : source?.status === 'error' ? 'Controle mislukt' : source?.status === 'connected' ? 'Verbonden' : 'Ingesteld';
    return `<button class="connection-chip" data-action="configure" data-id="${connection.id}">${icon(connection.id)}<span>${escapeHtml(connection.name)}<small>${label}</small></span><span class="connection-indicator ${indicator}"></span></button>`;
  }).join('');
}

function recentAppInstallCount() {
  const apps = snapshot.sources.play?.data?.growth?.apps || {};
  const available = Object.values(apps).map(app => (app.daily || []).filter(day => day.installs != null).slice(-7)).filter(rows => rows.length);
  if (!available.length) return { value: null, detail: 'Google Play-installatierapport nog niet beschikbaar' };
  const total = available.flat().reduce((sum, day) => sum + Number(day.installs || 0), 0);
  const latest = available.flat().map(day => day.date).sort().at(-1);
  return { value: integer(total), detail: `Laatste 7 beschikbare rapportdagen t/m ${latest} · Play kan achterlopen` };
}

function renderOverview() {
  const shop = snapshot.sources.shopify;
  const visitors = googleSum('analytics', 'visitors');
  const clicks = googleSum('search', 'clicks');
  const tasks = filteredTasks().filter(task => !task.done);
  const revenue = shop.data && shop.data.currency ? new Intl.NumberFormat('nl-NL', { style: 'currency', currency: shop.data.currency, maximumFractionDigits: 0 }).format(shop.data.revenue) : null;
  const bolTotals = salesTotals('aluvio');
  const nasTotals = salesTotals('nas');
  const euroTotals = salesTotals('euro');
  const periodLabel = salesDays === 'all' ? 'Beschikbare historie' : salesDays + ' dagen';
  const meta = id => snapshot.sources[id]?.success ? (snapshot.sources[id].stale || snapshot.sources[id].status === 'error' ? 'Oudere meting · ' : '') + formatTime(snapshot.sources[id].success) : 'Koppeling nodig · geen meting';
  const ready = snapshot.connections.some(connection => connection.configured);
  const appInstallCount = recentAppInstallCount();
  const appCount = ['nas','euro','scan','klus','woningonderhoud'].filter(id => snapshot.projects.some(project => project.id === id)).length;
  const projectCount = snapshot.projects.length;
  return `<div class="status-strip"><div class="status-left"><span class="green-dot"></span> Dashboard actief <span>·</span> Automatische controle elke 30 min.</div><span class="status-right">Cijfers: laatste 28 volledige dagen, tenzij anders aangegeven</span></div>`
    + (!ready ? `<div class="onboarding"><div class="onboarding-message"><span class="onboarding-icon">${icon('connections')}</span><div><strong>Jouw werkplek staat klaar. Nu de verbindingen.</strong><p>Eenmalig koppelen. Daarna haalt je NAS de gegevens automatisch op.</p></div></div><a class="button subtle" href="#connections">Koppelingen →</a></div>` : '')
    + `<div class="metric-groups">${metricGroup('ALUVIO', `${metric('bol · verzonden artikelen', bolTotals?.partial ? null : bolTotals?.units ?? null, periodLabel + ' · ' + meta('bol'), 'bol', 'teal' + newClass('bol'), '#project-aluvio', factList(bolFacts()))}${shopifyOrdersCard()}${metaAdsCard()}`)}${metricGroup('Apps', appCards())}${metricGroup('Websites', `${metric('Actieve gebruikers GA4', visitors.value == null ? null : integer(visitors.value), `${visitors.count}/${visitors.total} websites · ${meta('google')}`, 'users', 'green', topSiteLink('analytics', 'visitors'), googleBreakdown('analytics', 'visitors'))}${metric('Klikken vanuit Google', clicks.value == null ? null : integer(clicks.value), `${clicks.count}/${clicks.total} websites · definitieve data`, 'search', 'indigo', topSiteLink('search', 'clicks'), googleBreakdown('search', 'clicks'))}${leadCard()}${awinCard()}`)}</div>`
    + `<section class="overview-lead-pair" aria-label="Bing en freelance-reacties">${bingClicksCard()}${freelanceRepliesCard()}</section>`
    + `<section class="metric-group changes-row" aria-label="Wijzigingen"><div class="metrics">${changesCard()}</div></section>`
    + bolPromotionCard()
    + overviewSocialAndMail()
    + `<div class="overview-portfolio">${portfolioPresentation()}</div>`
    + mobileFold('overview-sales','Verkoop per project','Shopify, bol en Google Play · aantallen en bedragen',salesBoard())
    + mobileFold('overview-apps','Apps · downloads en gebruik',`${appCount} apps · installaties, actieve apparaten en gebruikers`,appGrowthBoard(true))
    + mobileFold('overview-sites','Websiteverkeer','Google en Bing · per website',trafficBoard() + bingGrowthBoard())
    + mobileFold('overview-work','Webshop en acties','Omzet, open taken en eerstvolgende acties',`<div class="section-heading"><h2>Webshop en werkzaamheden</h2></div><div class="dashboard-grid"><section class="panel"><div class="panel-heading"><h2>ALUVIO · Shopify</h2><span class="pill">28 dagen</span></div><div class="panel-body">${revenueChart()}</div><div class="panel-footer">${escapeHtml(revenue || 'Nog geen omzetgegevens')} · ${shop.data ? integer(shop.data.orders) : '—'} bestellingen</div></section><section class="panel"><div class="panel-heading"><h2>Open taken per project</h2></div><div class="panel-body">${taskDonut()}</div></section><section class="panel"><div class="panel-heading"><h2>Eerstvolgende acties</h2><a href="#tasks" class="small-link">Alle taken ↗</a></div><div class="panel-body">${tasks.length ? tasks.slice(0, 4).map(taskRow).join('') : empty('Geen open taken', 'Nieuwe actiepunten verschijnen hier na verwerking van de gekoppelde bronnen.', 'tasks')}</div></section></div>`)
    + mobileFold('overview-projects','Jouw projecten',`${projectCount} projecten · voortgang en websites`,`<div class="section-heading"><div><h2>Jouw projecten</h2><p>Voortgang uit bronnen, niet uit aannames.</p></div><a class="small-link" href="#projects">Projecten bekijken ↗</a></div><section class="projects-grid">${projectCards()}</section>`)
    + mobileFold('overview-activity','Koppelingen en activiteit','Bronstatus en recente gebeurtenissen',`<div class="bottom-grid"><section class="panel"><div class="panel-heading"><h2>Verbonden met je werk</h2><a href="#connections" class="small-link">Beheren ↗</a></div><div class="panel-body"><div class="connection-chips">${connectionChips()}</div></div><div class="panel-footer">Ingesteld is niet hetzelfde als getest. Laatste metingen staan bij Koppelingen.</div></section><section class="panel"><div class="panel-heading"><h2>Wat er gebeurt</h2><a href="#activity" class="small-link">Alle activiteit ↗</a></div><div class="panel-body">${eventRows(4)}</div></section></div>`);
}

function projectForCard(value) {
  return snapshot.projects.filter(project => value === project.id || value?.startsWith(project.id + '-')).sort((a, b) => b.id.length - a.id.length)[0];
}
function renderProject() {
  const project = snapshot.projects.find(item => item.id === currentProject);
  if (!project) return heading('Project niet gevonden', 'Dit project staat niet in het dashboard.', `<a class="button subtle" href="#projects">← Alle projecten</a>`);
  const holder = document.createElement('div');
  holder.innerHTML = salesBoard() + appGrowthBoard(false) + trafficBoard() + bingGrowthBoard();
  const pick = selector => [...holder.querySelectorAll(selector)].filter(card => projectForCard(card.dataset.project)?.id === project.id).map(card => card.outerHTML).join('');
  const sales = pick('.sales-panel'), apps = pick('.app-widget'), sites = pick('.growth-panel:not(.app-widget)');
  const tasks = snapshot.tasks.filter(task => task.project === project.id && !task.done);
  const savedSearch = search; search = '';
  const card = (() => { const box = document.createElement('div'); box.innerHTML = projectCards(); return box.querySelector(`.project-card[data-project="${CSS.escape(project.id)}"]`)?.outerHTML || ''; })();
  search = savedSearch;
  return heading(project.name, project.description, `<a class="button subtle" href="#projects">← Alle projecten</a><button class="button subtle" data-action="sync">${icon('refresh')}${snapshot.syncing ? 'Bezig…' : 'Bijwerken'}</button>`)
    + `<div class="project-detail-top"><section class="projects-grid">${card}</section><section class="panel"><div class="panel-heading"><h2>Open taken · ${tasks.length}</h2><button class="small-link text-link" data-action="project-tasks" data-id="${escapeHtml(project.id)}">Alle taken →</button></div><div class="panel-body">${tasks.length ? tasks.slice(0, 6).map(taskRow).join('') : empty('Geen open taken', 'Voor dit project staan geen open taken.', 'tasks')}</div></section></div>`
    + ((sales || apps || sites) ? `<div class="section-heading"><div><h2>Verkoop, apps en websites</h2><p>${escapeHtml(project.name)} · alles op één plek</p></div></div><section class="growth-board project-detail-grid project-overview-grid">${sales}${apps}${sites}</section>` : '')
    + (project.id === 'aluvio' ? bolVisitsPanel() : '');
}

// bol product visits per product (offer insights), last 12 weeks. Only real figures from the bol API.
function bolVisitsPanel() {
  const bol = snapshot.sources.bol?.data;
  const visits = bol?.productVisits;
  const titles = Object.fromEntries((bol?.sales?.products || []).map(product => [product.ean, product.title]));
  const heading = `<div class="section-heading" id="anchor-bezoeken"><div><h2>bol · productbezoeken</h2><p>Per product, per week · bron: bol offer insights</p></div></div>`;
  if (!visits?.products?.length) return heading + `<section class="panel"><div class="panel-body"><p class="muted">${escapeHtml(bol?.productVisitsError || 'Nog geen productbezoeken opgehaald. De eerste ophaling gebeurt bij de volgende bol-controle.')}</p></div></section>`;
  const sum = (weeks, n) => weeks.slice(-n).reduce((total, week) => total + week.total, 0);
  const rows = visits.products.map(product => ({ name: titles[product.ean] || product.reference || product.ean || product.offerId, ean: product.ean, last: product.weeks.at(-1), prev: product.weeks.at(-2), four: sum(product.weeks, 4), all: sum(product.weeks, 12) }))
    .sort((a, b) => b.all - a.all);
  const weekLabel = week => week ? `wk ${week.week}` : '';
  const lastWeek = rows.find(row => row.last)?.last;
  return heading + `<section class="panel bol-visits"><div class="panel-body"><table class="visits-table"><thead><tr><th>Product</th><th>${escapeHtml(weekLabel(lastWeek) || 'Laatste week')}</th><th>Week ervoor</th><th>4 weken</th><th>12 weken</th></tr></thead><tbody>${rows.map(row => `<tr><td><strong>${escapeHtml(row.name)}</strong>${row.ean ? `<small>${escapeHtml(row.ean)}</small>` : ''}</td><td>${row.last ? integer(row.last.total) : '—'}</td><td>${row.prev ? integer(row.prev.total) : '—'}</td><td>${integer(row.four)}</td><td>${integer(row.all)}</td></tr>`).join('')}</tbody></table><p class="muted visits-note">Bijgewerkt ${escapeHtml(formatTime(visits.fetched))}. bol werkt bezoeken dagelijks om 05:00 bij met data tot en met de dag ervoor.</p></div></section>`;
}
function decorateCardLinks() {
  for (const card of element('main').querySelectorAll('.project-card[data-project], .sales-panel[data-project], .growth-panel[data-project]')) {
    const project = projectForCard(card.dataset.project);
    if (project && !(currentView === 'project' && currentProject === project.id)) card.dataset.cardLink = '#project-' + project.id;
  }
  for (const card of element('main').querySelectorAll('[data-card-link]')) {
    const target = card.dataset.cardLink.startsWith('#project-') ? projectName(card.dataset.cardLink.slice(9)) : names[card.dataset.cardLink.slice(1)];
    card.tabIndex = 0;
    card.setAttribute('role', 'link');
    card.setAttribute('aria-label', 'Open ' + target);
  }
}
const cardLinkBlockers = 'a,button,input,select,textarea,label,summary,svg,figure,table,[data-action],[data-resize-key],[draggable="true"],.layout-card-tools,.segmented';
let cardPointerStart = null;
function openCardLink(event) {
  const card = event.target.closest?.('[data-card-link]');
  if (!card || card.closest('.layout-editing')) return;
  if (event.type === 'keydown') {
    if (event.target !== card || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
  } else {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.target.closest(cardLinkBlockers) || String(getSelection()).trim()) return;
    if (cardPointerStart && Math.hypot(event.clientX - cardPointerStart.x, event.clientY - cardPointerStart.y) > 8) return;
  }
  location.hash = card.dataset.cardLink;
}
function renderTasks() {
  const tasks = filteredTasks().filter(task => taskFilter === 'all' || (taskFilter === 'done' ? task.done : !task.done));
  return heading('Taken en prioriteiten', 'Actiepunten per project.', taskButton()) + `<div class="tasks-layout"><section class="panel tasks-panel"><div class="task-filter">${[['open', 'Open taken'], ['done', 'Afgerond'], ['all', 'Alles']].map(([key, label]) => `<button class="filter ${taskFilter === key ? 'active' : ''}" data-action="task-filter" data-id="${key}">${label}</button>`).join('')}</div>${tasks.length ? `<div class="task-bulk"><label><input type="checkbox" data-task-select-all ${selectedVisibleTasks().length === tasks.length ? 'checked' : ''}> Alles selecteren (${tasks.length})</label><span>${selectedVisibleTasks().length} geselecteerd</span><button class="button subtle" data-action="bulk-tasks" data-done="1" ${selectedVisibleTasks().length ? '' : 'disabled'}>Afronden</button><button class="button subtle" data-action="bulk-tasks" data-done="0" ${selectedVisibleTasks().length ? '' : 'disabled'}>Heropenen</button></div>` + tasks.map(taskRow).join('') : empty('Geen taken in deze weergave.', 'Nieuwe taken verschijnen na verwerking van de gekoppelde bronnen.', 'tasks')}</section><aside class="panel aside-note"><h2>Open taken per project</h2><div>${snapshot.projects.map(project => `<div class="project-tasks-count"><span>${escapeHtml(project.name)}</span><strong>${snapshot.tasks.filter(task => !task.done && task.project === project.id).length}</strong></div>`).join('')}</div><p class="muted">AI-voorstellen blijven open tot je ze afvinkt.</p></aside></div>`;
}

function renderConnections() {
  return heading('Eenmalig verbinden.', 'Daarna verzamelen de gekoppelde bronnen automatisch hun gegevens.', `<button class="button subtle" data-action="sync">${icon('refresh')} Controle starten</button>`)
    + `<section class="panel phone-push-panel"><div><h2>Telefoonmeldingen</h2><p>Beheer hier meldingen voor nieuwe verkopen, bestellingen en app-installaties. Je hoeft dit niet op het overzicht te laten staan.</p></div>${window.dashboardPush?.controls() || '<div id="phone-push-controls" class="push-controls"><small>Meldingsinstellingen laden…</small></div>'}</section><div class="notice">Je sleutels worden versleuteld op de NAS bewaard, niet teruggestuurd naar je browser. Gebruik buiten je vertrouwde thuisnetwerk HTTPS of een beveiligde VPN. Start met alleen-lezenrechten.</div><section class="view-grid">${snapshot.connections.map(connection => {
      const source = snapshot.sources[connection.id === 'logger' ? 'logger-bridge' : connection.id];
      const partial = connection.id === 'google' ? Object.values(source?.data?.sites || {}).flatMap(site => [site.searchError, site.analyticsError]).filter(Boolean) : connection.id === 'play' ? (source?.data?.missingMonths || []).map(month => 'Verkooprapport ontbreekt voor ' + month) : connection.id === 'bol' && source?.data?.salesError ? [source.data.salesError] : [];
      return `<article class="panel connection-card"><div class="connection-card-top"><span class="connection-logo">${icon(connection.id)}</span>${sourcePill(connection.id)}</div><h2>${escapeHtml(connection.name)}</h2><p>${escapeHtml(descriptions[connection.id])}</p><div class="connection-last">Laatste succes: ${formatTime(source?.success)}${source?.error ? `<div class="connection-warning">${escapeHtml(source.error)}</div>` : ''}${partial.map(error => `<div class="connection-warning">${escapeHtml(error)}</div>`).join('')}</div><button class="button subtle" data-action="configure" data-id="${connection.id}">Instellen ${icon('connections')}</button></article>`;
    }).join('')}</section>`;
}

function renderLogger() {
  const bridge = snapshot.sources['logger-bridge'];
  const bridgeLive = bridge.success && Date.now() - Date.parse(bridge.success) < 25 * 60000;
  const logs = snapshot.logs.filter(log => `${log.title} ${log.source} ${projectName(log.project)}`.toLowerCase().includes(search));
  const memoryKinds = { besluit: 'Besluit · gemeld', actie: 'Actie · AI-voorstel', wijziging: 'Wijziging · gemeld', blokkade: 'Blokkade · gemeld' };
  return heading('Een geheugen voor je werk.', 'Automatisch bewaren wat gebeurt. Met bron, tijdstip en duidelijke grenzen.', `<button class="button subtle" data-action="configure" data-id="logger">${icon('connections')} Logger instellen</button><button class="button subtle" data-action="new-log">${icon('plus')} Optionele import</button>`)
    + `<div class="logger-status"><span class="pill ${bridgeLive ? 'success' : 'warning'}">Pc-logger: ${bridgeLive ? 'actief' : 'nog niet verbonden / offline'}</span><span class="pill">Laatste signaal: ${formatTime(bridge.success)}</span><span class="pill">${snapshot.logs.length} recent zichtbare chats / logs</span><span class="pill">AI-extractie: ${snapshot.logger?.enabled ? 'toegestaan' : 'uit'}</span><span class="pill">${snapshot.logger?.pending || 0} wachtend op extractie</span></div>`
    + `<div class="notice">De pc-logger kan lokale Codex- en Claude Code-chatbestanden en Git-commits automatisch aanleveren. Dashboard-AI en geautoriseerde Telegram-tekst worden automatisch gelogd. ChatGPT-web, Claude-web, andere computers en niet-gekoppelde bronnen worden niet vanzelf uitgelezen. De pc-logger werkt alleen als de pc aanstaat; gemiste wijzigingen worden daarna ingehaald.</div>`
    + `<div class="section-heading"><div><h2>Besluiten, acties & signalen</h2><p>Letterlijke broncitaten onderbouwen de extractie, niet de feitelijke uitvoering.</p></div></div><div class="memory-grid">${snapshot.memories?.length ? snapshot.memories.filter(memory => `${memory.text} ${projectName(memory.project)}`.toLowerCase().includes(search)).slice(0, 20).map(memory => `<article class="panel memory-item"><span class="pill ${memory.kind === 'blokkade' ? 'warning' : 'blue-pill'}">${memoryKinds[memory.kind]}</span><p>${escapeHtml(memory.text)}</p><div class="memory-evidence">“${escapeHtml(memory.evidence)}”</div><div class="memory-footer">${escapeHtml(projectName(memory.project))} · ${formatTime(memory.created)} · <button class="text-button" data-action="read-log" data-id="${memory.log_id}">Bron bekijken ↗</button></div></article>`).join('') : `<section class="panel">${empty('Nog geen chat-extracties.', 'Na de eenmalige logger- en AI-instelling verwerkt de NAS nieuwe gesprekken automatisch binnen je aanvraaglimiet.', 'logger')}</section>`}</div>`
    + `<div class="section-heading"><div><h2>Live projectlogboek</h2><p>Nieuwste 200 gesprekken en updates. Titels en bronnen zijn doorzoekbaar.</p></div><a href="/api/logs-export" class="button subtle">${icon('export')} Chats exporteren</a></div><section class="panel log-list">${logs.length ? logs.map(log => `<button class="log-row" data-action="read-log" data-id="${log.id}">${icon('logger')}<span class="log-meta"><strong>${escapeHtml(log.title)}</strong><small>${escapeHtml(projectName(log.project))} · ${escapeHtml(log.source)} · ${formatTime(log.updated || log.created)}</small></span><span class="log-arrow">↗</span></button>`).join('') : empty('Je geheugen begint hier.', 'Geen dagelijkse handmatige invoer nodig nadat de pc-logger en gegevensbronnen verbonden zijn.', 'logger')}</section>`;
}

function renderAI() {
  return heading('Een frisse blik op je cijfers.', 'Stel een vraag. Je model adviseert, maar voert niets zelfstandig uit.')
    + `<div class="ai-layout"><section class="panel ai-card"><form id="ai-form"><label for="ai-question">Waar wil je inzicht in?</label><textarea id="ai-question" name="question" maxlength="1200" required placeholder="Welk project vraagt nu de meeste aandacht op basis van de beschikbare cijfers?"></textarea><label class="consent-label"><input name="consent" type="checkbox" required><span>Ik geef toestemming om deze vraag en de beschikbare dashboardtotalen naar ${escapeHtml(snapshot.ai.provider || 'mijn gekozen AI-aanbieder')} te sturen. Geen mailinhoud, chats, sleutels of klantnamen uit de bronnen worden automatisch meegestuurd.</span></label><button class="button primary" type="submit" ${aiBusy || !snapshot.ai.configured ? 'disabled' : ''}>${icon('ai')}${aiBusy ? 'Analyse wordt gemaakt…' : 'Vraag mijn assistent'}</button></form><div id="ai-response" class="${aiAnswer ? 'ai-response' : 'ai-empty'}">${aiAnswer ? escapeHtml(aiAnswer) : empty('Jouw gegevens. Een helder antwoord.', 'Je vraag en antwoord worden automatisch in je projectlogboek bewaard.', 'ai')}</div></section><aside><section class="panel aside-note"><h2>Gebruik deze maand</h2><p class="muted">${escapeHtml(snapshot.ai.month)}</p><div class="usage-number">${snapshot.ai.used}<small> / ${snapshot.ai.limit} aanvragen</small></div><p>Dit is een aanvraaglimiet, geen harde eurolimiet bij de aanbieder. Ook automatische chat-extracties en mislukte pogingen tellen mee.</p><span class="pill">${escapeHtml(snapshot.ai.model || 'Nog geen model ingesteld')}</span></section><section class="panel aside-note"><h2>Wat de assistent niet doet</h2><ul class="privacy-list"><li>Geen ontbrekende cijfers verzinnen.</li><li>Geen e-mails of publicaties versturen.</li><li>Geen taken automatisch afvinken.</li><li>Geen geld uitgeven buiten AI-verzoeken.</li></ul></section></aside></div>`
    + `<section class="panel report-picker"><div class="panel-body"><h2>Rapport samenstellen</h2><p>Kies zelf welk dashboardrapport je wilt downloaden. PDF is geschikt om te lezen en te delen; CSV om verder te verwerken. Mailinhoud en chatberichten worden niet opgenomen.</p><form id="report-form"><label for="report-type">Rapport</label><select id="report-type" name="type"><option value="overview">Bedrijfsoverzicht</option><option value="sales">Verkoop en inkomsten</option><option value="projects">Projecten en taken</option><option value="growth">Verkeer en groei</option><option value="meta">Facebook en Instagram</option><option value="apps">Appgebruik</option><option value="leads">Leads en commissies</option></select><label for="report-project">Project</label><select id="report-project" name="project"><option value="">Alle projecten</option>${snapshot.projects.map(p=>`<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)}</option>`).join('')}</select><label for="report-format">Bestand</label><select id="report-format" name="format"><option value="pdf">PDF</option><option value="csv">CSV</option></select><label class="consent-label"><input name="useAI" type="checkbox"><span>Voeg een AI-samenvatting toe via ${escapeHtml(snapshot.ai.provider || 'mijn ingestelde AI-aanbieder')} (telt mee voor de maandlimiet).</span></label><label class="consent-label"><input name="consent" type="checkbox"><span>Ik geef toestemming om uitsluitend de gekozen rapportcijfers naar die aanbieder te sturen.</span></label><button class="button primary" type="submit">${icon('export')} Rapport downloaden</button></form></div></section>`;
}

// Per offerte (one Slimster offerte per calculator page): what visitors saw and did, from GA4 lead events.
function offertePanel() {
  const heading = `<div class="section-heading"><div><h2>Offertes op de websites</h2><p>Per offerte: gezien, geklikt, ingevuld en verstuurd · laatste 28 dagen incl. vandaag · bron: GA4</p></div></div>`;
  const sites = Object.entries(snapshot.sources.google?.data?.sites || {}).filter(([, site]) => site.leads);
  if (!sites.length) return heading + `<section class="panel"><div class="panel-body"><p class="muted">Nog geen offertegegevens uit GA4 opgehaald.</p></div></section>`;
  const offers = {};
  for (const [id, site] of sites) for (const row of site.leads.events) {
    const slug = row.path.replace(/^\/|\/$/g, '').replace(/-(per-m2-)?berekenen$/, '') || 'home';
    const key = id + '|' + slug;
    const offer = offers[key] ||= { name: slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' '), site: snapshot.projects.find(project => project.id === id)?.domain || id, lead_cta_view: 0, lead_cta_click: 0, lead_form_start: 0, lead_submit: 0, last: '' };
    offer[row.event] += row.count;
    if (row.event === 'lead_cta_click' && row.date > offer.last) offer.last = row.date;
  }
  const rows = Object.values(offers).sort((a, b) => b.lead_cta_click - a.lead_cta_click || b.lead_cta_view - a.lead_cta_view);
  const day = date => date ? new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date + 'T00:00:00Z')) : '—';
  const body = rows.length ? `<table class="visits-table"><thead><tr><th>Offerte</th><th>Gezien</th><th>Geklikt</th><th>Ingevuld</th><th>Verstuurd</th><th>Laatste klik</th></tr></thead><tbody>${rows.map(row => `<tr><td><strong>${escapeHtml(row.name)}</strong><small>${escapeHtml(row.site)}</small></td><td>${integer(row.lead_cta_view)}</td><td>${integer(row.lead_cta_click)}</td><td>${integer(row.lead_form_start)}</td><td>${integer(row.lead_submit)}</td><td>${escapeHtml(day(row.last))}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Nog geen offerte gezien of aangeklikt in de laatste 28 dagen.</p>';
  return heading + `<section class="panel bol-visits"><div class="panel-body">${body}<p class="visits-note muted">Alleen bezoekers die analytische cookies accepteren. Geen namen of contactgegevens: wie er klikte is niet zichtbaar. Cijfers van vandaag zijn voorlopig.</p></div></section>`;
}

function renderAffiliates() {
  const sourceRows = snapshot.affiliates || [];
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - (affiliateDays === 'all' ? 28 : Number(affiliateDays || 28)) + 1);
  const from = start.toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  const rows = sourceRows.filter(row => (affiliateDays === 'all' || row.date >= from) && row.date <= today && (!search || `${row.domain} ${row.externalId}`.toLowerCase().includes(search)));
  const labels = { pending: 'In beoordeling', approved: 'Goedgekeurd', rejected: 'Afgekeurd', paid: 'Uitbetaald' };
  const money = entries => {
    const currencies = new Map();
    for (const row of entries) if (Number.isSafeInteger(row.commissionCents)) currencies.set(row.currency, (currencies.get(row.currency) || 0) + row.commissionCents);
    return currencies.size ? [...currencies].map(([currency, cents]) => escapeHtml(new Intl.NumberFormat('nl-NL', { style: 'currency', currency }).format(cents / 100))).join(' / ') : '—';
  };
  const periods = `<div class="segmented" aria-label="Periode leads">${[[7, '7 dagen'], [28, '28 dagen'], [90, '90 dagen'], [365, '12 maanden'], ['all', 'Alles']].map(([value, label]) => `<button data-action="affiliate-period" data-value="${value}" aria-pressed="${String(affiliateDays) === String(value)}">${label}</button>`).join('')}</div>`;
  const states = `<section class="affiliate-statuses">${Object.entries(labels).map(([status, label]) => `<article class="panel affiliate-status affiliate-${status}"><span>${label}</span><strong>${sourceRows.length ? integer(rows.filter(row => row.status === status).length) : '—'}</strong><small>${money(rows.filter(row => row.status === status))}</small></article>`).join('')}</section>`;
  // Slimster leads only come from the Klusrekentools websites; other sites never get a card.
  const domains = ['klusrekentools.nl', 'klusrekentools.be', 'heimwerkrechner.de'];
  const cards = domains.map(domain => {
    const selected = rows.filter(row => row.domain === domain);
    const days = new Map();
    for (const row of selected) days.set(row.date, (days.get(row.date) || 0) + 1);
    const chart = [...days].sort(([a], [b]) => a.localeCompare(b)).map(([date, value]) => ({ date, value }));
    return `<article class="panel affiliate-site"><header><span>SLIMSTER</span><h3>${escapeHtml(domain)}</h3></header><div class="growth-metrics"><div class="growth-metric"><span>Leadregels</span><strong>${selected.length ? integer(selected.length) : '—'}</strong><small>${selected.length ? 'Ontvangen bronregels in deze periode' : 'Geen bronregels in deze periode'}</small></div><div class="growth-metric"><span>Goedgekeurde commissie</span><strong>${money(selected.filter(row => row.status === 'approved'))}</strong><small>Uitbetaling afzonderlijk geregistreerd</small></div></div>${growthChart(chart, 'Leads per dag', 'affiliate-' + domain, 'leads')}</article>`;
  }).join('');
  const recent = rows.slice(0, 100).map(row => `<tr><td>${escapeHtml(row.date)}</td><td>${escapeHtml(row.domain)}</td><td>${escapeHtml(row.externalId)}</td><td>${escapeHtml(labels[row.status] || row.status)}</td><td>${money([row])}</td></tr>`).join('');
  const template = encodeURIComponent(JSON.stringify({ source: 'slimster', rows: [{ externalId: 'VERVANG_DOOR_BRON_ID', domain: 'klusrekentools.nl', date: 'YYYY-MM-DD', status: 'pending', commissionCents: null, currency: 'EUR' }] }, null, 2));
  const importActions = `${periods}<button class="button subtle" data-action="affiliate-import">${icon('upload')} Rapport importeren</button><input id="affiliate-report-file" type="file" accept="application/json,.json" hidden>`;
  const importPanel = `<section class="panel affiliate-report"><div class="panel-body"><h2>Slimster-rapport aanleveren</h2><p>De pagina en import staan klaar, maar er zijn nog geen rapportregels of automatische leesrechten gekoppeld. Dit dashboard leest de Slimster-partner-API nog niet uit.</p><div class="modal-actions"><button class="button subtle" data-action="affiliate-import">${icon('upload')} JSON-rapport kiezen</button><a class="button subtle" href="data:application/json;charset=utf-8,${template}" download="slimster-rapport-sjabloon.json">JSON-sjabloon downloaden</a></div><small>Velden: bron-ID, website, datum, status, commissie in centen en valutacode. Klantnamen, e-mailadressen en telefoonnummers worden niet geïmporteerd.</small></div></section>`;
  return heading('Leads & commissies', 'Slimster · per website, status en periode.', importActions) + `<div class="notice">${sourceRows.length ? 'Bronrapport ontvangen. Automatische synchronisatie is nog niet gekoppeld.' : 'Nog geen Slimster-rapport geïmporteerd. Vraag rapporttoegang aan of importeer een rapportbestand.'}</div>` + importPanel + states + `<section class="affiliate-sites">${cards}</section><section class="panel affiliate-report"><div class="panel-body"><h2>Recente leadregels</h2><p>Commissies worden per valuta getoond. Goedkeuring en uitbetaling zijn afzonderlijke statussen.</p><div class="affiliate-table-scroll"><table><thead><tr><th>Datum</th><th>Website</th><th>Bron-ID</th><th>Status</th><th>Commissie</th></tr></thead><tbody>${recent || '<tr><td colspan="5">Nog geen bronrapport beschikbaar voor deze selectie.</td></tr>'}</tbody></table></div></div></section>`;
}

// Sidebar: the next three open tasks (earliest deadline first), each opening the task list.
function renderSidebarTasks() {
  const sidebar = document.getElementById('sidebar');
  if (!sidebar || !snapshot?.tasks || typeof sidebar.querySelector !== 'function') return;
  let host = document.getElementById('sidebar-tasks');
  if (!host) { host = document.createElement('section'); host.id = 'sidebar-tasks'; host.className = 'sidebar-tasks'; sidebar.querySelector('.sidebar-bottom')?.before(host); }
  const open = snapshot.tasks.filter(task => !task.done).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999'));
  const date = due => due ? new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'short' }).format(new Date(due)) : '';
  host.innerHTML = `<span class="nav-label">OPEN TAKEN · ${open.length}</span>` + (open.length
    ? open.slice(0, 3).map(task => `<a class="sidebar-task" href="#tasks"><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(projectName(task.project) || '')}${task.due ? ' · ' + escapeHtml(date(task.due)) : ''}</small></a>`).join('') + (open.length > 3 ? `<a class="sidebar-task-more" href="#tasks">Alle ${open.length} taken →</a>` : '')
    : '<small class="sidebar-task-empty">Geen open taken</small>');
}

function render() {
  try { renderSidebarTasks(); } catch {}
  if (!snapshot) return;
  const openMobileFolds = new Set([...element('main').querySelectorAll('details.mobile-fold[open]')].map(fold => fold.dataset.mobileFold));
  const taskCount = snapshot.tasks.filter(task => !task.done).length;
  element('navigation').innerHTML = Object.entries(names).map(([key, title]) => `<a href="#${key}" class="nav-link ${currentView === key || (currentView === 'project' && key === 'projects') ? 'active' : ''}" ${currentView === key ? 'aria-current="page"' : ''}>${icon(key)}<span>${title}</span>${key === 'tasks' && taskCount ? `<span class="nav-count">${taskCount}</span>` : ''}</a>`).join('');
  const mobileLinks = [['overview', 'Overzicht'], ['sales', 'Verkoop'], ['growth', 'Groei'], ['tasks', 'Taken'], ['projects', 'Projecten']];
  element('mobile-navigation').innerHTML = mobileLinks.map(([key, title]) => `<a href="#${key}" class="mobile-nav-link ${currentView === key || (currentView === 'project' && key === 'projects') ? 'active' : ''}" ${currentView === key ? 'aria-current="page"' : ''}>${icon(key)}<span>${title}</span>${key === 'tasks' && taskCount ? `<span class="mobile-nav-count">${taskCount}</span>` : ''}</a>`).join('') + `<button class="mobile-nav-link mobile-nav-task" data-action="new-task">${icon('plus')}<span>Nieuwe taak</span></button>`;
  element('breadcrumb-title').textContent = currentView === 'overview' ? 'Projectoverzicht' : currentView === 'project' ? projectName(currentProject) : names[currentView];
  element('topbar-breadcrumb').hidden = currentView === 'overview';
  element('overview-topbar').hidden = currentView !== 'overview';
  if (currentView === 'overview') {
    element('overview-date').textContent = new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
    element('overview-sync').disabled = Boolean(snapshot.syncing);
  }
  if (currentView === 'overview') element('main').innerHTML = renderOverview();
  else if (currentView === 'sales') element('main').innerHTML = heading('Verkoop', 'Maandtrend, aantallen, verkoopwaarde en terugbetalingen.', `<button class="button subtle" data-action="sync">${icon('refresh')} Bijwerken</button>`) + portfolioPresentation() + mobileFold('sales-projects','Verkoop per project','Shopify, bol en Google Play · aantallen en bedragen',salesBoard());
  else if (currentView === 'growth') element('main').innerHTML = heading('Verkeer en groei', 'Websitebezoekers, app-installaties en nieuwe activiteit per bron.', `${appWidgetEditButton()}<button class="button subtle" data-action="sync">${icon('refresh')} Bijwerken</button>`) + portfolioPresentation() + mobileFold('growth-google-sites','Google · websiteverkeer','Klusrekentools NL, BE en DE · CalcuBati FR',trafficBoard()) + mobileFold('growth-bing-sites','Bing · websiteverkeer','Geverifieerde websites',bingGrowthBoard()) + mobileFold('growth-apps','Apps · downloads en gebruik','Google Play-installaties en actieve apparaten',appGrowthBoard(true)) + mobileFold('growth-meta','Meta · bereik en Reels','Facebook en Instagram',metaGrowthBoard()) + mobileFold('growth-mastodon','Mastodon','Martnl Apps',mastodonGrowthBoard());
  else if (currentView === 'projects') element('main').innerHTML = heading('Projecten', 'Websites, appversies en open taken per project.', taskButton()) + mobileFold('projects-directory','Projecten',`${snapshot.projects.length} projecten · apps en websites`,`<section class="projects-grid">${projectCards()}</section>`) + mobileFold('projects-updates','Recente projectupdates','Laatste wijzigingen uit het logboek',`<div class="section-heading"><a href="#logger">Projectlogboek ↗</a></div><section class="panel"><div class="panel-body">${eventRows(12)}</div></section>`);
  else if (currentView === 'project') element('main').innerHTML = renderProject();
  else if (currentView === 'tasks') element('main').innerHTML = renderTasks();
  else if (currentView === 'leads') {
    element('main').innerHTML = renderAffiliates() + offertePanel();
    markOfferClicksSeen();
  }
  else if (currentView === 'connections') element('main').innerHTML = renderConnections();
  else if (currentView === 'logger') element('main').innerHTML = renderLogger();
  else if (currentView === 'ai') element('main').innerHTML = renderAI();
  else element('main').innerHTML = heading('Niets stilletjes op de achtergrond.', 'Laatste 30 gebeurtenissen. Technische sleutels en mailinhoud staan niet in dit overzicht.', `<a href="/api/export" class="button subtle">${icon('export')} Overzicht exporteren</a>`) + `<section class="panel"><div class="panel-body">${eventRows(30)}</div></section>`;
  renderNotifications();
  decorateCardLinks();
  for (const fold of element('main').querySelectorAll('details.mobile-fold')) if (openMobileFolds.has(fold.dataset.mobileFold)) fold.open = true;
  window.dashboardLayout?.mount({main:element('main'),view:currentView,saved:snapshot.layout?.cards||{},repaint:render,notify:toast,save:async cards=>{snapshot.layout=await api('layout',{method:'POST',body:{cards}});}});
}

async function refresh(repaint = true) {
  if (!csrf || refreshBusy) return;
  refreshBusy = true;
  try { const [nextSnapshot, nextMail, nextFreelanceMail] = await Promise.all([api('overview'), api('mail/accounts').catch(() => null), api('mail/messages?account=martnl-info&limit=100').catch(() => null)]); freelanceMail = window.ProjectControlDemo?.enabled() ? null : nextFreelanceMail; const previousBing = bingClicks(snapshot?.sources?.bing); const nextBing = bingClicks(nextSnapshot.sources?.bing); if (Object.keys(previousBing).length && Object.keys(nextBing).length && JSON.stringify(previousBing) !== JSON.stringify(nextBing)) bingClicksChanged = true; snapshot = window.ProjectControlDemo?.enabled() ? window.ProjectControlDemo.build(nextSnapshot) : nextSnapshot; mailOverview = window.ProjectControlDemo?.enabled() ? { accounts: [{ id: 'demo', name: 'Demo', enabled: true, configured: true, checked: new Date().toISOString(), counts: { unread: 3 } }] } : nextMail; if (repaint) render(); else renderNotifications(); }
  catch (error) { toast(error.message, true); }
  finally { refreshBusy = false; }
}

function openTask() {
  element('task-form').reset();
  element('task-project').innerHTML = snapshot.projects.map(project => `<option value="${project.id}">${escapeHtml(project.name)}</option>`).join('');
  element('task-dialog').showModal();
  element('task-title').focus();
}

const helpText = {
  shopify: 'Maak een Shopify-app met uitsluitend read_orders. Gebruik je vaste myshopify.com-adres. Geen klantnamen worden opgeslagen. <a href="https://shopify.dev/docs/api/admin-graphql/latest/queries/orders" target="_blank" rel="noreferrer">Shopify-documentatie ↗</a>',
  bol: 'Gebruik de API-gegevens uit je zakelijke bol-account. Open orders en FBR/FBB-verzendingen worden automatisch opgehaald. Verkoopwaarde is inclusief btw, vóór retouren en kosten. <a href="https://api.bol.com/retailer/public/Retailer-API/v10/functional/retailer-api/orders-shipments.html" target="_blank" rel="noreferrer">bol-documentatie ↗</a>',
  play: 'Open Play Console → Rapporten downloaden. Kopieer bij Financieel → Geschatte verkopen de Cloud Storage URI voor de verkoopbucket. Kopieer bij Statistieken de URI voor de statistiekbucket. Vul de bucketnamen in zonder gs:// of mappad. Geef het serviceaccount leesrechten op de apps en financiële rapporten. Met de bestaande Google-koppeling kan het JSON-veld leeg blijven. <a href="https://support.google.com/googleplay/android-developer/answer/6135870?hl=nl" target="_blank" rel="noreferrer">Google Play-uitleg ↗</a>',
  google: 'Schakel Search Console API en Analytics Data API in. Geef het serviceaccount leesrechten op je domeinproperties en Viewer-rechten op GA4. Voor appgebruik is een Firebase/Android-appstream nodig; zet zo nodig appGa4PropertyId per app in projects.json. Plak de JSON-sleutel hieronder. <a href="https://developers.google.com/analytics/devguides/reporting/data/v1/quickstart-client-libraries" target="_blank" rel="noreferrer">Google-uitleg ↗</a>',
  metaads: 'Bedrijfsinstellingen van het bedrijf dat het advertentieaccount bezit → Gebruikers → Systeemgebruikers → wijs het advertentieaccount toe (alleen bekijken) → Token genereren met alleen ads_read. Het account-ID staat in de URL van Ads Manager na act=. Alleen lezen.',
  awin: 'Awin → gebruikersmenu → API credentials → Personal Access Token aanmaken (verlooptijd 365 dagen). Vul hier je publisher-ID en het token in. Alleen lezen: transacties en commissie van deze maand.',
  bing: 'Gebruik één Bing Webmaster API-key voor alle websites in je account. Geverifieerde sites worden automatisch gevonden; www-varianten worden aan de bijbehorende dashboardwebsite gekoppeld. Ook extra accountsites krijgen een eigen kaart. Websites waarvoor Bing nog gegevens voorbereidt blijven zichtbaar. Genereer de key via Instellingen → API Access en bewaar hem hier. De voorkeurs-URL is optioneel. <a href="https://learn.microsoft.com/en-us/bingwebmaster/getting-access" target="_blank" rel="noreferrer">API-toegang van Microsoft ↗</a>',
  meta: 'De bestaande Facebook-gebruikerstoken verloopt snel. Vervang deze door een eigen Facebook-paginatoken per pagina en wis daarna de oude gebruikerstoken. Kies paginatokens met toegang tot Page Insights; ook deze kunnen door Meta worden ingetrokken. Instagram gebruikt per Meta-app/profiel een aparte Unified Login systeemgebruikertoken (SUAT). De tokens worden versleuteld op de NAS bewaard en niet teruggestuurd naar de browser. Ontbrekende cijfers blijven leeg totdat Meta ze echt levert. Instagram toont de laatste 20 Reels met weergaven en bereikte accounts. Facebook gebruikt page_total_media_view_unique als actuele vervangende maat voor unieke mediakijkers; dit is niet exact dezelfde definitie als oud bereik. <a href="https://developers.facebook.com/docs/facebook-login/guides/access-tokens/get-long-lived/" target="_blank" rel="noreferrer">Meta toegangstokens ↗</a> · <a href="https://developers.facebook.com/docs/instagram-platform/insights/" target="_blank" rel="noreferrer">Instagram Insights ↗</a> · <a href="https://developers.facebook.com/docs/graph-api/reference/insights/" target="_blank" rel="noreferrer">Facebook Page Insights ↗</a>',
  email: 'Vaste mailserver: web0171.zxcs.nl, IMAP over TLS op poort 993. Alleen STATUS van INBOX: aantallen berichten en ongelezen berichten. De logger leest geen volledige mails.',
  telegram: 'Maak een bot via BotFather en open zelf het privégesprek met /start. Vul je numerieke user-ID in. Alleen die gebruiker mag opdrachten geven; groepschats worden genegeerd. Gebruik /taak project titel of /log project tekst. /overzicht toont de geldige project-ids. Je geautoriseerde tekst wordt automatisch lokaal gelogd. Gebruik deze bot niet tegelijk in een andere toepassing.',
  ai: 'Kies gemini, openai of anthropic. Standaard: gemini-3.5-flash-lite. Voor Gemini is een API-sleutel van een Google-project met actieve billing nodig; bevestig dat met ja. Het dashboard kan de factureringsstatus niet zelfstandig controleren. API-gebruik wordt apart betaald. De limiet telt aanvragen, niet euro’s. Standaard 30 per maand.',
  logger: 'Pc-logger: installeer eenmalig de Windows-koppeling. De eerste start neemt standaard 14 dagen historie mee (instelbaar). Projectkeuze volgt de werkmap en projects.json. Nieuwe chat-chunks zijn maximaal 10.000 tekens; de hele chunk wordt geanalyseerd. Met ja geef je toestemming om de volledige aangeleverde tekst naar je ingestelde AI-aanbieder te sturen. Bestaande langere imports worden volledig verwerkt, niet afgekapt. ChatGPT-/Claude-webgeschiedenis is hiermee niet verbonden.'
};

async function openConnection(id) {
  if (id === 'email') { location.href = '/mail'; return; }
  settingsSnapshot = await api('settings');
  const fields = settingsSnapshot.fields[id];
  if (!fields) return;
  element('connection-content').innerHTML = `<form id="connection-form" data-id="${id}"><div class="modal-heading"><div><span class="eyebrow">EENMALIG INSTELLEN</span><h2>${escapeHtml(snapshot.connections.find(connection => connection.id === id)?.name)}</h2></div><button class="icon-button close-dialog" type="button" aria-label="Sluiten">×</button></div><div class="connection-help">${helpText[id]}</div>${fields.map(([key, label, secret]) => `<label for="field-${key}">${escapeHtml(label)}</label>${key === 'googleServiceAccount' || key === 'playServiceAccount' ? `<textarea id="field-${key}" name="${key}" rows="5" maxlength="14000" autocomplete="off" spellcheck="false" placeholder="${settingsSnapshot.saved[key] ? 'Opgeslagen — leeg laten om te behouden' : 'Plak de serviceaccount JSON'}"></textarea>` : `<input id="field-${key}" name="${key}" type="${secret ? 'password' : 'text'}" maxlength="${secret ? '14000' : '250'}" autocomplete="off" ${secret ? '' : `value="${escapeHtml(settingsSnapshot.values[key] || (key === 'aiLimit' ? '30' : key === 'loggerAI' || key === 'telegramDaily' ? 'nee' : ''))}"`} placeholder="${settingsSnapshot.saved[key] && secret ? 'Opgeslagen — leeg laten om te behouden' : ''}">`}${secret ? `<div class="field-help ${settingsSnapshot.saved[key] ? 'saved' : ''}">${settingsSnapshot.saved[key] ? '✓ Sleutel opgeslagen. De huidige waarde wordt nooit getoond.' : 'Alleen aan de serverkant bewaard.'}</div>` : ''}`).join('')}<p class="error-text" id="connection-error" role="alert"></p><div class="modal-actions"><button class="button danger" type="button" data-action="disconnect" data-id="${id}">Ontkoppelen</button>${id === 'telegram' ? '<button class="button subtle" type="button" data-action="telegram-test">Testbericht</button>' : ''}<button class="button primary" type="submit">Opslaan</button></div></form>`;
  element('connection-dialog').showModal();
}

async function readLog(id) {
  const log = await api('logs/' + id);
  element('log-reader-content').innerHTML = `<div class="modal-heading"><div><span class="eyebrow">BRONGEGEVENS · GEEN BEWIJS VAN UITVOERING</span><h2>${escapeHtml(log.title)}</h2></div><button class="icon-button close-dialog" type="button" aria-label="Sluiten">×</button></div><p class="muted">${escapeHtml(projectName(log.project))} · ${escapeHtml(log.source)} · ${formatTime(log.updated || log.created)}${log.revisions?.length ? ` · ${log.revisions.length} eerdere versies bewaard in de database` : ''}</p><div class="chat-text">${escapeHtml(log.content)}</div>`;
  element('log-reader').showModal();
}

document.addEventListener('click', async event => {
  const close = event.target.closest('.close-dialog');
  if (close) { close.closest('dialog').close(); return; }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  button.disabled = true;
  try {
    if (action === 'bulk-tasks') { await api('tasks/bulk', { method: 'PATCH', body: { ids: selectedVisibleTasks().map(task => task.id), done: button.dataset.done === '1' } }); selectedTaskIds.clear(); await refresh(); }
    if (action === 'new-task') openTask();
    if (action === 'new-change') { element('change-project').innerHTML = snapshot.projects.filter(project => !['dashboard', 'overig'].includes(project.id)).map(project => `<option value="${project.id}">${escapeHtml(project.name)}</option>`).join(''); element('change-date').value = new Date().toISOString().slice(0, 10); element('change-dialog').showModal(); }
    if (action === 'toggle-promo') { await api('changes/' + button.dataset.id, { method: 'PATCH', body: { type: button.dataset.promo === '1' ? 'website' : 'promotie' } }); toast(button.dataset.promo === '1' ? 'Promotie-markering weggehaald.' : 'Gemarkeerd als promotie.'); await refresh(); }
    if (action === 'delete-change') { await api('changes/' + button.dataset.id, { method: 'DELETE' }); toast('Wijziging verwijderd.'); await refresh(); }
    if (action === 'toggle-task') { await api('tasks/' + button.dataset.id, { method: 'PATCH', body: { done: button.dataset.done === '1' } }); await refresh(); }
    if (action === 'task-filter') { taskFilter = button.dataset.id; render(); }
    if (action === 'sync') { await api('sync', { method: 'POST', body: {} }); toast('Controle gestart. Nieuwe gegevens verschijnen automatisch.'); await refresh(); }
    if (action === 'configure') await openConnection(button.dataset.id);
    if (action === 'earn-period' || action === 'sales-period') { salesDays = button.dataset.value === 'all' ? 'all' : Number(button.dataset.value); render(); }
    if (action === 'sales-measure') { salesMeasures[button.dataset.id] = button.dataset.value; render(); }
    if (action === 'sales-currency') { salesCurrencies[button.dataset.id] = button.dataset.value; render(); }
    if (action === 'sales-day') { salesSelections[button.dataset.id] = button.dataset.day; render(); }
    if (action === 'traffic-measure') { trafficMeasures[button.dataset.id] = button.dataset.value; render(); }
    if (action === 'traffic-period') { trafficPeriods[button.dataset.id] = button.dataset.value === 'all' ? 'all' : Number(button.dataset.value); render(); }
    if (action === 'traffic-granularity') { trafficGranularities[button.dataset.id] = button.dataset.value === 'week' ? 'week' : 'day'; growthSelections['traffic-' + button.dataset.id] = null; render(); }
    if (action === 'growth-day') { growthSelections[button.dataset.id] = button.dataset.day; render(); }
    if (action === 'app-growth-period') { appGrowthPeriod = button.dataset.value === 'all' ? 'all' : Number(button.dataset.value); render(); }
    if (action === 'app-growth-measure') { appGrowthMeasure = ['totalInstalls', 'installs', 'dailyActiveUsers', 'monthlyActiveUsers', 'currentDevices', 'activeDevices'].includes(button.dataset.value) ? button.dataset.value : 'installs'; render(); }
    if (action === 'affiliate-period') { affiliateDays = button.dataset.value === 'all' ? 'all' : Number(button.dataset.value); render(); }
    if (action === 'affiliate-import') element('affiliate-report-file').click();
    if (action === 'play-usage-import') {
      const select = element('play-usage-app');
      select.innerHTML = snapshot.projects.filter(project => project.trackApp).map(project => `<option value="${escapeHtml(project.id)}">${escapeHtml(project.name)}</option>`).join('');
      element('play-usage-dialog').showModal();
    }
    if (action === 'portfolio-month') { portfolioSelection = { id: button.dataset.id, month: button.dataset.month }; render(); }
    if (action === 'portfolio-period') { portfolioPeriod = button.dataset.value; savePortfolioPeriod(); portfolioSelection = null; render(); }
    if (action === 'portfolio-measure') { portfolioMeasure = button.dataset.value; if (['visitors', 'searchClicks'].includes(portfolioMeasure) && ['day', 'week'].includes(portfolioPeriod)) portfolioPeriod = 'month'; if (portfolioMeasure === 'offers' && !['day', 'week'].includes(portfolioPeriod)) portfolioPeriod = 'day'; savePortfolioPeriod(); portfolioSelection = null; portfolioHidden.clear(); render(); }
    if (action === 'portfolio-series') { if (portfolioHidden.has(button.dataset.id)) portfolioHidden.delete(button.dataset.id); else portfolioHidden.add(button.dataset.id); render(); }
    if (action === 'app-widget-edit') { appWidgetEditMode = !appWidgetEditMode; render(); }
    if (action === 'app-widget-toggle') { const id = button.dataset.id; const current = appWidgetPrefs[id] || { visible: true, size: 'small' }; appWidgetPrefs[id] = { ...current, visible: current.visible === false }; saveAppWidgetPrefs(); render(); }
    if (action === 'app-widget-size') { const id = button.dataset.id; const size = ['small', 'medium', 'large'].includes(button.dataset.value) ? button.dataset.value : 'small'; appWidgetPrefs[id] = { ...(appWidgetPrefs[id] || { visible: true }), size }; saveAppWidgetPrefs(); render(); }
    if (action === 'app-widget-move') moveAppWidget(button.dataset.id, Number(button.dataset.direction) < 0 ? -1 : 1);
    if (action === 'dismiss-source-alert') {
      let saved = {};
      try { saved = JSON.parse(localStorage.getItem('project-control-alert-dismissed') || '{}') || {}; } catch { saved = {}; }
      for (const id of String(button.dataset.ids || '').split(',').filter(Boolean)) saved[id] = Date.now();
      try { localStorage.setItem('project-control-alert-dismissed', JSON.stringify(saved)); } catch {}
      renderNotifications();
      return;
    }
    if (action === 'project-tasks') { search = projectName(button.dataset.id).toLowerCase(); element('search').value = search; taskFilter = 'open'; location.hash = '#tasks'; currentView = 'tasks'; render(); }
    if (action === 'read-log') await readLog(button.dataset.id);
    if (action === 'telegram-test') { await api('telegram-test', { method: 'POST', body: {} }); toast('Testbericht verzonden.'); }
    if (action === 'disconnect') {
      if (!window.confirm('Deze koppeling ontkoppelen? De opgeslagen sleutel en bijbehorende huidige meting worden verwijderd; taken en chatlogs blijven behouden.')) return;
      await api('disconnect', { method: 'POST', body: { id: button.dataset.id } });
      element('connection-dialog').close(); toast('Koppeling ontkoppeld.'); await refresh();
    }
    if (action === 'new-log') {
      element('log-form').reset();
      element('log-project').innerHTML = snapshot.projects.map(project => `<option value="${project.id}">${escapeHtml(project.name)}</option>`).join('');
      element('log-dialog').showModal();
    }
  } catch (error) { toast(error.message, true); }
  finally { button.disabled = false; }
});

let draggedAppWidget = null;
document.addEventListener('dragstart', event => {
  const handle = event.target.closest?.('[data-drag-handle]');
  const card = handle?.closest('[data-widget-card]');
  if (!appWidgetEditMode || !handle || !card) { if (event.target.closest?.('.app-widget-editable')) event.preventDefault(); return; }
  draggedAppWidget = card;
  card.classList.add('is-dragging');
  event.dataTransfer.effectAllowed = 'move';
  event.dataTransfer.setData('text/plain', card.dataset.widgetCard);
});
document.addEventListener('dragover', event => {
  if (!draggedAppWidget) return;
  const target = event.target.closest?.('[data-widget-card]');
  if (!target || target === draggedAppWidget || target.parentElement !== draggedAppWidget.parentElement) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  const bounds = target.getBoundingClientRect();
  const insertBefore = event.clientY < bounds.top + bounds.height / 2;
  const reference = insertBefore ? target : target.nextSibling;
  if (reference !== draggedAppWidget) target.parentElement.insertBefore(draggedAppWidget, reference);
});
document.addEventListener('drop', event => { if (draggedAppWidget) event.preventDefault(); });
document.addEventListener('dragend', () => {
  if (!draggedAppWidget) return;
  const board = draggedAppWidget.parentElement;
  draggedAppWidget.classList.remove('is-dragging');
  const visibleOrder = [...board.querySelectorAll('[data-widget-card]')].map(card => card.dataset.widgetCard);
  const visible = new Set(currentAppWidgetOrder().filter(id => appWidgetPrefs[id]?.visible !== false));
  let cursor = 0;
  saveAppWidgetOrder(currentAppWidgetOrder().map(id => visible.has(id) ? visibleOrder[cursor++] : id));
  draggedAppWidget = null;
});

document.addEventListener('change', async event => {
  const input = event.target;
  if (input.id !== 'affiliate-report-file' || !input.files?.[0]) return;
  try {
    const file = input.files[0];
    if (file.size > 1000000) throw new Error('Het Slimster-rapport is groter dan 1 MB.');
    const report = JSON.parse(await file.text());
    const result = await api('affiliate/import', { method: 'POST', body: report });
    toast(`${integer(result.processed)} Slimster-regels geïmporteerd.`);
    await refresh();
  } catch (error) { toast(error.message || 'Importeren van het Slimster-rapport is mislukt.', true); }
  finally { input.value = ''; }
});

document.addEventListener('keydown', event => {
  const point = event.target.closest?.('svg [role="button"][data-action]');
  if (!point || !['Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  point.dispatchEvent(new MouseEvent('click', { bubbles: true }));
});

document.addEventListener('submit', async event => {
  const form = event.target;
  if (!['login-form', 'task-form', 'connection-form', 'log-form', 'ai-form', 'play-usage-form', 'report-form', 'change-form'].includes(form.id)) return;
  event.preventDefault();
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  const values = Object.fromEntries(new FormData(form));
  try {
    if (form.id === 'report-form') {
      const response = await fetch('/api/reports/download', { method:'POST', headers: { 'Content-Type':'application/json', 'X-CSRF-Token': csrf }, body:JSON.stringify({ type:values.type, project:values.project, format:values.format, useAI:values.useAI === 'on', consent:values.consent === 'on' }) });
      if (!response.ok) { const problem = await response.json(); throw new Error(problem.error || 'Het rapport kon niet worden gemaakt.'); }
      const blob = await response.blob(), url = URL.createObjectURL(blob), anchor = document.createElement('a');
      anchor.href = url; anchor.download = response.headers.get('Content-Disposition')?.match(/filename="([^"]+)/)?.[1] || `project-control.${values.format}`;
      anchor.click(); URL.revokeObjectURL(url); toast('Rapport gedownload.');
    }
    if (form.id === 'play-usage-form') {
      const file = form.querySelector('[name="file"]').files[0];
      if (!file) throw new Error('Kies eerst een Play Console-CSV-bestand.');
      if (file.size > 200000) throw new Error('Het CSV-bestand mag maximaal 200 kB zijn.');
      const result = await api('play-usage/import', { method: 'POST', body: { appId: values.appId, metric: values.metric, csv: await file.text() } });
      element('play-usage-dialog').close(); form.reset();
      toast(`${result.processed} meetdagen geïmporteerd (${result.firstDate} t/m ${result.lastDate}).`);
      await refresh();
    }
    if (form.id === 'login-form') {
      element('login-error').textContent = '';
      const result = await api('login', { method: 'POST', body: values }); csrf = result.csrf;
      form.reset(); showApplication(); await refresh();
    }
    if (form.id === 'change-form') { await api('changes', { method: 'POST', body: values }); element('change-dialog').close(); form.reset(); toast('Wijziging vastgelegd.'); await refresh(); }
    if (form.id === 'task-form') { await api('tasks', { method: 'POST', body: values }); element('task-dialog').close(); toast('Taak toegevoegd.'); await refresh(); }
    if (form.id === 'connection-form') { await api('settings', { method: 'POST', body: values }); element('connection-dialog').close(); toast('Instellingen opgeslagen. Controles lopen automatisch elke 30 minuten.'); await refresh(); }
    if (form.id === 'log-form') { await api('logs', { method: 'POST', body: values }); element('log-dialog').close(); toast('Chat opgeslagen op je NAS.'); await refresh(); }
    if (form.id === 'ai-form') {
      aiBusy = true;
      const result = await api('ai', { method: 'POST', body: { question: values.question, consent: values.consent === 'on' } });
      aiAnswer = result.answer; aiBusy = false; await refresh();
    }
  } catch (error) {
    if (form.id === 'login-form') element('login-error').textContent = error.message;
    else if (form.id === 'connection-form') element('connection-error').textContent = error.message;
    else toast(error.message, true);
    aiBusy = false;
  } finally { submit.disabled = false; }
});

element('log-file').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 200000) { toast('Gebruik een tekstbestand van maximaal 200 kB.', true); return; }
  const text = await file.text();
  if (text.length > 50000) { toast('Maximaal 50.000 tekens per import.', true); return; }
  element('log-content').value = text;
  if (!element('log-title').value) element('log-title').value = file.name.slice(0, 180);
});
let mobileMenuScrollY = 0;
function setMobileMenu(open) {
  const wasOpen = element('sidebar').classList.contains('open');
  if (open && !wasOpen) {
    mobileMenuScrollY = window.scrollY;
    document.body.style.position = 'fixed';
    document.body.style.top = `-${mobileMenuScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
  } else if (!open && wasOpen) {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    window.scrollTo(0, mobileMenuScrollY);
  }
  element('sidebar').classList.toggle('open', open);
  element('menu-toggle').setAttribute('aria-expanded', String(open));
  element('mobile-menu-backdrop').hidden = !open;
  document.documentElement.classList.toggle('mobile-menu-open', open);
}
element('menu-toggle').addEventListener('click', () => setMobileMenu(!element('sidebar').classList.contains('open')));
element('mobile-menu-backdrop').addEventListener('click', () => setMobileMenu(false));
element('notification-center').addEventListener('click', async event => {
  const button = event.target.closest('[data-notifications-read]');
  if (!button) return;
  button.disabled = true;
  markOfferClicksSeen();
  // "Gezien" also closes the connection-failure banner for 24 hours.
  try {
    const saved = JSON.parse(localStorage.getItem('project-control-alert-dismissed') || '{}') || {};
    for (const [id, source] of Object.entries(snapshot.sources || {})) if (source.status === 'error') saved[id] = Date.now();
    localStorage.setItem('project-control-alert-dismissed', JSON.stringify(saved));
  } catch {}
  try { await api('notifications/read', { method: 'POST', body: { through: Number(button.dataset.notificationsRead) } }); await refresh(); }
  catch (error) { button.disabled = false; toast(error.message, true); }
});
element('logout').addEventListener('click', async () => { try { window.ProjectControlDemo?.set(false); await api('logout', { method: 'POST', body: {} }); showLogin(); } catch (error) { toast(error.message, true); } });
element('search').addEventListener('input', event => { search = event.target.value.trim().toLowerCase(); if (currentView === 'ai') return; render(); });
window.addEventListener('hashchange', () => { const previous = currentView + currentProject; applyHash(); setMobileMenu(false); render(); if (currentView === 'project' && previous !== currentView + currentProject) window.scrollTo(0, 0); scrollToAnchor(); });
window.addEventListener('keydown', event => { if (event.key === 'Escape' && element('sidebar').classList.contains('open')) setMobileMenu(false); });
window.addEventListener('keydown', event => { if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && !document.querySelector('dialog[open]')) { event.preventDefault(); element('search').focus(); } });
element('search-icon').innerHTML = icon('search');
element('main').addEventListener('pointerdown', event => { cardPointerStart = { x: event.clientX, y: event.clientY }; });
element('main').addEventListener('click', openCardLink);
element('main').addEventListener('keydown', openCardLink);
applyHash(); setTimeout(scrollToAnchor, 900);
api('session').then(result => { csrf = result.csrf; showApplication(); return refresh(); }).catch(() => showLogin());
setInterval(() => {
  if (document.hidden || !csrf || aiBusy || document.querySelector('dialog[open]') || currentView === 'ai') return;
  void refresh();
}, 20000);

document.addEventListener('change', event => {
  const input = event.target;
  if (input.hasAttribute('data-task-select-all')) { for (const task of visibleTasks()) { if (input.checked) selectedTaskIds.add(task.id); else selectedTaskIds.delete(task.id); } render(); }
  else if (input.hasAttribute('data-task-select')) { const id = Number(input.dataset.taskSelect); if (input.checked) selectedTaskIds.add(id); else selectedTaskIds.delete(id); render(); }
});

// Demo mode (fictitious figures for screenshots and promo videos). Only changes what the browser shows.
(function demoSetup() {
  const demo = window.ProjectControlDemo;
  if (!demo) return;
  const apply = () => {
    const on = demo.enabled();
    const button = document.getElementById('demo-toggle');
    if (button) { button.textContent = on ? 'Demo-modus uitzetten' : 'Demo-modus'; button.onclick = () => { demo.set(!on); location.href = location.pathname; }; }
    let badge = document.getElementById('demo-badge');
    if (on && !badge) { badge = document.createElement('div'); badge.id = 'demo-badge'; badge.textContent = 'DEMO · fictieve cijfers · klik om te sluiten'; badge.setAttribute('role', 'button'); badge.title = 'Klik om de demo-modus te sluiten'; badge.tabIndex = 0; badge.onclick = () => { demo.set(false); location.href = location.pathname; }; document.body.appendChild(badge); }
    if (!on && badge) badge.remove();
  };
  document.addEventListener('DOMContentLoaded', apply);
  if (document.readyState !== 'loading') apply();
})();
