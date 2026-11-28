import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes } from 'node:crypto';
import webpush from 'web-push';
import { createPush, validateSubscription } from '../push.mjs';
const subscription = () => ({endpoint:'https://updates.push.services.mozilla.com/wpush/v2/test',keys:{p256dh:webpush.generateVAPIDKeys().publicKey,auth:randomBytes(16).toString('base64url')}});
function setup(t,send) {
  const db=new DatabaseSync(':memory:'); t.after(()=>db.close());
  db.exec('CREATE TABLE state(key TEXT PRIMARY KEY,value TEXT); CREATE TABLE events(id INTEGER PRIMARY KEY,at TEXT,type TEXT,message TEXT)');
  const options={encrypt:s=>'encrypted:'+Buffer.from(s).toString('base64'),decrypt:s=>Buffer.from(s.slice(10),'base64').toString(),send};
  return {db,options,push:createPush(db,options)};
}
test('push restricts endpoints and validates keys before making a request',()=>{
  const value=subscription(); assert.equal(validateSubscription(value).endpoint,value.endpoint);
  for (const endpoint of ['http://updates.push.services.mozilla.com/test','https://127.0.0.1/test','https://updates.push.services.mozilla.com.evil.invalid/test','https://user@fcm.googleapis.com/test','https://fcm.googleapis.com:444/test']) assert.throws(()=>validateSubscription({...value,endpoint}));
  assert.throws(()=>validateSubscription({...value,keys:{...value.keys,auth:'short'}}));
});
test('push persists encrypted keys, skips old events and sends a new event once',async t=>{
  const messages=[]; const {db,push,options}=setup(t,async (s,p,o)=>{messages.push({s,p:JSON.parse(p),o});return {statusCode:201};});
  db.prepare('INSERT INTO events VALUES(?,?,?,?)').run(1,'now','order','old order');
  const sub=subscription(); push.subscribe(sub);
  assert.ok(!db.prepare('SELECT subscription FROM push_devices').get().subscription.includes(sub.endpoint));
  assert.equal(createPush(db,options).publicKey,push.publicKey);
  await push.flush(); assert.equal(messages.length,0);
  db.prepare('INSERT INTO events VALUES(?,?,?,?)').run(2,'now','order','new order');
  await push.flush(); await push.flush(); push.subscribe(sub); await push.flush();
  assert.equal(messages.length,1); assert.equal(messages[0].p.body,'new order');
  assert.equal(messages[0].p.url,'/#sales'); assert.equal(messages[0].o.vapidDetails.publicKey,push.publicKey);
  await push.test(sub); assert.match(messages[1].p.title,/testmelding/);
  push.unsubscribe(sub); await assert.rejects(push.test(sub));
});
test('push retries failed delivery without advancing cursor and removes expired subscriptions',async t=>{
  let status=503; const {db,push}=setup(t,async()=>{throw Object.assign(Error('failure'),{statusCode:status});});
  push.subscribe(subscription()); db.prepare('INSERT INTO events VALUES(?,?,?,?)').run(1,'now','sale','sale');
  await push.flush(); let device=db.prepare('SELECT * FROM push_devices').get();
  assert.equal(device.cursor,0); assert.equal(device.failures,1); assert.ok(device.next_attempt>Date.now());
  db.exec('UPDATE push_devices SET next_attempt=0'); status=410;
  await push.flush(); assert.equal(db.prepare('SELECT COUNT(*) AS n FROM push_devices').get().n,0);
});
