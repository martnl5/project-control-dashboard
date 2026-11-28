import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createApplication, validateSettings } from '../server.mjs';

const password = 'test-only-password-very-long';

test('mail accounts and messages require login, protect credentials and support read-only import', async context => {
  const {request,origin,application}=await fixture(context,{mailReader:async()=>({uidValidity:'1',messages:[{uid:1,subject:'Mail test',text:'Test content',date:'2026-11-11T12:00:00Z'}],total:1,unread:0})});
  assert.equal((await fetch(origin+'/api/mail/accounts')).status,401);
  const accounts=await(await request('mail/accounts')).json();
  assert.equal(accounts.accounts.length,10);
  const id=accounts.accounts[0].id;
  assert.equal((await request('mail/accounts/'+id,{method:'PUT',body:{password:'mail-api-secret',enabled:true},headers:{'X-CSRF-Token':''}})).status,403);
  const saved=await request('mail/accounts/'+id,{method:'PUT',body:{password:'mail-api-secret',enabled:true}});
  assert.equal(saved.status,200);
  assert.equal((await saved.text()).includes('mail-api-secret'),false);
  await application.mail.sync();
  const messages=await(await request('mail/messages')).json();
  assert.equal(messages.messages[0].subject,'Mail test');
  const message=await(await request('mail/messages/'+messages.messages[0].id)).json();
  assert.equal(message.text,'Test content');
  assert.equal((await request('mail/messages/'+message.id,{method:'PATCH',body:{project:'nas'}})).status,200);
  assert.equal((await request('mail/messages/'+message.id,{method:'PATCH',body:{project:'not-a-project'}})).status,400);
  assert.equal((await request('mail/messages?limit=99999')).status,400);
  const overview=await(await request('overview')).text();
  assert.equal(overview.includes('Test content'),false);
  const png=readFileSync(new URL('./fixtures/thunderbird-test-qr.png',import.meta.url));
  assert.equal((await request('mail/import',{method:'POST',body:{image:'data:image/png;base64,'+png.toString('base64')},headers:{'X-CSRF-Token':''}})).status,403);
  const imported=await request('mail/import',{method:'POST',body:{image:'data:image/png;base64,'+png.toString('base64')}});
  assert.equal(imported.status,200);
  assert.equal((await imported.text()).includes('synthetic-test-password'),false);
  assert.equal((await request('disconnect',{method:'POST',body:{id:'email'}})).status,200);
  assert.equal(application.mail.accounts().some(a=>a.configured),false);
  assert.equal(application.mail.messages({}).length,1);
});

test('push routes require login and CSRF and do not accept arbitrary endpoints', async context => {
  const {request,origin}=await fixture(context);
  assert.equal((await fetch(origin+'/api/push/key')).status,401);
  const key=await (await request('push/key')).json(); assert.equal(typeof key.publicKey,'string'); assert.equal(key.privateKey,undefined);
  assert.equal((await request('push/subscribe',{method:'POST',body:{},headers:{'X-CSRF-Token':''}})).status,403);
  assert.equal((await request('push/subscribe',{method:'POST',body:{endpoint:'http://127.0.0.1'}})).status,400);
  for (const path of ['sw.js','push-client.js']) assert.equal((await fetch(origin+'/'+path)).status,200);
});

test('income converts foreign revenue to EUR, counts earned leads once and refuses missing rates', async context => {
  const { application } = await fixture(context);
  const { db } = application;
  const state = value => db.prepare('INSERT OR REPLACE INTO state(key,value) VALUES(?,?)').run('eur-exchange-rates', JSON.stringify(value));
  state({ rates: { EUR:1, USD:2, PHP:50 }, date:new Date().toISOString(), fetched:new Date().toISOString() });
  const save = (id,data) => db.prepare('INSERT OR REPLACE INTO sources(id,status,attempted,success,error,data) VALUES(?,?,?,?,?,?)').run(id,'connected',new Date().toISOString(),new Date().toISOString(),null,JSON.stringify(data));
  save('shopify',{currency:'EUR',revenue:10,range:{start:'2026-01-01',end:'2026-11-11'}});
  save('bol',{sales:{daily:{'2026-11-10':{revenue:20}},range:{start:'2026-01-01',end:'2026-11-11'}}});
  save('play',{apps:{nas:{daily:{'2026-11-10':{amounts:{USD:20,PHP:500}}}}}});
  for (const [id,status] of [['1','approved'],['2','paid'],['3','pending'],['4','rejected']]) db.prepare('INSERT INTO affiliate_leads VALUES(?,?,?,?,?,?,?,?)').run('slimster',id,'klusrekentools.nl','2026-11-10',status,500,'EUR',new Date().toISOString());
  assert.deepEqual(application.overview().income.totals,{bol:20,shopify:10,google:20,leads:10});
  assert.equal(application.overview().income.total,60);
  state({rates:{EUR:1},date:'2020-01-01',fetched:'2020-01-01'});
  assert.equal(application.overview().income.totals.google,null);
  assert.equal(application.overview().income.total,null);
  assert.equal(application.overview().income.rateStale,true);
  assert.deepEqual(application.overview().income.missingCurrencies.sort(),['PHP','USD']);
});
test('card layout persists on NAS and new sessions while rejecting unsafe sizes and CSRF', async context => {
  const {request,directory,origin}=await fixture(context);
  const layout={cards:{'card-test':{width:'medium',height:300,visible:false,order:2}}};
  assert.equal((await request('layout',{method:'POST',body:layout,headers:{'X-CSRF-Token':''}})).status,403);
  assert.equal((await request('layout',{method:'POST',body:{cards:{bad:{width:'small',height:9999,visible:true,order:0}}}})).status,400);
  assert.equal((await request('layout',{method:'POST',body:layout})).status,200);
  assert.deepEqual((await (await request('overview')).json()).layout,layout);
  assert.equal((await request('layout',{method:'POST',body:{cards:{constructor:{width:'small',height:300,visible:true,order:0}}}})).status,400);
  assert.deepEqual(await (await request('layout')).json(),layout);
  for(const file of ['layout.js','layout.css']) assert.equal((await fetch(origin+'/'+file)).status,200);
  const reopened=createApplication({dataDir:directory,password,background:false});
  try{assert.deepEqual(reopened.overview().layout,layout);}finally{await reopened.close();}
});
test('bulk tasks validate the whole selection before changing any task', async context => {
  const { request, application } = await fixture(context);
  const { id } = await (await request('tasks', { method: 'POST', body: { title: 'Bulk test', project: 'klus' } })).json();
  assert.equal((await request('tasks/bulk', { method: 'PATCH', body: { ids: [id, 999999], done: true } })).status, 404);
  assert.equal(application.db.prepare('SELECT done FROM tasks WHERE id=?').get(id).done, 0);
  assert.equal((await request('tasks/bulk', { method: 'PATCH', body: { ids: [id], done: true }, headers: { 'X-CSRF-Token': '' } })).status, 403);
  assert.equal((await request('tasks/bulk', { method: 'PATCH', body: { ids: [id, id], done: true } })).status, 200);
  assert.equal(application.db.prepare('SELECT done FROM tasks WHERE id=?').get(id).done, 1);
});
async function fixture(context, options = {}) {
  const directory = mkdtempSync(join(tmpdir(), 'projectcontrol-test-'));
  const application = createApplication({ dataDir: directory, password, background: false, ...options });
  context.after(async () => {
    await application.close();
    assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + '\\') || resolve(directory).startsWith(resolve(tmpdir()) + '/'));
    rmSync(directory, { recursive: true, force: true });
  });
  await new Promise(resolveReady => application.server.listen(0, '127.0.0.1', resolveReady));
  const origin = `http://127.0.0.1:${application.server.address().port}`;
  const login = await fetch(origin + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
  const { csrf } = await login.json();
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const request = (path, options = {}) => fetch(origin + '/api/' + path, { ...options, headers: { Cookie: cookie, 'Content-Type': 'application/json', 'X-CSRF-Token': csrf, Origin: origin, ...options.headers }, ...(options.body ? { body: JSON.stringify(options.body) } : {}) });
  return { application, request, origin, directory, cookie, csrf };
}

test('starts without fake metrics, tasks or inferred progress', async context => {
  const { request } = await fixture(context);
  const result = await (await request('overview')).json();
  assert.equal(result.tasks.length, 0);
  assert.equal(result.logs.length, 0);
  assert.equal(result.sources.shopify.data, null);
  assert.equal(result.sources.google.data, null);
  assert.equal(result.connections.every(connection => !connection.configured), true);
  assert.equal(result.ai.configured, false);
});

test('requires a strong initial password', () => {
  assert.throws(() => createApplication({ password: 'short', background: false }), /minimaal 14/);
});

test('healthcheck exposes no private data and APIs require login', async context => {
  const { origin } = await fixture(context);
  assert.deepEqual(await (await fetch(origin + '/health')).json(), { ok: true });
  assert.equal((await fetch(origin + '/api/overview')).status, 401);
  assert.equal((await fetch(origin + '/api/logs-export')).status, 401);
  assert.equal((await fetch(origin + '/api/settings')).status, 401);
});

test('rejects CSRF and foreign origins', async context => {
  const { request } = await fixture(context);
  assert.equal((await request('tasks', { method: 'POST', body: { title: 'Wrong', project: 'klus' }, headers: { 'X-CSRF-Token': '' } })).status, 403);
  assert.equal((await request('tasks', { method: 'POST', body: { title: 'Wrong', project: 'klus' }, headers: { Origin: 'https://evil.example' } })).status, 403);
});

test('PUBLIC_ORIGIN accepts a comma-separated allow list', async context => {
  const { request } = await fixture(context);
  const previous = process.env.PUBLIC_ORIGIN;
  process.env.PUBLIC_ORIGIN = 'https://dashboard.example, http://192.168.178.142:3080';
  context.after(() => { if (previous === undefined) delete process.env.PUBLIC_ORIGIN; else process.env.PUBLIC_ORIGIN = previous; });
  assert.equal((await request('tasks', { method: 'POST', body: { title: 'Allowed', project: 'klus' }, headers: { Origin: 'https://dashboard.example' } })).status, 201);
  assert.equal((await request('tasks', { method: 'POST', body: { title: 'Allowed too', project: 'klus' }, headers: { Origin: 'http://192.168.178.142:3080' } })).status, 201);
  assert.equal((await request('tasks', { method: 'POST', body: { title: 'Wrong', project: 'klus' }, headers: { Origin: 'https://dashboard.example.evil' } })).status, 403);
});

test('creates and completes persistent tasks with Unicode', async context => {
  const { request, application } = await fixture(context);
  const result = await (await request('tasks', { method: 'POST', body: { title: 'Thuisbatterij 🏡 onderzoeken', project: 'klus', priority: 'hoog', due: '2026-11-30' } })).json();
  assert.ok(result.id);
  assert.equal((await request('tasks/' + result.id, { method: 'PATCH', body: { done: true } })).status, 200);
  assert.equal(application.db.prepare('SELECT done FROM tasks WHERE id=?').get(result.id).done, 1);
  assert.equal(application.db.prepare('SELECT title FROM tasks WHERE id=?').get(result.id).title, 'Thuisbatterij 🏡 onderzoeken');
});

test('validates project, priority and actual calendar dates', async context => {
  const { request } = await fixture(context);
  for (const input of [ { title: 'Test', project: 'unknown' }, { title: '', project: 'klus' }, { title: 'Test', project: 'klus', priority: 'urgent' }, { title: 'Test', project: 'klus', due: '2026-02-31' } ]) {
    assert.equal((await request('tasks', { method: 'POST', body: input })).status, 400);
  }
});

test('encrypts credentials and never returns saved secrets to the browser', async context => {
  const { request, directory } = await fixture(context);
  const token = 'fake-shopify-secret-not-real';
  assert.equal((await request('settings', { method: 'POST', body: { shopifyDomain: 'example.myshopify.com', shopifyToken: token } })).status, 200);
  assert.equal(readFileSync(join(directory, 'settings.enc'), 'utf8').includes(token), false);
  const result = await (await request('settings')).json();
  assert.equal(result.values.shopifyToken, '');
  assert.equal(result.saved.shopifyToken, true);
  await request('settings', { method: 'POST', body: { shopifyToken: '' } });
  assert.equal((await (await request('settings')).json()).saved.shopifyToken, true);
  assert.equal(JSON.stringify(await (await request('export')).json()).includes(token), false);
});

test('disconnect removes only that connection and retains tasks', async context => {
  const { request } = await fixture(context);
  await request('settings', { method: 'POST', body: { imapUser: 'fake@example.test', imapPassword: 'fake-password' } });
  await request('tasks', { method: 'POST', body: { title: 'Keep this task', project: 'nas' } });
  await request('disconnect', { method: 'POST', body: { id: 'email' } });
  const settings = await (await request('settings')).json();
  assert.equal(settings.saved.imapPassword, undefined);
  assert.equal((await (await request('overview')).json()).tasks.length, 1);
});

test('chat logger is encrypted, readable after login and idempotent', async context => {
  const { request, application } = await fixture(context);
  const record = { title: 'Calculatorgesprek', project: 'klus', source: 'Codex · lokale chat', externalId: 'session-1:0', content: 'BESLUIT: we onderzoeken eerst een thuisbatterijcalculator.' };
  const first = await (await request('logs', { method: 'POST', body: record })).json();
  const second = await (await request('logs', { method: 'POST', body: record })).json();
  assert.equal(first.id, second.id);
  assert.equal(second.duplicate, true);
  const stored = application.db.prepare('SELECT content FROM logs WHERE id=?').get(first.id);
  assert.equal(stored.content.includes('thuisbatterijcalculator'), false);
  assert.equal((await (await request('logs/' + first.id)).json()).content, record.content);
  assert.equal((await (await request('overview')).json()).logs[0].content, undefined);
});

test('changed chat chunks update rather than duplicate and are queued again', async context => {
  const { request, application } = await fixture(context);
  const initial = { title: 'Updates', project: 'nas', source: 'Codex', externalId: 'session:0', content: 'Eerste bericht in deze sessie.' };
  const first = await (await request('logs', { method: 'POST', body: initial })).json();
  application.db.prepare('UPDATE logs SET processed_hash=? WHERE id=?').run('previous', first.id);
  const next = await (await request('logs', { method: 'POST', body: { ...initial, content: initial.content + '\nTweede bericht.' } })).json();
  assert.equal(next.id, first.id);
  assert.equal(next.updated, true);
  assert.equal(application.db.prepare('SELECT processed_hash FROM logs WHERE id=?').get(first.id).processed_hash, '');
  assert.equal((await (await request('overview')).json()).logs.length, 1);
  assert.equal(application.db.prepare('SELECT COUNT(*) AS total FROM log_revisions').get().total, 1);
});

test('external ingest requires its dedicated token', async context => {
  const { request, origin } = await fixture(context);
  const previous = process.env.LOGGER_TOKEN;
  process.env.LOGGER_TOKEN = 'a'.repeat(64);
  context.after(() => { if (previous === undefined) delete process.env.LOGGER_TOKEN; else process.env.LOGGER_TOKEN = previous; });
  const payload = { title: 'Automatic log', project: 'euro', content: 'Een geautomatiseerd aangeleverd gesprek.' };
  assert.equal((await fetch(origin + '/api/logger/ingest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })).status, 401);
  const response = await fetch(origin + '/api/logger/ingest', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.LOGGER_TOKEN}` }, body: JSON.stringify(payload) });
  assert.equal(response.status, 201);
  assert.equal((await (await request('overview')).json()).logs.length, 1);
});

test('AI is not called without configuration and explicit consent', async context => {
  const { request, application } = await fixture(context);
  assert.equal((await request('ai', { method: 'POST', body: { question: 'Wat nu?', consent: false } })).status, 400);
  assert.equal((await request('ai', { method: 'POST', body: { question: 'Wat nu?', consent: true } })).status, 400);
  assert.equal(application.db.prepare('SELECT COUNT(*) AS total FROM ai_usage').get().total, 0);
});

test('settings reject unknown keys and dangerous domains', () => {
  for (const input of [ { arbitrary: 'value' }, { shopifyDomain: 'localhost' }, { aiProvider: 'unknown' }, { aiLimit: '0' }, { telegramUserId: '-12345' }, { googleServiceAccount: '{}' }, { loggerAI: 'perhaps' } ]) assert.throws(() => validateSettings(input));
});

test('Play Console settings reuse Google access, validate report buckets and hide the optional private key', async context => {
  const { request } = await fixture(context);
  const account = JSON.stringify({ client_email: 'test@example.invalid', private_key: 'fake-private-key' });
  assert.equal((await request('settings', { method: 'POST', body: { googleServiceAccount: account, playBucket: 'gs://pubsite_prod_rev_test/' } })).status, 200);
  assert.equal((await (await request('overview')).json()).connections.find(connection => connection.id === 'play').configured, true);
  assert.equal((await request('settings', { method: 'POST', body: { playServiceAccount: account, playStatsBucket: 'pubsite_prod_test' } })).status, 200);
  const settings = await (await request('settings')).json();
  assert.equal(settings.values.playBucket, 'pubsite_prod_rev_test');
  assert.equal(settings.values.playServiceAccount, '');
  assert.equal(settings.saved.playServiceAccount, true);
  assert.equal((await request('settings', { method: 'POST', body: { playBucket: 'gs://pubsite_prod_8632148476590651444/sales/' } })).status, 200);
  assert.equal((await (await request('settings')).json()).values.playBucket, 'pubsite_prod_8632148476590651444');
  assert.equal((await request('settings', { method: 'POST', body: { playBucket: 'https://untrusted.example/' } })).status, 400);
  assert.equal((await request('settings', { method: 'POST', body: { gaKlusBe: 'not-numeric' } })).status, 400);
});

test('session cookie is HttpOnly and SameSite Strict; logout revokes it', async context => {
  const { origin, request } = await fixture(context);
  const response = await fetch(origin + '/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
  assert.match(response.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  assert.equal((await request('logout', { method: 'POST', body: {} })).status, 200);
  assert.equal((await request('overview')).status, 401);
});

test('static assets have restrictive CSP and no external script sources', async context => {
  const { origin } = await fixture(context);
  for (const path of ['/', '/app.js', '/style.css', '/icon.svg']) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-security-policy'), /script-src 'self'/);
  }
  assert.equal((await fetch(origin + '/server.mjs')).status, 404);
  assert.equal((await fetch(origin + '/data/master.key')).status, 404);
});

test('secrets and log content survive application restart', async context => {
  const directory = mkdtempSync(join(tmpdir(), 'projectcontrol-test-'));
  const initial = createApplication({ dataDir: directory, password, background: false });
  initial.db.prepare('INSERT INTO tasks(project,title,priority,created) VALUES(?,?,?,?)').run('klus', 'Persistent task', 'normaal', new Date().toISOString());
  await initial.close();
  const reopened = createApplication({ dataDir: directory, password, background: false });
  assert.equal(reopened.overview().tasks[0].title, 'Persistent task');
  assert.ok(existsSync(join(directory, 'master.key')));
  await reopened.close();
  context.after(() => rmSync(directory, { recursive: true, force: true }));
});

test('automatic memory extraction requires a literal evidence quote and never completes tasks', async context => {
  const { request, application } = await fixture(context);
  await request('settings', { method: 'POST', body: { aiProvider: 'openai', aiModel: 'test-model', aiKey: 'fake-not-real', aiLimit: '5', loggerAI: 'ja' } });
  const phrase = 'We gaan eerst de thuisbatterijcalculator onderzoeken.';
  const created = await (await request('logs', { method: 'POST', body: { title: 'Besluit', project: 'klus', content: phrase } })).json();
  application.db.prepare('UPDATE logs SET updated=? WHERE id=?').run('2020-01-01T00:00:00.000Z', created.id);
  const previousFetch = globalThis.fetch;
  context.after(() => { globalThis.fetch = previousFetch; });
  globalThis.fetch = async (url, options) => {
    if (String(url).startsWith('https://api.openai.com/')) return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({ items: [ { kind: 'actie', text: 'Thuisbatterijcalculator onderzoeken', evidence: phrase }, { kind: 'wijziging', text: 'Alles is live gezet', evidence: 'Dit citaat bestaat niet in de bron.' } ] }) }] }] });
    return previousFetch(url, options);
  };
  await application.extractMemory();
  assert.equal(application.db.prepare('SELECT COUNT(*) AS total FROM memories').get().total, 1);
  const tasks = application.overview().tasks;
  assert.equal(tasks.length, 1);
  assert.match(tasks[0].title, /^\[AI-voorstel\]/);
  assert.equal(tasks[0].done, 0);
  const stored = application.db.prepare('SELECT text,evidence FROM memories').get();
  assert.equal(stored.text.includes('Thuisbatterij'), false);
  assert.equal(stored.evidence.includes('calculator'), false);
  await application.extractMemory();
  assert.equal(application.db.prepare('SELECT COUNT(*) AS total FROM ai_usage').get().total, 1);
});

test('background extraction stops at the shared monthly request limit', async context => {
  const { request, application } = await fixture(context);
  await request('settings', { method: 'POST', body: { aiProvider: 'openai', aiModel: 'test-model', aiKey: 'fake-not-real', aiLimit: '1', loggerAI: 'ja' } });
  await request('logs', { method: 'POST', body: { title: 'Pending', project: 'euro', content: 'Dit gesprek blijft bewaard, ook als het AI-budget op is.' } });
  application.db.prepare('UPDATE logs SET updated=?').run('2020-01-01T00:00:00.000Z');
  application.db.prepare('INSERT INTO ai_usage(at,provider,model) VALUES(?,?,?)').run(new Date().toISOString(), 'openai', 'test-model');
  const previousFetch = globalThis.fetch;
  let called = false;
  context.after(() => { globalThis.fetch = previousFetch; });
  globalThis.fetch = async () => { called = true; throw new Error('Should not be called'); };
  await application.extractMemory();
  assert.equal(called, false);
  assert.equal(application.overview().logs.length, 1);
});

test('Telegram ignores other accounts and logs only the authorized private conversation', async context => {
  const { request, application } = await fixture(context);
  await request('settings', { method: 'POST', body: { telegramToken: '12345678:abcdefghijklmnopqrstuvwx12345678', telegramUserId: '123456', telegramDaily: 'nee' } });
  const previousFetch = globalThis.fetch;
  let updatesCalls = 0;
  context.after(() => { globalThis.fetch = previousFetch; });
  globalThis.fetch = async (url, options) => {
    assert.match(String(url), /^https:\/\/api.telegram.org\//);
    if (String(url).endsWith('/getUpdates')) {
      updatesCalls += 1;
      return Response.json({ ok: true, result: updatesCalls === 1 ? [] : [
        { update_id: 1, message: { from: { id: 999999 }, chat: { id: 999999, type: 'private' }, text: '/taak Niet toegestaan' } },
        { update_id: 2, message: { from: { id: 123456 }, chat: { id: 123456, type: 'private' }, text: '/taak klus Calculator controleren' } }
      ] });
    }
    assert.equal(JSON.parse(options.body).chat_id, '123456');
    return Response.json({ ok: true, result: {} });
  };
  await application.pollTelegram();
  assert.equal(application.overview().tasks.length, 1);
  assert.equal(application.overview().tasks[0].title, 'Calculator controleren');
  assert.equal(application.overview().tasks[0].project, 'klus');
  assert.equal(application.overview().logs.length, 1);
  const firstPollCalls = updatesCalls;
  const firstPollTime = Date.now();
  const clock = context.mock.method(Date, 'now', () => firstPollTime + 299000);
  await application.pollTelegram();
  assert.equal(updatesCalls, firstPollCalls);
  clock.mock.mockImplementation(() => firstPollTime + 300001);
  await application.pollTelegram();
  assert.equal(updatesCalls, firstPollCalls + 1);
  clock.mock.restore();
});

test('Telegram validates projects, title length and missing arguments without creating wrong-project tasks', async context => {
  const projects = [ { id: 'custom', name: 'Custom project', aliases: ['Custom'], workspaces: [] }, { id: 'overig', name: 'Overig', aliases: [], workspaces: [] } ];
  const { request, application } = await fixture(context, { projects });
  await request('settings', { method: 'POST', body: { telegramToken: '12345678:abcdefghijklmnopqrstuvwx12345678', telegramUserId: '123456', telegramDaily: 'nee' } });
  const previousFetch = globalThis.fetch;
  context.after(() => { globalThis.fetch = previousFetch; });
  let updatesCalls = 0;
  const replies = [];
  const texts = ['/taak unknown Verkeerd project', '/taak custom', '/taak', '/taak custom ' + 'A'.repeat(241), '/taak@MyBot custom Juiste taak'];
  globalThis.fetch = async (url, options) => {
    if (String(url).endsWith('/getUpdates')) {
      updatesCalls += 1;
      return Response.json({ ok: true, result: updatesCalls === 1 ? [] : texts.map((text, index) => ({ update_id: index + 1, message: { from: { id: 123456 }, chat: { id: 123456, type: 'private' }, text } })) });
    }
    replies.push(JSON.parse(options.body).text);
    return Response.json({ ok: true, result: {} });
  };
  await application.pollTelegram();
  assert.equal(application.overview().tasks.length, 1);
  assert.equal(application.overview().tasks[0].project, 'custom');
  assert.equal(application.overview().tasks[0].title, 'Juiste taak');
  assert.equal(replies.filter(reply => reply.startsWith('Taak niet toegevoegd')).length, 4);
});

test('custom project registry is shared through authenticated logger API and validates task project IDs', async context => {
  const projects = [ { id: 'custom', name: 'Custom project', aliases: ['Custom'], workspaces: ['C:/Work/custom'] }, { id: 'overig', name: 'Overig' } ];
  const { request, origin } = await fixture(context, { projects });
  const previous = process.env.LOGGER_TOKEN;
  process.env.LOGGER_TOKEN = 'c'.repeat(64);
  context.after(() => { if (previous === undefined) delete process.env.LOGGER_TOKEN; else process.env.LOGGER_TOKEN = previous; });
  assert.equal((await fetch(origin + '/api/logger/projects')).status, 401);
  const response = await fetch(origin + '/api/logger/projects', { headers: { Authorization: `Bearer ${process.env.LOGGER_TOKEN}` } });
  assert.equal((await response.json()).projects[0].id, 'custom');
  assert.equal((await request('tasks', { method: 'POST', body: { project: 'custom', title: 'Custom action' } })).status, 201);
  assert.equal((await request('tasks', { method: 'POST', body: { project: 'aluvio', title: 'Not configured' } })).status, 400);
});

test('Gemini is the safe default but remains disabled without paid confirmation and a key', async context => {
  const { request } = await fixture(context);
  const initial = await (await request('overview')).json();
  assert.equal(initial.ai.provider, 'gemini');
  assert.equal(initial.ai.model, 'gemini-3.5-flash-lite');
  assert.equal(initial.ai.configured, false);
  await request('settings', { method: 'POST', body: { aiProvider: 'gemini', aiKey: 'fake-test-key', aiModel: '' } });
  assert.equal((await (await request('overview')).json()).ai.configured, false);
  await request('settings', { method: 'POST', body: { aiGeminiPaid: 'ja' } });
  assert.equal((await (await request('overview')).json()).ai.configured, true);
});

test('changing AI providers never reuses a saved key belonging to another provider', async context => {
  const { request } = await fixture(context);
  await request('settings', { method: 'POST', body: { aiProvider: 'openai', aiModel: 'old-model', aiKey: 'fake-openai-key' } });
  await request('settings', { method: 'POST', body: { aiProvider: 'gemini', aiModel: 'old-model', aiKey: '', aiGeminiPaid: 'ja' } });
  const snapshot = await (await request('overview')).json();
  assert.equal(snapshot.ai.model, 'gemini-3.5-flash-lite');
  assert.equal(snapshot.ai.configured, false);
  assert.equal((await (await request('settings')).json()).saved.aiKey, undefined);
});

test('extracts the whole existing long chunk, preserving decisions at the beginning', async context => {
  const { request, application } = await fixture(context);
  await request('settings', { method: 'POST', body: { aiProvider: 'openai', aiModel: 'test-model', aiKey: 'fake-not-real', aiLimit: '5', loggerAI: 'ja' } });
  const quote = 'Eerste besluit: houd de bestaande werking intact.';
  const content = quote + '\n' + 'Tussenliggende chattekst. '.repeat(1100) + '\nLaatste bericht.';
  await request('logs', { method: 'POST', body: { title: 'Lang gesprek', project: 'klus', content } });
  application.db.prepare('UPDATE logs SET updated=?').run('2020-01-01T00:00:00.000Z');
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  globalThis.fetch = async (url, options) => {
    assert.equal(JSON.parse(JSON.parse(options.body).input).gegevens.tekst, content);
    return Response.json({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({ items: [{ kind: 'besluit', text: 'Bestaande werking intact houden', evidence: quote }] }) }] }] });
  };
  await application.extractMemory();
  assert.equal(application.overview().memories[0].evidence, quote);
});

test('Telegram /log writes one correctly assigned note, rejects unknown projects and creates no tasks', async context => {
  const { request, application } = await fixture(context);
  await request('settings', { method: 'POST', body: { telegramToken: '12345678:abcdefghijklmnopqrstuvwx12345678', telegramUserId: '123456', telegramDaily: 'nee' } });
  const previous = globalThis.fetch;
  context.after(() => { globalThis.fetch = previous; });
  let updatesCalls = 0;
  const replies = [];
  const messages = [
    { from: { id: 999999 }, chat: { id: 999999, type: 'private' }, text: '/log klus Niet toegestaan' },
    { from: { id: 123456 }, chat: { id: 123456, type: 'group' }, text: '/log klus Geen groepen' },
    { from: { id: 123456 }, chat: { id: 123456, type: 'private' }, text: '/log@MyBot klus Besluit: bronnen eerst controleren.' },
    { from: { id: 123456 }, chat: { id: 123456, type: 'private' }, text: '/log onbekend Dit project bestaat niet' },
    { from: { id: 123456 }, chat: { id: 123456, type: 'private' }, text: '/log klus' }
  ];
  globalThis.fetch = async (url, options) => {
    if (String(url).endsWith('/getUpdates')) {
      updatesCalls += 1;
      return Response.json({ ok: true, result: updatesCalls === 1 ? [] : messages.map((message, index) => ({ update_id: index + 1, message })) });
    }
    replies.push(JSON.parse(options.body).text);
    return Response.json({ ok: true, result: {} });
  };
  await application.pollTelegram();
  const snapshot = application.overview();
  assert.equal(snapshot.tasks.length, 0);
  assert.equal(snapshot.logs.filter(log => log.project === 'klus').length, 1);
  assert.equal(snapshot.logs.length, 3);
  assert.equal(replies.filter(text => text.startsWith('Notitie #')).length, 1);
  assert.equal(replies.filter(text => text.startsWith('Notitie niet toegevoegd.')).length, 2);
});

test('Telegram /overzicht gives concrete figures from the connected sources', async context => {
  const { request, application } = await fixture(context);
  await request('settings', { method: 'POST', body: { telegramToken: '12345678:abcdefghijklmnopqrstuvwx12345678', telegramUserId: '123456', telegramDaily: 'nee' } });
  const now = new Date().toISOString(), today = now.slice(0, 10);
  const put = application.db.prepare('INSERT OR REPLACE INTO sources(id,status,attempted,success,error,data) VALUES(?,?,?,?,?,?)');
  put.run('bol', 'connected', now, now, null, JSON.stringify({ sales: { range: { start: '2026-11-01', end: '2026-11-16' }, daily: { '2026-11-16': { units: 2, revenue: 59.9 }, '2026-11-12': { units: 1, revenue: 29.95 } } } }));
  put.run('google', 'connected', now, now, null, JSON.stringify({ sites: { klus: { domain: 'klusrekentools.nl', analytics: { visitors: 120, previous: { visitors: 60 } }, search: { clicks: 50, previous: { clicks: 40 } }, leads: { events: [{ date: today, event: 'lead_cta_click', path: '/warmtepomp-berekenen/', count: 3 }, { date: today, event: 'lead_cta_view', path: '/warmtepomp-berekenen/', count: 9 }] } } } }));
  const sent = [];
  let calls = 0;
  const previousFetch = globalThis.fetch;
  context.after(() => { globalThis.fetch = previousFetch; });
  globalThis.fetch = async (url, options) => {
    if (String(url).endsWith('/getUpdates')) { calls += 1; return Response.json({ ok: true, result: calls === 1 ? [] : [{ update_id: 5, message: { from: { id: 123456 }, chat: { id: 123456, type: 'private' }, text: '/overzicht' } }] }); }
    sent.push(JSON.parse(options.body).text);
    return Response.json({ ok: true, result: {} });
  };
  await application.pollTelegram();
  const clock = context.mock.method(Date, 'now', () => Date.parse(now) + 301000);
  await application.pollTelegram();
  clock.mock.restore();
  const text = sent.find(item => item.startsWith('PROJECTOVERZICHT')) || '';
  assert.match(text, /bol ALUVIO: 16 nov 2 art\. \(€\s?59,90\) · 7 d 3 art\./);
  assert.match(text, /klusrekentools\.nl: 120 bezoekers \(\+100%\) · 50 Google-klikken \(\+25%\)/);
  assert.match(text, /7 d: 9 gezien · 3 geklikt · 0 ingevuld · 0 verstuurd/);
  assert.match(text, /Meest geklikt: warmtepomp 3/);
});

test('a newly submitted offerte (GA4 lead_submit) becomes a notification and a Telegram message', async context => {
  const { request, application } = await fixture(context);
  await request('settings', { method: 'POST', body: { telegramToken: '12345678:abcdefghijklmnopqrstuvwx12345678', telegramUserId: '123456', telegramDaily: 'nee' } });
  const sent = [];
  const previousFetch = globalThis.fetch;
  context.after(() => { globalThis.fetch = previousFetch; });
  globalThis.fetch = async (url, options) => { sent.push(JSON.parse(options.body).text); return Response.json({ ok: true, result: {} }); };
  const site = events => ({ sites: { klus: { leads: { events } } } });
  application.saveSource('google', site([{ date: '2026-11-17', event: 'lead_submit', path: '/warmtepomp-berekenen/', count: 1 }]));
  assert.equal(application.overview().notifications.filter(item => item.type === 'lead').length, 0);
  application.saveSource('google', site([{ date: '2026-11-17', event: 'lead_submit', path: '/warmtepomp-berekenen/', count: 2 }, { date: '2026-11-17', event: 'lead_cta_click', path: '/beton-berekenen/', count: 5 }]));
  const leads = application.overview().notifications.filter(item => item.type === 'lead');
  assert.equal(leads.length, 1);
  assert.match(leads[0].message, /warmtepomp \+1/);
  await new Promise(resolve => setTimeout(resolve, 20));
  assert.ok(sent.some(text => /^📝 Nieuwe offerteaanvraag/.test(text)));
  application.saveSource('google', site([{ date: '2026-11-17', event: 'lead_submit', path: '/warmtepomp-berekenen/', count: 2 }]));
  assert.equal(application.overview().notifications.filter(item => item.type === 'lead').length, 1);
});
