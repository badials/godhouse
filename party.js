// ---- Godhouse Party: un'isola in 3D con bivi, sfide uno contro uno e un minigioco a ogni giro. Scalata al Conero: dadi da scegliere e corsa alla cima. Minigiochi: la raccolta da sola. I minigiochi stanno in mini.js
{
const zeri=s=>s.names.map(()=>0),seme=()=>1+rnd(2e9),
 // Un minigioco nuovo: mai uno degli ultimi usciti
 pesca=s=>{s.usc||=[];const l=MINI.nomi.filter(x=>!s.usc.includes(x)),id=pickOne(l);s.usc=[...s.usc,id].slice(-20);return id},
 metti=(s,id)=>{s.passo='mini';s.mg={id,seme:seme(),ris:s.names.map(()=>null)};return s},
 // Posti in classifica: a pari punti, stesso posto
 posti=r=>r.map(v=>r.filter(w=>w>v).length),vale=(a,v)=>Number.isFinite(v)&&v>=0&&v<1e5?Math.round(v):null,
 segna=(s,p,a)=>{const v=vale(a,a.v);if(s.mg.gio&&!s.mg.gio.includes(p))return false;if(s.mg.ris[p]!==null||v===null||a.g!==s.giro)return false;s.mg.ris[p]=v;return true},manca=s=>s.names.map((_,p)=>p).filter(p=>s.mg.ris[p]===null&&(!s.mg.gio||s.mg.gio.includes(p)||s.mg.tifo[p]===null)),
 // Sfida uno contro uno: a attacca b. Gli altri dicono per chi tifano
 sfida=(s,a,b,v)=>{metti(s,pesca(s));s.passo='sfida';s.mg.gio=[a,b];s.mg.v=v;s.mg.tifo=s.names.map(()=>null)},
 tifa=(s,p,a)=>{if(s.mg.gio.includes(p)||s.mg.tifo[p]!==null||!s.mg.gio.includes(a.tifo)||a.g!==s.giro)return false;s.mg.tifo[p]=a.tifo;return true},
 finita=s=>s.mg.gio.every(p=>s.mg.ris[p]!==null),vinceS=s=>{const[a,b]=s.mg.gio,d=s.mg.ris[a]-s.mg.ris[b];return d>0?a:d<0?b:-1},
 cpuS=(s,p)=>s.mg.gio.includes(p)?{g:s.giro,v:MINI.cpu(s.mg.id)}:{g:s.giro,tifo:pickOne(s.mg.gio)};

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
// L'isola: tratti di strada, dati dai punti in cui passano. Le caselle stanno a distanze uguali
const TRATTI={porto:[[-7.6,.55,9.2],[-3.2,.5,10.9],[2,.5,11],[6.4,.55,9.4],[8.8,.8,6.4]],bosco:[[8.8,.8,6.4],[6.2,1.3,3.6],[3,2,2.6],[2.6,2.6,-.4],[5,3,-3],[6.2,3.2,-5.6]],spiaggia:[[8.8,.8,6.4],[11.6,.45,4.6],[13,.4,1.4],[12.9,.4,-2.2],[11.2,1.3,-5],[8.6,2.5,-6.2],[6.2,3.2,-5.6]],colle:[[6.2,3.2,-5.6],[4.6,3.5,-8.2],[1.600,3.700,-9.600],[-1,3.700,-9]],ponte:[[-1,3.700,-9],[-2.800,3.700,-5.600],[-5.200,3.400,-2.300],[-7.600,2.300,.700]],faro:[[-1,3.700,-9],[-4,3.200,-11.800],[-8,2.300,-12],[-11.400,1.400,-9.800],[-12.800,.9,-6.200],[-11.900,1,-2.600],[-9.800,1.700,-.3],[-7.600,2.300,.700]],rientro:[[-7.600,2.300,.700],[-9.800,1.600,3],[-10.200,.9,5.800],[-7.600,.55,9.200]]},
 // b +3, r -3, e imprevisto, n bottega, l ladro, t tesoro, s sfida, f funivia. La prima lettera e' la casella d'inizio del tratto
 TIPI={porto:'vbrbsbnbleb',bosco:'xbtbfbrbsb',spiaggia:'xbrbtbbsbrbe',colle:'bbesbrn',ponte:'xbrbstb',faro:'xbrbebntbsbrbl',rientro:'bbrbebs'},
 DOPO={porto:['bosco','spiaggia'],bosco:['colle'],spiaggia:['colle'],colle:['ponte','faro'],ponte:['rientro'],faro:['rientro'],rientro:['porto']},NODI=[],VIA={},curvaT=(l,n)=>{/* stessa curva di TRE, ma senza dipendere dal motore */const P=i=>l[Math.max(0,Math.min(l.length-1,i))],f=[];for(let i=0;i<l.length-1;i++)for(let k=0;k<24;k++){const t=k/24,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);f.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}f.push(l.at(-1));const s=[0];for(let i=1;i<f.length;i++)s.push(s[i-1]+Math.hypot(f[i][0]-f[i-1][0],f[i][2]-f[i-1][2]));const o=[];for(let i=0,j=0;i<=n;i++){const d=s.at(-1)*i/n;while(j<s.length-2&&s[j+1]<d)j++;const t=Math.min(1,(d-s[j])/((s[j+1]-s[j])||1));o.push([0,1,2].map(k=>f[j][k]+(f[j+1][k]-f[j][k])*t))}return o};
for(const[k,l]of Object.entries(TRATTI)){const n=TIPI[k].length;VIA[k]=[];curvaT(l,n).slice(0,n).forEach((p,i)=>{VIA[k].push(NODI.length);NODI.push({p,c:TIPI[k][i],k,d:[]})})}
for(const k in VIA)VIA[k].forEach((i,j)=>NODI[i].d=j<VIA[k].length-1?[i+1]:DOPO[k].map(q=>VIA[q][0]===undefined?0:VIA[q][0]));
// I tratti che partono da un bivio cominciano tutti dalla stessa casella: si tiene una sola copia
{const un=(a,b)=>{NODI[a].d=[NODI[a].d[0],NODI[VIA[b][0]].d[0]];NODI[VIA[b][0]].via=a;NODI.forEach(n=>n.d=[...new Set(n.d.map(x=>x===VIA[b][0]?a:x))])};un(VIA.bosco[0],'spiaggia');un(VIA.ponte[0],'faro')}
const VIVI=NODI.map((n,i)=>i).filter(i=>NODI[i].via===undefined),PRE={};VIVI.forEach(i=>NODI[i].d.forEach(j=>PRE[j]??=i));
// Distanza in caselle da a a b seguendo la strada piu' corta
const dist=(a,b)=>{let l=[a],n=0;const v=new Set(l);while(l.length){if(l.includes(b)&&(n||a!==b))return n;l=[...new Set(l.flatMap(i=>NODI[i].d))].filter(i=>i===b||!v.has(i));l.forEach(i=>v.add(i));if(++n>80)return 80}return 80},
 FUNI=[VIA.bosco[4],VIA.faro[5]],BASSE=i=>NODI[i].k==='spiaggia'&&NODI[i].p[1]<.75&&NODI[i].c!=='x',MAREA=3,POSTA=10,
 PR=20,OG={doppio:['Due dadi',6,'Tiri due dadi e vai lontano'],scelto:['Dado truccato',10,'Scegli tu il numero, da 1 a 10'],mani:['Mani lunghe',7,'Rubi 8 monete a chi è in testa'],colla:['Colla',5,'Chi è in testa fa al massimo 3 al prossimo tiro'],guanto:['Guanto di sfida',6,`Sfidi chi è in testa: ${POSTA} monete in palio`]},PREMI=[10,6,4,2],
 testa=(s,p)=>s.names.map((_,q)=>q).filter(q=>q!==p).sort((a,b)=>s.cas[b]*1000+s.mon[b]-s.cas[a]*1000-s.mon[a])[0],
 sposta=s=>{let k;do k=pickOne(VIVI);while('nxvf'.includes(NODI[k].c)||dist(s.cst,k)<9||dist(s.cst,k)>26);s.cst=k},
 avanti=(i,n)=>{while(n-->0)i=pickOne(NODI[i].d);return i},indietro=(i,n)=>{while(n-->0)i=PRE[i];return i},
 EV=[['Il vento del porto ti porta via 5 monete',(s,p)=>{s.mon[p]-=5}],['Hai trovato 8 monete in spiaggia',(s,p)=>{s.mon[p]+=8}],['È il tuo compleanno: ognuno ti regala 3 monete',(s,p)=>s.names.forEach((_,q)=>{if(q!==p){const v=Math.min(3,s.mon[q]);s.mon[q]-=v;s.mon[p]+=v}})],['Offri da bere: dai 2 monete a testa',(s,p)=>s.names.forEach((_,q)=>{if(q!==p){const v=Math.min(2,Math.max(0,s.mon[p]));s.mon[p]-=v;s.mon[q]+=v}})],['Il castello si è spostato!',s=>sposta(s)],['Ti scambi di posto con chi è in testa',(s,p)=>{const q=testa(s,p);[s.pos[p],s.pos[q]]=[s.pos[q],s.pos[p]]}],['Ingorgo in via Flaminia: torni indietro di 4',(s,p)=>{s.pos[p]=indietro(s.pos[p],4)}],['Passaggio in motorino: avanti di 5',(s,p)=>{s.pos[p]=avanti(s.pos[p],5)}],['Un amico ti regala un oggetto',(s,p)=>{if(s.ogg[p].length<2)s.ogg[p].push(pickOne(Object.keys(OG)));else s.mon[p]+=5}],['Mongolfiera! Voli a tre caselle dal castello',(s,p)=>{s.pos[p]=indietro(s.cst,3)}]];
GAMES.party=board({name:'Godhouse Party',cat:'gruppo',np:[6],min:2,online:true,cpuNp:4,lun:[5,8,12],lunDef:8,lunTitle:'Quanti giri?',lunBtn:k=>k+' giri',lunLabel:k=>k+' giri',info:'Un\'isola in 3D con bivi e sorprese, sfide uno contro uno e un minigioco a ogni giro. Chi compra più castelli è il re della festa.',NODI,VIVI,VIA,TRATTI,FUNI,BASSE,MAREA,POSTA,PR,OG,EV,testa,dist,curvaT,
 start(o){const{z,...s}=base('party',o);s.turn=(s.first||0)%s.np;const t=Object.assign(s,{pts:z(),lun:this.lun.includes(+o.lun)?+o.lun:8,giro:1,passo:'tira',fatti:0,pos:z(),mon:s.names.map(()=>10),cas:z(),ogg:s.names.map(()=>[]),sfo:z(),vin:z(),due:z(),colla:z(),uso:null,res:0,cst:0,ev:null,fs:null});sposta(t);return t},
 // Negli ultimi due giri caselle blu, rosse e posta delle sfide valgono doppio
 doppio:s=>s.giro>s.lun-2?2:1,
 who:s=>s.phase!=='play'?[]:s.passo==='mini'||s.passo==='sfida'?manca(s):s.passo==='esito'?s.names.map((_,p)=>p):[s.turn],
 conta(s){s.mon=s.mon.map(v=>Math.max(0,v));s.pts=s.cas.map((c,p)=>c*1000+s.mon[p])},
 passa(s){s.uso=null;s.res=0;this.conta(s);s.turn=(s.turn+1)%s.np;if(++s.fatti%s.np)s.passo='tira';else metti(s,pesca(s))},
 // Passi sulla strada: ci si ferma a ogni bivio per scegliere. Chi passa dal castello con 20 monete lo compra
 cammina(s,p){const e=s.ev;e.da=s.pos[p];e.via=[];while(s.res>0){const d=NODI[s.pos[p]].d;if(d.length>1&&e.dir==null){s.passo='bivio';return this.conta(s)}s.pos[p]=d.length>1?d[e.dir]:d[0];e.dir=null;s.res--;e.via.push(s.pos[p]);if(!s.pos[p])s.mon[p]+=5;if(s.pos[p]===s.cst&&s.mon[p]>=PR){s.mon[p]-=PR;s.cas[p]++;(e.comp||=[]).push(e.via.length-1);sposta(s);(e.dopo||=[]).push(s.cst)}}this.arriva(s,p)},
 arriva(s,p){const e=s.ev,c=NODI[s.pos[p]].c,k=this.doppio(s);e.c=c;e.k=k;const con=s.pos[p]?s.names.map((_,q)=>q).filter(q=>q!==p&&s.pos[q]===s.pos[p]):[];e.p0=[...s.pos];
  if(c==='b')s.mon[p]+=3*k;else if(c==='r'){s.mon[p]-=3*k;s.sfo[p]++}else if(c==='t')s.mon[p]+=e.q=5+rnd(11);else if(c==='l'){const q=testa(s,p),v=Math.min(6,s.mon[q]);s.mon[q]-=v;s.mon[p]+=v;e.q=v;e.a=q}else if(c==='f')s.pos[p]=FUNI[1];else if(c==='e'){e.e=rnd(EV.length);EV[e.e][1](s,p)}this.conta(s);
  // Chi arriva dove c'e' gia' qualcuno, o sulle spade, lo sfida
  if(c==='s'||con.length){e.sf=con.length?pickOne(con):testa(s,p);return sfida(s,p,e.sf,POSTA*k)}
  if(c==='n'&&s.mon[p]>=5&&s.ogg[p].length<2){s.passo='negozio';return}this.passa(s)},
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='mini'){if(!segna(s,p,a))return null;s.ev=null;if(!manca(s).length){s.passo='esito';s.posti=posti(s.mg.ris);s.presi=s.posti.map(k=>s.np===2?k?3:10:PREMI[k]||0);s.presi.forEach((v,q)=>{s.mon[q]+=v;if(!s.posti[q])s.vin[q]++});this.conta(s);s.ev={t:'esito'}}return s}
  if(s.passo==='sfida'){if(!(a.tifo!=null?tifa(s,p,a):segna(s,p,a)))return null;s.ev=null;if(!finita(s))return s;const w=vinceS(s),[x,y]=s.mg.gio,l=w===x?y:x,e=s.ev={t:'sfida',p:x,a:y,w,r:[s.mg.ris[x],s.mg.ris[y]],m0:[...s.mon],id:s.mg.id,tifo:[]};
   if(w>=0){e.q=Math.min(s.mg.v,s.mon[l]);s.mon[l]-=e.q;e.q=Math.max(3,e.q);s.mon[w]+=e.q;s.due[w]++;s.mg.tifo.forEach((t,q)=>{if(t===w){s.mon[q]+=3;e.tifo.push(q)}})}
   if(s.sfg){s.sfg=0;s.passo='tira';this.conta(s)}else this.passa(s);return s}
  if(s.passo==='esito'){if(!a.via)return null;s.ev=null;if(s.giro<s.lun){s.giro++;s.passo='tira';
    // Ogni tre giri arriva la marea: chi e' in spiaggia perde 5 monete
    if(s.giro%MAREA===0){const e=s.ev={t:'marea',m0:[...s.mon],pr:[]};s.pos.forEach((k,q)=>{if(BASSE(k)){const v=Math.min(5,s.mon[q]);s.mon[q]-=v;e.pr.push([q,v])}});this.conta(s)}return s}
   // Alla fine tre castelli a sorpresa: minigiochi, sfide e sfortuna
   s.pre=[];for(const[k,v]of[['vin',s.vin],['due',s.due],['sfo',s.sfo]]){const m=Math.max(...v);if(m>0)v.forEach((x,q)=>{if(x===m){s.cas[q]++;s.pre.push([k,q])}})}this.conta(s);winOne(s,s.pts);const w=best(s.pts);s.passo='fine';s.w0=w;s.pts=[...s.cas];s.fs={n:s.n,k:w<0?'parpari':'parvinta',p:w<0?null:w,v:Math.max(...s.cas),fin:1};return s}
  if(s.passo==='negozio'){if(a.compra){const o=Object.hasOwn(OG,a.compra)&&OG[a.compra];if(!o||s.mon[p]<o[1])return null;s.mon[p]-=o[1];s.ogg[p].push(a.compra)}s.ev={t:'negozio',p,o:a.compra||null};this.passa(s);return s}
  if(s.passo==='bivio'){if(a.dir!==0&&a.dir!==1)return null;s.passo='tira';s.ev={t:'tira',p,d:null,dir:a.dir,m0:[...s.mon],c0:s.cst};this.cammina(s,p);return s}
  if(a.usa){const i=s.ogg[p].indexOf(a.usa);if(i<0||s.uso)return null;s.ogg[p].splice(i,1);s.uso=a.usa;s.ev={t:'usa',p,o:a.usa};const q=testa(s,p);if(a.usa==='mani'){const v=Math.min(8,s.mon[q]);s.mon[q]-=v;s.mon[p]+=v;s.ev.a=q;s.ev.q=v}if(a.usa==='colla'){s.colla[q]=1;s.ev.a=q}this.conta(s);if(a.usa==='guanto'){s.ev.a=q;s.sfg=1;sfida(s,p,q,POSTA*this.doppio(s))}return s}
  if(!a.lancia)return null;let d=[rnd(10)+1];if(s.uso==='scelto'){if(!Number.isInteger(a.v)||a.v<1||a.v>10)return null;d=[a.v]}else if(s.colla[p])d=[rnd(3)+1];if(s.uso==='doppio')d.push(s.colla[p]?rnd(3)+1:rnd(10)+1);const inc=s.colla[p];s.colla[p]=0;
  s.ev={t:'tira',p,d,inc,m0:[...s.mon],c0:s.cst};s.res=d.reduce((x,y)=>x+y,0);this.cammina(s,p);return s},
 DADO:1700,PASSO:330,COMPRA:2600,
 arr(e){return(e.d?this.DADO:250)+e.via.length*this.PASSO+(e.comp?.length||0)*this.COMPRA},
 durata(s){const e=s.ev;return!e?0:e.t==='tira'?this.arr(e)+(e.c==null?150:(e.c==='e'||e.c==='f'?3300:e.c==='n'?500:1500)+(e.sf!=null?1500:0)):e.t==='usa'?1800:e.t==='sfida'?4200:e.t==='marea'?4600:e.t==='negozio'?e.o?1300:0:0},
 ritardo:()=>0,attesa(s){return s.passo==='mini'||s.passo==='sfida'?110000:40000},
 pausa(s){return s.passo==='mini'||s.passo==='sfida'?this.durata(s)+(s.passo==='sfida'&&s.bots.every((b,p)=>b||!s.mg.gio.includes(p))?2500:6000)+rnd(5000):s.passo==='esito'?s.bots.every(Boolean)?3000:25000:this.durata(s)+900},
 cpu(s,p){const g=s.giro;if(s.passo==='mini')return{g,v:MINI.cpu(s.mg.id)};if(s.passo==='sfida')return cpuS(s,p);if(s.passo==='esito')return{g,via:1};
  if(s.passo==='bivio'){const d=NODI[s.pos[p]].d.map(k=>k===s.cst?0:dist(k,s.cst));return{g,dir:DIFF&&d[0]!==d[1]&&s.mon[p]>=PR-6?+(d[1]<d[0]):rnd(2)}}
  if(s.passo==='negozio'){const l=Object.keys(OG).filter(k=>OG[k][1]<=s.mon[p]-(s.mon[p]>=PR?0:2));return{g,compra:DIFF&&l.length&&rnd(4)?pickOne(l):0}}
  const di=dist(s.pos[p],s.cst),o=s.ogg[p];if(!s.uso&&o.length&&DIFF){if(o.includes('mani')&&s.mon[testa(s,p)]>=6)return{g,usa:'mani'};if(o.includes('guanto')&&s.mon[testa(s,p)]>=8)return{g,usa:'guanto'};if(o.includes('scelto')&&di<=10&&s.mon[p]>=PR)return{g,usa:'scelto'};if(o.includes('doppio')&&di>7)return{g,usa:'doppio'};if(o.includes('colla')&&!s.colla[testa(s,p)])return{g,usa:'colla'}}
  return{g,lancia:1,v:s.uso==='scelto'?di<=10?di:10:undefined}},
 won:(s,p)=>!!s.win?.[p]});

// ================= Scalata al Conero: prima il minigioco, poi chi e' arrivato meglio sceglie per primo il suo dado
// b niente, u seggiovia +4, g frana -4, s sfida, o borraccia (+2 al prossimo tiro), v vento (gli altri -2), r rifugio (sotto non si cade piu'), t due passi
const DADI={doppio:['Dado doppio','Due dadi da 1 a 6',()=>[rnd(6)+1,rnd(6)+1]],oro:['Dado d\'oro','Da 4 a 8, sempre buono',()=>[rnd(5)+4]],pazzo:['Dado pazzo','O fa 1 o fa 11',()=>[rnd(2)?11:1]],scudo:['Dado scudo','Da 2 a 5, e per questo giro non perdi passi',()=>[rnd(4)+2]],sei:['Dado normale','Da 1 a 6',()=>[rnd(6)+1]],sei2:['Dado normale','Da 1 a 6',()=>[rnd(6)+1]],lumaca:['Dado lumaca','Da 1 a 3, ma prendi la borraccia',()=>[rnd(3)+1]]},OD=Object.keys(DADI),
 // La strada cambia a ogni partita: un rifugio ogni dieci caselle, il resto mescolato
 strada=n=>{const c=Array(n+1).fill('b');c[0]='v0';c[n]='fine';for(let d=0;d<n;d+=10){if(d)c[d]='r';const l=mescola([1,2,3,4,5,6,7,8,9]);['u','g','s','s','o',d%20?'v':'g'].forEach((t,i)=>{const k=d+l[i];if(k<n-1&&k>1)c[k]=t})}for(let i=1;i<n;i++){/* niente frane che portano su un'altra frana, ne' seggiovie a catena */if(c[i]==='g'&&c[i-4]==='g'||c[i]==='u'&&(c[i+4]==='u'||i+4>=n))c[i]='b'}return c},mescola=l=>{l=[...l];for(let i=l.length;i>1;){const j=rnd(i--);[l[i],l[j]]=[l[j],l[i]]}return l};
GAMES.vetta=board({name:'Scalata al Conero',cat:'gruppo',np:[6],min:2,online:true,cpuNp:4,lun:[30,40,50],lunDef:40,lunTitle:'Quanto è alto?',lunBtn:k=>k===30?'Corta':k===40?'Media':'Lunga',lunLabel:k=>k+' passi',info:'Si parte dalla spiaggia e vince chi arriva per primo in cima al monte. Prima un minigioco: chi lo vince sceglie per primo il suo dado.',DADI,
 start(o){const{z,...s}=base('vetta',o),n=this.lun.includes(+o.lun)?+o.lun:40;return metti(Object.assign(s,{pts:z(),lun:n,giro:1,turn:-1,pos:z(),rif:z(),bor:z(),scu:z(),vin:z(),due:z(),str:strada(n),ev:null,fs:null}),pesca(s))},
 who:s=>s.phase!=='play'?[]:s.passo==='mini'||s.passo==='sfida'?manca(s):s.passo==='esito'?s.names.map((_,p)=>p):[s.ord[s.i]],
 // Spostamento che non scende sotto l'ultimo rifugio e si ferma alla cima
 muovi(s,p,d){if(d<0&&s.scu[p])return 0;const a=s.pos[p];s.pos[p]=Math.max(d<0?s.rif[p]:0,Math.min(s.lun,a+d));return s.pos[p]-a},
 tappa(s,p){for(let k=s.pos[p];k>s.rif[p];k--)if(s.str[k]==='r'){s.rif[p]=k;break}},
 vinta(s,p){s.pts=[...s.pos];s.win=s.names.map((_,q)=>q===p);winOne(s,s.names.map((_,q)=>+(q===p)));s.passo='fine';s.w0=p;s.turn=-1;s.fs={n:s.n,k:'vetvinta',p,v:s.giro,fin:1}},
 passa(s){s.pts=[...s.pos];s.i++;if(s.i<s.np){s.passo='dadi';s.turn=s.ord[s.i]}else{s.giro++;s.turn=-1;s.scu=s.scu.map(()=>0);metti(s,pesca(s))}},
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='mini'){if(!segna(s,p,a))return null;s.ev=null;if(!manca(s).length){s.passo='esito';s.posti=posti(s.mg.ris);s.posti.forEach((k,q)=>{if(!k)s.vin[q]++});
    // A pari punti sceglie prima chi e' piu' indietro
    s.ord=s.names.map((_,q)=>q).sort((x,y)=>s.posti[x]-s.posti[y]||s.pos[x]-s.pos[y]||x-y);s.presi=s.ord.map((_,q)=>s.np-s.ord.indexOf(q));s.ev={t:'esito'}}return s}
  if(s.passo==='esito'){if(!a.via)return null;s.ev=null;s.passo='dadi';s.i=0;s.turn=s.ord[0];s.dadi=OD.slice(0,s.np+1);return s}
  if(s.passo==='sfida'){if(!(a.tifo!=null?tifa(s,p,a):segna(s,p,a)))return null;s.ev=null;if(!finita(s))return s;const w=vinceS(s),[x,y]=s.mg.gio,l=w===x?y:x,e=s.ev={t:'sfida',p:x,a:y,w,r:[s.mg.ris[x],s.mg.ris[y]],id:s.mg.id,p0:[...s.pos],tifo:[]};
   if(w>=0){s.due[w]++;e.su=this.muovi(s,w,3);e.gi=this.muovi(s,l,-3);this.tappa(s,w);s.mg.tifo.forEach((t,q)=>{if(t===w&&!s.bor[q]){s.bor[q]=1;e.tifo.push(q)}});if(s.pos[w]>=s.lun){this.vinta(s,w);return s}}
   this.passa(s);return s}
  const k=a.dado;if(!s.dadi.includes(k))return null;s.dadi.splice(s.dadi.indexOf(k),1);const d=DADI[k][2](),e=s.ev={t:'tira',p,k,d,da:s.pos[p],via:[],bor:s.bor[p]};s.bor[p]=0;if(k==='scudo')s.scu[p]=1;let n=d.reduce((x,y)=>x+y,0)+(e.bor?2:0);while(n-->0&&s.pos[p]<s.lun)e.via.push(++s.pos[p]);this.tappa(s,p);if(k==='lumaca')s.bor[p]=1;if(s.pos[p]>=s.lun){this.vinta(s,p);return s}
  const c=e.c=s.str[s.pos[p]];e.p0=[...s.pos];if(c==='u')this.muovi(s,p,4);else if(c==='g')e.q=this.muovi(s,p,-4);else if(c==='o')s.bor[p]=1;else if(c==='v')s.names.forEach((_,q)=>{if(q!==p)this.muovi(s,q,-2)});this.tappa(s,p);
  const con=s.names.map((_,q)=>q).filter(q=>q!==p&&s.pos[q]===s.pos[p]&&s.str[s.pos[q]]!=='r');
  if(c==='s'||con.length){const l=s.names.map((_,q)=>q).filter(q=>q!==p).sort((x,y)=>Math.abs(s.pos[x]-s.pos[p])-Math.abs(s.pos[y]-s.pos[p])||s.pos[y]-s.pos[x]);e.sf=con.length?pickOne(con):l[0];sfida(s,p,e.sf,3);s.turn=p;return s}
  this.passa(s);return s},
 DADO:1700,PASSO:330,arr(e){return this.DADO+e.via.length*this.PASSO},
 durata(s){const e=s.ev;return!e?0:e.t==='tira'?this.arr(e)+('ugv'.includes(e.c||'-')?2600:e.c==='b'?500:1500)+(e.sf!=null?1500:0):e.t==='sfida'?4600:0},
 ritardo:()=>0,attesa(s){return s.passo==='mini'||s.passo==='sfida'?110000:40000},
 pausa(s){return s.passo==='mini'||s.passo==='sfida'?this.durata(s)+(s.passo==='sfida'&&s.bots.every((b,p)=>b||!s.mg.gio.includes(p))?2500:6000)+rnd(5000):s.passo==='esito'?s.bots.every(Boolean)?3000:25000:this.durata(s)+1100},
 cpu(s,p){const g=s.giro;if(s.passo==='mini')return{g,v:MINI.cpu(s.mg.id)};if(s.passo==='sfida')return cpuS(s,p);if(s.passo==='esito')return{g,via:1};const M={doppio:7,oro:6,pazzo:6,scudo:4,sei:3.5,sei2:3.5,lumaca:3.4},m=s.lun-s.pos[p];
  return{g,dado:[...s.dadi].sort((x,y)=>DIFF?(M[y]+(m<=4&&y==='oro'?9:0))-(M[x]+(m<=4&&x==='oro'?9:0)):0)[DIFF?0:rnd(s.dadi.length)]}},
 won:(s,p)=>!!s.win?.[p]});
}
