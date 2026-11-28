import webpush from 'web-push';
import { createHash } from 'node:crypto';

export function validateSubscription(value) {
  let url; try { url = new URL(value?.endpoint); } catch { throw Error('Ongeldig meldingsadres.'); }
  const allowed = url.hostname === 'fcm.googleapis.com' || url.hostname === 'updates.push.services.mozilla.com' || url.hostname.endsWith('.push.services.mozilla.com') || url.hostname === 'web.push.apple.com';
  if (!allowed || url.protocol !== 'https:' || url.username || url.password || url.hash || (url.port && url.port !== '443') || value.endpoint.length > 4096) throw Error('Onbekende pushdienst.');
  for (const [name, size] of [['p256dh',65],['auth',16]]) {
    const key = value.keys?.[name];
    if (typeof key !== 'string' || !/^[A-Za-z0-9_-]+={0,2}$/.test(key) || Buffer.from(key,'base64url').length !== size) throw Error('Ongeldige meldingssleutel.');
  }
  return { endpoint: url.href, keys: { p256dh: value.keys.p256dh, auth: value.keys.auth } };
}
export function createPush(db, { encrypt, decrypt, send = webpush.sendNotification.bind(webpush) }) {
  db.exec('CREATE TABLE IF NOT EXISTS push_devices(id TEXT PRIMARY KEY, subscription TEXT NOT NULL, cursor INTEGER NOT NULL, next_attempt INTEGER NOT NULL DEFAULT 0, failures INTEGER NOT NULL DEFAULT 0)');
  let keys;
  const stored = db.prepare('SELECT value FROM state WHERE key=?').get('push-vapid-v1');
  if (stored) keys = JSON.parse(decrypt(stored.value));
  else { keys = webpush.generateVAPIDKeys(); db.prepare('INSERT INTO state(key,value) VALUES(?,?)').run('push-vapid-v1',encrypt(JSON.stringify(keys))); }
  const id = endpoint => createHash('sha256').update(endpoint).digest('hex');
  const latest = () => Number(db.prepare('SELECT COALESCE(MAX(id),0) AS id FROM events').get().id);
  const deliver = (subscription,payload) => send(subscription,JSON.stringify(payload),{ TTL:3600, urgency:'high', timeout:10000, vapidDetails:{ subject:'https://openmedia.tail6bca87.ts.net', ...keys } });
  let busy = null;
  return {
    publicKey: keys.publicKey,
    subscribe(input) {
      const subscription = validateSubscription(input);
      const count = db.prepare('SELECT COUNT(*) AS n FROM push_devices').get().n;
      if (count >= 20 && !db.prepare('SELECT id FROM push_devices WHERE id=?').get(id(subscription.endpoint))) throw Error('Maximaal twintig apparaten.');
      db.prepare('INSERT INTO push_devices(id,subscription,cursor) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET subscription=excluded.subscription').run(id(subscription.endpoint),encrypt(JSON.stringify(subscription)),latest());
      return { ok:true };
    },
    unsubscribe(input) { const subscription=validateSubscription(input); db.prepare('DELETE FROM push_devices WHERE id=?').run(id(subscription.endpoint)); return {ok:true}; },
    async test(input) {
      const subscription=validateSubscription(input);
      if (!db.prepare('SELECT id FROM push_devices WHERE id=?').get(id(subscription.endpoint))) throw Error('Schakel meldingen op dit apparaat eerst in.');
      await deliver(subscription,{title:'Testmelding · Project Control',body:'Meldingen werken ook wanneer je dashboard gesloten is.',tag:'project-control-test',url:'/#overview'});
      return {ok:true};
    },
    flush() {
      if (busy) return busy;
      busy=(async()=>{
        for (const device of db.prepare('SELECT * FROM push_devices WHERE next_attempt<=?').all(Date.now())) {
          const events=db.prepare("SELECT id,type,message FROM events WHERE id>? AND type IN ('order','sale','install','lead','social','freelance','alert') ORDER BY id LIMIT 20").all(device.cursor);
          for (const event of events) {
            try {
              await deliver(JSON.parse(decrypt(device.subscription)),{title:event.type==='order' ? 'Nieuwe bestelling · Project Control' : event.type==='install' ? 'Nieuwe installaties · Project Control' : event.type==='alert' ? 'Koppeling werkt niet · Project Control' : event.type==='freelance' ? (event.message.match(/^(Upwork|Freelancer\.com|Contra):/)?.[1] || 'Freelance') + ' · nieuwe reactie' : event.type==='lead' ? 'Nieuwe offerteaanvraag · Project Control' : event.type==='social' ? 'Nieuwe volgers of likes · Project Control' : 'Nieuwe verkoop · Project Control',body:event.message,tag:'project-control-'+event.id,url:event.type==='install' ? '/#growth' : event.type==='alert' ? '/#connections' : event.type==='freelance' ? '/mail' : event.type==='lead' ? '/#leads' : event.type==='social' ? '/#growth' : '/#sales'});
              db.prepare('UPDATE push_devices SET cursor=?,failures=0,next_attempt=0 WHERE id=?').run(event.id,device.id);
            } catch (error) {
              if ([404,410].includes(error.statusCode)) db.prepare('DELETE FROM push_devices WHERE id=?').run(device.id);
              else db.prepare('UPDATE push_devices SET failures=failures+1,next_attempt=? WHERE id=?').run(Date.now()+Math.min(3600000,30000*2**Math.min(device.failures,7)),device.id);
              break;
            }
          }
        }
      })().finally(()=>{busy=null;});
      return busy;
    }
  };
}
