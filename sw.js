// Serve per mostrare gli avvisi di invito sul telefono. Non salva pagine: il sito resta sempre aggiornato.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Invito arrivato con il sito chiuso. Se il sito e' davanti agli occhi l'invito si vede gia' li'
self.addEventListener('push',e=>e.waitUntil((async()=>{let m={};try{m=e.data.json()}catch{}
 const l=await self.clients.matchAll({type:'window',includeUncontrolled:true});if(l.some(c=>c.visibilityState==='visible'))return;
 await self.registration.showNotification(m.t||'Hai un invito',{body:m.b||'Tocca per entrare.',icon:'icona.png',tag:'invito',vibrate:[120,60,120]})})()));
self.addEventListener('notificationclick',e=>{e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():self.clients.openWindow('./')))});
