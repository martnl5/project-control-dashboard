import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { scheduleBolFollowups } from '../bol-followups.mjs';

test('bol reminder is due after seven days and survives completion and repeated imports', () => {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE tasks(id INTEGER PRIMARY KEY,project TEXT,title TEXT,priority TEXT,due TEXT,created TEXT,done INTEGER DEFAULT 0)');
  const sales = { followups: [{ account: 'seller', orderId: 'C123', orderPlacedDateTime: '2026-11-01T12:00:00+01:00' }] };
  assert.equal(scheduleBolFollowups(db, sales, 'aluvio', new Date('2026-11-08T10:59:59Z')), 0);
  assert.equal(scheduleBolFollowups(db, sales, 'aluvio', new Date('2026-11-08T11:00:00Z')), 1);
  assert.equal(db.prepare('SELECT due FROM tasks').get().due, '2026-11-08');
  db.exec('UPDATE tasks SET done=1');
  assert.equal(scheduleBolFollowups(db, sales, 'aluvio', new Date('2026-11-10')), 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n, 1);
  assert.equal(scheduleBolFollowups(db, { followups: [{ account: 'seller', orderId: 'bad', orderPlacedDateTime: null }] }, 'aluvio'), 0);
  db.close();
});
