// Demo mode: replaces every figure in the dashboard with fictitious numbers for screenshots and promo videos.
// Runs only in the browser. Nothing is stored, no real data is shown, and the NAS database is never touched.
(function () {
  const KEY = 'project-control-demo';
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const iso = date => date.toISOString().slice(0, 10);
  function dayList(count, endOffset = 0) {
    const today = new Date(); today.setUTCHours(0, 0, 0, 0);
    return Array.from({ length: count }, (_, index) => { const d = new Date(today); d.setUTCDate(d.getUTCDate() - endOffset - (count - 1 - index)); return iso(d); });
  }
  function monthList(count) {
    const now = new Date(); now.setUTCDate(1); now.setUTCHours(0, 0, 0, 0);
    return Array.from({ length: count }, (_, index) => { const d = new Date(now); d.setUTCMonth(d.getUTCMonth() - (count - 1 - index)); return iso(d).slice(0, 7); });
  }
  const round = (value, digits = 0) => { const f = 10 ** digits; return Math.round(value * f) / f; };

  function build(real) {
    const rand = rng(20261120);
    const between = (min, max) => min + rand() * (max - min);
    const stamp = new Date().toISOString();
    const earlier = minutes => new Date(Date.now() - minutes * 60000).toISOString();
    const days28 = dayList(28), days400 = dayList(400, 2);
    const ok = (data, minutes = 4) => ({ status: 'connected', attempted: earlier(minutes), success: earlier(minutes), error: null, stale: false, data });

    // --- Shopify (ALUVIO webshop) ---
    const shopDaily = {}, shopOrders = {};
    let shopRevenue = 0, shopCount = 0;
    days28.forEach((date, index) => { const orders = rand() < 0.55 ? Math.round(between(1, 3 + index / 14)) : 0; if (orders) { const amount = round(orders * between(39, 74), 2); shopDaily[date] = amount; shopOrders[date] = orders; shopRevenue += amount; shopCount += orders; } });
    const shopify = ok({ range: { start: days28[0], end: days28.at(-1) }, openOrders: 2, orders: shopCount, revenue: round(shopRevenue, 2), currency: 'EUR', daily: shopDaily, dailyOrders: shopOrders, basis: 'Demo-cijfers.' });

    // --- bol (ALUVIO) ---
    const bolDaily = {};
    let bolUnits = 0, bolRevenue = 0, bolOrders = 0;
    const bolDays = dayList(420, 1);
    bolDays.forEach((date, index) => { if (rand() < 0.3 + index / 900) { const units = Math.round(between(1, 2 + index / 70)); const revenue = round(units * between(24, 38), 2); bolDaily[date] = { units, revenue }; bolUnits += units; bolRevenue += revenue; bolOrders += Math.max(1, units - (rand() < 0.3 ? 1 : 0)); } });
    const products = [['8719000000011', 'ALUVIO Omega-3 Balans 90 capsules', 0.46], ['8719000000028', 'ALUVIO Magnesium Complex 120 tabletten', 0.32], ['8719000000035', 'ALUVIO Vitamine D3 + K2 druppels', 0.22]].map(([ean, title, share]) => {
      const daily = {}; for (const [date, row] of Object.entries(bolDaily)) if (rand() < share + 0.25) daily[date] = Math.max(1, Math.round(row.units * share * 1.6));
      const units = Object.values(daily).reduce((a, b) => a + b, 0);
      return { ean, title, units, revenue: round(units * 29.5, 2), daily };
    }).sort((a, b) => b.units - a.units);
    const isoWeek = date => { const d = new Date(date + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); const y = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return { year: d.getUTCFullYear(), week: Math.ceil(((d - y) / 86400000 + 1) / 7) }; };
    const weekDates = Array.from({ length: 12 }, (_, i) => dayList(1, (11 - i) * 7 + 3)[0]);
    const bol = ok({
      sales: { range: { start: bolDays[0], end: bolDays.at(-1) }, units: bolUnits, orders: bolOrders, revenue: round(bolRevenue, 2), currency: 'EUR', daily: bolDaily, products, basis: 'Demo-cijfers.' },
      productVisits: { fetched: stamp, weeks: 12, products: products.map((product, index) => ({ offerId: 'demo-' + index, ean: product.ean, reference: product.title, total: 0, weeks: weekDates.map((d, i) => ({ ...isoWeek(d), total: Math.round(between(40, 90) * (1 + i / 14) / (index + 1)) })) })) }
    });

    // --- Google Play (apps) ---
    const appDefs = { nas: { base: 6, pro: 0.05, price: 4.99, total: 1480, rating: 4.8 }, euro: { base: 3, pro: 0.04, price: 3.99, total: 640, rating: 4.7 }, scan: { base: 5, pro: 0.06, price: 3.99, total: 910, rating: 4.6 }, klus: { base: 8, pro: 0.05, price: 2.99, total: 2260, rating: 4.4 }, woningonderhoud: { base: 2, pro: 0.03, price: 2.99, total: 310, rating: 4.5 } };
    const playApps = {}, growthApps = {}, metrics = {};
    const installDays = dayList(330, 3);
    for (const [id, def] of Object.entries(appDefs)) {
      const daily = {}; let units = 0, amount = 0;
      installDays.forEach((date, index) => { if (rand() < def.pro * 5 * (0.4 + index / 330)) { daily[date] = { units: 1, refunds: 0, amounts: { EUR: def.price } }; units++; amount += def.price; } });
      playApps[id] = { units, refunds: 0, partialRefunds: 0, daily, amounts: { EUR: round(amount, 2) }, range: { start: installDays[0], end: installDays.at(-1) } };
      let cumulative = Math.max(0, def.total - installDays.length * def.base * 0.9);
      const rows = installDays.map((date, index) => { const installs = Math.max(0, Math.round(between(0.4, 1.6) * def.base * (0.5 + index / 330))); cumulative += installs; return { date, installs, uninstalls: Math.round(installs * 0.3), totalDeviceInstalls: cumulative, currentDevices: Math.round(cumulative * 0.62), activeDevices: Math.round(cumulative * 0.4) }; });
      growthApps[id] = { daily: rows, range: { start: installDays[0], end: installDays.at(-1) } };
      metrics[id] = { ratings: installDays.slice(-30).map(date => ({ date, totalAverage: def.rating })), storePerformance: installDays.slice(-30).map(date => ({ date, visitors: Math.round(between(3, 12) * (def.base / 4)) })) };
    }
    const play = ok({ range: { start: installDays[0], end: installDays.at(-1) }, apps: playApps, growth: { apps: growthApps, range: { start: installDays[0], end: installDays.at(-1) } }, metrics: { apps: undefined, ...metrics }, missingMonths: [], partial: false, basis: 'Demo-cijfers.' });
    play.data.metrics = metrics;

    // --- Google (GA4 + Search Console) ---
    const months = monthList(16);
    const siteDefs = [
      ['aluvio', 'aluvio.store', 520, 128], ['klus', 'klusrekentools.nl', 3400, 1480], ['klus-klusrekentools.be', 'klusrekentools.be', 680, 260],
      ['klus-heimwerkrechner.de', 'heimwerkrechner.de', 450, 190], ['nas', 'filestonas.com', 330, 90], ['scan', 'scantonas.eu', 210, 60], ['euro', 'filestoeuro.com', 160, 44]
    ];
    const events = [];
    const sites = {};
    for (const [id, domain, visitors, clicks] of siteDefs) {
      const grow = i => 0.25 + 0.75 * (i / (months.length - 1));
      sites[id] = {
        domain,
        analytics: { visitors, previous: { visitors: Math.round(visitors / 1.7) }, monthly: months.map((month, i) => ({ month, visitors: Math.round(visitors * grow(i) * between(0.9, 1.1)), sessions: Math.round(visitors * grow(i) * 1.3), views: Math.round(visitors * grow(i) * 3.1) })), daily: days28.map(date => ({ date, visitors: Math.round(visitors / 28 * between(0.5, 1.6)), sessions: Math.round(visitors / 22 * between(0.5, 1.6)) })) },
        search: { clicks, previous: { clicks: Math.round(clicks / 1.8) }, impressions: clicks * 38, history: months.map((month, i) => ({ month, clicks: Math.round(clicks * grow(i) * between(0.9, 1.1)) })) }
      };
    }
    const offers = ['warmtepomp-berekenen', 'beton-berekenen', 'dakkapel-berekenen', 'laminaat-per-m2-berekenen', 'schilderwerk-berekenen', 'isolatie-berekenen'];
    for (const date of days28) for (const path of offers) {
      if (rand() < 0.35) events.push({ date, event: 'lead_cta_view', path: '/' + path + '/', count: Math.round(between(2, 9)) });
      if (rand() < 0.12) events.push({ date, event: 'lead_cta_click', path: '/' + path + '/', count: Math.round(between(1, 3)) });
      if (rand() < 0.05) events.push({ date, event: 'lead_form_start', path: '/' + path + '/', count: 1 });
      if (rand() < 0.025) events.push({ date, event: 'lead_submit', path: '/' + path + '/', count: 1 });
    }
    for (const id of ['klus', 'klus-klusrekentools.be', 'klus-heimwerkrechner.de']) sites[id].leads = { range: { start: days28[0], end: days28.at(-1) }, events: id === 'klus' ? events : [], basis: 'Demo-cijfers.' };
    const appGa = {}; for (const id of Object.keys(appDefs)) appGa[id] = { daily: [], configured: false };
    const google = ok({ start: days28[0], end: days28.at(-1), sites, apps: appGa, measuredAt: stamp, basis: 'Demo-cijfers.' });

    // --- Bing ---
    const bingSites = {};
    for (const [id, domain, , clicks] of siteDefs.slice(0, 4)) { const daily = days28.map(date => ({ date, clicks: Math.round(clicks / 28 / 5 * between(0.3, 2)), impressions: Math.round(clicks / 28 * between(2, 7)) })); bingSites[id] = { domain, status: 'connected', siteUrl: 'https://' + domain + '/', daily, clicks: daily.reduce((a, r) => a + r.clicks, 0), impressions: daily.reduce((a, r) => a + r.impressions, 0), range: { start: daily[0].date, end: daily.at(-1).date } }; }
    const bing = ok({ sites: bingSites, partial: false }, 20);

    // --- Meta (followers) ---
    const meta = ok({ accounts: { klusrekentools: { facebook: { followers: 412 }, instagram: { followers: 1286, likes: 3410 } }, aluvioStore: { facebook: { followers: 268 }, instagram: { followers: 874, likes: 2150 } } }, partial: false }, 25);
    const socialPeriod = (f1, l1, f2, l2) => ({ klusrekentools: { followers: f1, likes: l1 }, aluvioStore: { followers: f2, likes: l2 } });
    const socialGrowth = { periods: { 7: socialPeriod(34, 212, 21, 140), 30: socialPeriod(118, 760, 74, 480), 90: socialPeriod(305, 1900, 190, 1180), all: socialPeriod(305, 1900, 190, 1180) } };

    // --- Sources object ---
    const sources = { ...real.sources, shopify, bol, google, bing, play, meta };
    const bridge = ok({}, 3);
    sources['logger-bridge'] = bridge;
    for (const key of Object.keys(sources)) if (/^web-/.test(key)) sources[key] = { ...ok({ online: true, status: 200, ms: Math.round(between(120, 380)) }, 6) };

    // --- Income totals (EUR) ---
    const playEur = Object.values(playApps).reduce((sum, app) => sum + app.amounts.EUR, 0);
    const leadsEur = 184.5;
    const totals = { bol: round(bolRevenue, 2), shopify: round(shopRevenue, 2), google: round(playEur, 2), leads: leadsEur };
    const income = { rates: { EUR: 1 }, totals, total: round(Object.values(totals).reduce((a, b) => a + b, 0), 2), missingCurrencies: [], rateDate: stamp, rateStale: false, periods: [{ source: 'Shopify', ...shopify.data.range }, { source: 'bol', ...bol.data.sales.range }, { source: 'Google Play', ...play.data.range }] };
    const affiliates = [['Demo-A', 'klusrekentools.nl', 3, 'approved', 6150], ['Demo-B', 'klusrekentools.nl', 9, 'approved', 5800], ['Demo-C', 'klusrekentools.be', 14, 'paid', 6500]].map(([id, domain, ago, status, cents]) => ({ source: 'demo', externalId: id, domain, date: dayList(1, ago)[0], status, commissionCents: cents, currency: 'EUR', updated: stamp }));

    // --- Tasks, changes, notifications ---
    const rel = ago => dayList(1, ago)[0];
    const tasks = [
      [1, 'aluvio', 'Reel + Pinterest plaatsen (dag 5)', 'hoog', rel(-2)], [2, 'klus', 'Reel + Pinterest plaatsen (dag 5)', 'hoog', rel(-2)], [3, 'overig', 'Nieuwe marketingronde plannen en starten', 'hoog', rel(-4)],
      [4, 'scan', 'robots.txt en sitemap controleren', 'normaal', ''], [5, 'woningonderhoud', 'Screenshots Play Store vernieuwen', 'laag', ''], [6, 'klus', 'Offerteformulier .be live zetten', 'normaal', rel(-9)]
    ].map(([id, project, title, priority, due]) => ({ id, project, title, priority, due, done: 0, created: stamp }));
    const changes = [
      [101, 'klus', 'Slimster-offerteformulieren live op 12 rekenpagina’s', 'website', 4], [102, 'aluvio', 'Campagne gestart: reel + Pinterest om de 2 dagen', 'promotie', 5], [103, 'klus', 'Campagne gestart: reel + Pinterest om de 2 dagen', 'promotie', 5],
      [104, 'klus', 'SEO: titels en meta’s van alle rekenpagina’s aangepast', 'website', 9], [105, 'nas', 'Update 2.4 met sneller uploaden live in Play Store', 'app', 12]
    ].map(([id, project, text, type, ago]) => ({ id, project, date: rel(ago), text, type, kind: 'eigen' }));
    const events2 = [
      { id: 9003, at: earlier(70), type: 'lead', message: 'Nieuwe offerteaanvraag via klusrekentools.nl (warmtepomp-berekenen).' },
      { id: 9002, at: earlier(190), type: 'order', message: '2 nieuwe bol-bestellingen binnengekomen. Open Bol om ze te beoordelen.' },
      { id: 9001, at: earlier(400), type: 'install', message: 'Nieuwe app-installaties volgens Google Play: Klusrekentools +6, FilesToNAS +4.' }
    ];

    return {
      ...real, income, socialGrowth, affiliates, tasks, changes, sources, events: events2, notifications: events2.slice(0, 2),
      orderStatus: { bol: { count: 2, checked: earlier(3), stale: false }, shopify: { count: 2, checked: earlier(4), stale: false } },
      playUsage: {}, logs: [], memories: [], generatedAt: stamp, syncing: false,
      connections: (real.connections || []).map(item => ({ ...item, configured: true }))
    };
  }

  window.ProjectControlDemo = {
    enabled() { try { localStorage.removeItem(KEY); const flag = new URLSearchParams(location.search).get('demo'); if (flag === '1') sessionStorage.setItem(KEY, '1'); if (flag === '0') sessionStorage.removeItem(KEY); return sessionStorage.getItem(KEY) === '1'; } catch { return false; } },
    set(value) { try { value ? sessionStorage.setItem(KEY, '1') : sessionStorage.removeItem(KEY); } catch {} },
    build
  };
})();
