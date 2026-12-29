// Forza del computer: 0 facile, 1 normale, 2 difficile. Vale solo nelle partite contro il computer; ERR allarga o stringe i suoi errori
var DIFF=1,ERR=()=>[2,1,.45][DIFF];
// ---- Giochi da tavolo, dadi e giochi di gruppo. Stesso schema delle carte: start(o) e play(stato, giocatore, azione) -> nuovo stato, oppure null se non vale
// kind 'board': disegno in viste.js. solo: ognuno per se'. who(s): chi deve agire adesso. min: la stanza parte quando sono almeno in tanti
// Con un seme i numeri a caso sono uguali per tutti: serve al puzzle del giorno
let seme=null;const caso=()=>seme?seme():Math.random(),semina=(t,f)=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.charCodeAt(0),16777619);seme=()=>{h=h+1831565813|0;let x=Math.imul(h^h>>>15,1|h);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};try{return f()}finally{seme=null}};
const rnd=n=>{if(seme)return Math.floor(seme()*n);const m=4294967296-4294967296%n,b=new Uint32Array(1);do crypto.getRandomValues(b);while(b[0]>=m);return b[0]%n},
 mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a},pickOne=a=>a[rnd(a.length)],
 oneHot=(n,w)=>fill(n,i=>0).map((_,i)=>+(i===w)),
 // Chiude una partita di una sfida a piu' vittorie; w = vincitore o -1
 closeGame=(s,w)=>{s.w=w;s.last={n:s.n};closeHand(s,oneHot(s.np,w),s.to)},
 board=o=>({kind:'board',solo:true,who:s=>s.phase==='play'?[s.turn]:[],...o}),
 vitt=k=>k===1?'partita secca':`primo a ${k} vittorie`;

// ---- Tris
const LINES3=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
GAMES.tris=board({name:'Tris',cat:'tavolo',np:[2],open:true,games:true,to:()=>[3,1,5],info:'Il classico: tre simboli in fila e hai vinto. Si comincia una volta a testa.',
 start(o){const{z,...s}=base('tris',o);return Object.assign(s,{tot:o.tot||z(),b:Array(9).fill(null),at:null,line:null})},
 line:(b,p)=>LINES3.find(l=>l.every(i=>b[i]===p)),
 play(s0,p,i){if(s0.phase!=='play'||s0.turn!==p||s0.b[i]!==null)return null;const s=clone(s0);s.n++;s.last=null;s.b[i]=p;s.at=i;const l=this.line(s.b,p);
  if(l){s.line=l;closeGame(s,p)}else if(s.b.every(x=>x!==null))closeGame(s,-1);else s.turn=1-p;return s},
 // Il computer gioca bene ma ogni tanto si distrae, altrimenti non si vincerebbe mai
 cpu(s,p){const free=s.b.map((x,i)=>x===null?i:-1).filter(i=>i>=0);if(DIFF<2&&rnd(DIFF?5:2)===0)return pickOne(free);
  const go=(b,q)=>{if(this.line(b,1-q))return-1;const f=b.map((x,i)=>x===null?i:-1).filter(i=>i>=0);if(!f.length)return 0;return Math.max(...f.map(i=>{b[i]=q;const v=-go(b,1-q);b[i]=null;return v}))};
  const b=[...s.b],v=free.map(i=>{b[i]=p;const x=-go(b,1-p);b[i]=null;return x}),m=Math.max(...v);return pickOne(free.filter((_,k)=>v[k]===m))}});

// ---- Quattro in fila: 7 colonne x 6 righe, indice = riga*7+colonna, riga 0 in alto
const LINES4=[];for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const[x,y]of[[1,0],[0,1],[1,1],[-1,1]])if(c+3*x<7&&c+3*x>=0&&r+3*y<6)LINES4.push([0,1,2,3].map(k=>(r+k*y)*7+c+k*x));
const L4=Array.from({length:42},(_,i)=>LINES4.filter(l=>l.includes(i)));
GAMES.quattro=board({name:'Forza 4',cat:'tavolo',np:[2],open:true,games:true,to:()=>[3,1,5],info:'Fai cadere i gettoni nelle colonne: vince chi ne mette quattro in fila, in orizzontale, verticale o diagonale.',
 start(o){const{z,...s}=base('quattro',o);return Object.assign(s,{tot:o.tot||z(),b:Array(42).fill(null),at:null,line:null})},
 drop(b,c){for(let r=5;r>=0;r--)if(b[r*7+c]===null)return r*7+c;return-1},
 play(s0,p,c){if(s0.phase!=='play'||s0.turn!==p||!(c>=0&&c<7))return null;const i=this.drop(s0.b,c);if(i<0)return null;const s=clone(s0);s.n++;s.last=null;s.b[i]=p;s.at=i;
  const l=L4[i].find(l=>l.every(k=>s.b[k]===p));if(l){s.line=l;closeGame(s,p)}else if(s.b.every(x=>x!==null))closeGame(s,-1);else s.turn=1-p;return s},
 cpu(s,p){const b=[...s.b],ORD=[3,2,4,1,5,0,6];
  const score=q=>{let v=0;for(const l of LINES4){let a=0,o=0;for(const i of l)b[i]===q?a++:b[i]!==null&&o++;if(!o)v+=[0,1,5,22,0][a];if(!a)v-=[0,1,5,24,0][o]}return v};
  const go=(q,d,A,B)=>{let any=false;for(const c of ORD){const i=this.drop(b,c);if(i<0)continue;any=true;b[i]=q;let v=L4[i].some(l=>l.every(k=>b[k]===q))?1e4+d:d?-go(1-q,d-1,-B,-A):score(q);b[i]=null;if(v>A)A=v;if(A>=B)break}return any?A:0};
  let best=[-1e9,3];for(const c of ORD){const i=this.drop(b,c);if(i<0)continue;b[i]=p;const v=(L4[i].some(l=>l.every(k=>b[k]===p))?1e5:-go(1-p,[0,3,6][DIFF],-1e6,1e6))+rnd([26,7,2][DIFF]);b[i]=null;if(v>best[0])best=[v,c]}return best[1]}});

// ---- Battaglia navale: 10x10. f[p]: le 5 navi (celle). shots[p]: i colpi SPARATI da p, 0 niente 1 acqua 2 colpito
const FLEET=[5,4,3,3,2],SHIPN=['Portaerei','Corazzata','Incrociatore','Sottomarino','Cacciatorpediniere'],
 around=i=>{const r=i/10|0,c=i%10,o=[];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++)if((x||y)&&r+y>=0&&r+y<10&&c+x>=0&&c+x<10)o.push((r+y)*10+c+x);return o},
 shipAt=(i,n,v)=>{const r=i/10|0,c=i%10;return(v?r:c)+n>10?null:fill(n,k=>0).map((_,k)=>v?i+k*10:i+k)},
 fits=(cells,others)=>!!cells&&!cells.some(i=>others.includes(i)||around(i).some(j=>others.includes(j)));
function randomFleet(){for(;;){const f=[];for(const n of FLEET){let ok=null;for(let t=0;t<200&&!ok;t++){const c=shipAt(rnd(100),n,rnd(2));if(fits(c,f.flat()))ok=c}if(!ok)break;f.push(ok)}if(f.length===5)return f}}
GAMES.navale=board({name:'Battaglia navale',cat:'tavolo',np:[2],games:true,to:()=>[1,3],info:'Nascondi la tua flotta e affonda quella dell\'avversario. Chi colpisce spara ancora.',
 start(o){const{z,...s}=base('navale',o);return Object.assign(s,{tot:o.tot||z(),step:'pos',f:[null,null],shots:[Array(100).fill(0),Array(100).fill(0)],at:null,ev:null})},
 who:s=>s.phase!=='play'?[]:s.step==='pos'?[s.first,1-s.first].filter(p=>!s.f[p]):[s.turn],
 valid:f=>Array.isArray(f)&&f.length===5&&f.every((c,k)=>Array.isArray(c)&&c.length===FLEET[k]&&[0,1].some(v=>JSON.stringify(shipAt(c[0],FLEET[k],v))===JSON.stringify(c))&&fits(c,f.filter((_,j)=>j!==k).flat())),
 sunk:(s,p)=>s.f[1-p].map(c=>c.every(i=>s.shots[p][i]===2)),
 play(s0,p,a){if(s0.phase!=='play'||a==null)return null;const s=clone(s0);s.n++;s.last=null;
  if(s.step==='pos'){if(!a.f||s.f[p]||!this.valid(a.f))return null;s.f[p]=a.f;if(s.f.every(Boolean)){s.step='fuoco';s.turn=s.first}return s}
  if(s.turn!==p||!(a.x>=0&&a.x<100)||s.shots[p][a.x])return null;const k=s.f[1-p].findIndex(c=>c.includes(a.x));s.at=a.x;s.shots[p][a.x]=k<0?1:2;
  if(k<0){s.ev={p,t:'acqua'};s.turn=1-p;return s}
  if(s.f[1-p][k].every(i=>s.shots[p][i]===2)){s.ev={p,t:'affondato',k};s.fs={n:s.n,k:'affondata',p};for(const i of s.f[1-p][k])for(const j of around(i))if(!s.shots[p][j])s.shots[p][j]=1;if(this.sunk(s,p).every(Boolean))closeGame(s,p)}else s.ev={p,t:'colpito'};
  return s},
 cpu(s,p){if(s.step==='pos')return{f:randomFleet()};const t=s.shots[p],sk=this.sunk(s,p),open=[];s.f[1-p].forEach((c,k)=>{if(!sk[k])open.push(...c.filter(i=>t[i]===2))});
  if(open.length){const ln=open.length>1?(open[1]-open[0])%10===0?10:1:0,c=[];for(const i of open)for(const d of ln?[ln,-ln]:[1,-1,10,-10]){const j=i+d;if(j<0||j>99||Math.abs(d)===1&&(j/10|0)!==(i/10|0)||t[j])continue;c.push(j)}if(c.length)return{x:pickOne(c)}}
  if(!DIFF&&rnd(3)){const v=t.map((x,i)=>x?-1:i).filter(i=>i>=0);return{x:pickOne(v)}}
  const l=Math.min(...FLEET.filter((_,k)=>!sk[k])),w=t.map((x,i)=>{if(x)return-1;let v=0;for(const d of[0,1])for(let k=0;k<l;k++){const r=i/10|0,c=i%10,h=d?r-k:c-k;if(h<0)continue;const q=shipAt(d?i-k*10:i-k,l,d);if(q&&q.every(j=>!t[j]))v++}return v}),m=Math.max(...w);
  return{x:pickOne(w.map((v,i)=>v>=m-(DIFF>1?0:1)&&v>=0?i:-1).filter(i=>i>=0))}}});

// ---- Cinque dadi (15 caselle). Coppia e doppia coppia sono in fondo alla lista: le partite iniziate prima ne hanno 13 e continuano cosi'
const YC=[['Uno','la somma degli uno'],['Due','la somma dei due'],['Tre','la somma dei tre'],['Quattro','la somma dei quattro'],['Cinque','la somma dei cinque'],['Sei','la somma dei sei'],['Tris','tre uguali: somma di tutti'],['Poker','quattro uguali: somma di tutti'],['Full','tre e due uguali: 25'],['Scala piccola','quattro in fila: 30'],['Scala grande','cinque in fila: 40'],['Yatzee','cinque uguali: 50'],['Chance','somma di tutti'],['Coppia','due uguali: 10'],['Doppia coppia','due coppie diverse: 20']],
 YORD=[0,1,2,3,4,5,13,14,6,7,8,9,10,11,12],ycas=s=>YORD.filter(c=>c<s.sheet[0].length),
 yscore=(d,c)=>{const n=[0,0,0,0,0,0,0];d.forEach(x=>n[x]++);const t=sum(d),m=Math.max(...n),run=k=>[1,2,3].some(a=>a+k<=7&&fill(k,()=>0).every((_,i)=>n[a+i]));
  return c<6?n[c+1]*(c+1):c===6?m>2?t:0:c===7?m>3?t:0:c===8?n.includes(3)&&n.includes(2)?25:0:c===9?run(4)?30:0:c===10?run(5)?40:0:c===11?m===5?50:0:c===12?t:(k=>c===13?k?10:0:k>1?20:0)(n.filter(x=>x>1).length)},
 ytop=r=>sum(r.slice(0,6).map(x=>x||0)),ytot=r=>sum(r.map(x=>x||0))+(ytop(r)>62?35:0),YPAR=[2,5,8,11,14,17,20,12,17,18,18,12,22,10,15];
GAMES.dadi=board({name:'Yatzee',cat:'dadi',np:[2,3,4,5,6],open:true,info:'Tre lanci per turno, tieni i dadi che ti servono e riempi le 15 caselle. Vince chi fa più punti.',
 start(o){const{z,...s}=base('dadi',o);return Object.assign(s,{pts:z(),sheet:fill(o.np,()=>Array(YC.length).fill(null)),d:null,left:3,keep:null,ev:null})},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0);s.n++;s.last=null;
  if(a.r){if(!s.left)return null;s.keep=s.d?a.r.map(Boolean):Array(5).fill(false);if(s.d&&s.keep.every(Boolean))return null;s.d=fill(5,()=>0).map((_,i)=>s.keep[i]?s.d[i]:rnd(6)+1);s.left--;s.ev={p,t:'roll'};if(s.d.every(x=>x===s.d[0])&&s.sheet[p][11]===null)s.fs={n:s.n,k:'yatzee',p};return s}
  if(!s.d||!(a.c>=0&&a.c<s.sheet[p].length)||a.c%1||s.sheet[p][a.c]!==null)return null;const v=yscore(s.d,a.c);s.sheet[p][a.c]=v;s.pts[p]=ytot(s.sheet[p]);s.ev={p,t:'segna',c:a.c,v};s.d=null;s.left=3;s.keep=null;
  s.turn=(p+1)%s.np;if(s.sheet.every(r=>r.every(x=>x!==null))){s.last={n:s.n};winOne(s,s.pts)}return s},
 cpu(s,p){const r=s.sheet[p],open=YC.map((_,i)=>i).filter(i=>r[i]===null),val=d=>Math.max(...open.map(c=>yscore(d,c)-YPAR[c]));if(!s.d)return{r:Array(5).fill(false)};
  if(s.left){let best=[val(s.d),null];for(let m=0;m<31;m++){let t=0;const NK=[2,50,140][DIFF];for(let k=0;k<NK;k++)t+=val(s.d.map((x,i)=>m>>i&1?x:Math.random()*6+1|0));if(t/NK>best[0])best=[t/NK,m]}if(best[1]!==null)return{r:s.d.map((_,i)=>!!(best[1]>>i&1))}}
  return{c:open.reduce((b,c)=>yscore(s.d,c)-YPAR[c]>yscore(s.d,b)-YPAR[b]?c:b)}}});

// ---- Ultima carta: 108 carte. 0-99: colore*25+k; 100-103 jolly; 104-107 jolly +4
const UCOL=['rosso','oro','verde','blu'],ucol=c=>c>99?-1:c/25|0,
 uval=c=>c>103?'+4':c>99?'J':(k=>k<19?String((k+1)>>1):k<21?'stop':k<23?'inv':'+2')(c%25),
 insieme=c=>/^(\d|\+[24])$/.test(uval(c)), // carte che con le regole nostre si scartano in gruppo
 uname=c=>({J:'Jolly','+4':'Jolly +4'})[uval(c)]||`${({stop:'Stop',inv:'Inverti'})[uval(c)]||uval(c)} ${UCOL[ucol(c)]}`;
// nostre: le regole della Godhouse. +4 sempre, +2 e +4 si sommano (pen = carte da pescare in sospeso), numeri uguali insieme
GAMES.ultima=board({name:'Uno',cat:'carte',casa:'Il +4 si gioca sempre, i +2 e i +4 si sommano e puoi scartare insieme le carte con lo stesso numero, i +2 e i +4.',np:[2,3,4,5,6],games:true,to:()=>[1,3,5],hand:true,info:'Stesso colore o stesso numero: resta senza carte per primo, e ricordati di dirlo quando te ne rimane una.',
 start(o){const{z,...s}=base('ultima',o);let d=mix([...Array(108).keys()]);const h=fill(o.np,()=>d.splice(0,7)),i=d.findIndex(c=>c<100&&/^\d$/.test(uval(c))),top=d.splice(i,1)[0];
  return Object.assign(s,{tot:o.tot||z(),hands:h,deck:d,pile:[top],col:ucol(top),dir:1,drawn:null,said:Array(o.np).fill(false),miss:null,ev:null,nostre:!!o.nostre,pen:0})},
 ok(s,p,c){if(s.drawn!==null&&c!==s.drawn)return false;const t=s.pile.at(-1);if(s.pen&&!['+2','+4'].includes(uval(c)))return false;return c>103?s.nostre||!s.hands[p].some(x=>ucol(x)===s.col):c>99||ucol(c)===s.col||uval(c)===uval(t)},
 legal(s,p){return s.hands[p].filter(c=>this.ok(s,p,c))},
 give(s,p,n){while(n--){if(!s.deck.length){if(s.pile.length<2)return;s.deck=mix(s.pile.splice(0,s.pile.length-1))}s.hands[p].push(s.deck.pop())}if(s.hands[p].length>2)s.said[p]=false},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0),nx=(k=1)=>((s.turn+s.dir*k)%s.np+s.np)%s.np;s.n++;s.last=null;
  if(a.say){if(s.said[p]||s.hands[p].length>2||s.turn!==p&&s.miss!==p)return null;s.said[p]=true;if(s.miss===p)s.miss=null;s.ev={p,t:'ultima'};s.fs={n:s.n,k:'uno',p};return s}
  if(a.grab){if(s.miss===null||s.miss===p)return null;const q=s.miss;s.miss=null;this.give(s,q,2);s.ev={p,t:'beccato',q};return s}
  if(s.turn!==p)return null;
  if(a.draw&&s.pen){const n=s.pen;s.miss=null;s.pen=0;this.give(s,p,n);s.ev={p,t:'paga',k:n};s.turn=nx();return s}
  if(a.draw){if(s.drawn!==null)return null;s.miss=null;const k=s.hands[p].length;this.give(s,p,1);const c=s.hands[p].length>k?s.hands[p].at(-1):null;s.ev={p,t:'pesca'};if(c!==null&&this.ok(s,p,c)){s.drawn=c;return s}s.turn=nx();return s}
  if(a.pass){if(s.drawn===null)return null;s.drawn=null;s.ev={p,t:'passa'};s.turn=nx();return s}
  const c=a.c;if(!s.hands[p].includes(c)||!this.ok(s,p,c)||c>99&&!(a.col>=0&&a.col<4))return null;
  // more: altre carte uguali (numero, +2 o +4), nell'ordine in cui vanno giu'. L'ultima resta sopra e decide il colore
  const more=a.more||[],put=[c,...more];if(more.length&&(!s.nostre||!insieme(c)||new Set(put).size!==put.length||more.some(x=>!s.hands[p].includes(x)||uval(x)!==uval(c))))return null;
  s.hands[p]=s.hands[p].filter(x=>!put.includes(x));s.pile.push(...put);s.col=c>99?a.col:ucol(put.at(-1));s.drawn=null;s.miss=null;s.ev={p,t:'gioca',c:put.at(-1),k:put.length};const v=uval(c),left=s.hands[p].length;
  if(!left){closeGame(s,p);return s}
  if(left===1&&!s.said[p]){if(s.bots[p])s.said[p]=true;else s.miss=p}
  if(v==='inv'){s.dir=-s.dir;s.turn=s.np===2?p:nx();if(s.np===2)s.ev.q=1-p;return s}
  if(s.nostre&&(v==='+2'||v==='+4')){s.pen+=(v==='+2'?2:4)*put.length;s.turn=nx();return s}
  if(v==='stop'||v==='+2'||v==='+4'){const q=nx();if(v!=='stop')this.give(s,q,v==='+2'?2:4);s.ev.q=q;s.turn=nx(2);return s}
  s.turn=nx();return s},
 cpu(s,p){const l=this.legal(s,p);if(!l.length)return{draw:1};const n=[0,0,0,0];s.hands[p].forEach(c=>c<100&&n[ucol(c)]++);const col=n.indexOf(Math.max(...n)),q=((p+s.dir)%s.np+s.np)%s.np,near=s.hands[q].length<3;
  const w=c=>c>103?(near?9:-2):c>99?-1:(/^\d$/.test(uval(c))?2:near?8:3)+n[ucol(c)]*.5+Math.random();const c=l.reduce((b,x)=>w(x)>w(b)?x:b);const more=s.nostre&&insieme(c)&&(/^\d$/.test(uval(c))||near)?s.hands[p].filter(x=>x!==c&&uval(x)===uval(c)).sort((a,b)=>(n[ucol(a)]||0)-(n[ucol(b)]||0)):[];return{c,...(c>99&&{col}),...(more.length&&{more})}}});

// ---- Lupi: notte e giorno. pick[p]: la scelta di p nella fase in corso (-1 = nessuno)
const LROLE={lupo:'Lupo',veggente:'Veggente',guardia:'Guardia',contadino:'Contadino'};
const tally=(l)=>{const n={};l.forEach(x=>{if(x!==null&&x>=0)n[x]=(n[x]||0)+1});const m=Math.max(0,...Object.values(n));return Object.keys(n).filter(k=>n[k]===m).map(Number)};
const endGroup=(s,win)=>{s.win=win;s.pts=win.map(Number);s.phase='end';s.endn=s.n;s.last={n:s.n};win.forEach((w,i)=>{if(w)s.wins[i]++})};
GAMES.lupi=board({name:'Lupus in tabula',cat:'gruppo',np:[15],min:5,online:true,talk:true,info:'Da 5 a 15 giocatori, ognuno dal suo dispositivo. Di notte i lupi sbranano, di giorno il villaggio discute e vota. Fa tutto il gioco, non serve il narratore.',
 roles(n){const l=n>11?3:n>7?2:1,r=[...Array(l).fill('lupo'),'veggente'];if(n>5)r.push('guardia');while(r.length<n)r.push('contadino');return r},
 start(o){const{z,...s}=base('lupi',o);return Object.assign(s,{pts:z(),role:mix(this.roles(o.np)),alive:Array(o.np).fill(true),pick:Array(o.np).fill(null),step:'notte',day:1,seen:[],guard:null,news:null,log:[]})},
 who:s=>s.phase!=='play'?[]:s.alive.map((a,i)=>a&&s.pick[i]===null?i:-1).filter(i=>i>=0),
 can(s,p,q){if(!s.alive[p])return false;if(q===-1)return s.step==='giorno';if(!s.alive[q])return false;if(s.step==='giorno')return q!==p;
  const r=s.role[p];return r==='lupo'?s.role[q]!=='lupo':r==='guardia'?q!==s.guard:q!==p},
 won:(s,p)=>!!s.win?.[p],foe:(s,p,q)=>(s.role[p]==='lupo')!==(s.role[q]==='lupo'),
 play(s0,p,q){if(s0.phase!=='play'||!this.can(s0,p,q))return null;const s=clone(s0);s.n++;s.last=null;s.pick[p]=q;if(this.who(s).length)return s;
  const kill=i=>{s.alive[i]=false};
  if(s.step==='notte'){const w=tally(s.pick.filter((_,i)=>s.alive[i]&&s.role[i]==='lupo')),v=pickOne(w),g=s.role.findIndex((r,i)=>r==='guardia'&&s.alive[i]),e=s.role.findIndex((r,i)=>r==='veggente'&&s.alive[i]);
   s.guard=g<0?null:s.pick[g];if(e>=0)s.seen.push([s.pick[e],s.role[s.pick[e]]==='lupo']);
   if(v===s.guard)s.news={t:'salvo',d:s.day};else{kill(v);s.news={t:'morto',p:v,d:s.day}}s.step='giorno'}
  else{const t=tally(s.pick);s.votes=[...s.pick];if(t.length===1){kill(t[0]);s.news={t:'rogo',p:t[0],d:s.day}}else s.news={t:'pari',d:s.day};s.step='notte';s.day++}
  s.log.push(s.news);s.fs={n:s.n,k:s.news.t,p:s.news.p};s.pick=s.pick.map(()=>null);
  const L=s.alive.filter((a,i)=>a&&s.role[i]==='lupo').length,A=s.alive.filter(Boolean).length;if(!L)endGroup(s,s.role.map(r=>r!=='lupo'));else if(L*2>=A)endGroup(s,s.role.map(r=>r==='lupo'));return s},
 cpu(s,p){const l=s.alive.map((_,i)=>i).filter(i=>this.can(s,p,i));if(s.step==='notte'&&s.role[p]==='lupo'){const m=s.pick.find((x,i)=>x!==null&&s.role[i]==='lupo');if(m!=null)return m}
  if(s.step==='giorno'){if(s.role[p]==='veggente'){const k=s.seen.find(([q,w])=>w&&s.alive[q]);if(k)return k[0]}const t=tally(s.pick.filter((x,i)=>x!==null&&x!==p));if(t.length&&rnd(2)){const c=t.filter(i=>l.includes(i)&&!(s.role[p]==='lupo'&&s.role[i]==='lupo'));if(c.length)return pickOne(c)}if(s.role[p]==='lupo'){const c=l.filter(i=>s.role[i]!=='lupo');return pickOne(c)}}
  return l.length?pickOne(l):-1}});

// ---- Mr White: tutti hanno la stessa parola, Mr White nessuna, l'infiltrato una simile
const PAIRS=`Pizza,Focaccia;Birra,Vino;Mare,Lago;Cane,Lupo;Gatto,Tigre;Calcio,Rugby;Treno,Metropolitana;Chitarra,Violino;Neve,Ghiaccio;Caffè,Tè;Cinema,Teatro;Sole,Luna;Montagna,Collina;Bicicletta,Monopattino;Pasta,Riso;Gelato,Granita;Scuola,Università;Medico,Infermiere;Libro,Giornale;Telefono,Tablet;Cioccolato,Nutella;Mela,Pera;Arancia,Mandarino;Limone,Lime;Cavallo,Asino;Mucca,Pecora;Gallina,Tacchino;Squalo,Delfino;Aquila,Falco;Ape,Vespa;Zanzara,Mosca;Ragno,Scorpione;Serpente,Lucertola;Castello,Palazzo;Chiesa,Campanile;Spiaggia,Piscina;Campeggio,Albergo;Aereo,Elicottero;Nave,Traghetto;Moto,Motorino;Camion,Furgone;Autobus,Tram;Pioggia,Grandine;Tuono,Fulmine;Vento,Tornado;Estate,Primavera;Natale,Capodanno;Pasqua,Ferragosto;Matrimonio,Battesimo;Compleanno,Anniversario;Pizzaiolo,Panettiere;Cuoco,Cameriere;Barbiere,Parrucchiere;Poliziotto,Carabiniere;Pompiere,Bagnino;Avvocato,Giudice;Maestro,Professore;Attore,Cantante;Re,Principe;Strega,Fata;Vampiro,Zombie;Fantasma,Mostro;Pirata,Marinaio;Ninja,Samurai;Cavaliere,Soldato;Astronauta,Pilota;Coltello,Forchetta;Piatto,Scodella;Bicchiere,Tazza;Divano,Poltrona;Letto,Amaca;Tavolo,Scrivania;Lampada,Candela;Finestra,Porta;Scala,Ascensore;Cucina,Bagno;Doccia,Vasca;Sapone,Shampoo;Spazzolino,Pettine;Asciugamano,Accappatoio;Scarpe,Ciabatte;Cappello,Berretto;Guanti,Sciarpa;Giacca,Cappotto;Pantaloni,Jeans;Camicia,Maglietta;Orologio,Sveglia;Anello,Collana;Occhiali,Binocolo;Ombrello,Ombrellone;Zaino,Valigia;Portafoglio,Borsa;Chiave,Lucchetto;Martello,Cacciavite;Penna,Matita;Quaderno,Agenda;Televisione,Radio;Computer,Console;Fotografia,Quadro;Tennis,Ping pong;Pallavolo,Basket;Sci,Snowboard;Nuoto,Surf;Boxe,Karate;Palestra,Stadio;Bowling,Biliardo;Scacchi,Dama;Briscola,Scopa;Poker,Roulette;Dadi,Domino;Hamburger,Hot dog;Patatine,Pop corn;Prosciutto,Salame;Mozzarella,Ricotta;Burro,Margarina;Miele,Marmellata;Zucchero,Sale;Torta,Crostata;Biscotto,Merendina;Fragola,Ciliegia;Anguria,Melone;Banana,Ananas;Pomodoro,Peperone;Carota,Zucchina;Cipolla,Aglio;Funghi,Tartufo;Tortellini,Ravioli;Lasagne,Cannelloni;Polenta,Purè;Grappa,Whisky;Spritz,Mojito;Discoteca,Concerto;Bar,Ristorante;Supermercato,Mercato;Farmacia,Ospedale;Banca,Posta;Museo,Biblioteca;Zoo,Circo;Luna park,Acquapark;Parco,Giardino;Bosco,Giungla;Deserto,Spiaggia;Isola,Penisola;Fiume,Torrente;Cascata,Fontana;Vulcano,Montagna`.split(';').map(x=>x.split(',')),
 norm=t=>String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/^(il|lo|la|i|gli|le|un|uno|una)\s+|^(l|un)['’]/,'').replace(/[^a-z0-9]/g,''),
 WROLE={civile:'Civile',white:'Mr White',infiltrato:'Infiltrato'};
GAMES.white=board({name:'Mr White',cat:'gruppo',np:[12],min:3,online:true,talk:true,to:()=>[1,2],toTitle:'Chi si nasconde?',toLabel:k=>k===2?'Mr White e infiltrato':'Solo Mr White',info:'Da 3 a 12 giocatori. Tutti hanno la stessa parola tranne Mr White, che deve far finta di saperla. Con l\'infiltrato bisogna essere almeno in 5.',
 start(o){const{z,...s}=base('white',o),used=(o.used||[]).length>PAIRS.length-10?[]:o.used||[];let k;do k=rnd(PAIRS.length);while(used.includes(k));
  const r=['white'];if(o.to===2&&o.np>4)r.push('infiltrato');while(r.length<o.np)r.push('civile');s.role=mix(r);do s.first=s.turn=rnd(o.np);while(s.role[s.turn]==='white');
  return Object.assign(s,{pts:z(),w:rnd(2)?PAIRS[k]:[...PAIRS[k]].reverse(),used:[...used,k],alive:Array(o.np).fill(true),clue:fill(o.np,()=>[]),round:1,step:'giro',pick:Array(o.np).fill(null),news:null,guess:null})},
 who:s=>s.phase!=='play'?[]:s.step==='voto'?s.alive.map((a,i)=>a&&s.pick[i]===null?i:-1).filter(i=>i>=0):[s.turn],
 word:(s,p)=>s.role[p]==='white'?null:s.w[+(s.role[p]==='infiltrato')],
 won:(s,p)=>!!s.win?.[p],foe:(s,p,q)=>(s.role[p]==='civile')!==(s.role[q]==='civile'),
 can:(s,p,q)=>s.step==='voto'&&s.alive[p]&&s.alive[q]&&p!==q,
 next(s){const c=s.alive.filter((a,i)=>a&&s.role[i]==='civile').length,bad=s.alive.filter((a,i)=>a&&s.role[i]!=='civile').length;
  if(!bad)return endGroup(s,s.role.map(r=>r==='civile'));if(c<2)return endGroup(s,s.role.map((r,i)=>r!=='civile'&&s.alive[i]));
  s.step='giro';s.round++;let t=s.first;do t=(t+1)%s.np;while(!s.alive[t]||s.role[t]==='white');s.first=s.turn=t},
 play(s0,p,a){if(s0.phase!=='play'||!s0.alive[p]&&s0.step!=='indovina'||a==null)return null;const s=clone(s0);s.n++;s.last=null;
  if(s.step==='giro'){const t=String(a.t||'').trim().slice(0,24),w=this.word(s,p);if(s.turn!==p||!t||w&&norm(t)===norm(w)||!norm(t))return null;s.clue[p][s.round-1]=t;
   let q=p;do q=(q+1)%s.np;while(q!==p&&(!s.alive[q]||s.clue[q][s.round-1]));if(q===p){s.step='voto';s.pick=s.pick.map(()=>null)}else s.turn=q;return s}
  if(s.step==='voto'){if(!this.can(s,p,a.v))return null;s.pick[p]=a.v;if(this.who(s).length)return s;const t=tally(s.pick);s.votes=[...s.pick];s.pick=s.pick.map(()=>null);
   if(t.length>1){s.news={t:'pari'};this.next(s);return s}const q=t[0];s.alive[q]=false;s.news={t:'fuori',p:q};s.fs={n:s.n,k:'fuori',p:q};if(s.role[q]==='white'){s.step='indovina';s.turn=q}else this.next(s);return s}
  if(s.turn!==p||!String(a.g||'').trim())return null;s.guess=String(a.g).trim().slice(0,24);if(norm(s.guess)===norm(s.w[0])){s.news={t:'indovinato',p};endGroup(s,s.role.map((_,i)=>i===p));return s}
  s.news={t:'sbagliato',p};this.next(s);return s},
 cpu(s,p){if(s.step==='giro')return{t:pickOne(['bello','grande','comune','rotondo','antico','utile','famoso','colorato','quotidiano','divertente','freddo','caldo','italiano','pesante','veloce','semplice'])};
  if(s.step==='voto')return{v:pickOne(s.alive.map((_,i)=>i).filter(i=>this.can(s,p,i)))};return{g:pickOne(PAIRS)[0]}}});

// ---- Saltacavallo: carta[p] l'unica carta di ognuno, fila = chi e' in gioco nell'ordine del giro (l'ultimo e' il mazziere), su[p] = ha gia' mostrato re o cavallo, pts = vite
// era[p]: la carta che aveva prima che gliela scambiassero (la sa anche lui). fx: figure da mostrare a tutto schermo, q=-1 se pescate dal mazzo
GAMES.salta=board({name:'Saltacavallo',cat:'carte',np:[2,3,4,5,6,7,8,9,10],to:()=>[3,5],toTitle:'Quante vite?',toLabel:k=>k+' vite',info:'Una carta a testa: la tieni o la scambi con chi viene dopo. Il re blocca, il cavallo fa saltare. Chi resta con la più bassa perde una vita.',
 who:s=>s.phase==='play'&&s.step==='giro'?[s.turn]:[],
 start(o){const{z,...s}=base('salta',o);Object.assign(s,{pts:fill(o.np,()=>s.to),giro:0,win:null});this.deal(s);return s},
 deal(s){const d=shuffle();s.fila=order(s,s.first).filter(p=>s.pts[p]>0);s.carta=fill(s.np,()=>null);for(const p of s.fila)s.carta[p]=d.pop();s.deck=d;s.su=fill(s.np,()=>0);s.era=fill(s.np,()=>null);s.perde=[];s.nulla=false;s.turn=s.fila[0];s.step='giro';s.giro++;s.chiede=false;s.ev=null},
 next:(s,p)=>s.fila.slice(s.fila.indexOf(p)+1).find(q=>!s.su[q]),
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fx=null;
  if(a.via){if(s.step!=='scoperte'||a.via!==s.giro)return null;if(s.pts.filter(x=>x>0).length===1){s.win=s.pts.map(x=>x>0);winOne(s,s.pts);return s}
   do s.first=(s.first+1)%s.np;while(s.pts[s.first]<1);this.deal(s);return s}
  if(s.step!=='giro'||s.turn!==p)return null;const mia=s.carta[p],l=[],num=a.num,okN=num>=1&&num<=s.deck.length&&num%1===0;if(s.chiede?!okN:num!=null&&!okN)return null;
  if(a.tieni)s.ev={p,t:'tiene'};
  else if(a.cambia||s.chiede){if(val(mia)>8)return null;let j=s.chiede?s.fila.length:s.fila.indexOf(p)+1;s.ev=null;
   while(!s.ev){const q=s.fila[j]??-1;
    // Dal mazzo: si dice un numero e si prende la carta che sta a quel posto. Se ci si arriva saltando un cavallo il numero lo si chiede ora
    if(q<0&&num==null){s.chiede=true;s.ev={p,t:'mazzo'};if(l.length)s.fx={n:s.n,l};return s}
    const c=q<0?s.deck.splice(s.deck.length-num,1)[0]:s.carta[q];if(q<0){l.push({num,c});s.chiede=false}if(q>=0)j++;
    if(val(c)>8)l.push({q,c}); // dal mazzo re e cavallo si tengono: bloccano e fanno saltare solo in mano a un altro
    if(val(c)>8&&q>=0){s.su[q]=1;if(val(c)===10)s.ev={p,t:'bloccato',q};continue}
    s.carta[p]=c;if(q>=0){s.carta[q]=mia;s.era[q]=c}s.ev={p,t:'scambia',q,...(q<0&&{num})}}
   if(l.length)s.fx={n:s.n,l}}
  else return null;
  const t=this.next(s,p);if(t!==undefined)s.turn=t;else this.scopri(s);return s},
 // Se resterebbero tutti senza vite la mano non vale
 scopri(s){const m=Math.min(...s.fila.map(q=>val(s.carta[q])));s.perde=s.fila.filter(q=>val(s.carta[q])===m);s.step='scoperte';s.nulla=s.perde.length===s.fila.length&&s.fila.every(q=>s.pts[q]===1);if(!s.nulla)for(const q of s.perde)s.pts[q]--},
 cpu(s,p){const v=val(s.carta[p]),e=s.era[p],num=rnd(s.deck.length)+1;if(s.chiede)return{num};if(v>8||e!=null&&v>val(e))return{tieni:1};return v<5||v===5&&rnd(2)?{cambia:1,num}:{tieni:1}}});

// ---- Scaldama': deck[p] mazzetto coperto, up[p] pila scoperta (in cima l'ultima), mid[seme] quante carte ci sono al centro, h carta appena girata
// miss: chi ha sbagliato e non e' ancora stato beccato. fx: scritta a tutto schermo
// mano: chi ha sbagliato ha la mano sul tavolo; by = schiaffi dati da ciascuno (totale, cosi' un invio ripetuto non conta doppio), on = si puo' ancora colpire
// sfida: chi pareggia per la carta piu' alta decide chi comincia con sasso (0), carta (1), forbice (2)
GAMES.scalda=board({who:s=>s.phase!=='play'?[]:s.sfida?(r=>{const u=r.filter(p=>!s.bots[p]);return u.length?u:r})(s.sfida.chi.filter(p=>s.sfida.g[p]==null)):s.mano?.on?s.names.map((_,i)=>i).filter(i=>i!==s.mano.p):[s.turn],name:'Scaldamà',cat:'carte',np:[2,3,4,5,6],open:true,games:true,to:()=>[1,3,5],info:'Ognuno ha il suo mazzetto coperto: attacca le tue carte agli altri, numero sopra o sotto, e finiscile per primo. Chi sbaglia si scalda la mano.',
 start(o){const{z,...s}=base('scalda',o),d=shuffle(),deck=fill(o.np,()=>[]);let p=s.first;while(d.length){deck[p].push(d.pop());p=(p+1)%o.np}
  // Una carta scoperta a testa: comincia la piu' alta
  const up=deck.map(x=>[x.pop()]),m=Math.max(...up.map(x=>val(x[0]))),chi=up.map((_,i)=>i).filter(i=>val(up[i][0])===m);
  return Object.assign(s,{tot:o.tot||z(),deck,up,turn:chi[0],inizia:chi[0],sfida:chi.length>1?{chi,g:{}}:null,mid:[0,0,0,0],h:null,miss:null,ev:null,slaps:z(),mano:null,botte:z()})},
 center:(s,c)=>s.mid[suit(c)]===val(c)-1,
 fits:(s,c,q)=>{const t=s.up[q].at(-1);return t!=null&&suit(t)!==suit(c)&&Math.abs(val(t)-val(c))===1},
 // Dove puo' andare la carta c di p: prima di tutto il centro, poi le pile degli altri
 spots(s,p,c){return this.center(s,c)?['c']:s.names.map((_,q)=>q).filter(q=>q!==p&&this.fits(s,c,q))},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;
  if(s.sfida){const f=s.sfida;if(!(a.m>=0&&a.m<3)||!f.chi.includes(p)||f.g[p]!=null)return null;f.g[p]=a.m;const resta=f.chi.filter(q=>f.g[q]==null);if(resta.length){s.turn=resta[0];return s}
   const k=[0,1,2].filter(x=>f.chi.some(q=>f.g[q]===x)),v=k.length===2?((k[0]+1)%3===k[1]?k[1]:k[0]):null,win=v===null?f.chi:f.chi.filter(q=>f.g[q]===v);
   s.fs={n:s.n,k:'morra',g:f.g,win:v===null?[]:win};s.turn=win[0];s.sfida=win.length>1?{chi:win,g:{}}:null;if(!s.sfida)s.inizia=win[0];return s}
  if(a.m!=null)return null;
  const M=s.mano;if(a.botte){const k=Math.min(90,a.botte|0);if(!M||p===M.p||k<=M.by[p])return null;s.botte[M.p]+=k-M.by[p];M.by[p]=k;return s}
  if(a.basta){if(!M?.on)return null;M.on=false;return s}
  if(M?.on)return null;
  if(a.grab){if(s.miss===null||s.miss===p)return null;const q=s.miss;s.miss=null;s.slaps[q]++;s.ev={p,t:'beccato',q};s.mano={p:q,by:oneHot(s.np,-1),on:true,k:rnd(1e9)};
   if(s.turn===q){if(s.h!==null){s.up[q].push(s.h);s.h=null}s.turn=(q+1)%s.np}return s}
  if(s.turn!==p)return null;
  if(a.flip){if(s.h!==null)return null;
   // Sbaglia anche chi gira una carta nuova quando poteva attaccare quella scoperta in cima alla sua pila
   const u=s.up[p].at(-1),dim=u!=null&&this.spots(s,p,u).length>0;if(!s.deck[p].length){s.deck[p]=s.up[p].reverse();s.up[p]=[]}s.miss=dim||s.miss===p?p:null;s.h=s.deck[p].pop();s.mano=null;s.ev={p,t:'gira',c:s.h};return s}
  // from: gioca la carta in cima alla propria pila, prima di girarne un'altra
  const src=a.from?s.h===null?s.up[p].at(-1):null:s.h;if(src==null)return null;const sp=this.spots(s,p,src);
  if(a.to===p){if(a.from)return null;s.up[p].push(src);s.h=null;s.miss=sp.length?p:s.miss===p?p:null;s.ev={p,t:'tiene',c:src};s.turn=(p+1)%s.np;return s}
  if(a.to==='c'){if(!this.center(s,src))return null;s.mid[suit(src)]++}else{if(!(a.to>=0&&a.to<s.np)||!this.fits(s,src,a.to))return null;if(sp[0]==='c')s.miss=p}
  if(a.from)s.up[p].pop();else s.h=null;if(a.to!=='c')s.up[a.to].push(src);s.ev={p,t:'attacca',c:src,q:a.to};
  if(!s.deck[p].length&&!s.up[p].length)closeGame(s,p);return s},
 cpu(s,p){if(s.sfida){const l=Object.values(s.sfida.g);return{m:s.sfida.chi.length===2&&l.length===1?(l[0]+1+rnd(2))%3:rnd(3)}} // in due il computer non fa mai pari: meta' delle volte vince, meta' perde
  if(s.mano?.on)return s.mano.by[p]>23?{basta:1}:{botte:s.mano.by[p]+1+rnd(2)};
  if(s.miss!==null&&s.miss!==p&&s.h===null&&rnd(2))return{grab:1};
  if(s.h===null){const u=s.up[p].at(-1);if(u!=null){const l=this.spots(s,p,u);if(l.length&&rnd(16))return{from:1,to:l.reduce((b,q)=>q==='c'?q:s.deck[q].length+s.up[q].length<s.deck[b].length+s.up[b].length?q:b)}}return{flip:1}}
  const l=this.spots(s,p,s.h);if(!l.length||rnd(16)===0)return{to:p};return{to:l.reduce((b,q)=>q==='c'?q:s.deck[q].length+s.up[q].length<s.deck[b].length+s.up[b].length?q:b)}}});

// ---- Nome in codice. TEMI: argomento -> parole; gli argomenti sono anche gli indizi che da' il computer. key: 0 rossi, 1 blu, 2 passanti, 3 assassino
const TEMI=Object.fromEntries(`Mare:Onda,Sale,Granchio,Ancora,Sirena,Scoglio,Rete,Vela,Porto,Isola,Balena,Pirata,Faro,Polpo,Sabbia,Costa
Animale:Orso,Volpe,Granchio,Balena,Mulo,Cigno,Talpa,Gru,Toro,Rana,Pulce,Riccio,Polpo,Aquila,Topo,Pavone,Lumaca
Cucina:Padella,Forno,Sale,Tappo,Forchetta,Fuoco,Olio,Pentola,Mestolo,Frigo,Tavola,Coperchio
Cibo:Gelato,Lasagna,Patata,Mela,Uovo,Torta,Pesca,Salame,Cipolla,Pane,Tartufo,Riso,Finocchio,Fungo
Corpo:Dente,Lingua,Mano,Naso,Cuore,Pianta,Palmo,Spalla,Nervo,Costa,Ginocchio,Unghia,Collo,Barba
Casa:Tetto,Chiave,Camino,Scala,Letto,Porta,Tenda,Divano,Tubo,Cantina,Specchio,Citofono
Sport:Rete,Campo,Arbitro,Fischio,Palla,Pista,Sci,Pugno,Guanto,Corsa,Maglia,Coppa,Podio
Guerra:Bomba,Carro,Scudo,Generale,Mina,Spada,Fronte,Trincea,Cannone,Campo,Medaglia,Missile
Spazio:Stella,Luna,Razzo,Pianeta,Alieno,Buco,Cometa,Orbita,Satellite,Marte,Gravità,Sole
Musica:Nota,Piano,Tromba,Chiave,Scala,Disco,Coro,Tamburo,Corda,Banda,Opera,Radio,Chitarra
Scuola:Banco,Penna,Classe,Voto,Riga,Gesso,Zaino,Lavagna,Esame,Compito,Nota,Bidello
Soldi:Banca,Cassa,Borsa,Moneta,Conto,Oro,Assegno,Tesoro,Mancia,Debito,Euro,Ladro
Natura:Bosco,Radice,Foglia,Pianta,Fiume,Vulcano,Fungo,Ramo,Roccia,Fiore,Lago,Monte,Erba
Tempo:Neve,Fulmine,Vento,Nebbia,Pioggia,Orologio,Lustro,Grandine,Secolo,Estate,Tuono,Bufera
Viaggio:Valigia,Treno,Binario,Mappa,Dogana,Tenda,Hotel,Pilota,Volo,Biglietto,Bussola,Confine
Macchina:Freno,Ruota,Volante,Motore,Cambio,Benzina,Multa,Garage,Marmitta,Clacson,Fari,Olio
Computer:Mouse,Rete,Finestra,Virus,Memoria,Tastiera,Schermo,Codice,Robot,Icona,Password,Scheda
Paura:Fantasma,Strega,Ragno,Buio,Tomba,Vampiro,Mostro,Urlo,Zombie,Incubo,Teschio,Sangue
Festa:Regalo,Torta,Candela,Festone,Ballo,Brindisi,Maschera,Tappo,Invito,Botti,Banda,Vino
Fiaba:Drago,Principe,Lupo,Castello,Strega,Mela,Bacio,Corona,Specchio,Nano,Bosco,Rana,Scarpetta
Medicina:Siringa,Virus,Dente,Gesso,Dottore,Pillola,Ospedale,Benda,Sangue,Febbre,Farmacia,Raggi
Cinema:Attore,Oscar,Schermo,Regista,Scena,Trama,Popcorn,Biglietto,Bacio,Stella,Copione,Pistola
Polizia:Manette,Ladro,Pistola,Prigione,Sirena,Prova,Impronta,Giudice,Spia,Fuga,Complice,Multa
Vestito:Gonna,Cravatta,Bottone,Tasca,Guanto,Maglia,Tacco,Cerniera,Cappello,Cintura,Manica,Seta
Bar:Caffè,Birra,Tazza,Bancone,Ghiaccio,Spritz,Mancia,Cannuccia,Oste,Vino,Grappa,Sgabello
Carte:Asso,Mazzo,Briscola,Bastoni,Coppe,Denari,Cavallo,Fante,Scopa,Poker,Jolly,Mano
Religione:Papa,Croce,Angelo,Diavolo,Campana,Messa,Santo,Inferno,Suora,Altare,Miracolo,Croce
Lavoro:Capo,Ufficio,Sciopero,Martello,Cantiere,Timbro,Ferie,Turno,Chiodo,Sega,Fabbrica,Busta`.split('\n').map(x=>{const[a,b]=x.split(':');return[a,[...new Set(b.split(','))]]})),
 // Parole per adulti, solo con il tasto acceso. Niente insulti contro categorie di persone
 TEMIV=Object.fromEntries(`Sesso:Scopata,Sega,Pompino,Orgasmo,Vibratore,Condom,Orgia,Porno,Limonata,Viagra,Sveltina,Manette,Pecorina,Erezione,Ditalino
Mutande:Cazzo,Figa,Pisello,Uccello,Passera,Patata,Culo,Palle,Chiappe,Perizoma,Topa,Minchia,Cappella,Pelo,Fregna
Gabinetto:Merda,Cesso,Piscio,Scoreggia,Cagata,Diarrea,Culo,Bidet,Cacca,Stronzo,Clistere,Supposta,Cagarela,Batteclò
Offesa:Stronzo,Coglione,Vaffanculo,Bastardo,Cornuto,Pirla,Leccaculo,Cazzone,Testa,Minchione,Merdaccia,Sfigato,Cretino,Babbeo,Cafone,Cagasotto,Fetente,Tamarro,Zozzone,Paraculo,Cretì,Babbalò,Bestiò,Capisció,Pacó,Ciafó
Scollatura:Tette,Reggiseno,Capezzolo,Pizzo,Silicone,Topless,Balcone,Bocce,Zinne,Pocce
Serataccia:Sbronza,Vomito,Rutto,Casino,Bordello,Sputo,Ciucca,Cazzata,Canna,Figuraccia,Purcheti
Ancona:Cretì,Babbalò,Bestiò,Capisció,Pacó,Ciafó,Ciambotto,Fregna,Cagarela,Batteclò,Pocce,Purcheti,Lècca,Fraido,Ciacagnì,Renèla,Buiada`.split('\n').map(x=>{const[a,b]=x.split(':');return[a,b.split(',')]})),
 TUTTI={...TEMI,...TEMIV},
 // Altri indizi che il computer capisce, per argomento
 ALTRI=Object.fromEntries(`Mare:acqua,oceano,spiaggia,nave,barca,nuotare,pesce,marinaio,estate,bagno,pescatore,capitano,costiera
Animale:zoo,bestia,fattoria,zampa,coda,verso,cucciolo,giungla,veterinario,selvatico,insetto,uccello
Cucina:cuoco,cucinare,chef,ricetta,posate,pentole,fornello,stoviglie
Cibo:mangiare,fame,pranzo,cena,ristorante,buono,frutta,verdura,dolce,merenda,spesa
Corpo:umano,uomo,persona,testa,braccio,gamba,anatomia,viso,pelle,muscolo
Casa:appartamento,stanza,abitare,arredamento,mobile,camera,edificio,condominio,salotto
Sport:calcio,partita,tennis,atleta,gara,squadra,olimpiadi,pallone,allenamento,basket,boxe,vincere
Guerra:soldato,esercito,battaglia,arma,militare,sparare,nemico,combattere,armi
Spazio:cielo,astronauta,universo,galassia,astronomia,telescopio,ufo,nasa,astro
Musica:canzone,cantante,strumento,orchestra,suonare,concerto,cantare,musicista,suono,sanremo
Scuola:studente,maestra,professore,studiare,alunno,lezione,imparare,interrogazione,scrivere
Soldi:denaro,ricco,ricchezza,pagare,comprare,povero,prezzo,milionario,economia,finanza
Natura:foresta,verde,albero,montagna,campagna,paesaggio,giardino,ambiente,escursione
Tempo:meteo,clima,ora,stagione,temporale,freddo,previsioni,tempesta,inverno
Viaggio:vacanza,turista,partire,aereo,aeroporto,stazione,viaggiare,turismo,gita
Macchina:auto,automobile,guidare,strada,meccanico,autista,veicolo,traffico,patente,ferrari
Computer:internet,informatica,digitale,tecnologia,hacker,pc,windows,programma,elettronica,web
Paura:horror,halloween,morte,spavento,terrore,morto,cimitero,orrore,spaventoso
Festa:compleanno,capodanno,natale,carnevale,festeggiare,party,matrimonio,discoteca
Fiaba:favola,biancaneve,cenerentola,principessa,magia,re,regina,disney,racconto,fantasia
Medicina:medico,malattia,malato,infermiere,cura,salute,farmaco,ambulanza,chirurgo
Cinema:film,hollywood,recitare,teatro,serie,spettacolo,netflix,televisione
Polizia:carabiniere,crimine,reato,arresto,detective,giallo,omicidio,legge,delitto,criminale,processo
Vestito:abito,moda,indossare,vestiti,abbigliamento,sarto,stoffa,elegante,armadio
Bar:bere,bevanda,alcol,aperitivo,cocktail,barista,locale,ubriaco,pub,colazione
Carte:gioco,giocare,piacentine,partitina,tressette,bazziga,scala,azzardo
Religione:chiesa,dio,prete,gesù,paradiso,pregare,bibbia,sacro,cristiano,fede,vaticano
Lavoro:lavorare,mestiere,operaio,impiegato,stipendio,muratore,falegname,azienda,officina
Sesso:amore,letto,eros,hot,scopare,sessuale,amante,piacere,trombare,godere
Mutande:genitali,pene,vagina,nudo,sedere,intimo,cazzi,membro,parti
Gabinetto:bagno,wc,cagare,pisciare,puzza,schifo,water,toilette
Offesa:insulto,parolaccia,insulti,scemo,idiota,offendere,litigio
Scollatura:seno,donna,poppe,petto,decolleté
Serataccia:sabato,notte,sbornia,discoteca,ubriaco,fumare,vomitare,festino
Ancona:anconetano,dialetto,marche,marchigiano,conero,dorico`.split('\n').map(x=>{const[a,b]=x.split(':');return[a,b.split(',')]})),
 radice=t=>{const r=norm(t).replace(/[aeiou]+$/,'');return r.length>2?r:norm(t)},SQ=['rossi','blu'],INDIZIO=/^[\p{L}\p{N}][\p{L}\p{N}'’-]{0,19}$/u;
GAMES.nomi=board({name:'Nome in codice',cat:'gruppo',np:[15],min:4,online:true,cpuNp:6,talk:true,casa:'8 parole su 25 sono volgari, 3 delle quali in anconetano. Spegnilo se gioca qualcuno che potrebbe offendersi.',casaN:'Parole volgari',casaSi:true,info:'Da 4 a 15 giocatori in due squadre, ognuno dal suo dispositivo, oppure da solo contro il computer. Il capo dice una parola e un numero, la squadra deve trovare le sue parole senza toccare l\'assassino.',
 start(o){const{z,...s}=base('nomi',o),via=new Set(o.words||[]),puli=t=>[...new Set(Object.values(t).flat())].filter(w=>!via.has(w)),anc=mix(TEMIV.Ancona.filter(w=>!via.has(w))).slice(0,3),v=o.nostre?[...anc,...mix(puli(TEMIV).filter(w=>!TEMIV.Ancona.includes(w))).slice(0,8-anc.length)]:[],words=mix([...v,...mix(puli(TEMI).filter(w=>!v.includes(w))).slice(0,25-v.length)]);
  // Alla rivincita le squadre restano e il capo passa al compagno dopo
  let team=o.team?.length===o.np?[...o.team]:null,capo=[null,null];if(!team){team=Array(o.np).fill(0);mix([...team.keys()]).forEach((p,i)=>team[p]=i%2)}
  for(const t of[0,1]){const l=team.map((x,i)=>x===t?i:-1).filter(i=>i>=0);capo[t]=o.capo&&o.team?l[(l.indexOf(o.capo[t])+1)%l.length]:pickOne(l)}
  const sq=rnd(2),key=mix([...Array(9).fill(sq),...Array(8).fill(1-sq),...Array(7).fill(2),3]);
  return Object.assign(s,{pts:z(),nostre:!!o.nostre,alive:Array(o.np).fill(true),team,capo,sq,words,key,open:Array(25).fill(null),seg:Array(o.np).fill(null),step:'squadre',clue:null,left:0,k:0,hist:[],win:null,fine:null})},
 gente:(s,t)=>s.team.map((x,i)=>x===t?i:-1).filter(i=>i>=0),
 spie(s,t){return this.gente(s,t).filter(p=>p!==s.capo[t])},
 mancano:(s,t)=>s.key.filter((x,i)=>x===t&&s.open[i]===null).length,
 pronte(s){return[0,1].every(t=>this.gente(s,t).length>1)},
 who(s){return s.phase!=='play'||s.step==='squadre'?[]:s.step==='indizio'?[s.capo[s.sq]]:this.spie(s,s.sq)},
 won:(s,p)=>!!s.win?.[p],foe:(s,p,q)=>s.team[p]!==s.team[q],
 // Perche' un indizio non vale (null se va bene)
 vieta(s,t){if(!INDIZIO.test(t))return'Una parola sola, senza spazi';const c=norm(t);if(!c)return'Scrivi una parola';const w=s.words.find((x,i)=>s.open[i]===null&&norm(x)===c);return w?'«'+w+'» è in tavola: non vale':null},
 passa(s){s.step='indizio';s.sq=1-s.sq;s.clue=null;s.left=0;s.turn=s.capo[s.sq];s.seg=s.seg.map(()=>null)},
 vince(s,t,f){s.fine=f;endGroup(s,s.team.map(x=>x===t))},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;
  if(s.step==='squadre'){if(a.sq===0||a.sq===1){if(s.team[p]===a.sq)return null;const da=s.team[p];s.team[p]=a.sq;if(s.capo[da]===p)s.capo[da]=this.gente(s,da)[0]??null;s.capo[a.sq]??=p;return s}
   if(a.capo){if(s.capo[s.team[p]]===p)return null;s.capo[s.team[p]]=p;return s}
   if(!a.go||!this.pronte(s))return null;s.step='indizio';s.turn=s.capo[s.sq];return s}
  if(!this.who(s).includes(p))return null;
  if(s.step==='indizio'){const t=String(a.t||'').trim(),n=+a.n;if(!(n>=1&&n<=9)||n%1||this.vieta(s,t))return null;s.clue={t,n};s.left=n+1;s.k=0;s.step='tocca';s.turn=this.spie(s,s.sq)[0];s.hist.push({sq:s.sq,t,n,w:[]});s.fs={n:s.n,k:'indizio'};return s}
  if(a.seg!=null){if(s.open[a.seg]!==null||!s.words[a.seg])return null;s.seg[p]=s.seg[p]===a.seg?null:a.seg;return s}
  // giro e k: se due toccano insieme vale solo il primo
  if(a.giro!==s.hist.length||a.k!==s.k)return null;
  if(a.stop){if(!s.k)return null;this.passa(s);return s}
  const i=a.x;if(!(i>=0&&i<25)||s.open[i]!==null)return null;const c=s.key[i];s.open[i]=s.sq;s.k++;s.ult=i;s.hist.at(-1).w.push(i);s.seg=s.seg.map(()=>null);
  if(c===3){this.vince(s,1-s.sq,'assassino');return s}
  if(c<2&&!this.mancano(s,c)){this.vince(s,c,'parole');return s}
  if(c!==s.sq||!--s.left)this.passa(s);return s},
 // Argomenti a cui il computer collega una parola
 temi:t=>{const c=radice(t);return Object.keys(TUTTI).filter(x=>[x,...TUTTI[x],...ALTRI[x]].some(w=>radice(w)===c))},
 legate(s,t){const k=this.temi(t);return s.words.map((_,i)=>i).filter(i=>s.open[i]===null&&k.some(x=>TUTTI[x].includes(s.words[i])))},
 consiglia(s){const l=this.legate(s,s.clue.t);return l.length?pickOne(l):null},
 cpu(s,p){if(s.step==='indizio'){const dette=s.hist.filter(h=>h.sq===s.sq).map(h=>norm(h.t)),libere=s.words.map((_,i)=>i).filter(i=>s.open[i]===null);let b=null;
   for(const k of mix(Object.keys(TUTTI))){if(this.vieta(s,k)||dette.includes(norm(k)))continue;const l=libere.filter(i=>TUTTI[k].includes(s.words[i])),n=l.filter(i=>s.key[i]===s.sq).length;if(!n||l.some(i=>s.key[i]===3))continue;const v=n-(l.length-n)*.9;if(!b||v>b.v)b={k,n,v}}
   if(b)return{t:b.k,n:b.n};const mia=libere.find(i=>s.key[i]===s.sq),k=Object.keys(TUTTI).find(k=>TUTTI[k].includes(s.words[mia])&&!this.vieta(s,k))||'Boh';return{t:k,n:1}}
  // Se in squadra c'e' una persona il computer consiglia e basta
  if(this.spie(s,s.sq).some(q=>!s.bots[q]))return s.seg[p]===null&&!s.k&&(p=this.consiglia(s))!==null?{seg:p}:{};
  const g={giro:s.hist.length,k:s.k};if(s.k>=s.clue.n)return{...g,stop:1};const x=this.consiglia(s);if(x===null&&s.k)return{...g,stop:1};return{...g,x:x??pickOne(s.words.map((_,i)=>i).filter(i=>s.open[i]===null))}}});
