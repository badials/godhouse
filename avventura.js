// ---- CO-OP, seconda parte: L'isola che affonda ed Epidemia. I disegni stanno in avventura-viste.js
{
const{esce,pronti,inizio,scaduto,coop,umani}=COOP,tutti=s=>s.names.map((_,i)=>i),conta=(l,x)=>l.filter(y=>y===x).length,togli=(l,x)=>{const i=l.indexOf(x);if(i>=0)l.splice(i,1);return i>=0};

// ================= L'isola che affonda
const POS=[];[[2,3],[1,4],[0,5],[0,5],[1,4],[2,3]].forEach(([a,b],y)=>{for(let x=a;x<=b;x++)POS.push([x,y])});
const LUOGHI=['Grotta Azzurra','Due Sorelle','Il Faro','Lanterna Rossa','Piazza del Papa','La Cittadella','Il Calamo','La Mole','Il Porto','Portonovo','Il Passetto','Arco di Traiano','Il Duomo','Il Cardeto','Il Viale','Mezzavalle','Sirolo','Numana','Torrette','Palombina','Pietralacroce','Monte Conero','Lo Stadio','La Stazione'],
 TESORI=['la Perla','la Lanterna','la Corona','il Tridente'],LIV=[1,2,2,2,3,3,3,4,4,5],PORTO=8,
 RUOLI=[['Esploratrice','Si muove e prosciuga anche in diagonale'],['Ingegnere','Prosciuga due luoghi con una sola azione'],['Pilota','Una volta per turno vola dove vuole'],['Sub','Attraversa i luoghi allagati e quelli affondati'],['Messaggera','Passa le carte anche da lontano'],['Bagnino','Può spostare un compagno di due luoghi']],
 vic=(a,b,di)=>{const[x,y]=POS[a],[u,v]=POS[b],p=Math.abs(x-u),q=Math.abs(y-v);return p+q===1||di&&p===1&&q===1},VIC=POS.map((_,i)=>POS.map((_,j)=>j).filter(j=>vic(i,j))),VID=POS.map((_,i)=>POS.map((_,j)=>j).filter(j=>vic(i,j,true)));
GAMES.isola=coop({name:'L\'isola che affonda',cat:'tavolo',cpuNp:3,POS,LUOGHI,TESORI,LIV,RUOLI,PORTO,lun:[1,2,3],lunTitle:'Quanto è alta la marea?',lunBtn:k=>['','Bassa','Media','Alta'][k],lunLabel:k=>'Marea '+['','bassa','media','alta'][k],info:'L\'isola va sott\'acqua un pezzo alla volta. Prosciugate i luoghi, raccogliete i quattro tesori e scappate tutti insieme dal porto.',
 start(o){const s=inizio('isola',o,{lun:[1,2,3].includes(+o.lun)?+o.lun:1,passo:'gioca',ok:null,az:3,vola:1,ing:0,presi:[0,0,0,0],via:null}),n=s.np;s.turn=s.first;s.t=mix([...Array(24).keys()]);s.f=Array(24).fill(0);s.md=mix([...Array(24).keys()]);s.sc=[];for(let i=0;i<6;i++){const k=s.md.pop();s.f[s.t.indexOf(k)]=1;s.sc.push(k)}s.liv=s.lun-1;
  s.ruo=mix([0,1,2,3,4,5]).slice(0,n);s.pos=s.ruo.map(r=>s.t.indexOf([10,11,PORTO,9,12,15][r]));let m=mix([...[0,1,2,3].flatMap(t=>[t,t,t,t,t]),4,4,4,5,5,5]);s.mano=s.names.map(()=>m.splice(0,2));s.mz=mix([...m,6,6,...(s.lun>1?[6]:[])]);s.sm=[];return s},
 who:s=>s.phase!=='play'?[]:[s.passo==='scarta'?s.deve:s.turn],
 // Dove puo' andare: vicini non affondati; il sub passa sotto quelli bagnati
 mosse(s,p){const r=s.ruo[p],q=s.pos[p],V=r===0?VID:VIC,l=new Set(V[q].filter(x=>s.f[x]<2));if(r===3){const v=new Set([q]),c=[q];while(c.length)for(const y of VIC[c.pop()]){if(v.has(y))continue;v.add(y);if(s.f[y]<2)l.add(y);if(s.f[y]>0)c.push(y)}l.delete(q)}return[...l]},
 asciuga(s,p){const q=s.pos[p];return[q,...(s.ruo[p]===0?VID:VIC)[q]].filter(x=>s.f[x]===1)},puoPrendere(s,p){const k=s.t[s.pos[p]]>>1;return s.t[s.pos[p]]<8&&!s.presi[k]&&conta(s.mano[p],k)>=4?k:-1},
 sposta(s,q){const r=new Set(),c=[[s.pos[q],0]];while(c.length){const[x,d]=c.shift();if(d<2)for(const y of VIC[x])if(s.f[y]<2&&!r.has(y)&&y!==s.pos[q]){r.add(y);c.push([y,d+1])}}return[...r]},
 fuga(s){return s.presi.every(Boolean)&&s.pos.every(q=>s.t[q]===PORTO)&&s.mano.some(m=>m.includes(4))},
 // Un luogo bagnato affonda; chi c'e' sopra nuota nel posto piu' asciutto vicino
 bagna(s,k){const q=s.t.indexOf(k);s.f[q]++;s.log.push([k,s.f[q]]);if(s.f[q]===1){s.sc.push(k);return null}for(let p=0;p<s.np;p++)if(s.pos[p]===q){const l=this.mosse(s,p);if(!l.length&&s.ruo[p]===2)l.push(...POS.keys().filter?.(x=>s.f[x]<2)||[]);if(!l.length)return'solo';s.pos[p]=l.sort((a,b)=>s.f[a]-s.f[b])[0];s.nuota.push(p)}
  if(k===PORTO)return'porto';if(k<8&&!s.presi[k>>1]&&s.f[s.t.indexOf(k^1)]===2)return'tes'+(k>>1);return null},
 pesca(s){s.carte=[];s.log=[];s.nuota=[];s.onda=0;for(let i=0;i<2;i++){if(!s.mz.length){s.mz=mix(s.sm);s.sm=[]}const c=s.mz.pop();s.carte.push(c);if(c===6){s.onda++;s.liv++;s.md.push(...mix(s.sc));s.sc=[];s.sm.push(6)}else s.mano[s.turn].push(c)}},
 allaga(s){const chi=s.turn;let perso=s.liv>=LIV.length?'acqua':null;for(let i=0;!perso&&i<LIV[s.liv];i++){if(!s.md.length){s.md=mix(s.sc);s.sc=[]}if(!s.md.length)break;perso=this.bagna(s,s.md.pop())}s.ev={t:'fine',p:chi};if(perso)return esce(s,0,'isperso',{v:perso});if(s.onda)s.fs={n:s.n,k:'isonda',p:null,v:LIV[s.liv]};s.turn=(chi+1)%s.np;s.az=3;s.vola=1;s.ing=0;s.passo='gioca';return s},
 oltre(s,poi){const p=s.mano.findIndex(m=>m.length>5);if(p>=0){s.passo='scarta';s.deve=p;s.poi=poi;return s}if(poi==='allaga')return this.allaga(s);s.passo='gioca';return s},
 play(s0,p,a){if(s0.phase!=='play'||!a||this.who(s0)[0]!==p&&a.e===undefined)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.carte=null;s.log=[];
  // Carte speciali: elicottero (4) e sabbia (5), in qualunque momento
  if(a.e===5){if(!s.mano[p].includes(5)||s.f[a.q]!==1)return null;togli(s.mano[p],5);s.sm.push(5);s.f[a.q]=0;s.ev={t:'sabbia',p,q:a.q};return s.passo==='scarta'?this.oltre(s,s.poi):s}
  if(a.e===4){if(!s.mano[p].includes(4))return null;if(a.via){if(!this.fuga(s))return null;return esce(s,1,'isvinta',{v:s.liv})}if(!(a.q>=0&&a.q<24)||s.f[a.q]===2||!Array.isArray(a.c)||!a.c.length||a.c.some(x=>!(x>=0&&x<s.np)||s.pos[x]!==s.pos[a.c[0]])||s.pos[a.c[0]]===a.q)return null;togli(s.mano[p],4);s.sm.push(4);for(const x of a.c)s.pos[x]=a.q;s.ev={t:'vola',p,q:a.q};return s.passo==='scarta'?this.oltre(s,s.poi):s}
  if(s.passo==='scarta'){if(!togli(s.mano[p],a.x))return null;s.sm.push(a.x);s.ev={t:'scarta',p,x:a.x};return this.oltre(s,s.poi)}
  const costa=()=>{s.az--;s.ing=0};
  if(a.f){this.pesca(s);if(s.ing)s.ing=0;return this.oltre(s,'allaga')}
  if(a.a!==undefined){if(!this.asciuga(s,p).includes(a.a))return null;if(s.ruo[p]===1&&s.ing)s.ing=0;else{if(!s.az)return null;s.az--;s.ing=+(s.ruo[p]===1)}s.f[a.a]=0;s.ev={t:'asciuga',p,q:a.a};return s}
  if(!s.az)return null;
  if(a.m!==undefined){if(this.mosse(s,p).includes(a.m)){costa()}else if(s.ruo[p]===2&&s.vola&&a.m>=0&&a.m<24&&s.f[a.m]<2&&a.m!==s.pos[p]){costa();s.vola=0}else return null;s.pos[p]=a.m;s.ev={t:'muove',p,q:a.m};return s}
  if(a.b){const[q,d]=a.b;if(s.ruo[p]!==5||!(q>=0&&q<s.np)||q===p||!this.sposta(s,q).includes(d))return null;costa();s.pos[q]=d;s.ev={t:'muove',p:q,q:d,da:p};return s}
  if(a.g){const[c,q]=a.g;if(!(c>=0&&c<4)||!(q>=0&&q<s.np)||q===p||s.ruo[p]!==4&&s.pos[q]!==s.pos[p]||!togli(s.mano[p],c))return null;costa();s.mano[q].push(c);s.ev={t:'da',p,q,c};return this.oltre(s,'gioca')}
  if(a.t){const k=this.puoPrendere(s,p);if(k<0)return null;costa();for(let i=0;i<4;i++)togli(s.mano[p],k);s.sm.push(k,k,k,k);s.presi[k]=1;s.ev={t:'tesoro',p,k};s.fs={n:s.n,k:'istesoro',p,v:k,w:s.presi.filter(x=>!x).length};return s}
  return null},
 dist(s,a){const d=Array(24).fill(99),c=[a];d[a]=0;while(c.length){const x=c.shift();for(const y of VIC[x])if(s.f[y]<2&&d[y]>90){d[y]=d[x]+1;c.push(y)}}return d},
 cpu(s,p){const m=s.mano[p],man=[0,1,2,3].filter(k=>!s.presi[k]),capo=k=>{let b=0,v=-1;s.mano.forEach((x,q)=>{const c=conta(x,k)*10-q*.1;if(c>v){v=c;b=q}});return b};
  if(this.fuga(s)&&m.includes(4))return{e:4,via:1};
  if(s.passo==='scarta'){const v=c=>c===4?conta(m,4)>1&&s.presi.some(x=>!x)?3:20:c===5?6:s.presi[c]?-1:capo(c)===p?8+conta(m,c)*3-(conta(m,c)>4?20:0):4+conta(m,c);return{x:[...m].sort((a,b)=>v(a)-v(b))[0]}}
  const crit=q=>{const k=s.t[q];return k===PORTO?4:k<8&&!s.presi[k>>1]?[.7,2,3][s.f[s.t.indexOf(k^1)]]:0},as=this.asciuga(s,p).sort((a,b)=>crit(b)-crit(a)),qui=s.pos[p],mo=s.az?this.mosse(s,p):[];
  if(s.ing&&as.length)return{a:as[0]};if(m.includes(5)){const q=s.f.findIndex((x,i)=>x===1&&crit(i)>=3);if(q>=0&&!as.includes(q))return{e:5,q}}
  if(!s.az)return{f:1};if(this.puoPrendere(s,p)>=0)return{t:1};if(as.length&&crit(as[0])>=2)return{a:as[0]};
  for(const c of new Set(m.filter(c=>c<4&&!s.presi[c]))){const q=capo(c);if(q!==p&&(s.pos[q]===qui||s.ruo[p]===4)&&s.mano[q].length<6&&conta(s.mano[q],c)<5)return{g:[c,q]}}
  let meta=null;const D=this.dist(s,qui),vicino=l=>l.filter(q=>s.f[q]<2).sort((a,b)=>D[a]-D[b])[0];if(!man.length)meta=s.t.indexOf(PORTO);else{const k=man.find(k=>conta(m,k)>=4);if(k!==undefined)meta=vicino([s.t.indexOf(2*k),s.t.indexOf(2*k+1)]);else{const cr=POS.map((_,q)=>q).filter(q=>s.f[q]===1&&crit(q)>=2&&(D[q]<=s.az+1||crit(q)>3&&!s.pos.some((x,o)=>o!==p&&POS[x]&&Math.abs(POS[x][0]-POS[q][0])+Math.abs(POS[x][1]-POS[q][1])<2))).sort((a,b)=>crit(b)-crit(a)||D[a]-D[b])[0];if(cr!==undefined)meta=cr;else{const c=m.find(c=>c<4&&!s.presi[c]&&capo(c)!==p&&conta(m,c)+conta(s.mano[capo(c)],c)>=2);if(c!==undefined)meta=s.pos[capo(c)]}}}
  if(meta!=null&&meta!==qui){if(mo.includes(meta))return{m:meta};if(s.ruo[p]===2&&s.vola&&s.f[meta]<2)return{m:meta};const E=this.dist(s,meta),b=mo.sort((a,b)=>E[a]-E[b]||s.f[a]-s.f[b])[0];if(b!==undefined&&E[b]<E[qui])return{m:b};if(!man.length&&m.includes(4)&&E[qui]>2)return{e:4,q:meta,c:tutti(s).filter(q=>s.pos[q]===qui)}}
  if(as.length)return{a:as[0]};if(man.length){const q=mo.find(q=>VIC[q].some(x=>s.f[x]===1)||s.f[q]===1);if(q!==undefined&&s.az>1)return{m:q}}return{f:1}},
 ritardo:s=>s.log?.length?900+s.log.length*420:500,pausa:s=>(s.log?.length?1500+s.log.length*430:1000)+(s.fs?2200:0)});

// ================= Epidemia, in Italia: 36 citta', quattro malattie
const CITTA=[['Aosta',6,15],['Torino',9,25],['Cuneo',8,35],['Genova',19,34],['Milano',22,21],['Como',17,10],['Bergamo',29,11],['La Spezia',28,37],['Piacenza',31,25],['Bolzano',41,4],['Trento',41,14],['Verona',41,24],['Venezia',52,21],['Udine',61,9],['Trieste',66,18],['Bologna',41,34],['Rimini',53,36],['Cortina',51,5],['Firenze',38,43],['Pisa',28,47],['Siena',38,53],['Ancona',62,45],['Perugia',50,49],['Roma',48,64],['Pescara',68,56],['L\'Aquila',58,59],['Sassari',15,75],['Napoli',62,75],['Foggia',76,66],['Bari',88,71],['Lecce',95,83],['Cosenza',80,92],['Reggio',77,106],['Palermo',52,107],['Catania',67,117],['Cagliari',20,95]],
 ARCHI='0-1 0-5 1-2 1-4 2-3 3-4 3-7 4-5 4-8 4-6 5-6 6-10 6-11 8-11 8-15 8-7 7-19 9-10 9-17 10-11 10-17 11-12 11-15 12-13 12-17 12-16 13-14 13-17 14-12 14-21 15-16 15-18 16-21 18-19 18-20 18-22 19-26 20-23 20-22 21-22 21-24 22-25 22-23 23-25 23-27 23-26 24-25 24-28 25-27 26-35 26-3 27-28 27-31 27-33 28-29 29-30 29-31 30-31 31-32 32-34 32-33 33-34 33-35 35-27'.split(' ').map(x=>x.split('-').map(Number)),
 PV=CITTA.map((_,i)=>ARCHI.filter(a=>a.includes(i)).map(([a,b])=>a===i?b:a)),MAL=['Tosse blu','Morbo giallo','Bolle verdi','Febbre rossa'],colo=c=>c<9?0:c<18?1:c<27?2:3,RIT=[2,2,2,3,3,4,4],EV=['Ponte aereo','Notte tranquilla','Fondi pubblici','Vaccini gratis'],
 RUE=[['Medico','Cura tutti i malati di un colore in una volta sola'],['Scienziata','Trova una cura con tre carte invece di quattro'],['Ricercatore','Passa qualunque sua carta città a chi è con lui'],['Ingegnera','Costruisce un laboratorio senza carta'],['Pilota','Una volta per turno vola dove vuole'],['Infermiera','Dove si trova, e nelle città vicine, nessuno si ammala']];
GAMES.epidemia=coop({name:'Epidemia',cat:'tavolo',cpuNp:3,CITTA,ARCHI,PV,MAL,EV,RUE,RIT,colo,FOC:8,CUBI:20,lun:[3,4,5],lunTitle:'Quanto è difficile?',lunBtn:k=>({3:'Facile',4:'Media',5:'Difficile'})[k],lunLabel:k=>`${k} epidemie nel mazzo`,info:'Quattro malattie si allargano per l\'Italia. Ognuno ha un mestiere: curate i malati, scambiatevi le carte e trovate le quattro cure prima che finiscano.',
 start(o){const s=inizio('epidemia',o,{lun:[3,4,5].includes(+o.lun)?+o.lun:3,passo:'gioca',ok:null,az:4,vola:1,cure:[0,0,0,0],foc:0,rit:0,lab:[21],salta:0}),n=s.np;s.turn=s.first;s.c=CITTA.map(()=>[0,0,0,0]);s.pos=Array(n).fill(21);s.ruo=mix([0,1,2,3,4,5]).slice(0,n);s.im=mix([...Array(36).keys()]);s.is=[];for(let i=0;i<9;i++){const j=s.im.findIndex(c=>s.is.filter(x=>colo(x)===colo(c)).length<3),c=s.im.splice(j<0?s.im.length-1:j,1)[0];s.c[c][colo(c)]=3-(i/3|0);s.is.push(c)}
  const m=mix([...Array(36).keys(),41,42,43,44]);s.mano=s.names.map(()=>m.splice(0,n<3?4:n<4?3:2));const k=s.lun,q=Array.from({length:k},()=>[]);m.forEach((c,i)=>q[i%k].push(c));s.mz=q.flatMap(l=>mix([...l,40]));s.sm=[];s.log=[];return s},
 who:s=>s.phase!=='play'?[]:[s.passo==='scarta'?s.deve:s.turn],resto:(s,k)=>GAMES.epidemia.CUBI-s.c.reduce((t,x)=>t+x[k],0),
 mette(s,c,k,v,gia=new Set()){if(s.cure[k]===2)return null;for(let q=0;q<s.np;q++){if(s.ruo[q]===5&&(s.pos[q]===c||PV[c].includes(s.pos[q]))){s.log.push([c,k,-1]);return null}if(s.ruo[q]===0&&s.cure[k]&&s.pos[q]===c)return null}
  for(let i=0;i<v;i++){if(s.c[c][k]===3){if(gia.has(c))return null;gia.add(c);s.foc++;s.log.push([c,k,9]);if(s.foc>=this.FOC)return'focolai';for(const d of PV[c]){const r=this.mette(s,d,k,1,gia);if(r)return r}return null}if(this.resto(s,k)<=0)return'cubi'+k;s.c[c][k]++}s.log.push([c,k,v]);return null},
 pulisci(s){for(let k=0;k<4;k++)if(s.cure[k]){for(let q=0;q<s.np;q++)if(s.ruo[q]===0)s.c[s.pos[q]][k]=0;if(s.cure[k]===1&&s.c.every(x=>!x[k]))s.cure[k]=2}},
 pesca(s){s.carte=[];s.epi=0;let perso=null;for(let i=0;i<2&&!perso;i++){if(!s.mz.length){perso='carte';break}const c=s.mz.pop();s.carte.push(c);if(c===40){s.epi++;s.rit=Math.min(6,s.rit+1);const b=s.im.shift();perso=this.mette(s,b,colo(b),3);s.is.push(b);s.im.push(...mix(s.is));s.is=[]}else s.mano[s.turn].push(c)}return perso},
 contagia(s){let perso=null;if(s.salta)s.salta=0;else for(let i=0;i<RIT[s.rit]&&!perso;i++){const c=s.im.pop();s.is.push(c);perso=this.mette(s,c,colo(c),1)}s.ev={t:'fine',p:s.turn};if(perso)return esce(s,0,'epperso',{v:perso});if(s.epi)s.fs={n:s.n,k:'epepi',p:null,v:RIT[s.rit]};s.turn=(s.turn+1)%s.np;s.az=4;s.vola=1;s.passo='gioca';this.pulisci(s);return s},
 oltre(s,poi){const p=s.mano.findIndex(m=>m.length>7);if(p>=0){s.passo='scarta';s.deve=p;s.poi=poi;return s}if(poi==='contagia')return this.contagia(s);s.passo='gioca';return s},
 // Come arrivare in una citta': [modo, carta usata] col modo meno caro
 come(s,p,d){const q=s.pos[p],m=s.mano[p];if(d===q)return null;if(PV[q].includes(d))return['strada'];if(s.lab.includes(q)&&s.lab.includes(d))return['lab'];if(s.ruo[p]===4&&s.vola)return['pilota'];if(m.includes(d))return['volo',d];if(m.includes(q))return['charter',q];return null},
 servono:(s,p)=>s.ruo[p]===1?3:4,puoCura(s,p){if(!s.lab.includes(s.pos[p]))return-1;for(let k=0;k<4;k++)if(!s.cure[k]&&s.mano[p].filter(c=>c<36&&colo(c)===k).length>=this.servono(s,p))return k;return-1},
 // Carte che p puo' passare a q: la citta' dove sono, o qualsiasi per il ricercatore
 passa(s,p,q){return p!==q&&s.pos[p]===s.pos[q]?s.mano[p].filter(c=>c<36&&(s.ruo[p]===2||c===s.pos[p])):[]},
 play(s0,p,a){if(s0.phase!=='play'||!a||this.who(s0)[0]!==p&&a.e===undefined)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.carte=null;s.log=[];const usa=c=>{togli(s.mano[p],c);s.sm.push(c)};
  if(a.e!==undefined){if(!(a.e>=41&&a.e<=44)||!s.mano[p].includes(a.e))return null;if(a.e===41){if(!(a.q>=0&&a.q<s.np)||!(a.d>=0&&a.d<36)||s.pos[a.q]===a.d)return null;s.pos[a.q]=a.d}else if(a.e===42)s.salta=1;else if(a.e===43){if(!(a.d>=0&&a.d<36)||s.lab.includes(a.d))return null;s.lab.push(a.d)}else{if(!(a.d>=0&&a.d<36)||!s.c[a.d].some(Boolean))return null;s.c[a.d]=[0,0,0,0]}usa(a.e);s.ev={t:'evento',p,e:a.e,d:a.d};this.pulisci(s);return s.passo==='scarta'?this.oltre(s,s.poi):s}
  if(s.passo==='scarta'){if(!s.mano[p].includes(a.x))return null;usa(a.x);s.ev={t:'scarta',p,x:a.x};return this.oltre(s,s.poi)}
  if(a.f){const r=this.pesca(s);if(r){s.ev={t:'fine',p};return esce(s,0,'epperso',{v:r})}return this.oltre(s,'contagia')}
  if(!s.az)return null;
  if(a.m!==undefined){const r=a.m>=0&&a.m<36&&this.come(s,p,a.m);if(!r)return null;if(r[1]!==undefined)usa(r[1]);if(r[0]==='pilota')s.vola=0;s.pos[p]=a.m;s.az--;s.ev={t:'muove',p,d:a.m,k:r[0]};this.pulisci(s);return s}
  if(a.c!==undefined){const q=s.pos[p];if(!(a.c>=0&&a.c<4)||!s.c[q][a.c])return null;s.c[q][a.c]=s.cure[a.c]||s.ruo[p]===0?0:s.c[q][a.c]-1;s.az--;s.ev={t:'cura',p,k:a.c,d:q};this.pulisci(s);return s}
  if(a.l){const q=s.pos[p];if(s.lab.includes(q)||s.lab.length>=6||s.ruo[p]!==3&&!s.mano[p].includes(q))return null;if(s.ruo[p]!==3)usa(q);s.lab.push(q);s.az--;s.ev={t:'lab',p,d:q};return s}
  if(a.g){const[c,da,q]=a.g;if(da!==p&&q!==p||!(da>=0&&da<s.np&&q>=0&&q<s.np)||!this.passa(s,da,q).includes(c))return null;togli(s.mano[da],c);s.mano[q].push(c);s.az--;s.ev={t:'da',p:da,q,c};return this.oltre(s,'gioca')}
  if(a.k){const k=this.puoCura(s,p);if(k<0)return null;s.mano[p].filter(c=>c<36&&colo(c)===k).slice(0,this.servono(s,p)).forEach(usa);s.cure[k]=1;s.az--;s.ev={t:'trovata',p,k};this.pulisci(s);if(s.cure.every(Boolean))return esce(s,1,'epvinta',{v:s.foc});s.fs={n:s.n,k:'epcura',p,v:k,w:s.cure.filter(x=>!x).length};return s}
  return null},
 dist(a){const d=Array(36).fill(99),c=[a];d[a]=0;while(c.length){const x=c.shift();for(const y of PV[x])if(d[y]>90){d[y]=d[x]+1;c.push(y)}}return d},
 cpu(s,p){const m=s.mano[p],N=k=>m.filter(c=>c<36&&colo(c)===k).length,q=s.pos[p],capo=k=>{let b=0,v=-1;s.mano.forEach((x,i)=>{const n=x.filter(c=>c<36&&colo(c)===k).length+(s.ruo[i]===1?1:0)-i*.01;if(n>v){v=n;b=i}});return b};
  if(s.passo==='scarta'){const v=c=>c>40?5:s.cure[colo(c)]?0:capo(colo(c))===p?4+N(colo(c)):1+N(colo(c));return{x:[...m].sort((a,b)=>v(a)-v(b))[0]}}
  if(m.includes(42)&&s.rit>1&&!s.salta&&s.c.some((x,i)=>x.includes(3)))return{e:42};if(m.includes(44)){const d=s.c.findIndex((x,i)=>x.includes(3)&&i!==q);if(d>=0)return{e:44,d}}
  if(!s.az)return{f:1};if(this.puoCura(s,p)>=0)return{k:1};const D=this.dist(q),k3=s.c[q].findIndex(x=>x===3);if(k3>=0)return{c:k3};
  const pr=[0,1,2,3].find(k=>!s.cure[k]&&N(k)>=this.servono(s,p));
  for(const o of tutti(s))if(o!==p){for(const c of this.passa(s,p,o))if(!s.cure[colo(c)]&&capo(colo(c))===o&&s.mano[o].length<7)return{g:[c,p,o]};for(const c of this.passa(s,o,p))if(!s.cure[colo(c)]&&capo(colo(c))===p&&m.length<7)return{g:[c,o,p]}}
  const verso=t=>{const r=this.come(s,p,t);if(r&&r[1]===undefined)return{m:t};if(r&&D[t]>3&&(s.cure[colo(r[1])]||N(colo(r[1]))<2||pr!==undefined&&colo(r[1])!==pr))return{m:t};const E=this.dist(t),l=[...PV[q],...(s.lab.includes(q)?s.lab.filter(x=>x!==q):[])].sort((a,b)=>E[a]-E[b]);return E[l[0]]<E[q]?{m:l[0]}:null};
  if(pr!==undefined){if(s.ruo[p]===3&&!s.lab.includes(q)||m.includes(q)&&!s.lab.includes(q)&&N(pr)-(colo(q)===pr)>=this.servono(s,p))return{l:1};const t=[...s.lab].sort((a,b)=>D[a]-D[b])[0],r=verso(t);if(r)return r}
  if(m.includes(43)&&s.lab.length<3){const d=[4,27,33,12].find(x=>!s.lab.includes(x));if(d!==undefined)return{e:43,d}}
  const k2=s.c[q].findIndex(x=>x===2||x&&s.ruo[p]===0);if(k2>=0)return{c:k2};const g=s.c.map((x,i)=>[i,Math.max(...x)]).filter(([i,v])=>v>1||v&&D[i]<2).sort((a,b)=>(b[1]*3-D[b[0]])-(a[1]*3-D[a[0]]))[0];
  if(!s.lab.includes(q)&&s.lab.length<4&&(s.ruo[p]===3||m.includes(q)&&s.cure[colo(q)])&&s.lab.every(l=>this.dist(l)[q]>3))return{l:1};if(g){const r=verso(g[0]);if(r)return r}const k1=s.c[q].findIndex(Boolean);if(k1>=0)return{c:k1};return{f:1}},
 ritardo:s=>s.log?.length?800+s.log.length*380:450,pausa:s=>(s.log?.length?1400+s.log.length*400:1000)+(s.fs?2200:0)});
}
