// Spedisce l'avviso di invito ai telefoni, anche con il sito chiuso. Gira su Cloudflare Workers, piano gratuito.
// Non ha accesso al database: legge con il permesso di chi invita, quindi valgono le regole di Firestore.
// Unico segreto, da mettere nelle impostazioni del Worker: SEGRETO, una frase lunga a caso. Da li' nasce la chiave che firma gli avvisi.
const SITO='https://badials.github.io',PROGETTO='godhouse-cards',CONTATTO='https://badials.github.io/godhouse/',
 enc=new TextEncoder(),b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),
 un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),
 unisci=(...l)=>{const r=new Uint8Array(l.reduce((n,x)=>n+x.length,0));let i=0;for(const x of l){r.set(x,i);i+=x.length}return r},
 EC={name:'ECDSA',namedCurve:'P-256'},DH={name:'ECDH',namedCurve:'P-256'};

// Chiave privata ricavata dalla frase segreta: sempre la stessa, senza doverla salvare
export async function chiavi(segreto){
 if(!segreto||segreto.length<16)throw new Error('Manca SEGRETO (almeno 16 caratteri)');
 for(let i=0;;i++){const d=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('godhouse-notifiche:'+i+':'+segreto)));
  const pk=unisci(un64('MEECAQAwEwYHKoZIzj0CAQYIKoZIzj0DAQcEJzAlAgEBBCA'),d);
  try{const k=await crypto.subtle.importKey('pkcs8',pk,EC,true,['sign']),j=await crypto.subtle.exportKey('jwk',k);return{firma:k,pub:unisci(new Uint8Array([4]),un64(j.x),un64(j.y))}}catch(e){if(i>4)throw e}}}
const vapid=async(k,origine)=>{const p=o=>b64(enc.encode(JSON.stringify(o))),t=p({typ:'JWT',alg:'ES256'})+'.'+p({aud:origine,exp:Math.floor(Date.now()/1000)+43200,sub:CONTATTO});
 return`vapid t=${t}.${b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},k.firma,enc.encode(t)))}, k=${b64(k.pub)}`};
// Cifratura del messaggio, RFC 8291 (aes128gcm). prova: valori fissi, solo per il controllo
export async function cifra(testo,sub,prova){
 const ua=un64(sub.keys.p256dh),auth=un64(sub.keys.auth),salt=prova?.salt||crypto.getRandomValues(new Uint8Array(16)),mie=prova?.mie||await crypto.subtle.generateKey(DH,true,['deriveBits']),
  as=new Uint8Array(await crypto.subtle.exportKey('raw',mie.publicKey)),uaK=await crypto.subtle.importKey('raw',ua,DH,false,[]),
  segr=new Uint8Array(await crypto.subtle.deriveBits({name:'ECDH',public:uaK},mie.privateKey,256)),
  hkdf=async(ikm,salt,info,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']),n*8)),
  ikm=await hkdf(segr,auth,unisci(enc.encode('WebPush: info\0'),ua,as),32),cek=await hkdf(ikm,salt,enc.encode('Content-Encoding: aes128gcm\0'),16),nonce=await hkdf(ikm,salt,enc.encode('Content-Encoding: nonce\0'),12),
  k=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce},k,unisci(enc.encode(testo),new Uint8Array([2]))));
 return unisci(salt,new Uint8Array([0,0,16,0,65]),as,c)}
// Solo i servizi di notifica dei browser, mai altri indirizzi
export const servizio=u=>{try{const x=new URL(u);return x.protocol==='https:'&&/(^|\.)(googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/.test(x.hostname)?x.origin:null}catch{return null}};

export default{async fetch(q,env){
 const o=q.headers.get('Origin'),H={'Access-Control-Allow-Origin':SITO,'Access-Control-Allow-Headers':'authorization,content-type','Access-Control-Max-Age':'86400','Vary':'Origin'},
  dai=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{...H,'Content-Type':'application/json'}}),via=new URL(q.url).pathname;
 if(q.method==='OPTIONS')return new Response(null,{headers:H});
 let k;try{k=await chiavi(env.SEGRETO)}catch{return dai({errore:'manca SEGRETO'},500)}
 if(q.method==='GET')return via==='/chiave'?dai({chiave:b64(k.pub)}):dai({ok:'Le notifiche della Godhouse sono attive'});
 if(q.method!=='POST'||via!=='/invito'||o!==SITO)return dai({errore:'no'},404);
 const a=q.headers.get('Authorization')||'',{codice,a:chi}=await q.json().catch(()=>({}));
 if(!a.startsWith('Bearer ')||!/^[A-Z0-9]{4}$/.test(codice||'')||!/^[a-z0-9_]{3,14}$/.test(chi||''))return dai({errore:'richiesta'},400);
 const doc=async p=>{const r=await fetch(`https://firestore.googleapis.com/v1/projects/${PROGETTO}/databases/(default)/documents/${p}`,{headers:{Authorization:a}});return r.ok?(await r.json()).fields:null};
 // L'invito deve esserci davvero nella stanza: il testo dell'avviso viene da li', non da chi chiama
 const r=await doc('rooms/'+codice);if(!r)return dai({errore:'stanza'},403);
 const s=JSON.parse(r.j.stringValue),da=s.inv&&Object.hasOwn(s.inv,chi)?s.inv[chi]:null;if(s.phase!=='wait'||typeof da!=='string')return dai({errore:'invito'},409);
 const n=await doc('names/'+chi),id=n?.uid?.stringValue,p=id&&await doc('push/'+id),l=(p?.s?.arrayValue?.values||[]).slice(0,4).map(v=>{try{return JSON.parse(v.stringValue)}catch{return null}}).filter(x=>x&&servizio(x.endpoint)&&x.keys);
 const m=JSON.stringify({t:'Invito da '+da,b:'Vieni a giocare? Tocca per entrare.',c:codice});
 const esiti=await Promise.all(l.map(async x=>{try{return(await fetch(x.endpoint,{method:'POST',headers:{Authorization:await vapid(k,servizio(x.endpoint)),'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:'3600',Urgency:'high'},body:await cifra(m,x)})).status}catch{return 0}}));
 return dai({telefoni:l.length,arrivati:esiti.filter(x=>x>=200&&x<300).length,esiti})}};
