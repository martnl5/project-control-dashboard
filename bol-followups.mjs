// Persist one follow-up per order, including after task completion and restarts.
export function scheduleBolFollowups(db, sales, project, now = new Date()) {
  if (!project) return 0;
  db.exec('CREATE TABLE IF NOT EXISTS bol_followups(order_key TEXT PRIMARY KEY, task_id INTEGER NOT NULL)');
  let created = 0;
  for (const order of sales?.followups || []) {
    if (!/^[a-zA-Z0-9-]+$/.test(order.orderId || '') || !order.account || typeof order.orderPlacedDateTime !== 'string') continue;
    const placed = new Date(order.orderPlacedDateTime);
    if (!Number.isFinite(placed.getTime()) || placed > now) continue;
    const due = new Date(placed.getTime() + 7 * 86400000);
    if (due > now) continue;
    const key = `${order.account}:${order.orderId}`;
    db.exec('BEGIN IMMEDIATE');
    try {
      if (!db.prepare('SELECT 1 FROM bol_followups WHERE order_key=?').get(key)) {
        const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(due);
        const task = db.prepare('INSERT INTO tasks(project,title,priority,due,created) VALUES(?,?,?,?,?)').run(project,
          `bol ${order.orderId}: factuur versturen, vragen of alles naar wens is en reviewverzoek toevoegen`,
          'normaal', date, now.toISOString());
        db.prepare('INSERT INTO bol_followups(order_key,task_id) VALUES(?,?)').run(key, task.lastInsertRowid);
        created++;
      }
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
  }
  return created;
}
