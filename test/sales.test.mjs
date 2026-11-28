import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync } from 'node:crypto';
import { deflateRawSync, crc32 } from 'node:zlib';
import { parseCsv, reportCsv, playReport, summarizePlay, summarizeShipments, installReport } from '../sales.mjs';
import { bol, play, dateRange } from '../integrations.mjs';

const apps = [{ id: 'nas', packageId: 'app.filestonas.android', productId: 'filestonas_pro' }, { id: 'euro', packageId: 'app.filestoeuro.android', productId: 'filestoeuro_pro_lifetime' }];
const range = { start: '2026-10-01', end: '2026-10-28' };
const header = 'Order Number,Order Charged Date,Financial Status,Package ID,SKU ID,Currency of Sale,Charged Amount,Product Title';
const row = (id, date, status, currency, amount, title = 'FilesToNAS', packageId = apps[0].packageId, product = apps[0].productId) => [id, date, status, packageId, product, currency, amount, title].join(',');

function zip(content) {
  const bytes = Buffer.from('\uFEFF' + content, 'utf16le');
  const compressed = deflateRawSync(bytes);
  const name = Buffer.from('report.csv');
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(crc32(bytes), 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(bytes.length, 22);
  local.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(crc32(bytes), 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(bytes.length, 24);
  central.writeUInt16LE(name.length, 28);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + name.length, 12);
  end.writeUInt32LE(local.length + name.length + compressed.length, 16);
  return Buffer.concat([local, name, compressed, central, name, end]);
}

test('CSV handles quoted currency amounts, escaped quotes and multiline product names', () => {
  assert.deepEqual(parseCsv('a,b,c\r\n"12,345.67","A ""quote""","one\ntwo"\r\n'), [['a', 'b', 'c'], ['12,345.67', 'A "quote"', 'one\ntwo']]);
  assert.throws(() => parseCsv('a,"unfinished'), /onafgesloten/);
});

test('install reports add country rows once and reject missing or duplicated measurements', () => {
  const header = 'Date,Package Name,Country,Daily User Installs,Daily User Uninstalls';
  const rows = [header, '2026-10-10,app.filestonas.android,NL,3,1', '2026-10-10,app.filestonas.android,DE,2,0'];
  assert.deepEqual(installReport(rows.join('\n'), apps[0].packageId, range), [{ date: '2026-10-10', installs: 5, uninstalls: 1 }]);
  assert.deepEqual(installReport(rows.join('\n').replace('Package Name', 'Package name'), apps[0].packageId, range), [{ date: '2026-10-10', installs: 5, uninstalls: 1 }]);
  assert.throws(() => installReport([...rows, rows[1]].join('\n'), apps[0].packageId, range), /Dubbele/);
  assert.throws(() => installReport('Date,Package Name\n', apps[0].packageId, range), /mist vereiste/);
});

test('Play reports count real purchases once, filter tests and products, and keep refunds and currencies separate', () => {
  const charged = row('GPA.1', '2026-10-10', 'charged', 'EUR', '7.49');
  const text = [header, charged, charged, row('GPA.2', '2026-10-11', 'charged', 'USD', '7.65'), row('GPA.1', '2026-10-10', 'partial refund', 'EUR', '-1.00'), row('GPA.1', '2026-10-10', 'refund', 'EUR', '-6.49'), row('GPA.test', '2026-10-12', 'charged', 'EUR', '7.49', 'Test: FilesToNAS'), row('GPA.else', '2026-10-13', 'charged', 'EUR', '99.99', 'Other', 'other.app', 'other'), row('GPA.old', '2026-09-30', 'charged', 'EUR', '4.99')].join('\n');
  const result = summarizePlay(playReport(text, range, apps), apps, range);
  assert.equal(result.nas.units, 2);
  assert.equal(result.nas.refunds, 1);
  assert.equal(result.nas.partialRefunds, 1);
  assert.deepEqual(result.nas.amounts, { EUR: 0, USD: 7.65 });
  assert.equal(result.euro.units, 0);
  assert.equal(JSON.stringify(result).includes('GPA.'), false);
});

test('Play report rejects wrong schemas and unfamiliar status rather than treating missing sales as zero', () => {
  assert.throws(() => playReport('Datum,EAN,Omzet\n', range, apps), /mist vereiste/);
  assert.throws(() => playReport([header, row('GPA.1', '2026-10-10', 'mystery', 'EUR', '7.49')].join('\n'), range, apps), /Onbekende/);
  assert.throws(() => playReport([header, row('GPA.1', '2026-10-10', 'charged', 'EUR', 'not-money')].join('\n'), range, apps), /bedrag/);
});

test('Google ZIP reports decode UTF-16 CSV and reject corrupt or truncated archives', () => {
  const text = [header, row('GPA.1', '2026-10-10', 'charged', 'EUR', '7.49', 'Café')].join('\r\n');
  const archive = zip(text);
  assert.equal(reportCsv(archive), text);
  assert.throws(() => reportCsv(archive.subarray(0, 18)), /ZIP/);
  const corrupted = Buffer.from(archive);
  const centralOffset = corrupted.readUInt32LE(corrupted.length - 6);
  corrupted.writeUInt32LE(0, centralOffset + 16);
  assert.throws(() => reportCsv(corrupted), /controle/);
});

test('bol counts shipped quantities, excludes outside-period data, and never persists customer details', () => {
  const shipment = { shipmentId: '1', shipmentDateTime: '2026-10-11T00:30:00+02:00', order: { orderId: 'o1' }, billingDetails: { firstName: 'PRIVATE' }, shipmentItems: [{ quantity: 5, quantityShipped: 2, unitPrice: 12.99, product: { ean: '123', title: 'Artikel' } }] };
  const result = summarizeShipments([shipment, shipment, { ...shipment, shipmentId: '2', shipmentDateTime: '2026-09-30T12:00:00Z' }], range);
  assert.equal(result.units, 2);
  assert.equal(result.orders, 1);
  assert.equal(result.revenue, 25.98);
  assert.deepEqual(result.daily['2026-10-10'], { units: 2, revenue: 25.98 });
  assert.equal(JSON.stringify(result).includes('PRIVATE'), false);
  assert.throws(() => summarizeShipments([{ ...shipment, shipmentItems: [{ unitPrice: 3 }] }], range), /aantallen/);
});

test('bol connector fetches both fulfilment methods and retains open orders when history fails', async context => {
  const calls = [];
  const day = dateRange().end;
  context.mock.method(globalThis, 'fetch', async url => {
    calls.push(String(url));
    if (String(url).includes('/token?')) return Response.json({ access_token: 'fake' });
    if (String(url).includes('/orders?')) return Response.json({ orders: [{ orderId: 'open' }] });
    if (String(url).includes('fulfilment-method=FBB')) return Response.json({ shipments: [] });
    if (String(url).includes('/shipments?')) return Response.json({ shipments: [{ shipmentId: 'test-shipment', shipmentDateTime: day + 'T12:00:00Z' }] });
    return Response.json({ shipmentId: 'test-shipment', shipmentDateTime: day + 'T12:00:00Z', order: { orderId: 'order' }, shipmentItems: [{ quantityShipped: 2, unitPrice: 3, product: { ean: 'ean', title: 'Artikel' } }] });
  });
  const result = await bol({ bolClientId: 'test-account', bolClientSecret: 'fake' });
  assert.equal(result.openOrders, 1);
  assert.equal(result.sales.units, 2);
  assert.ok(calls.some(url => url.includes('fulfilment-method=FBB')));
  context.mock.method(globalThis, 'fetch', async url => String(url).includes('/token?') ? Response.json({ access_token: 'fake' }) : String(url).includes('/orders?') ? Response.json({ orders: [] }) : new Response('', { status: 403 }));
  const partial = await bol({ bolClientId: 'test-account', bolClientSecret: 'fake' });
  assert.equal(partial.openOrders, 0);
  assert.ok(partial.salesError);
  assert.equal(partial.sales, undefined);
});

test('Play connector includes older monthly reports, binds generations, and marks gaps as partial', async context => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const account = JSON.stringify({ client_email: 'test@example.invalid', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) });
  const reportDate = dateRange().end;
  const archive = zip([header, row('GPA.1', reportDate, 'charged', 'EUR', '7.49')].join('\n'));
  const requests = [];
  context.mock.method(globalThis, 'fetch', async (url, options) => {
    requests.push({ url: String(url), options });
    if (String(url).includes('oauth2')) return Response.json({ access_token: 'fake' });
    if (String(url).includes('alt=media')) return new Response(archive);
    return Response.json({ items: [
      { name: 'sales/salesreport_202601.zip', generation: '123', size: String(archive.length), updated: new Date().toISOString() },
      { name: `sales/salesreport_${reportDate.slice(0, 7).replace('-', '')}.zip`, generation: '123', size: String(archive.length), updated: new Date().toISOString() }
    ] });
  });
  const result = await play({ googleServiceAccount: account, playBucket: 'pubsite_prod_rev_test' });
  assert.equal(result.apps.nas.units, 1);
  assert.ok(requests.some(request => request.url.includes('alt=media&generation=123')));
  assert.equal(result.range.start, '2026-01-01');
  assert.equal(result.partial, true);
  assert.equal(JSON.stringify(result).includes('GPA.1'), false);
  assert.equal(await play({ googleServiceAccount: account }), null);
});

test('Play app growth reads five actual app packages and reuses unchanged report generations', async context => {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const account = JSON.stringify({ client_email: 'test@example.invalid', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) });
  const packages = ['app.filestonas.android', 'app.filestoeuro.android', 'eu.scantonas.app', 'nl.klusrekentools.app', 'nl.woningdossier.woningdossier'];
  const date = dateRange().end;
  let downloads = 0;
  context.mock.method(globalThis, 'fetch', async address => {
    const url = new URL(address);
    if (url.hostname.includes('oauth2')) return Response.json({ access_token: 'fake' });
    if (url.searchParams.has('alt')) {
      downloads += 1;
      const packageId = packages.find(value => decodeURIComponent(url.pathname).includes(value));
      const old = decodeURIComponent(url.pathname).includes('202001');
      return new Response(Buffer.from('\uFEFFDate,Package Name,Country,Daily User Installs,Daily User Uninstalls,Daily Device Installs,Total User Installs\n' + `${old ? '2020-01-01' : date},${packageId},NL,3,1,${old ? 8 : 5},0\n`, 'utf16le'));
    }
    const prefix = url.searchParams.get('prefix');
    if (!prefix.startsWith('stats/installs/')) return Response.json({ items: [] });
    if (!url.searchParams.has('pageToken')) return Response.json({ items: [{ name: prefix + '202001_country.csv', generation: '455', size: '200' }], nextPageToken: 'second' });
    return Response.json({ items: [{ name: prefix + date.slice(0, 7).replace('-', '') + '_country.csv', generation: '456', size: '200' }] });
  });
  const config = { googleServiceAccount: account, playStatsBucket: 'pubsite_prod_stats_test' };
  const result = await play(config);
  assert.equal(Object.keys(result.growth.apps).length, 5);
  assert.equal(result.growth.apps.nas.daily[0].installs, 3);
  assert.equal(result.growth.apps.nas.daily[0].uninstalls, 1);
  assert.equal(result.growth.apps.nas.daily[0].date, '2020-01-01');
  assert.equal(result.growth.apps.nas.daily.at(-1).totalDeviceInstalls, 13);
  assert.equal(result.growth.apps.nas.daily.at(-1).totalUsers, 0);
  await play(config);
  assert.equal(downloads, 10);
});
