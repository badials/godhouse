// ---- Strega della Godhouse (prima Nascond House): guardie del NAS e ladri in una casa al buio. Ogni turno i ladri si nascondono, poi le guardie puntano le torce. I disegni stanno in nascond-viste.js
{
// colpi: caselle che ogni guardia controlla in un turno. zo: lato del riquadro segnalato. sp: sorprese nascoste, che nessuno vede finche' non ci capita
const MIS={5:{colpi:1,zo:3,sp:4},6:{colpi:1,zo:3,sp:5},7:{colpi:2,zo:4,sp:7},8:{colpi:2,zo:5,sp:9},10:{colpi:3,zo:5,sp:12}},LATI=[5,6,7,8,10],AUTO=n=>n<3?5:n<5?6:n<7?7:8,
 // Turni a disposizione delle guardie, tarati con migliaia di partite simulate perche' si vinca circa meta' e meta'; con una casa piu' grande di quella automatica e' piu' dura per le guardie
 TURNI={5:{2:11,3:11,4:11,5:11,6:10,7:6,8:6},6:{2:13,3:17,4:16,5:15,6:14,7:9,8:9},7:{2:9,3:11,4:11,5:13,6:13,7:8,8:7},8:{2:12,3:14,4:15,5:14,6:14,7:10,8:10},10:{2:14,3:18,4:17,5:17,6:17,7:10,8:10}};
const guardie=n=>n>6?2:1,cas=(N,i)=>[i%N,i/N|0],vicine=(N,i,r=1)=>{const[x,y]=cas(N,i),o=[];for(let b=Math.max(0,y-r);b<=Math.min(N-1,y+r);b++)for(let a=Math.max(0,x-r);a<=Math.min(N-1,x+r);a++)o.push(b*N+a);return o},
 nelRiq=(N,z,i)=>{const[x,y]=cas(N,i);return x>=z.x&&x<z.x+z.l&&y>=z.y&&y<z.y+z.l},verso=(N,a,b)=>{const[x,y]=cas(N,a),[u,v]=cas(N,b);return[Math.sign(u-x),Math.sign(v-y)]};
// Dieci mobili per stanza, mai due uguali vicini
const mobili=N=>{const m=[];for(let i=0;i<N*N;i++){const no=[i%N?m[i-1]:-1,m[i-N],i%N?m[i-N-1]:-1,i%N<N-1?m[i-N+1]:-1];m.push(pickOne([0,1,2,3,4,5,6,7,8,9].filter(k=>!no.includes(k))))}return m};
GAMES.nascond=board({name:'Strega della Godhouse',cat:'gruppo',np:[8],min:2,online:true,cpuNp:5,attesa:()=>45000,MIS,AUTO,TURNI,guardie,cas,nelRiq,verso,
 lun:[0,...LATI],lunDef:0,lunTitle:'Quanto è grande la casa?',lunBtn:k=>k?k+'×'+k:'Auto',lunLabel:k=>k?`Casa di ${k*k} caselle`:'Casa grande in base a quanti siete',
 info:'Una casa al buio. I ladri si nascondono, le guardie del NAS puntano le torce. Chi viene preso passa con le guardie. Da 2 a 8 giocatori. «Auto» sceglie la casa in base a quanti siete.',
 start(o){const{z,...s}=base('nascond',o),n=s.np,N=LATI.includes(+o.lun)?+o.lun:AUTO(n),g=guardie(n),ini=s.names.map((_,p)=>(p-s.first%n+n)%n<g);
  Object.assign(s,{lun:+o.lun||0,N,T:this.turni(n,N),turno:0,turn:-1,pts:z(),ini,nas:[...ini],pos:z().map(()=>null),scu:z(),bloc:z(),bin:z(),fermo:z(),orma:z().map(()=>null),nota:z().map(()=>null),preso:z(),chiuse:[],sp:[],mob:mobili(N),win:null,ev:null,fs:null});return this.nuovo(s)},
 turni:(n,N)=>TURNI[N]?.[n]||12,
 libere:s=>{const c=new Set(s.chiuse);return Array.from({length:s.N*s.N},(_,i)=>i).filter(i=>!c.has(i))},
 // Inizio turno: caselle «?» di nuovo al completo, i ladri intrappolati restano dove sono
 nuovo(s){s.turno++;s.passo='nascondi';s.neb=0;s.ind=[];s.mira=s.names.map(()=>null);s.prima=[...s.pos];const l=this.libere(s),q=l.filter(i=>!s.sp.includes(i));while(s.sp.length<MIS[s.N].sp&&q.length>s.N)s.sp.push(q.splice(rnd(q.length),1)[0]);
  s.ok=s.names.map((_,p)=>!!s.nas[p]);s.nota=s.names.map(()=>null);s.names.forEach((_,p)=>{if(!s.nas[p]&&s.bloc[p]&&s.pos[p]!==null){s.ok[p]=true;s.nota[p]='fermo';s.ind.push({t:'riga',y:s.pos[p]/s.N|0})}});return s.ok.every(Boolean)?this.nascosti(s):s},
 // Chi e' passato con le guardie punta una casella sola, se no andando avanti diventa troppo facile
 colpi:(s,p)=>s.fermo[p]?0:(s.ini[p]?MIS[s.N].colpi:1)+(s.bin[p]?1:0),
 // Tutti nascosti: le caselle «?» fanno effetto, poi tocca alle guardie
 nascosti(s){const N=s.N,L=s.names.map((_,p)=>p).filter(p=>!s.nas[p]),lib=this.libere(s);
  for(const p of L){if(s.bloc[p]){s.bloc[p]=0;continue}if(s.orma[p]!==null){const da=s.orma[p];s.orma[p]=null;s.ind.push({t:'orma',c:da,d:verso(N,da,s.pos[p])})}}
  for(const p of L){if(s.nota[p]==='fermo'||!s.sp.includes(s.pos[p]))continue;const c=s.pos[p];s.sp=s.sp.filter(i=>i!==c);const k=pickOne(['riq','riq','orma','trap','tunnel','trav','neb','falso']);s.nota[p]=k;const l=MIS[N].zo,riq=ok=>{const z=[];for(let y=0;y<=N-l;y++)for(let x=0;x<=N-l;x++){const r={t:'riq',x,y,l};if(ok(r))z.push(r)}return z.length?pickOne(z):null};
   if(k==='riq')s.ind.push(riq(r=>nelRiq(N,r,c)));else if(k==='falso'){const r=riq(r=>!L.some(q=>nelRiq(N,r,s.pos[q])))||riq(r=>!nelRiq(N,r,c));if(r)s.ind.push(r)}else if(k==='orma')s.orma[p]=c;else if(k==='trap')s.bloc[p]=1;else if(k==='trav')s.scu[p]=1;else if(k==='neb')s.neb=1;else if(k==='tunnel'){const d=lib.filter(i=>i!==c&&!s.sp.includes(i));if(d.length)s.pos[p]=pickOne(d)}}
  if(s.neb)s.ind=[];else s.ind=mix(s.ind);s.passo='cerca';s.names.forEach((_,p)=>{if(s.nas[p]&&!this.colpi(s,p))s.mira[p]=[]});return this.who(s).length?s:this.luce(s)},
 who:s=>s.phase!=='play'?[]:s.passo==='nascondi'?s.ok.map((v,p)=>v?-1:p).filter(p=>p>=0):s.mira.map((m,p)=>s.nas[p]&&m===null?p:-1).filter(p=>p>=0),
 // Si accendono le torce
 luce(s){const N=s.N,ch=new Set(s.chiuse),col=[],vis=new Set();s.mira.forEach((m,p)=>{if(!m)return;for(const c0 of m){let c=c0;if(s.neb)c=pickOne(vicine(N,c0).filter(i=>!ch.has(i)))??c0;col.push([p,c])}});
  const bin=s.bin,ef=[];s.bin=s.names.map(()=>0);s.fermo=s.names.map(()=>0);const zona=new Set();
  for(const[p,c]of col){vis.add(c);if(s.sp.includes(c)){s.sp=s.sp.filter(i=>i!==c);const k=pickOne(['bin','sir','bin','sir','lacci']);ef.push([p,c,k]);if(k==='bin')s.bin[p]=1;else if(k==='lacci')s.fermo[p]=1;else for(const i of vicine(N,c))if(!ch.has(i))zona.add(i)}}
  const presi=[],salvi=[];s.names.forEach((_,q)=>{if(s.nas[q]||!(vis.has(s.pos[q])||zona.has(s.pos[q])))return;if(s.scu[q]){s.scu[q]=0;salvi.push([q,s.pos[q]])}else presi.push([q,s.pos[q]])});
  for(const[q]of presi){s.nas[q]=true;s.preso[q]=s.turno;s.bloc[q]=0;s.orma[q]=null;s.bin[q]=s.fermo[q]=0}
  s.ev={t:'luce',col,ef,zona:[...zona].filter(i=>!vis.has(i)),presi,salvi,neb:s.neb,turno:s.turno,ind:s.ind};
  s.chiuse=[...new Set([...s.chiuse,...vis])];const max=N*N*.6|0;if(s.chiuse.length>max)s.chiuse=s.chiuse.slice(-max);
  const fuori=s.nas.every(Boolean);if(fuori||s.turno>=s.T){endGroup(s,s.names.map((_,p)=>fuori?s.ini[p]:!s.nas[p]));s.fs={n:s.n,k:fuori?'nhnas':'nhladri',p:null,fin:1};return s}
  if(presi.length)s.fs={n:s.n,k:'nhpreso',p:presi[0][0],v:presi.map(x=>x[0])};else if(salvi.length)s.fs={n:s.n,k:'nhtrav',p:null};
  return this.nuovo(s)},
 play(s0,p,a){if(s0.phase!=='play'||!a||!this.who(s0).includes(p)||a.t!==s0.turno)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.ev=null;const L=this.libere(s);
  if(s.passo==='nascondi'){if(!L.includes(a.c))return null;s.pos[p]=a.c;s.ok[p]=true;return s.ok.every(Boolean)?this.nascosti(s):s}
  const k=Math.min(this.colpi(s,p),L.length);if(!Array.isArray(a.m)||new Set(a.m).size!==a.m.length||a.m.length!==k||a.m.some(c=>!L.includes(c)))return null;s.mira[p]=[...a.m];return this.who(s).length?s:this.luce(s)},
 cpu(s,p){const L=this.libere(s),N=s.N;if(s.passo==='nascondi')return{t:s.turno,c:pickOne(L)}
  // Ogni indizio pesa: un riquadro puo' essere falso, riga e orma no. Le caselle gia' puntate dai colleghi si lasciano stare
  const pre=new Set(s.mira.flatMap(m=>m||[])),sa=DIFF>1?1:DIFF?.85:.35,w=L.map(i=>{if(pre.has(i))return.01;let v=1;for(const d of s.ind){if(Math.random()>sa)continue;if(d.t==='riq')v*=nelRiq(N,d,i)?4:1;else if(d.t==='riga')v*=(i/N|0)===d.y?6:1;else if(d.t==='orma'){const e=verso(N,d.c,i);v*=e[0]===d.d[0]&&e[1]===d.d[1]?4:1}}return v*(.8+Math.random()*.4)}),m=[];
  for(let k=Math.min(this.colpi(s,p),L.length);k--;){let t=w.reduce((a,b)=>a+b,0)*Math.random(),j=0;while(j<w.length-1&&(t-=w[j])>0)j++;while(m.includes(L[j]))j=(j+1)%L.length;m.push(L[j]);w[j]=0}return{t:s.turno,m}},
 durata:s=>s.ev?1500+Math.min(8,s.ev.col.length)*260+(s.ev.zona.length?500:0):0,ritardo(s){return this.durata(s)},pausa(s){return s.ev?this.durata(s)+(s.fs?2600:900)+rnd(500):500+rnd(700)},
 won:(s,p)=>!!s.win?.[p],foe:(s,p,q)=>s.win[p]!==s.win[q]});
}
