// ---- Godhouse Party: tabellone a caselle e un minigioco a ogni giro. Minigiochi: la raccolta da sola. I minigiochi stanno in mini.js
{
const zeri=s=>s.names.map(()=>0),seme=()=>1+rnd(2e9),
 // Un minigioco nuovo: mai uno degli ultimi usciti
 pesca=s=>{s.usc||=[];const l=MINI.nomi.filter(x=>!s.usc.includes(x)),id=pickOne(l);s.usc=[...s.usc,id].slice(-20);return id},
 metti=(s,id)=>{s.passo='mini';s.mg={id,seme:seme(),ris:s.names.map(()=>null)};return s},
 // Posti in classifica: a pari punti, stesso posto
 posti=r=>r.map(v=>r.filter(w=>w>v).length),vale=(a,v)=>Number.isFinite(v)&&v>=0&&v<1e5?Math.round(v):null,
 segna=(s,p,a)=>{const v=vale(a,a.v);if(s.mg.ris[p]!==null||v===null||a.g!==s.giro)return false;s.mg.ris[p]=v;return true},manca=s=>s.names.map((_,p)=>p).filter(p=>s.mg.ris[p]===null);

// ================= Minigiochi
GAMES.minis=board({name:'Minigiochi',cat:'azione',np:[8],min:2,online:true,cpuNp:4,lun:[5,10,15],lunDef:5,lunTitle:'Quanti minigiochi?',lunBtn:k=>k+'',lunLabel:k=>k+' minigiochi',casaN:'Li scegliete voi',casa:'Prima di ogni minigioco sceglie chi è ultimo, tra tutti e ventotto. Altrimenti escono a sorpresa.',info:'Ventotto sfide da venti secondi: riflessi, mira, memoria, occhio. Giocate tutti insieme, ognuno sul suo schermo.',
 start(o){const{z,...s}=base('minis',o);return this.nuovo(Object.assign(s,{pts:z(),lun:this.lun.includes(+o.lun)?+o.lun:5,nostre:!!o.nostre,giro:0,turn:-1,ev:null,fs:null,vin:z()}))},
 nuovo(s){s.giro++;if(!s.nostre)return metti(s,pesca(s));const m=Math.min(...s.pts),l=s.names.map((_,p)=>p).filter(p=>s.pts[p]===m);s.passo='scegli';s.chi=s.giro===1?(s.first||0)%s.np:pickOne(l);return s},
 who:s=>s.phase!=='play'?[]:s.passo==='scegli'?[s.chi]:s.passo==='mini'?manca(s):s.names.map((_,p)=>p),
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.ev=null;
  if(s.passo==='scegli'){if(!MINI.L[a.id])return null;s.usc=[...s.usc||[],a.id].slice(-20);return metti(s,a.id)}
  if(s.passo==='mini'){if(!segna(s,p,a))return null;if(!manca(s).length){s.passo='esito';s.posti=posti(s.mg.ris);s.presi=s.posti.map(k=>s.np-k);s.presi.forEach((v,q)=>{s.pts[q]+=v;if(!s.posti[q])s.vin[q]++});s.ev={t:'esito'}}return s}
  if(!a.via)return null;if(s.giro<s.lun)return this.nuovo(s);winOne(s,s.pts.map((v,q)=>v*100+s.vin[q]));const w=best(s.pts.map((v,q)=>v*100+s.vin[q]));s.w0=w;s.fs={n:s.n,k:w<0?'minpari':'minvinta',p:w<0?null:w,v:Math.max(...s.pts),fin:1};return s},
 attesa:s=>s.passo==='mini'?100000:40000,ritardo:()=>0,pausa:s=>s.passo==='scegli'?2200:s.passo==='mini'?6000+rnd(9000):s.bots.every(Boolean)?3000:25000,
 cpu(s){return s.passo==='scegli'?{g:s.giro,id:pesca({usc:s.usc})}:s.passo==='mini'?{g:s.giro,v:MINI.cpu(s.mg.id)}:{g:s.giro,via:1}},won:(s,p)=>!!s.win?.[p]});

// ================= Godhouse Party
// 28 caselle ad anello. b +3 monete, r -3, e imprevisto, n bottega, l ladro, t tesoro
const CA='bbebrnbblebbrbetbbrbnebblbrb'.split(''),NC=CA.length,PR=20,OG={doppio:['Due dadi',6,'Tiri due dadi e vai lontano'],scelto:['Dado truccato',10,'Scegli tu il numero, da 1 a 10'],mani:['Mani lunghe',7,'Rubi 8 monete a chi è in testa'],colla:['Colla',5,'Chi è in testa fa al massimo 3 al prossimo tiro']},PREMI=[10,6,4,2],
 // Chi e' in testa, tolto p
 testa=(s,p)=>s.names.map((_,q)=>q).filter(q=>q!==p).sort((a,b)=>s.cas[b]*1000+s.mon[b]-s.cas[a]*1000-s.mon[a])[0],
 // Il castello si sposta lontano da dov'e' adesso
 sposta=s=>{let k;do k=rnd(NC);while(CA[k]==='n'||k===0||Math.min((k-s.cst+NC)%NC,(s.cst-k+NC)%NC)<8);s.cst=k},
 EV=[['Il vento del porto ti porta via 5 monete',(s,p)=>{s.mon[p]-=5}],['Hai trovato 8 monete in spiaggia',(s,p)=>{s.mon[p]+=8}],['È il tuo compleanno: ognuno ti regala 3 monete',(s,p)=>s.names.forEach((_,q)=>{if(q!==p){const v=Math.min(3,s.mon[q]);s.mon[q]-=v;s.mon[p]+=v}})],['Offri da bere: dai 2 monete a testa',(s,p)=>s.names.forEach((_,q)=>{if(q!==p){const v=Math.min(2,Math.max(0,s.mon[p]));s.mon[p]-=v;s.mon[q]+=v}})],['Il castello si è spostato!',s=>sposta(s)],['Ti scambi di posto con chi è in testa',(s,p)=>{const q=testa(s,p);[s.pos[p],s.pos[q]]=[s.pos[q],s.pos[p]]}],['Ingorgo in via Flaminia: torni indietro di 4',(s,p)=>{s.pos[p]=(s.pos[p]-4+NC)%NC}],['Passaggio in motorino: avanti di 5',(s,p)=>{s.pos[p]=(s.pos[p]+5)%NC}],['Un amico ti regala un oggetto',(s,p)=>{if(s.ogg[p].length<2)s.ogg[p].push(pickOne(Object.keys(OG)));else s.mon[p]+=5}],['Chi è in testa ti offre il pranzo: 6 monete',(s,p)=>{const q=testa(s,p),v=Math.min(6,s.mon[q]);s.mon[q]-=v;s.mon[p]+=v}]];
GAMES.party=board({name:'Godhouse Party',cat:'gruppo',np:[6],min:2,online:true,cpuNp:4,lun:[5,8,12],lunDef:8,lunTitle:'Quanti giri?',lunBtn:k=>k+' giri',lunLabel:k=>k+' giri',info:'Un tabellone, un dado e un minigioco a ogni giro. Con le monete compri i castelli: chi ne ha di più è il re della festa.',CA,NC,PR,OG,EV,testa,
 start(o){const{z,...s}=base('party',o);s.turn=(s.first||0)%s.np;const t=Object.assign(s,{pts:z(),lun:this.lun.includes(+o.lun)?+o.lun:8,giro:1,passo:'tira',fatti:0,pos:z(),mon:s.names.map(()=>10),cas:z(),ogg:s.names.map(()=>[]),sfo:z(),vin:z(),colla:z(),uso:null,cst:0,ev:null,fs:null});t.cst=8+rnd(NC-15);if(CA[t.cst]==='n')t.cst++;return t},
 who:s=>s.phase!=='play'?[]:s.passo==='mini'?manca(s):s.passo==='esito'?s.names.map((_,p)=>p):[s.turn],
 conta(s){s.mon=s.mon.map(v=>Math.max(0,v));s.pts=s.cas.map((c,p)=>c*1000+s.mon[p])},
 passa(s){s.uso=null;this.conta(s);s.turn=(s.turn+1)%s.np;if(++s.fatti%s.np)s.passo='tira';else metti(s,pesca(s))},
 // Passi sul percorso: chi passa dal castello con 20 monete lo compra
 cammina(s,p,n){const e=s.ev;e.da=s.pos[p];e.via=[];for(let i=0;i<n;i++){s.pos[p]=(s.pos[p]+1)%NC;e.via.push(s.pos[p]);if(s.pos[p]===0)s.mon[p]+=5;if(s.pos[p]===s.cst&&s.mon[p]>=PR){s.mon[p]-=PR;s.cas[p]++;(e.comp||=[]).push(i);sposta(s);(e.dopo||=[]).push(s.cst)}}},
 arriva(s,p){const e=s.ev,c=CA[s.pos[p]];e.c=c;const m0=s.mon[p];if(c==='b')s.mon[p]+=3;else if(c==='r'){s.mon[p]-=3;s.sfo[p]++}else if(c==='t')s.mon[p]+=e.q=5+rnd(11);else if(c==='l'){const q=testa(s,p),v=Math.min(6,s.mon[q]);s.mon[q]-=v;s.mon[p]+=v;e.q=v;e.a=q}else if(c==='e'){e.e=rnd(EV.length);e.p0=[...s.pos];EV[e.e][1](s,p);s.mon=s.mon.map(v=>Math.max(0,v))}
  if(c==='n'&&s.mon[p]>=5&&s.ogg[p].length<2){s.passo='negozio';return this.conta(s)}this.passa(s)},
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='mini'){if(!segna(s,p,a))return null;s.ev=null;if(!manca(s).length){s.passo='esito';s.posti=posti(s.mg.ris);s.presi=s.posti.map(k=>s.np===2?k?3:10:PREMI[k]||0);s.presi.forEach((v,q)=>{s.mon[q]+=v;if(!s.posti[q])s.vin[q]++});this.conta(s);s.ev={t:'esito'}}return s}
  if(s.passo==='esito'){if(!a.via)return null;s.ev=null;if(s.giro<s.lun){s.giro++;s.passo='tira';return s}
   // Alla fine due castelli a sorpresa: a chi ha vinto piu' minigiochi e a chi ha avuto piu' sfortuna
   s.pre=[];for(const[k,v]of[['vin',s.vin],['sfo',s.sfo]]){const m=Math.max(...v);if(m>0)v.forEach((x,q)=>{if(x===m){s.cas[q]++;s.pre.push([k,q])}})}this.conta(s);winOne(s,s.pts);const w=best(s.pts);s.passo='fine';s.w0=w;s.pts=[...s.cas];s.fs={n:s.n,k:w<0?'parpari':'parvinta',p:w<0?null:w,v:Math.max(...s.cas),fin:1};return s}
  if(s.passo==='negozio'){if(a.compra){const o=OG[a.compra];if(!o||s.mon[p]<o[1])return null;s.mon[p]-=o[1];s.ogg[p].push(a.compra)}s.ev={t:'negozio',p,o:a.compra||null};this.passa(s);return s}
  if(a.usa){const i=s.ogg[p].indexOf(a.usa);if(i<0||s.uso)return null;s.ogg[p].splice(i,1);s.uso=a.usa;s.ev={t:'usa',p,o:a.usa};if(a.usa==='mani'){const q=testa(s,p),v=Math.min(8,s.mon[q]);s.mon[q]-=v;s.mon[p]+=v;s.ev.a=q;s.ev.q=v}if(a.usa==='colla'){const q=testa(s,p);s.colla[q]=1;s.ev.a=q}this.conta(s);return s}
  if(!a.lancia)return null;let d=[rnd(10)+1];if(s.uso==='scelto'){if(!Number.isInteger(a.v)||a.v<1||a.v>10)return null;d=[a.v]}else if(s.colla[p])d=[rnd(3)+1];if(s.uso==='doppio')d.push(s.colla[p]?rnd(3)+1:rnd(10)+1);const inc=s.colla[p];s.colla[p]=0;
  s.ev={t:'tira',p,d,inc,m0:[...s.mon],c0:s.cst};this.cammina(s,p,d.reduce((x,y)=>x+y,0));this.arriva(s,p);return s},
 DADO:1150,PASSO:250,
 durata(s){const e=s.ev;return!e?0:e.t==='tira'?this.DADO+e.via.length*this.PASSO+(e.comp?.length||0)*1500+(e.c==='e'?2900:e.c==='n'?400:1500):e.t==='usa'?1500:e.t==='negozio'?e.o?1200:0:0},
 ritardo:()=>0,attesa(s){return s.passo==='mini'?100000:40000},
 pausa(s){return s.passo==='mini'?6000+rnd(9000):s.passo==='esito'?s.bots.every(Boolean)?3000:25000:this.durata(s)+900},
 cpu(s,p){const g=s.giro;if(s.passo==='mini')return{g,v:MINI.cpu(s.mg.id)};if(s.passo==='esito')return{g,via:1};
  if(s.passo==='negozio'){const l=Object.keys(OG).filter(k=>OG[k][1]<=s.mon[p]-(s.mon[p]>=PR?0:2));return{g,compra:DIFF&&l.length&&rnd(4)?pickOne(l):0}}
  const di=(s.cst-s.pos[p]+NC)%NC||NC,o=s.ogg[p];if(!s.uso&&o.length&&DIFF){if(o.includes('mani')&&s.mon[testa(s,p)]>=6)return{g,usa:'mani'};if(o.includes('scelto')&&di<=10&&s.mon[p]>=PR)return{g,usa:'scelto'};if(o.includes('doppio')&&di>7)return{g,usa:'doppio'};if(o.includes('colla')&&!s.colla[testa(s,p)])return{g,usa:'colla'}}
  return{g,lancia:1,v:s.uso==='scelto'?di<=10?di:10:undefined}},
 won:(s,p)=>!!s.win?.[p]});
}
