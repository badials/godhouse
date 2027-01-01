// ---- Casino': Roulette, Slot Godhouse, Sette e mezzo, Bingo. Crediti finti, niente soldi. I disegni stanno in casino-viste.js
{
const INI=1000,tutti=s=>s.names.map((_,i)=>i),somma=l=>l.reduce((a,b)=>a+b,0),
 // Alla fine vince chi ha piu' crediti
 chiudi=s=>{const m=Math.max(...s.pts);s.win=s.pts.map(x=>x===m&&m>0);winOne(s,s.pts);const w=best(s.pts);s.fs={n:s.n,k:w<0?'caspari':'casvinta',p:w<0?null:w,v:m,fin:1};return s},
 TAV={cat:'casino',won:(s,p)=>!!s.win?.[p],foe:(s,p,q)=>s.win?.[p]!==s.win?.[q],INI};

// ================= Roulette europea
const RUOTA=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],ROSSI=new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),
 // k: n17, r, b, p, d, lo, hi, d1-3 (dozzine), c1-3 (colonne)
 presa=(k,n)=>{if(k[0]==='n')return+k.slice(1)===n?36:0;if(!n)return 0;switch(k){case'r':return ROSSI.has(n)?2:0;case'b':return ROSSI.has(n)?0:2;case'p':return n%2?0:2;case'd':return n%2?2:0;case'lo':return n<19?2:0;case'hi':return n>18?2:0}const q=+k[1];return(k[0]==='d'?Math.ceil(n/12)===q:(n-1)%3+1===q)?3:0},
 valida=k=>/^(r|b|p|d|lo|hi|[dc][1-3]|n([0-9]|[12][0-9]|3[0-6]))$/.test(k);
GAMES.roulette=board({...TAV,name:'Roulette',np:[8],min:2,online:true,cpuNp:4,talk:true,RUOTA,ROSSI,presa,to:()=>[8,5,15],toTitle:'Quanti giri?',toLabel:k=>k+' giri',info:'Puntate tutti insieme, poi gira la ruota. Si parte con 1000 crediti finti e vince chi ne ha di più alla fine.',
 start(o){const{z,...s}=base('roulette',o);return this.nuova(Object.assign(s,{pts:s.names.map(()=>INI),giro:0,ult:[],win:null,turn:-1,ev:null,fs:null}))},
 nuova(s){s.giro++;s.passo='punta';s.gi=s.pts.map(x=>x>0?null:{});s.ev=null;return s},
 who:s=>s.phase!=='play'?[]:s.passo==='punta'?tutti(s).filter(p=>!s.gi[p]):tutti(s),
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='gira'){if(!a.via)return null;return s.giro>=s.to||s.pts.filter(x=>x>0).length<1?chiudi(s):this.nuova(s)}
  const g=a.p;if(!g||typeof g!=='object')return null;const l=Object.entries(g);if(l.length>49||l.some(([k,v])=>!valida(k)||!Number.isInteger(v)||v<1)||somma(l.map(x=>x[1]))>s.pts[p])return null;s.gi[p]=Object.fromEntries(l);
  if(s.gi.some(x=>!x))return s;
  // Nessuno ha puntato: la ruota gira lo stesso
  const n=rnd(37);s.prima=[...s.pts];s.esce=n;s.ult=[n,...s.ult].slice(0,14);s.esito=s.gi.map((g,q)=>{const t=Object.values(g).reduce((a,b)=>a+b,0),v=Object.entries(g).reduce((a,[k,x])=>a+x*presa(k,n),0);s.pts[q]+=v-t;return v-t});s.passo='gira';s.ev={t:'gira',a:rnd(360)};return s},
 DUR:7600,attesa:s=>s.passo==='punta'?75000:60000,ritardo:()=>0,pausa(s){return s.passo==='punta'?900+rnd(1800):s.bots.every(Boolean)?this.DUR+2500:30000},
 cpu(s,p){if(s.passo==='gira')return{g:s.giro,via:1};const t=s.pts[p],fin=s.to-s.giro,sotto=Math.max(...s.pts)-t,g={},u=Math.max(5,Math.round(t*(fin<2&&sotto>0?.5:.06+Math.random()*.1)/5)*5);let r=Math.min(t,u);const met=(k,v)=>{v=Math.min(r,v);if(v>0){g[k]=(g[k]||0)+v;r-=v}};met(pickOne(['r','b','p','d','lo','hi']),Math.ceil(r*.6));if(rnd(2))met(pickOne(['d1','d2','d3','c1','c2','c3']),Math.ceil(r*.6));for(let i=0;i<1+rnd(3)&&r>0;i++)met('n'+rnd(37),Math.ceil(r/2));return{g:s.giro,p:g}}});

// ================= Slot Godhouse: tre rulli, cinque linee. Ognuno gira per conto suo
// Simboli: 0 limone, 1 ciliegia, 2 mosciolo, 3 ancora, 4 campana, 5 sette, 6 castello (jackpot)
const RULLI=[[0,1,2,0,3,1,4,0,2,1,5,0,3,2,1,4,0,6,2,3],[1,0,2,3,0,1,4,2,0,5,1,3,0,2,1,6,0,4,2,3],[2,0,1,3,0,4,1,2,0,1,5,0,2,3,1,0,4,2,6,3]],PAGA=[25,35,50,70,140,350,1200],LINEE=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]],
 vede=f=>f.map((x,r)=>[0,1,2].map(i=>RULLI[r][(x+i)%20])),
 conta=f=>{const v=vede(f),l=[];let m=0;LINEE.forEach((q,i)=>{const a=q.map((y,r)=>v[r][y]);if(a[0]===a[1]&&a[1]===a[2]){m+=PAGA[a[0]];l.push(i)}else if(a[0]===1&&a[1]===1){m+=8;l.push(i+10)}});return{m,l}};
GAMES.slot=board({...TAV,name:'Slot Godhouse',np:[8],min:2,online:true,cpuNp:4,talk:true,RULLI,PAGA,LINEE,vede,conta,PUNTE:[10,25,50,100],to:()=>[20,10,30],toTitle:'Quanti giri di rulli?',toLabel:k=>k+' giri',info:'Stessi crediti e stessi giri per tutti, ognuno alla sua macchina. Vince chi finisce più ricco. Crediti finti.',
 start(o){const{z,...s}=base('slot',o);return Object.assign(s,{pts:s.names.map(()=>INI),fa:z().length&&s.names.map(()=>0),f:s.names.map(()=>[0,0,0]),vin:s.names.map(()=>0),max:s.names.map(()=>0),win:null,turn:-1,ev:null,fs:null})},
 who:s=>s.phase!=='play'?[]:tutti(s).filter(p=>s.fa[p]<s.to&&s.pts[p]>0),
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.fa[p]||!this.who(s0).includes(p))return null;const s=clone(s0),b=Math.min(a.b,s.pts[p]);if(!this.PUNTE.includes(a.b))return null;s.n++;s.last=null;s.fs=null;const f=[rnd(20),rnd(20),rnd(20)],r=conta(f),v=Math.round(b*r.m/10);s.fa[p]++;s.f[p]=f;s.pts[p]+=v-b;s.vin[p]=v;s.max[p]=Math.max(s.max[p],v);s.ev={p,v,b};if(!this.who(s).length){s.ev.fine=1;chiudi(s)}return s},
 DUR:2100,attesa:()=>60000,ritardo(s){return s.phase==='end'?this.DUR+900:0},pausa:()=>1500+rnd(1700),
 cpu(s,p){const sotto=Math.max(...s.pts)-s.pts[p],r=s.to-s.fa[p];return{g:s.fa[p],b:sotto>200&&r<5?100:pickOne([10,25,25,50,50,100])}}});

// ================= Sette e mezzo contro il banco, con le piacentine. Matta: il re di denari
const MATTA=9,vc=c=>c%10>6?.5:c%10+1,
 conto=h=>{let t=0,m=false;for(const c of h)if(c===MATTA)m=true;else t+=vc(c);if(m){let b=.5;for(const v of[.5,1,2,3,4,5,6,7])if(t+v<=7.500)b=Math.max(b,v);t+=b}return t},reale=h=>conto(h)===7.500;
GAMES.mezzo=board({...TAV,name:'Sette e mezzo',np:[2,3,4,5,6],open:true,conto,reale,MATTA,to:()=>[10,5,20],toTitle:'Quante mani?',toLabel:k=>k+' mani',info:'Il classico delle feste, con le piacentine: avvicinati a sette e mezzo senza sballare e batti il banco. Crediti finti.',
 who:s=>s.phase!=='play'?[]:s.passo==='punta'?s.pts.map((x,i)=>x>0&&!s.punt[i]?i:-1).filter(i=>i>=0):s.passo==='gioca'?[s.turn]:[],
 start(o){const{z,...s}=base('mezzo',o);Object.assign(s,{pts:s.names.map(()=>INI),giro:0,win:null,fs:null});return this.nuova(s)},
 nuova(s){s.giro++;s.passo='punta';s.punt=s.pts.map(()=>0);s.carte=s.pts.map(()=>[]);s.banco=[];s.res=null;s.sta=s.pts.map(()=>false);s.turn=s.pts.findIndex(x=>x>0);s.ev=null;return s},
 gira(s){const q=s.pts.findIndex((_,i)=>s.punt[i]&&!s.sta[i]&&conto(s.carte[i])<7.500);if(q>=0){s.turn=q;return s}
  const vivi=s.punt.map((x,i)=>x&&conto(s.carte[i])<=7.500?i:-1).filter(i=>i>=0),batte=()=>vivi.filter(i=>conto(s.banco)>=conto(s.carte[i])).length;
  if(vivi.length)while(conto(s.banco)<7.500&&(conto(s.banco)<4||batte()*2<vivi.length&&conto(s.banco)<6))s.banco.push(s.deck.pop());const b=conto(s.banco);s.passo='scoperte';
  // A parita' vince il banco. Il sette e mezzo paga doppio
  s.res=s.punt.map((k,i)=>{if(!k)return null;const t=conto(s.carte[i]),x=t>7.500?-1:b>7.500||t>b?t===7.500?2:1:-1;s.pts[i]+=k+k*x;return{x,k:k*x}});s.ev={t:'banco',k:b};return s},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(a.via){if(s.passo!=='scoperte'||a.via!==s.giro)return null;return s.giro>=s.to||s.pts.every(x=>x<=0)?chiudi(s):this.nuova(s)}
  if(!this.who(s).includes(p))return null;
  if(s.passo==='punta'){const k=Math.min(a.punta,s.pts[p]);if(!(k>0)||k%1)return null;s.punt[p]=k;s.pts[p]-=k;s.ev={t:'punta',p,k};const l=this.who(s);if(l.length){s.turn=l[0];return s}
   const d=s.deck=mix([...Array(40).keys()]);s.punt.forEach((x,i)=>{if(x)s.carte[i].push(d.pop())});s.banco.push(d.pop());s.passo='gioca';s.ev={t:'dai'};return this.gira(s)}
  const h=s.carte[p];if(a.sto){s.sta[p]=true;s.ev={t:'sta',p}}else if(a.carta){h.push(s.deck.pop());const t=conto(h);if(t>7.500)s.sta[p]=true;s.ev={t:t>7.500?'sballa':'carta',p,k:t};if(t===7.500)s.fs={n:s.n,k:'mezzofatto',p}}else return null;return this.gira(s)},
 attesa:()=>60000,
 cpu(s,p){if(s.passo==='punta')return{punta:Math.min(s.pts[p],[50,50,100,100,150][rnd(5)])};const t=conto(s.carte[p]),m=s.carte[p].includes(MATTA);return t<(m?6:5)||t===5&&!rnd(3)?{carta:1}:{sto:1}}});

// ================= Bingo: 75 palline, cartelle 5x5 col centro libero, comprate coi crediti. Il montepremi si divide in tre premi
const COSTO=50,BANCO=100,PRE=[['Linea',1,.25],['Due linee',2,.25],['Bingo',0,.5]],
 cart5=()=>{const g=Array(25).fill(0);for(let c=0;c<5;c++)mix(Array.from({length:15},(_,i)=>c*15+i+1)).slice(0,5).forEach((n,r)=>{g[r*5+c]=n});g[12]=0;return g},
 VIE=[...[0,1,2,3,4].map(r=>[0,1,2,3,4].map(c=>r*5+c)),...[0,1,2,3,4].map(c=>[0,1,2,3,4].map(r=>r*5+c)),[0,6,12,18,24],[4,8,12,16,20]];
GAMES.bingo=board({...TAV,name:'Bingo',np:[15],min:2,online:true,cpuNp:6,talk:true,COSTO,BANCO,PRE,VIE,to:()=>[3,1,5],toTitle:'Quante partite?',toLabel:k=>k===1?'1 partita':k+' partite',casaN:'Segna da solo',casa:'I numeri si coprono da soli e i premi si assegnano in automatico, senza doverli chiamare.',info:'Compri le cartelle con crediti finti, escono le palline e chi chiama per primo linea, due linee e bingo si prende il montepremi.',
 start(o){const{z,...s}=base('bingo',o);return this.nuova(Object.assign(s,{nostre:!!o.nostre,pts:s.names.map(()=>INI),giro:0,win:null,turn:-1,ev:null,fs:null}))},
 nuova(s){s.giro++;s.passo='compra';s.qt=s.pts.map(x=>x<COSTO?0:null);s.cart=s.names.map(()=>[]);s.ord=[];s.k=0;s.premi=PRE.map(()=>null);s.blo=s.names.map(()=>0);s.monte=0;s.ev=null;return s},
 usciti:s=>new Set([0,...s.ord.slice(0,s.k)]),prossimo:s=>s.premi.findIndex(x=>!x),
 vale:(s,i)=>i===2?s.monte-2*Math.floor(s.monte*.25):Math.floor(s.monte*PRE[i][2]),
 linee:(g,u)=>VIE.filter(v=>v.every(q=>u.has(g[q]))),
 // [cartella, caselle che fanno il premio] o null
 ha(s,p,i){if(i<0||i>2)return null;const u=this.usciti(s);for(let c=0;c<s.cart[p].length;c++){const g=s.cart[p][c];if(i===2){if(g.every(x=>u.has(x)))return[c,g.map((_,q)=>q)]}else{const l=this.linee(g,u);if(l.length>=PRE[i][1])return[c,[...new Set(l.flat())]]}}return null},
 dai(s,i,l){const v=this.vale(s,i),q=Math.floor(v/l.length);s.premi[i]=l;l.forEach((p,j)=>{s.pts[p]+=q+(j?0:v-q*l.length)});s.ev={t:'premio',p:l[0],i,l,q:this.ha(s,l[0],i)};s.fs={n:s.n,k:'bingopremio',p:l[0],i,v:q,c:l.length};if(i===2)s.passo='fine'},
 auto(s){const i=this.prossimo(s),l=i<0?[]:tutti(s).filter(p=>this.ha(s,p,i));if(l.length)this.dai(s,i,l)},
 who(s){if(s.phase!=='play')return[];if(s.passo==='compra')return tutti(s).filter(p=>s.qt[p]===null);if(s.passo==='fine')return tutti(s);const i=this.prossimo(s);return tutti(s).filter(p=>!s.bots[p]||!s.nostre&&s.blo[p]<=s.k&&this.ha(s,p,i))},
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='compra'){if(s.qt[p]!==null||!Number.isInteger(a.q)||a.q<0||a.q>4||a.q*COSTO>s.pts[p])return null;s.qt[p]=a.q;s.pts[p]-=a.q*COSTO;s.cart[p]=Array.from({length:a.q},cart5);s.ev={t:'compra',p};if(s.qt.some(x=>x===null))return s;
   const t=somma(s.qt);if(!t){s.passo='fine';s.ev={t:'niente'};return s}s.monte=t*COSTO+BANCO;s.ord=mix(Array.from({length:75},(_,i)=>i+1));s.passo='gioca';s.ev={t:'via'};return s}
  if(s.passo==='fine'){if(!a.via)return null;return s.giro>=s.to||s.pts.every(x=>x<COSTO)?chiudi(s):this.nuova(s)}
  const i=this.prossimo(s);
  if(a.e!==undefined){if(a.e!==s.k)return null;if(s.k>=75||s.nostre&&tutti(s).some(q=>this.ha(s,q,i))){this.auto(s);return s.ev?.t==='premio'?s:null}s.ev={t:'numero',x:s.ord[s.k]};s.k++;if(s.nostre)this.auto(s);return s}
  if(s.nostre||a.c!==i||s.blo[p]>s.k||!s.cart[p].length)return null;if(!this.ha(s,p,i)){s.blo[p]=s.k+3;s.ev={t:'falso',p,i};return s}this.dai(s,i,[p]);return s},
 attesa:s=>s.passo==='compra'?60000:9e5,ritardo:s=>s.fs?.fin?300:s.nostre&&s.fs?1300:150,pausa:s=>s.passo==='compra'?900+rnd(1500):s.passo==='fine'?s.bots.every(Boolean)?4000:30000:1300+rnd(2600),
 cpu(s,p){if(s.passo==='compra')return{g:s.giro,q:Math.min(1+rnd(3),Math.floor(s.pts[p]/COSTO))};if(s.passo==='fine')return{g:s.giro,via:1};return{g:s.giro,c:this.prossimo(s)}}});
}
