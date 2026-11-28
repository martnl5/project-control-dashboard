import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';

// Explicit business-only scope agreed with the owner. No personal/Gmail accounts.
export const mailboxCatalog = [
  ['aluvio-info','info@aluvio.store','mail.zxcs.nl','aluvio'],
  ['aluvio-support','support@aluvio.store','mail.aluvio.store','aluvio'],
  ['klus-info','info@klusrekentools.nl','web0171.zxcs.nl','klus'],
  ['klus-support','support@klusrekentools.nl','web0171.zxcs.nl','klus'],
  ['klus-be','info@klusrekentools.be','web0171.zxcs.nl','klus'],
  ['klus-de','info@heimwerkrechner.de','web0171.zxcs.nl','klus'],
  ['nas-info','info@filestonas.com','mail.filestonas.com','nas'],
  ['euro-info','info@filestoeuro.eu','web0171.zxcs.nl','euro'],
  ['martnl-info','info@martnl.nl','web0171.zxcs.nl','martnl'],
  ['martnl-support','support@martnl.nl','web0171.zxcs.nl','martnl']
].map(([id,address,host,project])=>({id,address,host,project,port:993,
  // Verified on the NAS: same IPv4/IPv6 as mail.aluvio.store, valid TLS name.
  ...(id==='aluvio-support'?{connectionHost:'web0171.zxcs.nl'}:{})}));
const MAX_SOURCE=524288, MAX_TEXT=100000;
const text=(value,max=MAX_TEXT)=>String(value||'').replace(/\u0000/g,'').slice(0,max);
const validDate=value=>{const d=new Date(value);return Number.isFinite(d.getTime())?d.toISOString():null;};

// Thunderbird's version-1 Export for Mobile format. Outgoing settings are
// validated only for structure and then discarded: this integration cannot send.
export function parseThunderbirdExport(input) {
  if(typeof input==='string'){
    if(input.length>65536)throw new Error('Thunderbird-export is te groot.');
    try{input=JSON.parse(input);}catch{throw new Error('Ongeldige Thunderbird-export.');}
  }
  if(!Array.isArray(input)||input[0]!==1||input.length<4||input.length%2!==0||input.length>102)throw new Error('Onbekend Thunderbird-exportformaat.');
  const sequence=input[1];
  if(!Array.isArray(sequence)||!Number.isInteger(sequence[0])||!Number.isInteger(sequence[1])||sequence[0]<1||sequence[1]>50||sequence[0]>sequence[1])throw new Error('Ongeldige QR-volgorde.');
  const serverValid=s=>Array.isArray(s)&&s.length>=6&&Number.isInteger(s[0])&&typeof s[1]==='string'&&/^[a-z0-9.-]{1,253}$/i.test(s[1])&&Number.isInteger(s[2])&&s[2]>0&&s[2]<65536&&[0,2,3].includes(s[3])&&Number.isInteger(s[4])&&s[4]>=0&&s[4]<=6&&typeof s[5]==='string'&&s[5].length<=320;
  const accounts=[];
  for(let i=2;i<input.length;i+=2){
    const incoming=input[i],groups=input[i+1];
    if(!serverValid(incoming)||!Array.isArray(groups)||!groups.length||groups.some(g=>!Array.isArray(g)||g.length<2||!serverValid(g[0])||g.slice(1).some(identity=>!Array.isArray(identity)||typeof identity[0]!=='string'||typeof identity[1]!=='string')))throw new Error('Ongeldige Thunderbird-accountgegevens.');
    const account=mailboxCatalog.find(a=>a.address===incoming[5].toLowerCase());
    if(!account)continue;
    if(incoming[0]!==0)throw new Error('Deze mailbox is geen IMAP-account.');
    if(incoming[1].toLowerCase()!==account.host)throw new Error('De mailserver komt niet overeen met de geselecteerde mailbox.');
    const verifiedNasUpgrade=account.id==='nas-info'&&incoming[2]===143&&incoming[3]===0;
    if(!verifiedNasUpgrade&&(incoming[2]!==993||incoming[3]!==3))throw new Error('Deze mailbox vereist eerst een bevestigde IMAP TLS-verbinding op poort 993.');
    if(![1,2].includes(incoming[4]))throw new Error('Deze mailbox vereist een afzonderlijke ondersteunde aanmelding.');
    if(typeof incoming[7]!=='string'||!incoming[7]||incoming[7].length>4096||/[\r\n\0]/.test(incoming[7]))throw new Error('Het mailwachtwoord ontbreekt in de export.');
    accounts.push({id:account.id,password:incoming[7]});
  }
  return {sequence:sequence[0],total:sequence[1],accounts};
}

export async function readMailbox(account,{Client=ImapFlow,now=new Date()}={}) {
  const expected=mailboxCatalog.find(item=>item.id===account.id);
  if(!expected || account.host!==expected.host || account.address!==expected.address) throw new Error('Onbekende mailbox.');
  const client=new Client({host:expected.connectionHost||expected.host,port:993,secure:true,auth:{user:expected.address,pass:account.password},
    tls:{rejectUnauthorized:true,minVersion:'TLSv1.2'},logger:false,logRaw:false,disableAutoIdle:true,
    connectionTimeout:15000,greetingTimeout:15000,socketTimeout:20000});
  // Never log IMAP errors: upstream errors may contain account/credential details.
  client.on('error',()=>{});
  let lock;
  try {
    await client.connect();
    lock=await client.getMailboxLock('INBOX',{readOnly:true});
    const status=await client.status('INBOX',{messages:true,unseen:true});
    const since=new Date(now.getTime()-28*86400000);
    const uids=await client.search({since},{uid:true});
    const selected=(uids||[]).slice(-100), messages=[], metadata=[];
    // Finish the metadata FETCH before issuing any additional IMAP command.
    if(selected.length) for await(const item of client.fetch(selected,{uid:true,envelope:true,flags:true,internalDate:true,bodyStructure:true},{uid:true})) metadata.push(item);
    const textParts=(node,depth=0)=>{
      if(!node||depth>20||String(node.disposition||'').toLowerCase()==='attachment'||node.type==='message/rfc822')return [];
      if(['text/plain','text/html'].includes(node.type))return [node];
      return (node.childNodes||[]).flatMap(child=>textParts(child,depth+1));
    };
    for(const item of metadata) {
      const parts=textParts(item.bodyStructure);
      const part=parts.find(p=>p.type==='text/plain')||parts.find(p=>p.type==='text/html');
      let raw=null,missing=!part;
      if(part){
        try {
          const key=part.part||'TEXT';
          const fetched=await client.fetchOne(item.uid,{bodyParts:[{key,maxLength:MAX_SOURCE}]},{uid:true});
          raw=fetched?.bodyParts?.get(key)||fetched?.bodyParts?.get(key.toLowerCase());
          missing=!raw||raw.length>=MAX_SOURCE||(Number.isFinite(part.size)&&part.size>MAX_SOURCE);
        } catch { missing=true; }
      }
      let parsed=null;
      if(!missing) {
        const charset=/^[a-zA-Z0-9_-]{1,40}$/.test(part.parameters?.charset||'')?part.parameters.charset:'utf-8';
        const encoding=['base64','quoted-printable','7bit','8bit','binary'].includes(String(part.encoding).toLowerCase())?part.encoding:'8bit';
        const header=Buffer.from(`Content-Type: ${part.type}; charset=${charset}\r\nContent-Transfer-Encoding: ${encoding}\r\n\r\n`);
        try {parsed=await simpleParser(Buffer.concat([header,raw]),{skipImageLinks:true,skipTextToHtml:true,skipTextLinks:true,keepCidLinks:true,maxHtmlLengthToParse:MAX_SOURCE});} catch {}
      }
      const content=text(parsed?.text);
      messages.push({uid:item.uid,date:validDate(item.envelope?.date||item.internalDate||now),
        subject:text(parsed?.subject||item.envelope?.subject,500),
        from:text(parsed?.from?.text||(item.envelope?.from||[]).map(a=>a.address||a.name||'').join(', '),1000),
        text:content,unread:!item.flags?.has('\\Seen'),
        bodyUnavailable:missing||!parsed,textTruncated:(parsed?.text?.length||0)>MAX_TEXT});
    }
    return {uidValidity:String(client.mailbox.uidValidity),messages,total:status.messages,unread:status.unseen,
      truncated:(uids?.length||0)>100,historyDays:28,measuredAt:now.toISOString()};
  } finally {
    lock?.release();
    try{await client.logout();}catch{client.close();}
  }
}

export function createMailboxStore(db,{encrypt,decrypt,projects,reader=readMailbox}) {
  db.exec(`CREATE TABLE IF NOT EXISTS mail_accounts(id TEXT PRIMARY KEY, settings TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'unconfigured', checked TEXT, error TEXT, counts TEXT);
    CREATE TABLE IF NOT EXISTS mail_messages(id INTEGER PRIMARY KEY, account TEXT NOT NULL, epoch TEXT NOT NULL, uid INTEGER NOT NULL, project TEXT NOT NULL, manual INTEGER NOT NULL DEFAULT 0, date TEXT, content TEXT NOT NULL, UNIQUE(account,epoch,uid));
    CREATE INDEX IF NOT EXISTS mail_messages_project_date ON mail_messages(project,date);`);
  const knownProject=id=>projects.some(p=>p.id===id);
  const definition=id=>{const item=mailboxCatalog.find(a=>a.id===id);if(!item)throw new Error('Onbekende mailbox.');return item;};
  const credentials=id=>{
    const item=definition(id),row=db.prepare('SELECT settings FROM mail_accounts WHERE id=?').get(id);
    return {...item,enabled:false,...(row?JSON.parse(decrypt(row.settings)):{} )};
  };
  const accounts=()=>mailboxCatalog.map(item=>{
    const s=credentials(item.id),row=db.prepare('SELECT status,checked,error,counts FROM mail_accounts WHERE id=?').get(item.id);
    return {...item,project:s.project,enabled:s.enabled,configured:Boolean(s.password),status:row?.status||'unconfigured',checked:row?.checked||null,error:row?.error||null,counts:row?.counts?JSON.parse(row.counts):null};
  });
  function configure(id,input) {
    definition(id);
    if(!input||Array.isArray(input)||Object.keys(input).some(k=>!['password','enabled','project'].includes(k))) throw new Error('Ongeldige mailboxinstellingen.');
    const s=credentials(id);
    if(input.password!==undefined){if(typeof input.password!=='string'||input.password.length>4096||/[\r\n\0]/.test(input.password))throw new Error('Ongeldig mailwachtwoord.');if(input.password)s.password=input.password;}
    if(input.enabled!==undefined){if(typeof input.enabled!=='boolean')throw new Error('Ongeldige mailboxstatus.');s.enabled=input.enabled;}
    if(input.project!==undefined){if(!knownProject(input.project))throw new Error('Onbekend project.');s.project=input.project;}
    if(!knownProject(s.project))s.project='overig';
    db.prepare(`INSERT INTO mail_accounts(id,settings) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET settings=excluded.settings`).run(id,encrypt(JSON.stringify({password:s.password||'',enabled:s.enabled,project:s.project})));
    return accounts();
  }
  function ingest(id,result) {
    const account=credentials(id);
    if(!account.password)throw new Error('Mailbox is niet ingesteld.');
    if(!result || !/^\d+$/.test(result.uidValidity) || !Array.isArray(result.messages) || result.messages.length>100)throw new Error('Ongeldig mailantwoord.');
    db.exec('SAVEPOINT mail_import');
    try {
      for(const m of result.messages) {
        if(!Number.isSafeInteger(m.uid)||m.uid<1)throw new Error('Ongeldige bericht-ID.');
        const data={subject:text(m.subject,500),from:text(m.from,1000),text:text(m.text),unread:Boolean(m.unread),bodyUnavailable:Boolean(m.bodyUnavailable),textTruncated:Boolean(m.textTruncated)};
        db.prepare(`INSERT INTO mail_messages(account,epoch,uid,project,date,content) VALUES(?,?,?,?,?,?)
          ON CONFLICT(account,epoch,uid) DO UPDATE SET date=excluded.date,content=excluded.content,project=CASE WHEN mail_messages.manual=1 THEN mail_messages.project ELSE excluded.project END`)
          .run(id,result.uidValidity,m.uid,account.project,validDate(m.date),encrypt(JSON.stringify(data)));
      }
      const partial=Boolean(result.truncated||result.messages.some(m=>m.bodyUnavailable||m.textTruncated));
      const counts={total:result.total??null,unread:result.unread??null,imported:result.messages.length,historyDays:28,limited:Boolean(result.truncated)};
      db.prepare('UPDATE mail_accounts SET status=?,checked=?,error=NULL,counts=? WHERE id=?').run(partial?'partial':'connected',result.measuredAt||new Date().toISOString(),JSON.stringify(counts),id);
      db.exec('RELEASE mail_import');
    } catch(error){db.exec('ROLLBACK TO mail_import');db.exec('RELEASE mail_import');throw error;}
  }
  function messages({project='',account='',limit=50,before=0}={}) {
    if(project&&!knownProject(project))throw new Error('Onbekend project.');
    if(account)definition(account);
    if(!Number.isSafeInteger(limit)||limit<1||limit>100||!Number.isSafeInteger(before)||before<0)throw new Error('Ongeldige paginakeuze.');
    return db.prepare(`SELECT id,account,project,date,content FROM mail_messages WHERE (?='' OR project=?) AND (?='' OR account=?) AND (?=0 OR id<?) ORDER BY id DESC LIMIT ?`)
      .all(project,project,account,account,before,before,limit).map(row=>{
        const data=JSON.parse(decrypt(row.content));
        return {id:row.id,account:row.account,project:row.project,date:row.date,subject:data.subject,from:data.from,unread:data.unread,preview:data.text.slice(0,180),bodyUnavailable:data.bodyUnavailable,textTruncated:data.textTruncated};
      });
  }
  function message(id) {
    if(!Number.isSafeInteger(id)||id<1)throw new Error('Ongeldige bericht-ID.');
    const row=db.prepare('SELECT id,account,project,date,content FROM mail_messages WHERE id=?').get(id);
    return row?{id:row.id,account:row.account,project:row.project,date:row.date,...JSON.parse(decrypt(row.content))}:null;
  }
  function assign(id,project) {
    if(!knownProject(project)||!message(id))throw new Error('Onbekend project of bericht.');
    db.prepare('UPDATE mail_messages SET project=?,manual=1 WHERE id=?').run(project,id);
    return message(id);
  }
  let pending=null;
  function sync() {
    if(pending)return pending;
    pending=(async()=>{
      for(const item of accounts().filter(a=>a.enabled&&a.configured)) {
        try{ingest(item.id,await reader(credentials(item.id)));}
        catch{db.prepare('UPDATE mail_accounts SET status=?,checked=?,error=? WHERE id=?').run('error',new Date().toISOString(),'Mail ophalen mislukt. Controleer het app-wachtwoord, accounttoegang en de beveiligde IMAP-verbinding.',item.id);}
      }
      return {accounts:accounts(),partial:accounts().some(a=>a.enabled&&a.status!=='connected')};
    })().finally(()=>{pending=null;});
    return pending;
  }
  function disconnect() {
    if(pending)throw new Error('Wacht tot de mailcontrole klaar is.');
    db.prepare('DELETE FROM mail_accounts').run();
  }
  return {accounts,configure,credentials,ingest,messages,message,assign,sync,disconnect,get busy(){return Boolean(pending);}};
}
