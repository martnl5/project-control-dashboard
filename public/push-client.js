(() => {
  let state = 'loading', initialized = false, busy = false, subscription = null;
  const secureUrl = 'https://openmedia.tail6bca87.ts.net:8443/#overview';
  const supported = () => window.isSecureContext && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const controlsMarkup = () => {
    if (state === 'https') return `<a href="${secureUrl}" class="button subtle">Telefoonmeldingen instellen via HTTPS</a>`;
    if (state === 'unsupported') return '<small>Open in Firefox of Chrome op je telefoon om meldingen in te schakelen.</small>';
    if (state === 'denied') return '<small>Meldingen geblokkeerd. Sta ze toe in de site-instellingen van je browser.</small>';
    return '<button type="button" class="button subtle" data-phone-push="' + (state === 'enabled' ? 'test' : 'enable') + '" ' + (busy || state==='loading' ? 'disabled' : '') + '>' + (busy ? 'Even wachten…' : state==='enabled' ? 'Test telefoonmelding' : state==='loading' ? 'Meldingen controleren…' : 'Telefoonmeldingen inschakelen') + '</button>' + (state==='enabled' ? '<span class="push-enabled">Meldingen aan</span><button type="button" class="text-button" data-phone-push="disable" '+(busy?'disabled':'')+'>Meldingen uitzetten</button>' : '');
  };
  const repaint = () => {
    const host = document.querySelector('#phone-push-controls');
    if (host) host.innerHTML = controlsMarkup();
  };
  async function inspect() {
    if (!supported()) { state = window.isSecureContext ? 'unsupported' : 'https'; repaint(); return; }
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      subscription = await registration.pushManager.getSubscription();
      if (subscription && Notification.permission === 'granted') {
        await api('push/subscribe', {method:'POST',body:subscription.toJSON()}); state='enabled';
      } else state=Notification.permission === 'denied' ? 'denied' : 'disabled';
    } catch { state='error'; }
    repaint();
  }
  window.dashboardPush = { controls() {
    if (!initialized) { initialized=true; void inspect(); }
    return `<div class="push-controls" id="phone-push-controls">${controlsMarkup()}</div>`;
  }};
  document.addEventListener('click', async event => {
    const button=event.target.closest('[data-phone-push]'); if (!button || busy) return;
    const action=button.dataset.phonePush;
    busy=true;
    try {
      if (action==='enable') {
        // Request immediately from the tap, before any network requests.
        const permission=await Notification.requestPermission();
        if (permission!=='granted') { state=permission==='denied'?'denied':'disabled'; return; }
        const registration=await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;
        const {publicKey}=await api('push/key');
        const base64=(publicKey+'='.repeat((4-publicKey.length%4)%4)).replace(/-/g,'+').replace(/_/g,'/');
        const key=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
        subscription=await registration.pushManager.getSubscription() || await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
        await api('push/subscribe',{method:'POST',body:subscription.toJSON()});
        state='enabled'; toast('Telefoonmeldingen ingeschakeld. Gebruik Test telefoonmelding om te controleren.');
      } else if (action==='test') {
        await api('push/test',{method:'POST',body:subscription.toJSON()});
        toast('Test verzonden naar de pushdienst. Controleer de meldingen op je telefoon.');
      } else if (action==='disable' && subscription) {
        await api('push/unsubscribe',{method:'POST',body:subscription.toJSON()});
        await subscription.unsubscribe(); subscription=null; state='disabled'; toast('Telefoonmeldingen uitgezet op dit apparaat.');
      }
    } catch (error) { toast(error.message || 'Meldingen instellen is niet gelukt.',true); }
    finally { busy=false; repaint(); }
  });
})();
