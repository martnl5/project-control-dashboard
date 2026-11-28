const statuses = new Set(['pending', 'approved', 'rejected', 'paid']);

export function initAffiliates(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS affiliate_leads(
    source TEXT NOT NULL, external_id TEXT NOT NULL, domain TEXT NOT NULL,
    date TEXT NOT NULL, status TEXT NOT NULL, commission_cents INTEGER,
    currency TEXT NOT NULL, updated TEXT NOT NULL,
    PRIMARY KEY(source,external_id)
  )`);
}

// Provider adapters supply this contract after verifying their own report format.
// No names, contact information or invented conversion estimates are stored.
export function importAffiliateReport(db, input, domains) {
  if (input?.source !== 'slimster' || !Array.isArray(input.rows) || input.rows.length > 1000) throw new Error('Ongeldig affiliate-rapport.');
  const allowed = new Set(domains);
  const rows = input.rows.map(row => {
    if (!row || typeof row.externalId !== 'string' || !/^[\w.-]{1,120}$/.test(row.externalId) ||
        !allowed.has(row.domain) || !statuses.has(row.status) ||
        typeof row.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
        !Number.isFinite(Date.parse(row.date)) || new Date(row.date).toISOString().slice(0, 10) !== row.date ||
        !/^[A-Z]{3}$/.test(row.currency || '') ||
        !(row.commissionCents === null || (Number.isSafeInteger(row.commissionCents) && Math.abs(row.commissionCents) <= 1000000000))) throw new Error('Affiliate-regel mist een geldige bron-ID, website, datum, status of commissie.');
    return row;
  });
  db.exec('BEGIN IMMEDIATE');
  try {
    const put = db.prepare(`INSERT INTO affiliate_leads(source,external_id,domain,date,status,commission_cents,currency,updated)
      VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(source,external_id) DO UPDATE SET domain=excluded.domain,date=excluded.date,
      status=excluded.status,commission_cents=excluded.commission_cents,currency=excluded.currency,updated=excluded.updated`);
    const now = new Date().toISOString();
    for (const row of rows) put.run(input.source, row.externalId, row.domain, row.date, row.status, row.commissionCents, row.currency, now);
    db.exec('COMMIT');
  } catch (error) { db.exec('ROLLBACK'); throw error; }
  return rows.length;
}

export function affiliateOverview(db) {
  return db.prepare('SELECT source,external_id AS externalId,domain,date,status,commission_cents AS commissionCents,currency,updated FROM affiliate_leads ORDER BY date DESC,external_id DESC').all();
}
