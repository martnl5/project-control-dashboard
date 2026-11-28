import test from 'node:test';
import assert from 'node:assert/strict';
import { installReport, decodeCsv } from '../sales.mjs';
import { pickInstallFiles } from '../integrations.mjs';

const overviewCsv = `Date,Package name,Daily Device Installs,Daily Device Uninstalls,Daily Device Upgrades,Total User Installs,Daily User Installs,Daily User Uninstalls,Active Device Installs,Install events,Update events,Uninstall events
2026-11-01,app.filestonas.android,2,0,0,0,1,2,46,2,0,2
2026-11-02,app.filestonas.android,0,0,0,0,0,0,50,0,0,0
2026-11-03,app.filestonas.android,2,0,0,0,3,1,49,2,1,1
2026-11-04,app.filestonas.android,2,0,0,0,2,2,47,2,0,3
2026-11-05,app.filestonas.android,0,0,0,0,0,1,43,0,0,1
2026-11-06,app.filestonas.android,1,0,0,0,1,0,51,1,1,0
`;

test('overview install report is parsed per day', () => {
  const rows = installReport(decodeCsv(Buffer.from(overviewCsv)), 'app.filestonas.android', { start: '1970-01-01', end: '9999-12-31' });
  assert.equal(rows.length, 6);
  assert.equal(rows.at(-1).date, '2026-11-06');
  assert.equal(rows.reduce((sum, day) => sum + day.installs, 0), 7);
  assert.equal(rows.reduce((sum, day) => sum + day.deviceInstalls, 0), 7);
});

test('install files: overview preferred, country as fallback, one file per month', () => {
  const p = 'stats/installs/installs_app.filestonas.android_';
  const items = [
    { name: p + '202610_country.csv' },
    { name: p + '202611_country.csv' },
    { name: p + '202611_overview.csv' },
    { name: p + '202609_overview.csv' },
    { name: p + '202611_os_version.csv' }
  ];
  const picked = pickInstallFiles(items, { start: '1970-01-01', end: '2026-11-11' }).map(file => file.name.slice(p.length));
  assert.deepEqual(picked, ['202609_overview.csv', '202610_country.csv', '202611_overview.csv']);
});
