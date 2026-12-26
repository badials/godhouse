// Collegamento a Firebase: account, stanze, statistiche. Il gioco (index.html) usa solo l'oggetto passato a startSite.
import {firebaseConfig} from './config.js';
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
  logout:()=>A.signOut(auth),
  undo:()=>A.deleteUser(auth.currentUser),
  profile:async()=>wrap(await F.getDoc(F.doc(db,'users',auth.currentUser.uid))),
  // Il codice invito lo controllano le regole di Firestore, non questa pagina
  async enroll(code,avatar){const id=auth.currentUser.uid,n=await nome(name());if(n&&n.uid!==id)throw{code:'auth/email-already-in-use'};await F.setDoc(F.doc(db,'members',id),{code});await F.setDoc(F.doc(db,'users',id),{name:name(),avatar,played:0,won:0,games:{},last:''})},
  setAvatar:avatar=>F.updateDoc(F.doc(db,'users',auth.currentUser.uid),{avatar}),
  person:async id=>wrap(await F.getDoc(F.doc(db,'users',id))),
  getRoom:async k=>wrap(await F.getDoc(room(k))),
  // f riceve lo stato salvato (o null) e restituisce il nuovo, oppure null per non scrivere. E' atomico.
  change:(k,f)=>F.runTransaction(db,async t=>{const old=wrap(await t.get(room(k))),v=f(old);if(v)t.set(room(k),v);return v||old}),
  watch:(k,f,e)=>F.onSnapshot(room(k),s=>s.exists()&&f(s.data()),e),
  tables:(f,e)=>F.onSnapshot(F.query(F.collection(db,'rooms'),F.where('open','==',true)),s=>f(s.docs.map(d=>({code:d.id,...d.data()}))),e),
  result:(key,game,won,x={})=>F.runTransaction(db,async t=>{const r=F.doc(db,'users',auth.currentUser.uid),u=wrap(await t.get(r));if(!u||u.last===key)return;
   const g=u.games?.[game]||{p:0,w:0},s=u.st||{},cur=won?(s.cur||0)+1:0,vs={...s.vs};for(const n of x.vs||[]){const v=vs['c_'+n]||{p:0,w:0};vs['c_'+n]={p:v.p+1,w:v.w+won}}
   const st={scope:(s.scope||0)+(x.scope||0),goal:(s.goal||0)+(x.goal||0),cur,max:Math.max(s.max||0,cur),vs};t.set(r,{...u,last:key,played:u.played+1,won:u.won+won,games:{...u.games,[game]:{p:g.p+1,w:g.w+won}},st})}),
  ranking:async()=>(await F.getDocs(F.collection(db,'users'))).docs.map(d=>d.data()),
  async clean(){const s=await F.getDocs(F.query(F.collection(db,'rooms'),F.where('at','<',Date.now()-3*864e5),F.limit(20)));await Promise.all(s.docs.map(d=>F.deleteDoc(d.ref)))}
 };
 window.startSite(api);
}catch(e){console.error(e);window.siteError(e.message==='config'?'Manca la configurazione di Firebase: compila il file config.js.':'Non riesco a collegarmi. Controlla la connessione e ricarica la pagina.')}
