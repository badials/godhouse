// Collegamento a Firebase: account, stanze, statistiche. Il gioco (index.html) usa solo l'oggetto passato a startSite.
import * as C from './config.js';
const firebaseConfig=C.firebaseConfig,NOTI=(C.servizioNotifiche||'').replace(/\/$/,'');
const V='https://www.gstatic.com/firebasejs/12.18.0/';
try{
 if(!firebaseConfig.apiKey)throw new Error('config');
 const [{initializeApp},A,F]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(f=>import(V+f)));
 const app=initializeApp(firebaseConfig),auth=A.getAuth(app),db=F.getFirestore(app);
 const mail=u=>u+'@godhouse.example',room=k=>F.doc(db,'rooms',k); // Firebase vuole un'email: la ricaviamo dal nome utente
 const wrap=s=>s.exists()?s.data():null;
 auth.languageCode='it';
 // names/{nome utente} = {uid,email}: serve a entrare col nome anche dopo aver collegato un'email vera, e tiene il nome occupato
 const finta=e=>!e||e.endsWith('@godhouse.example'),nome=async u=>{try{return wrap(await F.getDoc(F.doc(db,'names',u)))}catch{return null}};
 const name=()=>auth.currentUser.email.split('@')[0],vera=()=>finta(auth.currentUser?.email)?'':auth.currentUser.email;
 const api={
  onUser:f=>A.onAuthStateChanged(auth,u=>f(u&&{id:u.uid,name:name()})),
  async login(u,p){if(u.includes('@'))return A.signInWithEmailAndPassword(auth,u,p);
   // Finche' l'email non e' confermata l'account ha ancora quella ricavata dal nome: si provano tutte e due
   const e=(await nome(u))?.email;if(e)try{return await A.signInWithEmailAndPassword(auth,e,p)}catch(x){if(!/credential|not-found|wrong-password|invalid-email/.test(x.code))throw x}
   return A.signInWithEmailAndPassword(auth,mail(u),p)},
  // Stato dell'email: vera = confermata, attesa = scritta ma non ancora confermata
  // Tiene names/ in pari: occupa il nome di chi si e' iscritto prima, e segue l'email quando viene cambiata e confermata
  async sync(n){const u=auth.currentUser,o=await nome(n);if(!o||o.uid===u.uid&&vera()&&o.email!==vera())await F.setDoc(F.doc(db,'names',n),{uid:u.uid,email:vera()})},
  async email(){const e=auth.currentUser?.email;if(!finta(e))return{vera:e};const n=await nome(name());return{attesa:n?.uid===auth.currentUser.uid?n.email:''}},
  async setEmail(e,p){const u=auth.currentUser;await A.reauthenticateWithCredential(u,A.EmailAuthProvider.credential(u.email,p));const n=(await api.profile()).name,r=F.doc(db,'names',n),old=await nome(n);
   if(vera())return A.verifyBeforeUpdateEmail(u,e); // il nome segue la nuova email solo dopo la conferma (sync)
   await F.setDoc(r,{uid:u.uid,email:e});try{await A.verifyBeforeUpdateEmail(u,e)}catch(x){await F.setDoc(r,{uid:u.uid,email:old?.email||''}).catch(()=>{});throw x}},
  async setPass(o,n){const u=auth.currentUser;await A.reauthenticateWithCredential(u,A.EmailAuthProvider.credential(u.email,o));await A.updatePassword(u,n)},
  async reset(u){const e=u.includes('@')?u:(await nome(u))?.email;if(!e)throw{code:'senza-email'};await A.sendPasswordResetEmail(auth,e)},
  // Iscrizione con email vera: si puo' solo dopo aver pubblicato le regole nuove, che rendono leggibile questo indirizzo
  nuova:async()=>{try{await F.getDoc(F.doc(db,'stato','iscrizione'));return true}catch{return false}},
  propria:()=>vera(),
  async register(u,p){const r=await A.createUserWithEmailAndPassword(auth,u.includes('@')?u:mail(u),p);if(u.includes('@'))A.sendEmailVerification?.(r?.user||auth.currentUser).catch(()=>{});return r},
  // Dopo l'iscrizione con l'email: codice invito, poi nome utente. Nome e scheda si scrivono insieme, cosi' due persone non possono prendere lo stesso
  async scegliNome(n,code,avatar){const id=auth.currentUser.uid;await F.setDoc(F.doc(db,'members',id),{code});const o=await nome(n);
   if(o&&o.uid!==id||(await F.getDocs(F.query(F.collection(db,'users'),F.where('name','==',n)))).docs.length)throw{code:'nome-preso'};
   const b=F.writeBatch(db);b.set(F.doc(db,'names',n),{uid:id,email:vera()});b.set(F.doc(db,'users',id),{name:n,avatar,played:0,won:0,games:{},last:''});try{await b.commit()}catch(e){throw e?.code==='permission-denied'?{code:'nome-preso'}:e}},
  logout:async()=>{await Promise.race([api.togliPush().catch(()=>{}),new Promise(f=>setTimeout(f,2500))]);await A.signOut(auth)},
  undo:()=>A.deleteUser(auth.currentUser),
  profile:async()=>wrap(await F.getDoc(F.doc(db,'users',auth.currentUser.uid))),
  // Il codice invito lo controllano le regole di Firestore, non questa pagina
  async enroll(code,avatar){const id=auth.currentUser.uid,n=await nome(name());if(n&&n.uid!==id)throw{code:'auth/email-already-in-use'};await F.setDoc(F.doc(db,'members',id),{code});await F.setDoc(F.doc(db,'users',id),{name:name(),avatar,played:0,won:0,games:{},last:''})},
  // Notifiche anche a sito chiuso: ogni telefono salva il suo recapito in push/{uid}, massimo 4
  notifiche:!!NOTI&&'PushManager'in window&&'serviceWorker'in navigator,
  async attivaPush(){if(!api.notifiche||Notification.permission!=='granted')return false;const g=await navigator.serviceWorker.ready,{chiave}=await(await fetch(NOTI)).json(),ch=Uint8Array.from(atob(chiave.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
   let s=await g.pushManager.getSubscription();const k=s?.options?.applicationServerKey&&new Uint8Array(s.options.applicationServerKey);if(s&&!(k&&k.length===ch.length&&k.every((x,i)=>x===ch[i]))){await s.unsubscribe();s=null}
   s=s||await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ch});const r=F.doc(db,'push',auth.currentUser.uid),l=wrap(await F.getDoc(r))?.s||[],n=JSON.stringify(s);
   if(!l.includes(n))await F.setDoc(r,{s:[...l.filter(x=>!x.includes(s.endpoint)),n].slice(-4)});return true},
  // Chi esce dall'account su questo telefono non riceve piu' gli inviti qui
  async togliPush(){if(!api.notifiche)return;const s=await(await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();if(!s)return;const r=F.doc(db,'push',auth.currentUser.uid),l=wrap(await F.getDoc(r))?.s||[];await F.setDoc(r,{s:l.filter(x=>!x.includes(s.endpoint))})},
  async avvisa(codice,a){if(!NOTI)return;await fetch(NOTI,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({gettone:await auth.currentUser.getIdToken(),codice,a})})},
  // Richieste a tutti: chi le spegne non le riceve (gli inviti fatti proprio a lui arrivano sempre)
  // Schede dei punteggi dal vivo: un testo solo, riunito a quello gia' salvato
  schede:fai=>F.runTransaction(db,async t=>{const r=F.doc(db,'users',auth.currentUser.uid),u=wrap(await t.get(r));if(!u)throw new Error('scheda utente');const s=fai(u.sp);t.update(r,{sp:s});return s}),
  // Consigli e problemi: un documento ciascuno tra le stanze, senza data di scadenza
  posta:{async manda(v){const id='POSTA-'+Date.now().toString(36)+'-'+auth.currentUser.uid.slice(0,5);await F.setDoc(room(id),{...v,n:1,t:'posta'});
    // Un avviso sul telefono di badials, solo per i problemi. Se non parte, la segnalazione e' comunque salvata
    if(v.k==='p'&&NOTI)auth.currentUser.getIdToken().then(gettone=>fetch(NOTI,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({gettone,posta:id}),keepalive:true})).catch(()=>{})},
   leggi:async()=>(await F.getDocs(F.query(F.collection(db,'rooms'),F.where('t','==','posta')))).docs.map(d=>({id:d.id,...d.data()})),
   segna:(id,st,ri)=>F.runTransaction(db,async t=>{const o=wrap(await t.get(room(id)));if(o)t.update(room(id),{n:o.n+1,st,...(ri===undefined?{}:{ri})})})},
  richieste:spente=>F.updateDoc(F.doc(db,'users',auth.currentUser.uid),{nr:spente}),
  setTarga:tg=>F.updateDoc(F.doc(db,'users',auth.currentUser.uid),{tg}),
  setAvatar:avatar=>F.updateDoc(F.doc(db,'users',auth.currentUser.uid),{avatar}),
  person:async id=>wrap(await F.getDoc(F.doc(db,'users',id))),
  getRoom:async k=>wrap(await F.getDoc(room(k))),
  // f riceve lo stato salvato (o null) e restituisce il nuovo, oppure null per non scrivere. E' atomico.
  change:(k,f)=>F.runTransaction(db,async t=>{const old=wrap(await t.get(room(k))),v=f(old);if(v)t.set(room(k),v);return v||old}),
  watch:(k,f,e)=>F.onSnapshot(room(k),s=>s.exists()&&f(s.data()),e),
  // Rifa' il collegamento da zero: dopo una pausa quello vecchio puo' restare muto
  async sveglia(){await F.disableNetwork(db);await F.enableNetwork(db)},
  tables:(f,e)=>F.onSnapshot(F.query(F.collection(db,'rooms'),F.where('open','==',true)),s=>f(s.docs.map(d=>({code:d.id,...d.data()}))),e),
  result:(key,game,won,x={})=>F.runTransaction(db,async t=>{const r=F.doc(db,'users',auth.currentUser.uid),u=wrap(await t.get(r));if(!u||u.last===key)return;
   const g=u.games?.[game]||{p:0,w:0};const mm=MESE.dopo(u,game,won,x);if(x.coop)return t.set(r,{...u,...mm,last:key,games:{...u.games,[game]:{p:g.p+1,w:g.w+won}}});const s=u.st||{},cur=won?(s.cur||0)+1:0,vs={...s.vs};for(const n of x.vs||[]){const v=vs['c_'+n]||{p:0,w:0};vs['c_'+n]={p:v.p+1,w:v.w+won}}
   // Testa a testa per gioco: w = ho vinto io, l = ha vinto lui (se vince un terzo non conta per nessuno dei due)
   const vg={...s.vg};for(const n of x.vs||[]){const k='c_'+n,v=vg[k]?.[game]||{p:0,w:0,l:0};vg[k]={...vg[k],[game]:{p:v.p+1,w:v.w+won,l:v.l+(x.pl?.[n]||0)}}}
   const st={scope:(s.scope||0)+(x.scope||0),goal:(s.goal||0)+(x.goal||0),cur,max:Math.max(s.max||0,cur),vs,vg};t.set(r,{...u,...mm,...PREMI.dopo(u,won,x.pt||2,x.tot||0),ms:Math.max(+u.ms||0,x.scope||0),last:key,played:u.played+1,won:u.won+won,games:{...u.games,[game]:{p:g.p+1,w:g.w+won}},st})}),
  // Sala giochi: record personali (ar) e sfida del giorno (gi: data, gioco, punti, giorni di fila), dentro la propria scheda
  arcade:(id,p,giorno)=>F.runTransaction(db,async t=>{const r=F.doc(db,'users',auth.currentUser.uid),u=wrap(await t.get(r));if(!u)return;p=Math.round(+p)||0;const n={...u};
   if(giorno){const g=u.gi||{};if(g.d===giorno&&(+g.p||0)>=p)return;const ieri=new Date(giorno+'T12:00');ieri.setDate(ieri.getDate()-1);const k=`${ieri.getFullYear()}-${String(ieri.getMonth()+1).padStart(2,'0')}-${String(ieri.getDate()).padStart(2,'0')}`;
    n.gi=g.d===giorno?{...g,p}:{d:giorno,g:id,p,s:g.d===k?(+g.s||0)+1:1,m:Math.max(+g.m||0,g.d===k?(+g.s||0)+1:1),t:(+g.t||0)+1}}
   if((+u.ar?.[id]||0)<p)n.ar={...u.ar,[id]:p};else if(!giorno)return;t.set(r,n)}),
  // Partita perfetta a bowling: la data resta per sempre nella propria scheda, e quindi sulla parete
  // Crediti del casino'. k: la partita, per non contarla due volte se si ricarica la pagina
  crediti:(fai,k)=>F.runTransaction(db,async t=>{const r=F.doc(db,'users',auth.currentUser.uid),u=wrap(await t.get(r));if(!u||u.cr?.k?.includes(k))return;t.update(r,{cr:{...fai(u.cr),k:[...(u.cr?.k||[]),k].slice(-6)}})}),
  // Conti personali (media del bowling). k: la partita, per non contarla due volte
  segna:(fai,k)=>F.runTransaction(db,async t=>{const r=F.doc(db,'users',auth.currentUser.uid),u=wrap(await t.get(r));if(!u||u.cu?.k?.includes(k))return;t.update(r,{cu:{...fai(u.cu||{}),k:[...(u.cu?.k||[]),k].slice(-8)}})}),
  perfetto:(k,d,c)=>F.runTransaction(db,async t=>{const r=F.doc(db,'users',auth.currentUser.uid),u=wrap(await t.get(r));if(!u||(u.t3||[]).some(x=>x.k===k))return;t.update(r,{t3:[...(u.t3||[]),c?{d,k,c}:{d,k}]})}),
  ranking:async()=>(await F.getDocs(F.collection(db,'users'))).docs.map(d=>d.data()),
  async clean(){const s=await F.getDocs(F.query(F.collection(db,'rooms'),F.where('at','<',Date.now()-3*864e5),F.limit(20)));await Promise.all(s.docs.map(d=>F.deleteDoc(d.ref)))}
 };
 window.startSite(api);
}catch(e){console.error(e);window.siteError(e.message==='config'?'Manca la configurazione di Firebase: compila il file config.js.':'Non riesco a collegarmi. Controlla la connessione e ricarica la pagina.')}
