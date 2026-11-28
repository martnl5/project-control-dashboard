import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { initAffiliates, importAffiliateReport, affiliateOverview } from '../affiliate.mjs';

test('affiliate imports update a lead without duplicating it and preserve unknown commission', () => {
  const db = new DatabaseSync(':memory:');
  initAffiliates(db);
  const row = { externalId: 'lead-1', domain: 'klusrekentools.nl', date: '2026-11-01', status: 'pending', currency: 'EUR', commissionCents: null };
  importAffiliateReport(db, { source: 'slimster', rows: [row] }, [row.domain]);
  assert.equal(affiliateOverview(db)[0].commissionCents, null);
  importAffiliateReport(db, { source: 'slimster', rows: [{ ...row, status: 'approved', commissionCents: 1299 }] }, [row.domain]);
  const rows = affiliateOverview(db);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].status, 'approved');
  assert.equal(rows[0].commissionCents, 1299);
  db.close();
});

test('affiliate reports reject invalid rows before writing any part of the report', () => {
  const db = new DatabaseSync(':memory:');
  initAffiliates(db);
  const row = { externalId: 'lead-1', domain: 'klusrekentools.nl', date: '2026-11-01', status: 'pending', currency: 'EUR', commissionCents: 0 };
  for (const invalid of [{ date: '2026-02-30' }, { domain: 'other.example' }, { commissionCents: 1.25 }, { status: 'unknown' }]) {
    assert.throws(() => importAffiliateReport(db, { source: 'slimster', rows: [row, { ...row, externalId: 'lead-2', ...invalid }] }, [row.domain]));
    assert.equal(affiliateOverview(db).length, 0);
  }
  db.close();
});
