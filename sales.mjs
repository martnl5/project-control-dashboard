import { inflateRawSync, crc32 } from 'node:zlib';

export function decodeCsv(content) {
  const encoding = content[0] === 0xfe && content[1] === 0xff ? 'utf-16be' : content[0] === 0xff && content[1] === 0xfe || content[1] === 0 ? 'utf-16le' : 'utf-8';
  return new TextDecoder(encoding, { fatal: true }).decode(content).replace(/^\uFEFF/, '');
}

export function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') { value += '"'; index += 1; }
      else quoted = !quoted;
    } else if (!quoted && (character === ',' || character === '\n')) {
      row.push(value.replace(/\r$/, ''));
      value = '';
      if (character === '\n') { if (row.some(cell => cell.trim())) rows.push(row); row = []; }
    } else value += character;
  }
  if (quoted) throw new Error('Het verkooprapport bevat een onafgesloten CSV-veld.');
  row.push(value.replace(/\r$/, ''));
  if (row.some(cell => cell.trim())) rows.push(row);
  return rows;
}

export function reportCsv(archive) {
  if (archive.length > 20 * 1024 * 1024) throw new Error('Het verkooprapport is te groot.');
  let end = archive.length - 22;
  while (end >= Math.max(0, archive.length - 65557) && archive.readUInt32LE(end) !== 0x06054b50) end -= 1;
  if (end < 0 || end < archive.length - 65557) throw new Error('Ongeldig ZIP-verkooprapport.');
  const count = archive.readUInt16LE(end + 10);
  let offset = archive.readUInt32LE(end + 16);
  if (archive.readUInt16LE(end + 4) || archive.readUInt16LE(end + 6) || count > 20) throw new Error('Dit ZIP-rapportformaat wordt niet ondersteund.');
  const files = [];
  for (let index = 0; index < count; index += 1) {
    if (offset + 46 > archive.length || archive.readUInt32LE(offset) !== 0x02014b50) throw new Error('Beschadigde ZIP-bestandslijst.');
    const flags = archive.readUInt16LE(offset + 8);
    const method = archive.readUInt16LE(offset + 10);
    const checksum = archive.readUInt32LE(offset + 16);
    const compressedSize = archive.readUInt32LE(offset + 20);
    const size = archive.readUInt32LE(offset + 24);
    const nameSize = archive.readUInt16LE(offset + 28);
    const localOffset = archive.readUInt32LE(offset + 42);
    const filename = archive.subarray(offset + 46, offset + 46 + nameSize).toString('utf8');
    offset += 46 + nameSize + archive.readUInt16LE(offset + 30) + archive.readUInt16LE(offset + 32);
    if (!filename.toLowerCase().endsWith('.csv')) continue;
    if ((flags & 1) || ![0, 8].includes(method) || size > 40 * 1024 * 1024 || localOffset + 30 > archive.length || archive.readUInt32LE(localOffset) !== 0x04034b50) throw new Error('Dit CSV-archief wordt niet ondersteund.');
    const start = localOffset + 30 + archive.readUInt16LE(localOffset + 26) + archive.readUInt16LE(localOffset + 28);
    if (start + compressedSize > archive.length) throw new Error('Onvolledig ZIP-verkooprapport.');
    const compressed = archive.subarray(start, start + compressedSize);
    const content = method === 8 ? inflateRawSync(compressed, { maxOutputLength: 40 * 1024 * 1024 }) : compressed;
    if (content.length !== size || crc32(content) !== checksum) throw new Error('De controle van het verkooprapport is mislukt.');
    files.push(decodeCsv(content));
  }
  if (files.length !== 1) throw new Error('Er wordt precies één CSV-bestand per Google Play-verkooprapport verwacht.');
  return files[0];
}

function amount(value) {
  const normalized = String(value ?? '').replace(/,/g, '').trim();
  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) throw new Error('Een bedrag in het verkooprapport is ongeldig.');
  const number = Number(normalized);
  if (!Number.isFinite(number)) throw new Error('Een bedrag in het verkooprapport is ongeldig.');
  return Math.round(number * 100);
}

export function playReport(text, range, apps) {
  const [header, ...rows] = parseCsv(text.replace(/^\uFEFF/, ''));
  const required = ['Order Number', 'Order Charged Date', 'Financial Status', 'Package ID', 'SKU ID', 'Currency of Sale', 'Charged Amount'];
  if (!header || required.some(name => !header.includes(name))) throw new Error('Het Google Play-rapport mist vereiste verkoopkolommen.');
  const result = [];
  for (const cells of rows) {
    if (cells.length !== header.length) throw new Error('Een rij in het Google Play-rapport is onvolledig.');
    const row = Object.fromEntries(header.map((name, index) => [name, cells[index]]));
    const project = apps.find(app => app.packageId === row['Package ID'] && app.productId === row['SKU ID']);
    if (!project) continue;
    if (/^test\s*:/i.test(row['Product Title'] || '')) continue;
    const date = row['Order Charged Date'];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date))) throw new Error('Ongeldige verkoopdatum in het Play-rapport.');
    if (date < range.start || date > range.end) continue;
    const status = row['Financial Status'].toLowerCase().trim();
    if (!['charged', 'refund', 'partial refund'].includes(status)) throw new Error('Onbekende transactiestatus in het Play-verkooprapport.');
    const currency = row['Currency of Sale'];
    if (!/^[A-Z]{3}$/.test(currency) || !row['Order Number']) throw new Error('Ongeldige valuta of order in het Play-verkooprapport.');
    result.push({ project: project.id, order: row['Order Number'], date, status, currency, cents: Math.abs(amount(row['Charged Amount'])) });
  }
  return result;
}

export function summarizePlay(transactions, apps, range) {
  const seen = new Set();
  const result = Object.fromEntries(apps.map(app => [app.id, { units: 0, refunds: 0, partialRefunds: 0, daily: {}, amounts: {}, range }]));
  for (const row of transactions) {
    const key = [row.project, row.order, row.date, row.status, row.currency, row.cents].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    const app = result[row.project];
    const daily = app.daily[row.date] ||= { units: 0, refunds: 0, amounts: {} };
    if (row.status === 'charged') { app.units += 1; daily.units += 1; }
    if (row.status === 'refund') { app.refunds += 1; daily.refunds += 1; }
    if (row.status === 'partial refund') app.partialRefunds += 1;
    const cents = row.status === 'charged' ? row.cents : -row.cents;
    app.amounts[row.currency] = (app.amounts[row.currency] || 0) + cents;
    daily.amounts[row.currency] = (daily.amounts[row.currency] || 0) + cents;
  }
  for (const app of Object.values(result)) {
    app.amounts = Object.fromEntries(Object.entries(app.amounts).map(([currency, cents]) => [currency, cents / 100]));
    for (const day of Object.values(app.daily)) day.amounts = Object.fromEntries(Object.entries(day.amounts).map(([currency, cents]) => [currency, cents / 100]));
  }
  return result;
}

export function summarizeShipments(shipments, range) {
  const seen = new Set();
  const orders = new Set();
  const products = new Map();
  const daily = {};
  let cents = 0;
  let units = 0;
  for (const shipment of shipments) {
    if (seen.has(shipment.shipmentId)) continue;
    seen.add(shipment.shipmentId);
    const timestamp = Date.parse(shipment.shipmentDateTime);
    if (!Number.isFinite(timestamp)) throw new Error('Een bol-verzending mist een geldige datum.');
    const date = new Date(timestamp).toISOString().slice(0, 10);
    if (date < range.start || date > range.end) continue;
    if (!shipment.order?.orderId || !Array.isArray(shipment.shipmentItems) || !shipment.shipmentItems.length) throw new Error('Onvolledige bol-verzendgegevens.');
    orders.add(shipment.order.orderId);
    const day = daily[date] ||= { units: 0, revenue: 0 };
    for (const item of shipment.shipmentItems) {
      const quantity = item.quantityShipped;
      if (!Number.isInteger(quantity) || quantity < 0 || typeof item.unitPrice !== 'number' || item.unitPrice < 0 || !Number.isFinite(item.unitPrice)) throw new Error('Een bol-verzending mist aantallen of prijzen.');
      const itemCents = Math.round(item.unitPrice * 100) * quantity;
      units += quantity;
      cents += itemCents;
      day.units += quantity;
      day.revenue += itemCents;
      const ean = String(item.product?.ean || 'onbekend');
      const product = products.get(ean) || { ean, title: String(item.product?.title || ean).slice(0, 180), units: 0, revenue: 0, daily: {} };
      product.units += quantity;
      product.revenue += itemCents;
      product.daily[date] = (product.daily[date] || 0) + quantity;
      products.set(ean, product);
    }
  }
  for (const day of Object.values(daily)) day.revenue /= 100;
  return { range, units, orders: orders.size, revenue: cents / 100, currency: 'EUR', daily, products: [...products.values()].map(product => ({ ...product, revenue: product.revenue / 100 })).sort((a, b) => b.units - a.units), basis: 'Verzonden artikelen op verzenddatum. De bol-API levert maximaal drie maanden historie. Verkoopwaarde inclusief btw, vóór retouren, bol-kosten en uitbetaling.' };
}

export function installReport(text, packageId, range) {
  const [header, ...rows] = parseCsv(text.replace(/^\uFEFF/, ''));
  // Play exports use "Package name"; older reports use "Package Name".
  if (header) for (let i = 0; i < header.length; i++) if (header[i].trim().toLowerCase() === 'package name') header[i] = 'Package Name';
  const required = ['Date', 'Package Name', 'Daily User Installs', 'Daily User Uninstalls'];
  if (!header || required.some(name => !header.includes(name))) throw new Error('Het installatierapport mist vereiste kolommen.');
  const daily = new Map();
  const seen = new Set();
  for (const cells of rows) {
    if (cells.length !== header.length) throw new Error('Een installatieregel is onvolledig.');
    const row = Object.fromEntries(header.map((name, index) => [name, cells[index]]));
    if (row['Package Name'] !== packageId || row.Date < range.start || row.Date > range.end) continue;
    const key = row.Date + ':' + (row.Country || 'all');
    if (seen.has(key)) throw new Error('Dubbele dag/land-regels in het installatierapport.');
    seen.add(key);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.Date) || !/^\d+$/.test(row['Daily User Installs']) || !/^\d+$/.test(row['Daily User Uninstalls'])) throw new Error('Ongeldige installatietelling.');
    const optionalCounts = [
      ['Daily Device Installs', 'deviceInstalls'],
      ['Current Device Installs', 'currentDevices'],
      ['Current User Installs', 'currentUsers'],
      ['Total User Installs', 'totalUsers'],
      ['Active Device Installs', 'activeDevices'],
      ['Installs on active devices', 'activeDevices']
    ];
    for (const [column, field] of optionalCounts) if (header.includes(column) && row[column] !== '' && !/^\d+$/.test(row[column])) throw new Error('Ongeldige installatietelling.');
    const snapshotFields = optionalCounts.filter(([column]) => header.includes(column)).map(([, field]) => [field, null]);
    const day = daily.get(row.Date) || { date: row.Date, installs: 0, uninstalls: 0, ...Object.fromEntries(snapshotFields) };
    day.installs += Number(row['Daily User Installs']);
    day.uninstalls += Number(row['Daily User Uninstalls']);
    for (const [column, field] of optionalCounts) if (header.includes(column) && row[column] !== '') day[field] = (day[field] || 0) + Number(row[column]);
    daily.set(row.Date, day);
  }
  return [...daily.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function playMetricHeader(header, aliases) {
  const normalized = header.map(value => String(value || '').trim().toLowerCase());
  const result = {};
  for (const [key, variants] of Object.entries(aliases)) result[key] = normalized.findIndex(value => variants.includes(value));
  return result;
}

function validPlayDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

function reportNumber(value, label, { integer = false, maximum = 1_000_000_000 } = {}) {
  const text = String(value ?? '').trim();
  if (!text) return null;
  const pattern = integer ? /^\d+$/ : /^\d+(?:\.\d+)?$/;
  if (!pattern.test(text)) throw new Error(`Ongeldige ${label} in het Google Play-rapport.`);
  const number = Number(text);
  if (!Number.isFinite(number) || number < 0 || number > maximum) throw new Error(`Ongeldige ${label} in het Google Play-rapport.`);
  return number;
}

export function playRatingReport(text, packageId, range) {
  const [rawHeader, ...rows] = parseCsv(text.replace(/^\uFEFF/, ''));
  if (!rawHeader) throw new Error('Het Play-beoordelingenrapport is leeg.');
  const header = playMetricHeader(rawHeader, {
    date: ['date'], package: ['package name'], daily: ['daily average rating'], total: ['total average rating']
  });
  if (header.date < 0 || header.package < 0 || header.daily < 0 && header.total < 0) throw new Error('Het Play-beoordelingenrapport mist vereiste kolommen.');
  const result = new Map();
  for (const cells of rows) {
    if (cells.length !== rawHeader.length) throw new Error('Een regel in het Play-beoordelingenrapport is onvolledig.');
    const date = cells[header.date];
    if (cells[header.package] !== packageId || date < range.start || date > range.end) continue;
    if (!validPlayDate(date) || result.has(date)) throw new Error('Ongeldige of dubbele datum in het Play-beoordelingenrapport.');
    const daily = header.daily < 0 ? null : reportNumber(cells[header.daily], 'dagbeoordeling', { maximum: 5 });
    const total = header.total < 0 ? null : reportNumber(cells[header.total], 'totaalbeoordeling', { maximum: 5 });
    if (daily != null || total != null) result.set(date, { date, dailyAverage: daily, totalAverage: total });
  }
  return [...result.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function playStorePerformanceReport(text, packageId, range) {
  const [rawHeader, ...rows] = parseCsv(text.replace(/^\uFEFF/, ''));
  if (!rawHeader) throw new Error('Het Play-winkelprestatiesrapport is leeg.');
  const header = playMetricHeader(rawHeader, {
    date: ['date'], package: ['package name'], region: ['country / region'],
    acquisitions: ['store listing acquisitions'], visitors: ['store listing visitors']
  });
  if (header.date < 0 || header.package < 0 || header.region < 0 || header.acquisitions < 0 || header.visitors < 0) throw new Error('Het Play-winkelprestatiesrapport mist vereiste kolommen.');
  const daily = new Map();
  const seen = new Set();
  for (const cells of rows) {
    if (cells.length !== rawHeader.length) throw new Error('Een regel in het Play-winkelprestatiesrapport is onvolledig.');
    const date = cells[header.date];
    if (cells[header.package] !== packageId || date < range.start || date > range.end) continue;
    if (!validPlayDate(date)) throw new Error('Ongeldige datum in het Play-winkelprestatiesrapport.');
    const key = `${date}:${cells[header.region]}`;
    if (seen.has(key)) throw new Error('Dubbele datum/land-regel in het Play-winkelprestatiesrapport.');
    seen.add(key);
    const acquisitions = reportNumber(cells[header.acquisitions], 'store-installaties', { integer: true });
    const visitors = reportNumber(cells[header.visitors], 'storebezoekers', { integer: true });
    if (acquisitions == null || visitors == null) throw new Error('Een Play-winkelprestatietelling ontbreekt.');
    const day = daily.get(date) || { date, acquisitions: 0, visitors: 0 };
    day.acquisitions += acquisitions;
    day.visitors += visitors;
    daily.set(date, day);
  }
  return [...daily.values()].map(day => ({ ...day, conversionRate: day.visitors ? day.acquisitions / day.visitors : null })).sort((a, b) => a.date.localeCompare(b.date));
}

const playUsageMonths = new Map([
  ['jan', 1], ['januari', 1], ['feb', 2], ['februari', 2], ['mar', 3], ['mrt', 3], ['maart', 3], ['apr', 4], ['april', 4],
  ['may', 5], ['mei', 5], ['jun', 6], ['juni', 6], ['jul', 7], ['juli', 7], ['aug', 8], ['augustus', 8],
  ['sep', 9], ['sept', 9], ['september', 9], ['oct', 10], ['okt', 10], ['oktober', 10], ['nov', 11], ['november', 11], ['dec', 12], ['december', 12]
]);

function playUsageDate(value) {
  const date = String(value || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0, 10) === date) return date;
  const match = date.match(/^(\d{1,2})\s+([a-z.]+)\s+(\d{4})$/i);
  if (!match) return null;
  const month = playUsageMonths.get(match[2].toLowerCase().replace(/\.$/, ''));
  if (!month) return null;
  const iso = `${match[3]}-${String(month).padStart(2, '0')}-${String(match[1]).padStart(2, '0')}`;
  return Number.isFinite(Date.parse(iso)) && new Date(iso).toISOString().slice(0, 10) === iso ? iso : null;
}

export function playConsoleUsageReport(text, metric) {
  if (!['activeDevices', 'dailyActiveUsers', 'monthlyActiveUsers'].includes(metric)) throw new Error('Kies Actieve apparaten, Dagelijks actieve gebruikers of Maandelijks actieve gebruikers.');
  if (typeof text !== 'string' || text.length > 200000) throw new Error('Het Play Console-CSV-bestand mag maximaal 200 kB zijn.');
  const [rawHeader, ...rows] = parseCsv(text.replace(/^\uFEFF/, ''));
  const normalize = value => String(value || '').trim().toLowerCase().replace(/[\s_-]+/g, ' ');
  const header = rawHeader?.map(normalize) || [];
  const dateIndex = header.findIndex(value => ['date', 'datum'].includes(value));
  const dailyIndex = header.findIndex(value => ['daily', 'dagelijks', 'daily active users', 'dagelijks actieve gebruikers', 'active devices', 'actieve apparaten', 'monthly active users', 'maandelijks actieve gebruikers'].includes(value));
  if (!header.length || dateIndex < 0 || dailyIndex < 0) throw new Error('Dit CSV-bestand lijkt geen Play Console-statistiekexport. Exporteer de grafiek met de kolommen Datum en Dagelijks.');
  const result = [];
  const seen = new Set();
  for (const cells of rows) {
    if (cells.length !== rawHeader.length) throw new Error('Een rij in het Play Console-CSV-bestand is onvolledig.');
    const date = playUsageDate(cells[dateIndex]);
    if (!date) throw new Error('Een datum in het Play Console-CSV-bestand is ongeldig.');
    if (seen.has(date)) throw new Error('Het Play Console-CSV-bestand bevat meerdere regels voor dezelfde datum. Exporteer zonder uitsplitsing.');
    seen.add(date);
    const rawValue = String(cells[dailyIndex] || '').trim();
    if (!rawValue || /^[-–—]$/.test(rawValue)) continue;
    const normalized = rawValue.replace(/\s/g, '').replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(normalized)) throw new Error('Een meetwaarde in het Play Console-CSV-bestand is ongeldig.');
    const value = Number(normalized);
    if (!Number.isFinite(value) || value > 1000000000) throw new Error('Een meetwaarde in het Play Console-CSV-bestand valt buiten bereik.');
    result.push({ date, value });
  }
  if (!result.length || result.length > 4000) throw new Error('Er staan geen bruikbare meetwaarden in het Play Console-CSV-bestand.');
  return result.sort((a, b) => a.date.localeCompare(b.date));
}
