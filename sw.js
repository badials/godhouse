// Serve per mostrare gli avvisi di invito sul telefono. Non salva pagine: il sito resta sempre aggiornato.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Su iPhone ogni messaggio deve mostrare un avviso, altrimenti Apple toglie il permesso
const APPLE=/iPhone|iPad|Macintosh/.test(navigator.userAgent)&&!/Chrome|Firefox|Edg/.test(navigator.userAgent);
// Chiede alle pagine aperte se l'invito si vede gia': se nessuna risponde in 4 secondi si mostra l'avviso
const visto=(l,c)=>Promise.race([...l.map(p=>new Promise(f=>{const k=new MessageChannel();k.port1.onmessage=()=>f(true);p.postMessage({invito:c},[k.port2])})),new Promise(f=>setTimeout(()=>f(false),4000))]);
self.addEventListener('push',e=>e.waitUntil((async()=>{let m={};try{m=e.data.json()}catch{}
 const l=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>c.visibilityState==='visible');if(!APPLE&&l.length&&m.c&&await visto(l,m.c))return;if(APPLE&&m.c)for(const p of l)p.postMessage({invito:m.c},[new MessageChannel().port2]);
 await self.registration.showNotification(m.t||'Hai un invito',{body:m.b||'Tocca per entrare.',icon:'icona.png',tag:m.g||'invito',data:{g:m.g||''},renotify:true,vibrate:[120,60,120]})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const p=e.notification.data?.g==='posta';if(!l.length)return self.clients.openWindow(p?'./?posta':'./');if(p)l[0].postMessage({posta:1});return l[0].focus()}))});
