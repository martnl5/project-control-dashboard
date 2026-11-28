import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createMailboxStore, mailboxCatalog, readMailbox, parseThunderbirdExport } from '../mail.mjs';
import { decodeThunderbirdPng } from '../thunderbird-import.mjs';

const projects = [{id:'aluvio'}, {id:'klus'}, {id:'nas'}, {id:'euro'}, {id:'martnl'}, {id:'overig'}];
test('actual Thunderbird QR PNG decodes locally and rejects invalid or oversized images', () => {
  const image=readFileSync(new URL('./fixtures/thunderbird-test-qr.png',import.meta.url));
  const result=decodeThunderbirdPng('data:image/png;base64,'+image.toString('base64'));
  assert.equal(result.accounts[0].id,'aluvio-info');
  assert.equal(result.accounts[0].password,'synthetic-test-password');
  assert.throws(()=>decodeThunderbirdPng('data:image/png;base64,'+Buffer.alloc(40).toString('base64')));
  const bomb=Buffer.from(image);bomb.writeUInt32BE(100000,16);
  assert.throws(()=>decodeThunderbirdPng('data:image/png;base64,'+bomb.toString('base64')),/bij/);
});
function qr(address,password='qr-test-password',host='mail.zxcs.nl') {
  return [1,[1,1],[0,host,993,3,1,address,null,password],[[[0,'smtp.example.test',465,3,1,address], [address,'Business']]]];
}
test('Thunderbird QR import selects only agreed accounts and never enables SMTP', () => {
  const result=parseThunderbirdExport(JSON.stringify(qr('info@aluvio.store')));
  assert.equal(result.accounts[0].id,'aluvio-info');
  assert.equal(result.accounts[0].password,'qr-test-password');
  assert.equal(result.accounts[0].smtp,undefined);
  assert.equal(parseThunderbirdExport(qr('klusrekentools@gmail.com')).accounts.length,0);
  assert.throws(()=>parseThunderbirdExport(qr('info@aluvio.store','secret','127.0.0.1')),/server/);
  const insecure=qr('info@aluvio.store');insecure[2][3]=0;
  assert.throws(()=>parseThunderbirdExport(insecure),/TLS/);
  assert.throws(()=>parseThunderbirdExport([2,[1,1]]));
  assert.throws(()=>parseThunderbirdExport(qr('info@aluvio.store','')),/wachtwoord/);
});
function fixture(t) {
  const db = new DatabaseSync(':memory:');
  t.after(()=>db.close());
  const encrypt = s => Buffer.from(s).toString('base64');
  const decrypt = s => Buffer.from(s,'base64').toString();
  return { db, store:createMailboxStore(db,{encrypt,decrypt,projects}) };
}
test('only ten selected business accounts are offered and credentials never leave the store', t => {
  const {db,store}=fixture(t);
  assert.equal(mailboxCatalog.length,10);
  assert.equal(mailboxCatalog.some(a=>/gmail|hotmail|mdad/.test(a.address)),false);
  const account=store.accounts()[0];
  store.configure(account.id,{password:'test-mail-password',enabled:true,project:'aluvio'});
  assert.equal(store.accounts()[0].configured,true);
  assert.equal(JSON.stringify(store.accounts()).includes('test-mail-password'),false);
  assert.equal(JSON.stringify(db.prepare('SELECT * FROM mail_accounts').all()).includes('test-mail-password'),false);
  store.configure(account.id,{password:'',enabled:true,project:'aluvio'});
  assert.equal(store.credentials(account.id).password,'test-mail-password');
  assert.throws(()=>store.configure(account.id,{host:'attacker.test'}));
  assert.throws(()=>store.configure(account.id,{project:'unknown'}));
});
test('message imports are idempotent, encrypted and preserve manual project assignments', t => {
  const {db,store}=fixture(t); const id=mailboxCatalog[0].id;
  store.configure(id,{password:'test',enabled:true,project:'aluvio'});
  const message={uid:1,date:'2026-11-11T12:00:00Z',subject:'Private test subject',from:'sender@example.test',text:'Private test body',unread:true};
  store.ingest(id,{uidValidity:'10',messages:[message],total:1,unread:1});
  const first=store.messages({})[0];
  store.assign(first.id,'klus');
  store.ingest(id,{uidValidity:'10',messages:[message],total:1,unread:1});
  assert.equal(store.messages({}).length,1);
  assert.equal(store.messages({project:'klus'}).length,1);
  assert.equal(store.message(first.id).text,'Private test body');
  const raw=JSON.stringify(db.prepare('SELECT * FROM mail_messages').all());
  assert.equal(raw.includes('Private test'),false);
  assert.equal(raw.includes('sender@example.test'),false);
  assert.throws(()=>store.assign(first.id,'unknown'));
  assert.equal(store.messages({project:'nas'}).length,0);
  store.ingest(id,{uidValidity:'11',messages:[message],total:1,unread:1});
  assert.equal(store.messages({}).length,2);
});
test('reader opens read-only, limits source size, keeps Seen unchanged and stores only plain text', async () => {
  let options, lockOptions,query,loggedOut=false;
  class Client {
    constructor(o){options=o;this.mailbox={uidValidity:123n,exists:1};}
    on(){}
    async connect(){}
    async getMailboxLock(path,o){assert.equal(path,'INBOX');lockOptions=o;return {release(){}};}
    async status(){return {messages:1,unseen:1};}
    async search(){return [42];}
    async *fetch(range,q,o){assert.deepEqual(range,[42]);assert.equal(o.uid,true);query=q;yield {uid:42,size:30000000,envelope:{subject:'Hello',from:[{address:'sender@example.test'}]},flags:new Set(),bodyStructure:{type:'multipart/mixed',childNodes:[{part:'1',type:'text/plain',encoding:'7bit',parameters:{charset:'utf-8'},size:15},{part:'2',type:'application/pdf',disposition:'attachment',size:29999900}]}};}
    async fetchOne(uid,q,o){assert.equal(uid,42);assert.equal(o.uid,true);assert.deepEqual(q.bodyParts,[{key:'1',maxLength:524288}]);return {bodyParts:new Map([['1',Buffer.from('Hello from mail')]])};}
    async logout(){loggedOut=true;}
    close(){}
  }
  const result=await readMailbox({...mailboxCatalog[0],password:'test'}, {Client,now:new Date('2026-11-11T00:00:00Z')});
  assert.equal(options.secure,true);assert.equal(options.port,993);assert.equal(options.logger,false);
  assert.equal(options.tls.rejectUnauthorized,true);assert.equal(lockOptions.readOnly,true);
  assert.equal(query.source,undefined);assert.equal(query.bodyStructure,true);assert.equal(loggedOut,true);
  assert.equal(result.messages[0].text.trim(),'Hello from mail');
  assert.equal(result.messages[0].unread,true);
  assert.equal(result.messages[0].html,undefined);
});
test('oversized or truncated messages retain an explicit missing-body status', async t => {
  const {store}=fixture(t); const id=mailboxCatalog[0].id;
  store.configure(id,{password:'test',enabled:true,project:'aluvio'});
  store.ingest(id,{uidValidity:'1',messages:[{uid:2,subject:'Large',text:'',bodyUnavailable:true}],total:1,unread:0,truncated:true});
  assert.equal(store.message(store.messages({})[0].id).bodyUnavailable,true);
  assert.equal(store.accounts()[0].status,'partial');
});
