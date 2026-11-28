self.addEventListener('push', event => {
  let data; try { data=event.data.json(); } catch { data={}; }
  event.waitUntil(self.registration.showNotification(data.title || 'Project Control', {
    body:data.body || 'Er is een nieuwe melding.', icon:'/notification-icon.png', badge:'/notification-badge.png',
    tag:data.tag || 'project-control', data:{ url:['/#sales','/#growth','/#overview','/#connections','/#leads','/mail'].includes(data.url) ? data.url : '/#overview' }
  }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url=new URL(event.notification.data?.url || '/#overview', self.location.origin).href;
  event.waitUntil((async()=>{
    for (const client of await self.clients.matchAll({type:'window',includeUncontrolled:true})) {
      if (new URL(client.url).origin===self.location.origin) { await client.navigate(url); return client.focus(); }
    }
    return self.clients.openWindow(url);
  })());
});
