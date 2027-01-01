// ---- Battaglia di parole: parole incrociate sul tabellone, caselle che moltiplicano e poteri. I disegni stanno in tasselli-viste.js
{
const N=11,LET={a:[12,1],b:[3,5],c:[6,2],d:[4,3],e:[11,1],f:[3,5],g:[3,4],h:[2,6],i:[11,1],l:[6,2],m:[5,3],n:[6,2],o:[12,1],p:[4,3],q:[1,10],r:[7,2],s:[6,2],t:[6,2],u:[4,3],v:[3,4],z:[2,8]},ALF=Object.keys(LET),
 // T: parola x3, D: parola x2, t: lettera x3, d: lettera x2, g: regalo (un potere), *: centro
 META=['T..d...d..T','.D...g...D.','..t.d.d.t..','d..D...D..d','..d..t..d..','.g..t*t..g.'],TAB=[...META,...META.slice(0,5).reverse()].join(''),CEN=60,
 // Le parole di due lettere non stanno nel dizionario
 DUE=new Set('ad ah ai al bo da di do ed eh fa fu ha ho ia il in io la le li lo ma me mi ne no od oh re sa se si so su te ti tu uh un va ve vi vo'.split(' ')),
 POT=[['Doppia','Raddoppia tutti i punti di questa mossa','x2'],['Jolly','Aggiunge un tassello jolly, che vale la lettera che vuoi','★'],['Furto','Porta via 12 punti a chi è più avanti di te, o al più vicino','−12'],['Gelo','Chi gioca dopo di te non ha le caselle che moltiplicano','❄'],['Ancora','Dopo questa mossa giochi subito un\'altra volta','↻'],['Calcare','Ogni lettera che metti vale 3 punti in più','+3']],
 diz=()=>GAMES.trova.diz(),esiste=w=>w.length===2?DUE.has(w):GAMES.trova.esiste(w),
 dove=w=>{const d=diz();let a=0,b=d.length;while(a<b){const m=a+b>>1;if(d[m]<w)a=m+1;else b=m}return a},
 pref=w=>{const d=diz(),k=dove(w);if(d[k]?.startsWith(w))return true;if(w.length<3)for(const x of DUE)if(x.startsWith(w))return true;return false},
 // Parole formate mettendo le lettere m=[[casella,lettera,jolly]]. Restituisce {err} oppure {parole:[[parola,punti,caselle]],tot}
 giudica=(g,jo,m,gelo,piu=0)=>{if(!m.length)return{err:''};const r=m.map(x=>x[0]/N|0),c=m.map(x=>x[0]%N),oriz=r.every(x=>x===r[0]),vert=c.every(x=>x===c[0]);if(!oriz&&!vert)return{err:'Le lettere vanno tutte in fila'};const G=[...g],nuo=new Map();for(const[i,l,j]of m){if(G[i]!=='.')return{err:'Casella occupata'};G[i]=l;nuo.set(i,j)}
  const linea=(i,dx)=>{const s=dx?1:N,l=[i];const ok=(a,b)=>dx?(a/N|0)===(b/N|0):b>=0&&b<N*N;while(ok(l[0],l[0]-s)&&l[0]-s>=0&&G[l[0]-s]!=='.')l.unshift(l[0]-s);while(ok(l.at(-1),l.at(-1)+s)&&l.at(-1)+s<N*N&&G[l.at(-1)+s]!=='.')l.push(l.at(-1)+s);return l};
  const dx=m.length>1?oriz:linea(m[0][0],true).length>1,pr=linea(m[0][0],dx);if(m.some(x=>!pr.includes(x[0])))return{err:'C\'è un buco in mezzo'};
  const vuoto=[...g].every(x=>x==='.'),tocca=vuoto?nuo.has(CEN):m.some(([i])=>{const a=i%N,b=i/N|0;return a&&g[i-1]!=='.'||a<N-1&&g[i+1]!=='.'||b&&g[i-N]!=='.'||b<N-1&&g[i+N]!=='.'});if(!tocca)return{err:vuoto?'La prima parola passa dal centro':'Deve toccare una parola già sul tabellone'};
  const P=[pr,...m.map(x=>linea(x[0],!dx))].filter(l=>l.length>1);if(!P.length)return{err:'Serve una parola di almeno due lettere'};
  const punti=l=>{let t=0,k=1;for(const i of l){const n=nuo.has(i),b=TAB[i],z=jo.includes(i)||nuo.get(i)?0:LET[G[i]][1];if(n&&!gelo){t+=z*(b==='d'?2:b==='t'?3:1);if(b==='D')k*=2;if(b==='T')k*=3}else t+=z}return t*k};
  const par=P.map(l=>[l.map(i=>G[i]).join(''),punti(l),l]);let tot=par.reduce((a,x)=>a+x[1],0)+piu*m.length;if(m.length>=7)tot+=25;return{parole:par,tot,g:G.join('')}},
 sbagliate=r=>diz()?r.parole.filter(([w])=>w.length>9||!esiste(w)).map(x=>x[0]):[],
 // Tutte le mosse possibili con quelle lettere. Cerca riga per riga, poi colonna per colonna
 mosse=(g,jo,ra,gelo,ms=450)=>{if(!diz())return[];const t0=Date.now(),out=[],vuoto=[...g].every(x=>x==='.'),PR={},pf=w=>w in PR?PR[w]:PR[w]=pref(w);
  for(const dx of[true,false]){const C=(a,b)=>dx?a*N+b:b*N+a,ok={};
   const inc=(a,b,l)=>{const k=a*N*30+b*30+l.charCodeAt(0)-97;if(k in ok)return ok[k];let w=l,x=a-1;while(x>=0&&g[C(x,b)]!=='.')w=g[C(x--,b)]+w;x=a+1;while(x<N&&g[C(x,b)]!=='.')w+=g[C(x++,b)];return ok[k]=w.length<2||w.length<10&&esiste(w)};
   const vic=(a,b)=>vuoto?C(a,b)===CEN:a&&g[C(a-1,b)]!=='.'||a<N-1&&g[C(a+1,b)]!=='.'||b&&g[C(a,b-1)]!=='.'||b<N-1&&g[C(a,b+1)]!=='.';
   for(let a=0;a<N;a++)for(let b=0;b<N;b++){if(b&&g[C(a,b-1)]!=='.')continue;if(Date.now()-t0>ms)return out;let uno=false;for(let q=b;q<N&&q<b+8;q++)if(g[C(a,q)]!=='.'||vic(a,q)){uno=true;break}if(!uno)continue;
    const va=(q,w,re,m,toc)=>{if(m.length&&toc&&w.length>1&&(q===N||g[C(a,q)]==='.')&&(w.length===2?DUE.has(w):w.length<10&&esiste(w)))out.push(m.map(x=>[...x]));if(q===N||w.length>8)return;const l=g[C(a,q)];if(l!=='.'){if(pf(w+l))va(q+1,w+l,re,m,true);return}
     const t=toc||vic(a,q),us=new Set();for(let i=0;i<re.length;i++){const x=re[i];if(us.has(x))continue;us.add(x);if(!pf(w+x)||!inc(a,q,x))continue;va(q+1,w+x,[...re.slice(0,i),...re.slice(i+1)],[...m,[C(a,q),x,0]],t)}};va(b,'',ra,[],false)}}
  return out};
const G=GAMES.tasselli=board({name:'Battaglia di parole',cat:'tavolo',mostra:['tavolo','cruci'],np:[2,3,4],cpuNp:3,N,LET,ALF,TAB,CEN,POT,giudica,sbagliate,mosse,diz,to:np=>np>2?[6,4,8]:[8,5,12],toTitle:'Quante mosse a testa?',toLabel:k=>k+' mosse a testa',info:'Incrocia le parole sul tabellone, sfrutta le caselle che moltiplicano e usa i poteri: furto, gelo, jolly e altri. Chi fa più punti vince.',
 start(o){const{z,...s}=base('tasselli',o),sac=mix(ALF.flatMap(l=>Array(Math.round(LET[l][0]*(o.np>2?1.6:1))).fill(l))),pw=mix([0,1,2,3,4,5]).slice(0,3);Object.assign(s,{pts:z(),g:'.'.repeat(N*N),jo:[],sac,ra:[],pw:s.names.map(()=>[...pw]),gel:0,fa:s.names.map(()=>0),pas:0,migl:s.names.map(()=>null),ev:null,fs:null});s.ra=s.names.map(()=>this.pesca(s,[]));return s},
 // Sette lettere, con almeno due vocali e due consonanti finche' si puo'
 pesca(s,l){l=[...l];const voc=x=>'aeiou'.includes(x);while(l.length<7&&s.sac.length){const v=l.filter(voc).length,c=l.length-v,man=7-l.length;let i=s.sac.length-1;if(2-v>=man&&v<2){const k=s.sac.findIndex(voc);if(k>=0)i=k}else if(2-c>=man&&c<2){const k=s.sac.findIndex(x=>!voc(x));if(k>=0)i=k}l.push(s.sac.splice(i,1)[0])}return l},
 passa(s,anc){const p=s.turn;if(!anc)s.fa[p]++;const fin=!s.sac.length&&!s.ra[p].length||s.pas>=s.np*2;if(fin||s.fa.every(x=>x>=s.to)){winOne(s,s.pts);const w=best(s.pts);s.fs={n:s.n,k:w<0?'bdpari':'bdvinta',p:w<0?null:w,v:Math.max(...s.pts),fin:1};return s}if(anc)return s;let q=p;do q=(q+1)%s.np;while(s.fa[q]>=s.to);s.turn=q;return s},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0),gelo=!!s.gel;s.n++;s.last=null;s.fs=null;s.ev=null;
  if(a.cambia){const l=a.cambia;if(!Array.isArray(l)||l.length>7||l.some(x=>!Number.isInteger(x)||x<0||x>=s.ra[p].length)||new Set(l).size!==l.length||l.length>s.sac.length)return null;const via=l.map(i=>s.ra[p][i]);s.ra[p]=this.pesca(s,s.ra[p].filter((_,i)=>!l.includes(i)));s.sac=mix([...s.sac,...via]);s.gel=0;s.pas++;s.ev={t:l.length?'cambia':'passa',p,n:l.length};return this.passa(s)}
  const m=a.m,b=Number.isInteger(a.b)?a.b:-1;if(!Array.isArray(m)||!m.length||m.length>8||m.some(x=>!Array.isArray(x)||!Number.isInteger(x[0])||x[0]<0||x[0]>=N*N||!LET[x[1]])||b>=0&&!s.pw[p].includes(b))return null;
  const re=[...s.ra[p]];let j=0;for(const[,l,jl]of m){if(jl){if(b!==1||j++)return null}else{const i=re.indexOf(l);if(i<0)return null;re.splice(i,1)}}
  const r=giudica(s.g,s.jo,m,gelo,b===5?3:0);if(r.err!==undefined||sbagliate(r).length)return null;let v=r.tot*(b===0?2:1);s.g=r.g;if(j)s.jo.push(m.find(x=>x[2])[0]);if(b>=0)s.pw[p].splice(s.pw[p].indexOf(b),1);
  const e={t:'parola',p,w:r.parole[0][0],alt:r.parole.slice(1).map(x=>x[0]),v,c:m.map(x=>x[0]),b};if(b===2){const q=s.names.map((_,i)=>i).filter(i=>i!==p).sort((x,y)=>s.pts[y]-s.pts[x])[0],k=Math.min(12,Math.max(0,s.pts[q]));s.pts[q]-=k;e.q=q;e.k=k;v+=k}
  const rg=m.filter(x=>TAB[x[0]]==='g').length;for(let i=0;i<rg;i++){const k=rnd(6);s.pw[p].push(k);(e.rg||=[]).push(k)}
  s.pts[p]+=v;s.ra[p]=this.pesca(s,re);s.gel=b===3?1:0;s.pas=0;s.ev=e;if(!s.migl[p]||v>s.migl[p][1])s.migl[p]=[e.w,v];s.fs=m.length>=7?{n:s.n,k:'bdsette',p,v:e.w}:v>=40?{n:s.n,k:'bdgrande',p,v:[e.w,v]}:null;return this.passa(s,b===4)},
 durata:s=>s.ev?.t==='parola'?500+s.ev.c.length*110:s.ev?300:0,ritardo(s){return this.durata(s)+(s.fs?.fin?900:100)},pausa(s){return this.durata(s)+(s.fs?2300:900)+rnd(900)},attesa:()=>150000,
 cpu(s,p){const gelo=!!s.gel,l=mosse(s.g,s.jo,s.ra[p],gelo).map(m=>({m,r:giudica(s.g,s.jo,m,gelo)})).filter(x=>x.r.tot&&!sbagliate(x.r).length).sort((a,b)=>b.r.tot-a.r.tot);if(!l.length){const n=Math.min(s.sac.length,s.ra[p].length);return{cambia:Array.from({length:n},(_,i)=>i)}}
  const k=DIFF===2?0:DIFF?Math.floor(l.length*(.02+Math.random()*.1)):Math.floor(l.length*(.25+Math.random()*.4)),x=l[Math.min(l.length-1,k)],u=s.pw[p].filter(b=>b!==1),man=s.to-s.fa[p];let b=-1;if(DIFF&&u.length){const d=Math.max(...s.pts.filter((_,i)=>i!==p));if(u.includes(0)&&(x.r.tot>=18||man<=u.length))b=0;else if(u.includes(5)&&x.m.length>=4)b=5;else if(u.includes(2)&&d>=12)b=2;else if(u.includes(4)&&rnd(2))b=4;else if(u.includes(3)&&rnd(2))b=3;if(b<0&&man<=u.length)b=u[0]}return{m:x.m,b}}});
}
