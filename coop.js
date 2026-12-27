// ---- CO-OP: si vince o si perde tutti insieme. Bomba, fuga, puzzle e labirinto. I disegni stanno in coop-viste.js
{
const zeri=s=>Array(s.np).fill(0),tutti=s=>s.names.map((_,i)=>i),umani=s=>tutti(s).filter(p=>!s.bots[p]),ord=n=>n+1+'ª',
 // Fine della partita per tutti: ok 1 vinta, 0 persa
 esce=(s,ok,k,x={})=>{s.phase='end';s.endn=s.n;s.coop=+ok;if(ok)s.wins=s.wins.map(w=>w+1);s.fs={n:s.n,k,p:null,...x,fin:1};return s},
 // Prima di partire tutti toccano «Pronto»: il tempo corre da li'
 pronti=(s,p,a,via)=>{if(a.ok!==1||s.ok[p])return null;s.ok[p]=1;s.ev={t:'pronto',p};if(umani(s).every(q=>s.ok[q])){s.passo='gioca';s.ini=Date.now();via(s)}return s},
 inizio=(g,o,x)=>{const{z,...s}=base(g,o);return Object.assign(s,{pts:z(),turn:-1,passo:'pronti',ok:s.names.map((_,p)=>+!!o.bots?.[p]),ev:null,fs:null,...x})},
 scaduto=s=>s.fine&&Date.now()>=s.fine-1200,
 coop=o=>board({coop:true,np:[4],min:2,online:true,talk:true,attesa:()=>9e6,won:s=>s.coop,ritardo:()=>900,...o});
GAMES.x_coop={esce,pronti,inizio,scaduto,coop,umani};

// ================= Disinnesca la bomba. Le regole del manuale cambiano a ogni partita, quindi non si imparano a memoria
const FILI=['rosso','blu','giallo','nero','bianco'],TASTI=['PREMI','TIENI','ALT','BOOM'],LUCI=['rosso','blu','verde','giallo'],DISP=['SÌ','SI','LÌ','LI','LÀ','LA','L\'HA','A','HA','AH','O','HO','OH','ANNO','HANNO','NIENTE','NULLA','VUOTO','','È','E','EH'],
 PASS='ancora barca campo carta cielo corsa crema dente drago fango festa fiume forno gallo gatto grano lampo latte leone libro lupin magia mare mondo monte notte palla pasta pesce piano ponte porta ruota sabbia salto scala scudo sedia stella tempo terra torre treno vento verde volpe zebra zucca'.split(' ').filter(w=>w.length===5),
 NS=16,TIPI=['fili','tasto','simboli','luci','parole','pass','lab','memo'];
const manuale=()=>{const m={};
 {const c=mix(FILI),reg=mix([[['no',c[0]],['n',1+rnd(3)]],[['ult',c[1]],['n',rnd(3)]],[['piu',c[2]],['uc',c[2]]],[['uno',c[3]],['c',c[3]]],[['dis'],['n',rnd(4)]]]).slice(0,4);m.fili=[...reg,[['altro'],['u']]]}
 {const d=mix([0,1,2,3,4,5]);m.tasto={col:Object.fromEntries(FILI.map((c,i)=>[c,d[i]])),ecc:[pickOne(TASTI),d[5]]}}
 {const g=mix([...Array(NS).keys()]);m.simboli=[g.slice(0,6),mix([...g.slice(5,8),...g.slice(8,11)]),mix([...g.slice(3,5),...g.slice(11,15)])]}
 m.luci=[0,1,2].map(()=>{let l;do l=mix([0,1,2,3]);while(l.filter((x,i)=>x===i).length>1);return l});
 {const p=mix(DISP);m.parole={a:Object.fromEntries(p.map((w,i)=>[w,i%6])),b:Object.fromEntries(mix(DISP).map((w,i)=>[w,i%6]))}}
 m.pass=mix(PASS).slice(0,24).sort();
 m.lab=[0,1,2,3].map(()=>dedalo(5,5,.12)).map((w,i,l)=>w);{const q=mix([...Array(25).keys()]);m.segni=[0,1,2,3].map(i=>[q[i*2],q[i*2+1]])}
 m.memo=[0,1,2].map(f=>[0,1,2,3].map(()=>f&&Math.random()<.5?[pickOne(['sp','se']),rnd(f)]:Math.random()<.5?['p',rnd(4)]:['e',1+rnd(4)]));return m},
// Labirinto con muri tra le caselle: per ogni casella 1 aperta a destra, 2 aperta sotto. giri: quota di muri tolti in piu'
 dedalo=(W,H,giri=0)=>{const w=Array(W*H).fill(0),v=new Set([0]),pila=[0];while(pila.length){const c=pila.at(-1),x=c%W,y=c/W|0,l=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>x+a>=0&&x+a<W&&y+b>=0&&y+b<H&&!v.has(c+a+b*W));if(!l.length){pila.pop();continue}const[a,b]=pickOne(l),d=c+a+b*W;if(a)w[Math.min(c,d)]|=1;else w[Math.min(c,d)]|=2;v.add(d);pila.push(d)}for(let c=0;c<W*H;c++){if(c%W<W-1&&Math.random()<giri)w[c]|=1;if(c<W*(H-1)&&Math.random()<giri)w[c]|=2}return w},
// Si puo' andare da c verso d? d: 0 su, 1 destra, 2 giu', 3 sinistra. Restituisce la casella o -1
 passo=(w,W,H,c,d)=>d===0?c>=W&&w[c-W]&2?c-W:-1:d===1?c%W<W-1&&w[c]&1?c+1:-1:d===2?c<W*(H-1)&&w[c]&2?c+W:-1:c%W&&w[c-1]&1?c-1:-1,
 strada=(w,W,H,a,b)=>{const da={[a]:-1},q=[a];while(q.length){const c=q.shift();if(c===b)break;for(let d=0;d<4;d++){const e=passo(w,W,H,c,d);if(e>=0&&da[e]===undefined){da[e]=[c,d];q.push(e)}}}if(da[b]===undefined)return null;const r=[];for(let c=b;c!==a;c=da[c][0])r.unshift(da[c][1]);return r};
const modulo=(t,m)=>{if(t==='fili')return{t,f:Array.from({length:4+rnd(2)},()=>pickOne(FILI)),x:-1};if(t==='tasto')return{t,c:pickOne(FILI),l:pickOne(TASTI)};
 if(t==='simboli'){const c=rnd(3);let g;do g=mix(m.simboli[c]).slice(0,4);while(m.simboli.some((q,i)=>i!==c&&g.every(x=>q.includes(x))));return{t,g,p:[]}}
 if(t==='luci')return{t,s:Array.from({length:4},()=>rnd(4)),k:1,i:0};if(t==='parole'){const w=pickOne(DISP);return{t,k:0,w:[w,pickOne(DISP)],b:[mix(DISP.filter(Boolean)).slice(0,6),mix(DISP.filter(Boolean)).slice(0,6)]}}
 if(t==='pass'){for(;;){const w=pickOne(m.pass),c=[...w].map(l=>{const q=new Set([l]);while(q.size<5)q.add(pickOne([...'abcdefgilmnoprstuvz']));return mix([...q])});if(m.pass.filter(x=>[...x].every((l,i)=>c[i].includes(l))).length===1)return{t,c,w}}}
 if(t==='lab'){const k=rnd(4);let a,b;do{a=rnd(25);b=rnd(25)}while(a===b||(strada(m.lab[k],5,5,a,b)||[]).length<5);return{t,k,a,b}}
 return{t,k:0,f:[0,1,2].map(()=>({d:1+rnd(4),b:mix([1,2,3,4])})),h:[]}},
 filo=(s,m)=>{const f=m.f,n=c=>f.filter(x=>x===c).length;for(const[[k,c],[a,v]]of s.man.fili){const si=k==='no'?!n(c):k==='ult'?f.at(-1)===c:k==='piu'?n(c)>1:k==='uno'?n(c)===1:k==='dis'?+s.serie.at(-1)%2===1:true;if(si)return a==='n'?v:a==='u'?f.length-1:a==='c'?f.indexOf(v):f.lastIndexOf(v)}},
 cifra=(s,m)=>m.l===s.man.tasto.ecc[0]?s.man.tasto.ecc[1]:s.man.tasto.col[m.c],memo=(s,m)=>{const f=m.f[m.k],[t,v]=s.man.memo[m.k][f.d-1];return t==='p'?v:t==='e'?f.b.indexOf(v):t==='sp'?m.h[v][0]:f.b.indexOf(m.h[v][1])},
 mmss=r=>`${r/60|0}:${String(r%60).padStart(2,'0')}`;
GAMES.bomba=coop({name:'Disinnesca la bomba',cat:'gruppo',FILI,TASTI,LUCI,DISP,TIPI,NS,passoLab:passo,TEMPI:{3:300,4:330,6:420},lun:[3,4,6],lunTitle:'Quanto è difficile?',lunBtn:k=>({3:'Facile',4:'Media',6:'Difficile'})[k],lunLabel:k=>`Bomba con ${k} moduli`,info:'Uno ha la bomba davanti, gli altri hanno il manuale e non la vedono. Parlatevi a voce, stando vicini o in chiamata. Al terzo errore salta tutto.',
 start(o){const s=inizio('bomba',o,{lun:[3,4,6].includes(+o.lun)?+o.lun:3,err:0,max:3,art:0,fine:0});s.art=s.first;s.serie=pickOne([...'ABCDEFGHLMNPRSTUVZ'])+rnd(10)+pickOne([...'ABCDEFGHLMNPRSTUVZ'])+rnd(10);s.man=manuale();s.mod=mix(TIPI).slice(0,s.lun).map(t=>({...modulo(t,s.man),ok:0}));return s},
 // Le pagine del manuale si dividono tra chi non ha la bomba
 pagine(s,p){const l=umani(s).filter(q=>q!==s.art);if(!l.length)return[...TIPI.keys()];const i=l.indexOf(p);return i<0?[]:TIPI.map((_,k)=>k).filter(k=>k%l.length===i)},
 who:s=>s.phase!=='play'?[]:s.passo==='pronti'?umani(s).filter(p=>!s.ok[p]):s.bots[s.art]?[...umani(s),s.art]:umani(s),
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(s.passo==='pronti')return pronti(s,p,a,s=>{s.fine=Date.now()+this.TEMPI[s.lun]*1000});
  if(a.tempo)return scaduto(s)?esce(s,0,'bboom',{v:'tempo'}):null;if(p!==s.art)return null;const m=s.mod[a.m];if(!m||m.ok)return null;let r;
  if(m.t==='fili'){if(!(a.i>=0&&a.i<m.f.length))return null;r=a.i===filo(s,m);m.x=r?a.i:m.x}
  else if(m.t==='tasto'){if(!Number.isInteger(a.r)||a.r<0||a.r>900)return null;r=mmss(a.r).includes(String(cifra(s,m)))}
  else if(m.t==='simboli'){if(!m.g.includes(a.i)||m.p.includes(a.i))return null;const o=s.man.simboli.find(c=>m.g.every(x=>c.includes(x))),g=o.filter(x=>m.g.includes(x));if(g[m.p.length]===a.i){m.p.push(a.i);r=m.p.length===4?true:null}else{r=false;m.p=[]}}
  else if(m.t==='luci'){if(!(a.i>=0&&a.i<4))return null;if(s.man.luci[Math.min(2,s.err)][m.s[m.i]]===a.i){m.i++;r=null;if(m.i===m.k){m.i=0;m.k++;if(m.k>4)r=true}}else{r=false;m.i=0}}
  else if(m.t==='parole'){if(!(a.i>=0&&a.i<6))return null;const w=m.b[m.k][s.man.parole.a[m.w[m.k]]];if(s.man.parole.b[w]===a.i){r=++m.k===2?true:null}else r=false}
  else if(m.t==='pass'){if(typeof a.w!=='string')return null;r=a.w===m.w}
  else if(m.t==='lab'){if(!(a.d>=0&&a.d<4))return null;const e=passo(Array(25).fill(3),5,5,m.a,a.d);if(e<0)return null;if(passo(s.man.lab[m.k],5,5,m.a,a.d)<0)r=false;else{m.a=e;r=e===m.b?true:null}}
  else{if(!(a.i>=0&&a.i<4))return null;if(memo(s,m)===a.i){m.h.push([a.i,m.f[m.k].b[a.i]]);r=++m.k===3?true:null}else{r=false;m.k=0;m.h=[]}}
  s.ev={t:r===false?'errore':r?'fatto':'mossa',m:a.m,k:m.t};if(r===false){s.err++;s.fine-=10000;if(s.err>=s.max)return esce(s,0,'bboom',{v:'errori'});}
  if(r){m.ok=1;if(s.mod.every(x=>x.ok))return esce(s,1,'bsalva',{v:Math.max(0,Math.round((s.fine-Date.now())/1000))})}return s},
 giusta(s,i){const m=s.mod[i];return m.t==='fili'?{m:i,i:filo(s,m)}:m.t==='tasto'?{m:i,r:+cifra(s,m)}:m.t==='simboli'?{m:i,i:s.man.simboli.find(c=>m.g.every(x=>c.includes(x))).filter(x=>m.g.includes(x))[m.p.length]}:m.t==='luci'?{m:i,i:s.man.luci[Math.min(2,s.err)][m.s[m.i]]}:m.t==='parole'?{m:i,i:s.man.parole.b[m.b[m.k][s.man.parole.a[m.w[m.k]]]]}:m.t==='pass'?{m:i,w:m.w}:m.t==='lab'?{m:i,d:strada(s.man.lab[m.k],5,5,m.a,m.b)[0]}:{m:i,i:memo(s,m)}},
 pausa:()=>3500,ritardo:s=>s.phase==='end'?300:0,cpu(s){return s.passo==='pronti'?{ok:1}:this.giusta(s,s.mod.findIndex(m=>!m.ok))}});

// ================= Fuga dalla Godhouse. Ogni stanza ha un enigma e gli indizi sono divisi tra i giocatori
const CIFRE=()=>{const l=[];for(let i=0;i<1e4;i++)l.push([i/1000|0,(i/100|0)%10,(i/10|0)%10,i%10]);return l},PERM=(()=>{const r=[],f=(a,b)=>{if(!b.length)r.push(a);b.forEach((x,i)=>f([...a,x],[...b.slice(0,i),...b.slice(i+1)]))};f([],[0,1,2,3,4]);return r})(),
 OGG=['la candela','il teschio','il libro','la chiave','il vaso'],
 DI=['della candela','del teschio','del libro','della chiave','del vaso'],
 // Una frase e' [tipo, ...]; vera(f,d) dice se vale per quel codice o quell'ordine
 vera=([k,a,b,c],d)=>k==='pari'?d[a]%2===b:k==='mag'?d[a]>d[b]:k==='som'?d[a]+d[b]===c:k==='dop'?d[a]===2*d[b]:k==='piu'?d[a]===d[b]+c:k==='no'?!d.includes(a):k==='tot'?d[0]+d[1]+d[2]+d[3]===a:k==='due'?d[a]===b||d[a]===c:k==='sin'?d.indexOf(a)<d.indexOf(b):k==='sub'?d.indexOf(a)+1===d.indexOf(b):k==='bor'?[0,4].includes(d.indexOf(a)):k==='nbo'?![0,4].includes(d.indexOf(a)):k==='mez'?Math.abs(d.indexOf(a)-d.indexOf(b))===2:Math.abs(d.indexOf(a)-d.indexOf(b))!==1,
 frase=([k,a,b,c])=>k==='pari'?`La ${ord(a)} cifra è ${b?'dispari':'pari'}.`:k==='mag'?`La ${ord(a)} cifra è più grande della ${ord(b)}.`:k==='som'?`La ${ord(a)} e la ${ord(b)} cifra insieme fanno ${c}.`:k==='dop'?`La ${ord(a)} cifra è il doppio della ${ord(b)}.`:k==='piu'?`La ${ord(a)} cifra supera la ${ord(b)} di ${c}.`:k==='no'?`Nel codice non c'è nessun ${a}.`:k==='tot'?`Tutte le cifre insieme fanno ${a}.`:k==='due'?`La ${ord(a)} cifra è ${b} oppure ${c}.`:k==='sin'?`${mai(OGG[a])} sta più a sinistra ${DI[b]}.`:k==='sub'?`Subito a destra ${DI[a]} c'è ${OGG[b]}.`:k==='bor'?`${mai(OGG[a])} sta a una delle due estremità.`:k==='nbo'?`${mai(OGG[a])} non sta alle estremità.`:k==='mez'?`Tra ${OGG[a]} e ${OGG[b]} c'è un solo oggetto.`:`${mai(OGG[a])} e ${OGG[b]} non sono vicini.`,mai=t=>t[0].toUpperCase()+t.slice(1),
 // Sceglie frasi vere finche' resta una sola soluzione, poi toglie quelle inutili
 indizi=(pool,tutte,sol,min)=>{let r=tutte,l=[];for(const f of mix(pool)){const n=r.filter(d=>vera(f,d));if(n.length<r.length){r=n;l.push(f)}if(r.length===1)break}if(r.length>1)return null;for(const f of[...l]){if(l.length<=min)break;const q=l.filter(x=>x!==f);if(tutte.filter(d=>q.every(x=>vera(x,d))).length===1)l=q}for(const f of mix(pool)){if(l.length>=min)break;if(!l.includes(f))l.push(f)}return mix(l)},
 dai=(l,np)=>Array.from({length:np},(_,p)=>l.filter((_,i)=>i%np===p)),
 PAR='LANTERNA CANTINA FORZIERE TESORO SEGRETO FANTASMA CASTELLO CHIAVE BRICIOLA MARCHESE PIRATA DIAMANTE SCOGLIO CONERO PASSETTO BUSSOLA CAMPANA SOFFITTA PADRONE CORONA'.split(' '),
 STANZE={cassa:'Lo studio',scaffale:'La biblioteca',cifra:'La cantina',leve:'La sala macchine',passi:'Il corridoio',ora:'Il salotto',diff:'La galleria',camp:'La torre'},ENIG=Object.keys(STANZE),
 FATTI=['Il maggiordomo ha spento le luci','Il gatto ha rovesciato il vaso','La cuoca ha sentito un urlo','Il ladro ha rotto la finestra','La pendola si è fermata'],
 stanza=(t,np,um)=>{const caso=()=>rnd(np);if(t==='cassa')for(;;){const d=[0,1,2,3].map(()=>rnd(10)),P=[];for(let i=0;i<4;i++){P.push(['pari',i,d[i]%2]);let w;do w=rnd(10);while(w===d[i]);P.push(['due',i,...(d[i]<w?[d[i],w]:[w,d[i]])]);for(let j=0;j<4;j++)if(i!==j){if(d[i]>d[j]){P.push(['mag',i,j]);P.push(['piu',i,j,d[i]-d[j]])}if(d[j]&&d[i]===2*d[j])P.push(['dop',i,j],['dop',i,j]);if(i<j)P.push(['som',i,j,d[i]+d[j]])}}P.push(['tot',d[0]+d[1]+d[2]+d[3]]);for(let k=0;k<10;k++)if(!d.includes(k)&&Math.random()<.3)P.push(['no',k]);const l=indizi(P,TUTC||=CIFRE(),d,Math.max(4,np));if(l&&l.length<=6)return{t,sol:d.join(''),ind:dai(l.map(frase),np)}}
 if(t==='scaffale')for(;;){const d=mix([0,1,2,3,4]),P=[];for(let i=0;i<5;i++){const a=d.indexOf(i);P.push([a===0||a===4?'bor':'nbo',i]);for(let j=0;j<5;j++)if(i!==j){const b=d.indexOf(j);if(a<b)P.push(['sin',i,j]);if(a+1===b)P.push(['sub',i,j]);if(i<j&&Math.abs(a-b)===2)P.push(['mez',i,j]);if(i<j&&Math.abs(a-b)>1)P.push(['nvi',i,j])}}const l=indizi(P,PERM,d,Math.max(4,np));if(l&&l.length<=7)return{t,sol:d.join(''),via:mix([0,1,2,3,4]),ind:dai(l.map(frase),np)}}
 if(t==='cifra'){const w=pickOne(PAR),L=[...new Set(w)],al=mix([...'ABCDEFGHILMNOPQRSTUVZ'].filter(c=>!L.includes(c))).slice(0,12-L.length),k=mix([...L,...al]),g=mix([...Array(NS).keys()]).slice(0,k.length),m=k.map((c,i)=>[g[i],c]);return{t,sol:w,msg:[...w].map(c=>m.find(x=>x[1]===c)[0]),lett:[...k].sort(),ind:dai(mix(m),np)}}
 if(t==='leve'){const n=8,ow=mix(Array.from({length:n},(_,i)=>um[i%um.length])),sa=ow.map(p=>{if(np===1)return p;let q;do q=caso();while(q===p);return q}),z=Array.from({length:n},()=>rnd(2));return{t,ow,st:(q=>z.map((x,i)=>q.includes(i)?1-x:x))(mix([0,1,2,3,4,5,6,7]).slice(0,3+rnd(4))),z,sol:z.join(''),ind:Array.from({length:np},(_,p)=>z.map((x,i)=>sa[i]===p?[i,x]:null).filter(Boolean))}}
 if(t==='passi'){const c=[rnd(5)];while(c.length<7)c.push(lim5(c.at(-1)+pickOne([-1,0,1,-1,1])));const cam=pickOne(um),al=[...Array(np).keys()].filter(p=>p!==cam);return{t,cam,c,r:0,sol:'',ind:Array.from({length:np},(_,p)=>p===cam?[]:c.map((x,i)=>al[i%al.length]===p?[i,x]:null).filter(Boolean))}}
 if(t==='ora'){const f=mix(FATTI.slice(0,4)),l=[];let h=(9+rnd(12))*60+rnd(12)*5;const fmt=x=>`${Math.floor(((x%1440)+1440)%1440/60)}:${String(((x%60)+60)%60).padStart(2,'0')}`;l.push(`${f[0]} alle ${fmt(h)}.`);for(let i=1;i<4;i++){const d=(1+rnd(11))*5,s=Math.random()<.35?-1:1;h+=s*d;l.push(`${f[i]} ${d} minuti ${s>0?'dopo':'prima'} che ${FATTI.indexOf(f[i-1])===0?'il maggiordomo spegnesse le luci':FATTI.indexOf(f[i-1])===1?'il gatto rovesciasse il vaso':FATTI.indexOf(f[i-1])===2?'la cuoca sentisse un urlo':'il ladro rompesse la finestra'}.`)}const e=(1+rnd(4))*5,s=Math.random()<.5?-1:1;l.push(`La pendola andava ${s>0?'avanti':'indietro'} di ${e} minuti.`);l.push(`La pendola si è fermata nel momento esatto in cui ${['il maggiordomo ha spento le luci','il gatto ha rovesciato il vaso','la cuoca ha sentito un urlo','il ladro ha rotto la finestra'][FATTI.indexOf(f[3])]}.`);return{t,sol:fmt(h+s*e),ind:dai(mix(l),np)}}
 if(t==='diff'){const g=Array.from({length:16},()=>rnd(NS)),c=mix([...Array(16).keys()]).slice(0,3).sort((a,b)=>a-b),v=Array.from({length:np},()=>[...g]);c.forEach((x,i)=>{const p=np===2?i%2:caso();let w;do w=rnd(NS);while(w===g[x]);v[p][x]=w});return{t,sol:c.join(),ind:v}}
 const q=Array.from({length:7},()=>rnd(5));return{t:'camp',sol:q.join(''),ind:dai(q.map((x,i)=>[i,x]),np)}},lim5=x=>x<0?1:x>4?3:x;
let TUTC=null;
GAMES.fuga=coop({name:'Fuga dalla Godhouse',cat:'gruppo',cpuNp:2,STANZE,OGG,PREZZO:15,SALTA:90,TEMPI:{4:600,6:840,8:1080},lun:[4,6,8],lunTitle:'Quante stanze?',lunBtn:k=>k+' stanze',lunLabel:k=>`${k} stanze da superare`,info:'Siete chiusi dentro. In ogni stanza c\'è un enigma, ma ognuno vede solo una parte degli indizi: ditevi tutto a voce e uscite prima che finisca il tempo.',
 start(o){const s=inizio('fuga',o,{lun:[4,6,8].includes(+o.lun)?+o.lun:4,k:0,sb:0,sal:0,fine:0}),um=umani(s);s.st=mix(ENIG).slice(0,s.lun).map(t=>stanza(t,s.np,um.length?um:tutti(s)));return s},
 who:s=>s.phase!=='play'?[]:s.passo==='pronti'?umani(s).filter(p=>!s.ok[p]):umani(s),
 avanti(s){s.k++;if(s.k>=s.st.length)return esce(s,1,'fufuori',{v:Math.max(0,Math.round((s.fine-Date.now())/1000))});return s},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(s.passo==='pronti')return pronti(s,p,a,s=>{s.fine=Date.now()+this.TEMPI[s.lun]*1000});
  if(a.tempo)return scaduto(s)?esce(s,0,'fuchiusi'):null;if(a.k!==s.k)return null;const r=s.st[s.k],bene=()=>{s.ev={t:'apre',k:s.k,p};s.fs={n:s.n,k:'fuapre',p,v:s.st.length-s.k-1};s.fine+=2500;return this.avanti(s)},male=()=>{s.fine-=this.PREZZO*1000;s.sb++;s.ev={t:'sbaglia',p,k:s.k};return s};
  if(a.salta){s.sal++;s.fine-=this.SALTA*1000;s.ev={t:'salta',p,k:s.k,sol:r.sol};return this.avanti(s)}
  if(r.t==='leve'){if(!(a.i>=0&&a.i<8)||r.ow[a.i]!==p&&!s.bots[r.ow[a.i]])return null;r.st[a.i]^=1;s.ev={t:'leva',i:a.i,p};return r.st.join('')===r.sol?bene():s}
  if(r.t==='passi'){if(r.cam!==p&&!s.bots[r.cam]||!(a.i>=0&&a.i<5)||r.r&&Math.abs(a.i-r.c[r.r-1])>1)return null;if(r.c[r.r]===a.i){r.r++;s.ev={t:'passo',p};return r.r===7?bene():s}r.r=0;return male()}
  if(typeof a.x!=='string'||a.x.length>20)return null;return a.x===r.sol?bene():male()},
 giusta(s){const r=s.st[s.k];return r.t==='leve'?{k:s.k,i:r.st.findIndex((x,i)=>x!==r.z[i])}:r.t==='passi'?{k:s.k,i:r.c[r.r]}:{k:s.k,x:r.sol}},
 ritardo:s=>s.phase==='end'?300:0,cpu(s,p){if(s.passo==='pronti')return{ok:1};const a=this.giusta(s),r=s.st[s.k];return r.t==='leve'&&r.ow[a.i]!==p||r.t==='passi'&&r.cam!==p?null:a}});

// ================= Puzzle insieme. La posizione si misura in pezzi: il pezzo i va in [i%C, i/C]
GAMES.puzzle=coop({name:'Puzzle',da1:true,cat:'tavolo',cpuNp:2,FORMA:{24:[4,6],48:[6,8],88:[8,11]},lun:[24,48,88],lunTitle:'Quanti pezzi?',lunBtn:k=>k+' pezzi',lunLabel:k=>k+' pezzi',info:'Da soli o insieme sullo stesso tavolo, con i disegni già pronti o una vostra foto. Trascinate i pezzi al loro posto e guardatelo crescere.',
 start(o){const s=inizio('puzzle',o,{lun:[24,48,88].includes(+o.lun)?+o.lun:24,img:rnd(6),fv:0});s.pos=Array(s.lun).fill(0);s.da=Array(s.lun).fill(-1);s.seme=1+rnd(1e6);s.id='pz'+Date.now()+rnd(1e6);s.att=0;s.mix=mix([...Array(s.lun).keys()]);return s},
 who:s=>s.phase!=='play'?[]:s.passo==='pronti'?umani(s).filter(p=>!s.ok[p]):tutti(s),
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;const ora=Date.now();if(s.np===1&&s.passo==='gioca')s.att+=Math.min(9e4,ora-(s.tm||s.ini));s.tm=ora;if(s.passo==='pronti'){if(a.img!==undefined){if(!(a.img===-1&&a.fv>0||a.img>=0&&a.img<12))return null;s.img=a.img;if(a.img<0)s.fv=a.fv;s.ok=s.ok.map((x,q)=>+!!s.bots[q]);s.ev={t:'img',p};return s}return pronti(s,p,a,()=>{})}
  const[C,R]=this.FORMA[s.lun],i=a.i;if(!(i>=0&&i<s.lun)||s.pos[i]===1)return null;if(a.via){if(!s.pos[i])return null;s.pos[i]=0;s.ev={t:'via',i,p};return s}if(![a.x,a.y].every(Number.isFinite)||a.x<-1||a.y<-1||a.x>C||a.y>R)return null;
  if(Math.abs(a.x-i%C)<.38&&Math.abs(a.y-(i/C|0))<.38){s.pos[i]=1;s.da[i]=p;s.pts[p]++;s.ev={t:'posto',i,p};if(s.pos.every(x=>x===1)){/* Da soli conta il tempo di gioco, non le pause */s.durata=Math.max(1,Math.round((s.np===1?s.att:Date.now()-s.ini)/1000));return esce(s,1,'pufine',{v:s.durata})}}else{s.pos[i]=[Math.round(a.x*100)/100,Math.round(a.y*100)/100];s.ev={t:'posa',i,p}}return s},
 pausa:()=>6000+rnd(5000),ritardo:()=>900,cpu(s){if(s.passo==='pronti')return{ok:1};const[C]=this.FORMA[s.lun],l=s.pos.map((x,i)=>x===1?-1:i).filter(i=>i>=0),v=l.filter(i=>[i-1,i+1,i-C,i+C].some(j=>s.pos[j]===1)||i%C===0||i<C),i=pickOne(v.length?v:l);return{i,x:i%C,y:i/C|0}}});

// ================= Labirinto a comandi divisi. Si scivola fino al primo incrocio, cosi' bastano poche mosse
const MIS=[[7,9],[8,10],[9,12],[10,13],[11,14]];
GAMES.labirinto=coop({name:'Labirinto a comandi divisi',cat:'azione',cpuNp:2,MIS,TEMPO:[75,95,115,135,150],VITE:3,passoLab:passo,strada,lun:[1,2,3],lunTitle:'Quanto è difficile?',lunBtn:k=>['','Facile','Medio','Difficile'][k],lunLabel:k=>['','Facile: 3 labirinti','Medio: 4 labirinti','Difficile: 5 labirinti'][k],info:'Un personaggio solo, ma ognuno comanda soltanto alcune direzioni. Prendete le chiavi e uscite, senza farvi toccare dai fantasmi. Ogni tanto i comandi si scambiano.',
 comandi(s){const um=umani(s),l=um.length?tutti(s):tutti(s);let c;do{c=mix([0,1,2,3]).map(()=>0);const d=mix([0,1,2,3]),q=mix(l);d.forEach((x,i)=>c[x]=q[i%q.length])}while(s.com&&s.com.every((x,i)=>x===c[i])&&s.np>1);s.com=c;s.sc=14},
 livello(s){const[W,H]=MIS[s.lv],w=dedalo(W,H,.1),a=rnd(W)+W*(H-1),u=rnd(W);Object.assign(s,{W,H,w,c:a,via:a,u,vis:0});const v=s.lun+s.lv>1?Math.min(3,1+(s.lv+s.lun-1>>1)):1,l=[];while(l.length<v){const k=rnd(W*H);if(k!==a&&k!==u&&!l.includes(k)&&Math.abs(k%W-a%W)+Math.abs((k/W|0)-(a/W|0))>3)l.push(k)}s.ch=l;const g=[],ng=s.lun===1?+(s.lv>1):s.lun===2?s.lv?2:1:s.lv?s.lv<3?2:3:1;while(g.length<ng){const k=rnd(W*H);if(Math.abs(k%W-a%W)+Math.abs((k/W|0)-(a/W|0))>5&&!g.some(x=>x[0]===k))g.push([k,rnd(4)])}s.gh=g;s.fine=Date.now()+this.TEMPO[s.lv]*1000+3000;s.mv=null;this.comandi(s);return s},
 start(o){const s=inizio('labirinto',o,{lun:[1,2,3].includes(+o.lun)?+o.lun:1,lv:0,vite:3,mosse:0,fine:0});s.liv=s.lun+2;this.livello(s);s.fine=0;return s},
 meta(s){let b=null;for(const k of s.ch.length?s.ch:[s.u]){const r=strada(s.w,s.W,s.H,s.c,k);if(r&&(!b||r.length<b.length))b=r}return b},
 who(s){if(s.phase!=='play')return[];if(s.passo==='pronti')return umani(s).filter(p=>!s.ok[p]);const l=umani(s);if(s.bots.some(Boolean)){const r=this.meta(s),p=r?.length?s.com[r[0]]:-1;if(p>=0&&s.bots[p])l.push(p)}return l},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(s.passo==='pronti')return pronti(s,p,a,s=>{s.fine=Date.now()+this.TEMPO[0]*1000+2000});
  if(a.tempo)return scaduto(s)?esce(s,0,'lbtempo'):null;const d=a.d;if(a.l!==s.lv||!(d>=0&&d<4)||s.com[d]!==p)return null;const{w,W,H}=s,st=[s.c],gs=[s.gh.map(g=>g[0])];let c=passo(w,W,H,s.c,d);if(c<0)return null;let preso=false,presa=0;
  // Un passo alla volta: prima il personaggio, poi i fantasmi, che tirano dritto finche' possono
  for(;;){const prima=s.c;s.c=c;st.push(c);const i=s.ch.indexOf(c);if(i>=0){s.ch.splice(i,1);presa++}const vec=s.gh.map(g=>g[0]);s.gh=s.gh.map(([g,k])=>{const l=[0,1,2,3].filter(q=>passo(w,W,H,g,q)>=0),av=l.filter(q=>q!==(k+2)%4),q=av.includes(k)&&(av.length===1||Math.random()<.6)?k:pickOne(av.length?av:l);return[passo(w,W,H,g,q),q]});gs.push(s.gh.map(g=>g[0]));if(s.gh.some((g,j)=>g[0]===c||g[0]===prima&&vec[j]===c)){preso=true;break}
   if(i>=0||c===s.u&&!s.ch.length)break;const vie=[0,1,2,3].filter(q=>passo(w,W,H,c,q)>=0&&q!==(d+2)%4);if(vie.length!==1||vie[0]!==d)break;c=passo(w,W,H,c,d)}
  s.mosse++;s.mv={st,gs,d,p};s.ev={t:preso?'preso':presa?'chiave':'muove',p,d};
  if(preso){s.vite--;s.c=s.via;if(s.vite<=0)return esce(s,0,'lbpreso');s.fs={n:s.n,k:'lbahi',p:null,v:s.vite};s.fine+=2500;s.gh=s.gh.map(g=>{let k,t=0;do k=rnd(W*H);while(t++<50&&Math.abs(k%W-s.via%W)+Math.abs((k/W|0)-(s.via/W|0))<6);return[k,rnd(4)]});return s}
  if(s.c===s.u&&!s.ch.length){s.lv++;s.vite=Math.min(3,s.vite+1);if(s.lv>=s.liv)return esce(s,1,'lbfuori',{v:s.mosse});s.fs={n:s.n,k:'lblivello',p:null,v:s.lv+1,w:s.liv};s.ev={t:'livello'};return this.livello(s)}
  if(--s.sc<=0&&s.np>1){this.comandi(s);s.ev.scambio=1}return s},
 ritardo:s=>s.ev?.t==='livello'?100:s.mv?s.mv.st.length*110+100:100,pausa:s=>700+rnd(700)+(s.mv?s.mv.st.length*110:0),cpu(s,p){if(s.passo==='pronti')return{ok:1};const r=this.meta(s);return r&&s.com[r[0]]===p?{d:r[0],l:s.lv}:null}});
delete GAMES.x_coop;var COOP={esce,pronti,inizio,scaduto,coop,umani,dedalo,passo,strada};
}
