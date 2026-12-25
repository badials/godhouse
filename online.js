// Collegamento a Firebase: account, stanze, statistiche. Il gioco (index.html) usa solo l'oggetto passato a startSite.
import {firebaseConfig} from './config.js';
const V='https://www.gstatic.com/firebasejs/12.18.0/';
try{
 if(!firebaseConfig.apiKey)throw new Error('config');
 const [{initializeApp},A,F]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(f=>import(V+f)));
 const app=initializeApp(firebaseConfig),auth=A.getAuth(app),db=F.getFirestore(app);
 const mail=u=>u+'@godhouse.example',room=k=>F.doc(db,'rooms',k); // Firebase vuole un'email: la ricaviamo dal nome utente
 const wrap=s=>s.exists()?s.data():null;
 const name=()=>auth.currentUser.email.split('@')[0];
 const api={
  onUser:f=>A.onAuthStateChanged(auth,u=>f(u&&{id:u.uid,name:name()})),
  login:(u,p)=>A.signInWithEmailAndPassword(auth,mail(u),p),
  register:(u,p)=>A.createUserWithEmailAndPassword(auth,mail(u),p),
  logout:()=>A.signOut(auth),
  undo:()=>A.deleteUser(auth.currentUser),
  profile:async()=>wrap(await F.getDoc(F.doc(db,'users',auth.currentUser.uid))),
  // Il codice invito lo controllano le regole di Firestore, non questa pagina
  async enroll(code,avatar){const id=auth.currentUser.uid;await F.setDoc(F.doc(db,'members',id),{code});await F.setDoc(F.doc(db,'users',id),{name:name(),avatar,played:0,won:0,games:{},last:''})},
  setAvatar:avatar=>F.updateDoc(F.doc(db,'users',auth.currentUser.uid),{avatar}),
  person:async id=>wrap(await F.getDoc(F.doc(db,'users',id))),
  getRoom:async k=>wrap(await F.getDoc(room(k))),
  // f riceve lo stato salvato (o null) e restituisce il nuovo, oppure null per non scrivere. E' atomico.
  change:(k,f)=>F.runTransaction(db,async t=>{const old=wrap(await t.get(room(k))),v=f(old);if(v)t.set(room(k),v);return v||old}),
  watch:(k,f,e)=>F.onSnapshot(room(k),s=>s.exists()&&f(s.data()),e),
  tables:(f,e)=>F.onSnapshot(F.query(F.collection(db,'rooms'),F.where('open','==',true)),s=>f(s.docs.map(d=>({code:d.id,...d.data()}))),e),
  result:(key,game,won)=>F.runTransaction(db,async t=>{const r=F.doc(db,'users',auth.currentUser.uid),u=wrap(await t.get(r));if(!u||u.last===key)return;
   const g=u.games?.[game]||{p:0,w:0};t.set(r,{...u,last:key,played:u.played+1,won:u.won+won,games:{...u.games,[game]:{p:g.p+1,w:g.w+won}}})}),
  ranking:async()=>(await F.getDocs(F.collection(db,'users'))).docs.map(d=>d.data()),
  async clean(){const s=await F.getDocs(F.query(F.collection(db,'rooms'),F.where('at','<',Date.now()-3*864e5),F.limit(20)));await Promise.all(s.docs.map(d=>F.deleteDoc(d.ref)))}
 };
 window.startSite(api);
}catch(e){console.error(e);window.siteError(e.message==='config'?'Manca la configurazione di Firebase: compila il file config.js.':'Non riesco a collegarmi. Controlla la connessione e ricarica la pagina.')}
