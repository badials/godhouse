// ---- Mulino, Muri e corridoi, Fuochi d'artificio, In silenzio, Sulla stessa onda. I disegni stanno in mente-viste.js
{
const chiudi=(s,w,f)=>{closeGame(s,w);s.last=null;s.fs={n:s.n,...f,fin:1}},{esce,pronti,inizio,coop,umani}=COOP,tutti=s=>s.names.map((_,i)=>i);

// ================= Mulino (filetto). 24 punti su tre quadrati; b[i]: null, 0 o 1
const PM=[[0,0],[3,0],[6,0],[1,1],[3,1],[5,1],[2,2],[3,2],[4,2],[0,3],[1,3],[2,3],[4,3],[5,3],[6,3],[2,4],[3,4],[4,4],[1,5],[3,5],[5,5],[0,6],[3,6],[6,6]],
 FILE=[[0,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[0,9,21],[3,10,18],[6,11,15],[1,4,7],[16,19,22],[8,12,17],[5,13,20],[2,14,23]],
 VM=PM.map((_,i)=>[...new Set(FILE.flatMap(l=>{const k=l.indexOf(i);return k<0?[]:k===1?[l[0],l[2]]:[l[1]]}))]),FI=PM.map((_,i)=>FILE.filter(l=>l.includes(i))),
 tris=(b,i)=>FI[i].some(l=>l.every(x=>b[x]===b[i])),
 togli=(b,q)=>{const l=[];for(let i=0;i<24;i++)if(b[i]===q)l.push(i);const f=l.filter(i=>!tris(b,i));return f.length?f:l},
 // Tutte le mosse complete: [da (-1 dalla mano), a, tolta (-1 nessuna)]
 mosseM=(b,m,p)=>{const r=[],mie=[],lib=[];for(let i=0;i<24;i++)if(b[i]===p)mie.push(i);else if(b[i]===null)lib.push(i);const prova=(f,t)=>{if(f>=0)b[f]=null;b[t]=p;if(tris(b,t))for(const x of togli(b,1-p))r.push([f,t,x]);else r.push([f,t,-1]);b[t]=null;if(f>=0)b[f]=p};
  if(m[p])for(const t of lib)prova(-1,t);else for(const f of mie)for(const t of mie.length===3?lib:VM[f])if(b[t]===null)prova(f,t);return r},
 valM=(b,m,p)=>{let v=0;for(const q of[0,1]){let k=m[q],mob=0;for(let i=0;i<24;i++)if(b[i]===q){k++;for(const x of VM[i])if(b[x]===null)mob++;mob+=VM[i].length*.3}for(const l of FILE){let a=0,o=0;for(const x of l)if(b[x]===q)a++;else if(b[x]!==null)o++;if(!o)v+=(q===p?1:-1)*(a===3?9:a===2?7:0)}v+=(q===p?1:-1)*(k*26+mob*1.300)}return v};
GAMES.mulino=board({name:'Mulino',cat:'tavolo',np:[2],open:true,games:true,PM,FILE,VM,to:()=>[1,3],info:'Il filetto dei nostri nonni: metti tre pedine in fila e ne togli una all\'altro. Chi resta con due perde.',
 start(o){const{z,...s}=base('mulino',o);return Object.assign(s,{tot:o.tot||z(),b:Array(24).fill(null),m:[9,9],to3:0,mossa:null,quiete:0,viste:[],fs:null})},
 // Dove puo' andare la pedina f
 vai:(s,f)=>s.b.filter(x=>x===s.b[f]).length===3&&!s.m[s.b[f]]?s.b.map((x,i)=>x===null?i:-1).filter(i=>i>=0):VM[f].filter(i=>s.b[i]===null),
 togliere:s=>s.to3?togli(s.b,1-s.turn):[],
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(a.resa){chiudi(s,1-p,{k:'resa',p});return s}if(s.turn!==p)return null;
  if(s.to3){if(!this.togliere(s).includes(a.x))return null;s.b[a.x]=null;s.to3=0;s.quiete=0;s.viste=[];s.mossa={x:a.x,p};return this.passa(s,p)}
  if(s.m[p]){if(s.b[a.t]!==null)return null;s.m[p]--;s.b[a.t]=p;s.mossa={t:a.t,p}}else{if(s.b[a.f]!==p||!this.vai(s,a.f).includes(a.t))return null;s.b[a.f]=null;s.b[a.t]=p;s.mossa={f:a.f,t:a.t,p};s.quiete++}
  if(tris(s.b,a.t)){s.to3=1;s.mossa.l=FI[a.t].filter(l=>l.every(x=>s.b[x]===p));s.fs={n:s.n,k:'mulfila',p};return s}return this.passa(s,p)},
 passa(s,p){const q=1-p;s.turn=q;const n=s.b.filter(x=>x===q).length;if(!s.m[q]&&(n<3||!mosseM(s.b,s.m,q).length)){chiudi(s,p,{k:'mulvince',p,v:n<3?'due':'bloc'});return s}
  if(!s.m[0]&&!s.m[1]){const k=s.b.map(x=>x===null?'-':x).join('')+q;s.viste.push(k);if(s.quiete>=60||s.viste.filter(x=>x===k).length>2)chiudi(s,-1,{k:'patta',v:s.quiete>=60?'30 mosse a testa senza un filetto':'Stessa posizione per tre volte'})}return s},
 cpu(s,p){if(s.to3&&this.pens&&this.pens.n===s.n)return{x:this.pens.x};if(s.to3){const l=this.togliere(s);return{x:l.map(x=>{const b=[...s.b];b[x]=null;return[valM(b,s.m,p),x]}).sort((a,b)=>b[0]-a[0])[0][1]}}
  const T=performance.now(),cerca=(b,m,q,d,A,B)=>{const l=mosseM(b,m,q);if(!l.length)return-9000-d;if(!d)return valM(b,m,q);l.sort((x,y)=>(y[2]>=0)-(x[2]>=0));for(const[f,t,x]of l){const mano=f<0;if(mano)m[q]--;else b[f]=null;b[t]=q;let v;if(x>=0){b[x]=null}
    let n=0;if(!m[1-q])for(let i=0;i<24;i++)if(b[i]===1-q)n++;v=!m[1-q]&&n<3?9000+d:-cerca(b,m,1-q,d-1,-B,-A);if(x>=0)b[x]=1-q;b[t]=null;if(mano)m[q]++;else b[f]=q;if(v>A)A=v;if(A>=B||performance.now()-T>(DIFF>1?1100:420))break}return A};
  const b=[...s.b],m=[...s.m],l=mix(mosseM(b,m,p));let best=l[0];const stanco=DIFF<2&&rnd(DIFF?9:2)===0;for(let d=1;d<=(stanco||!DIFF?1:DIFF>1?6:4)&&performance.now()-T<(DIFF>1?420:200);d++){let A=-1e9,k=null;for(const x of l){const[f,t,y]=x;if(f<0)m[p]--;else b[f]=null;b[t]=p;if(y>=0)b[y]=null;let n=0;if(!m[1-p])for(let i=0;i<24;i++)if(b[i]===1-p)n++;const v=!m[1-p]&&n<3?9999:-cerca(b,m,1-p,d-1,-1e9,-A);if(y>=0)b[y]=1-p;b[t]=null;if(f<0)m[p]++;else b[f]=p;if(v>A){A=v;k=x}if(performance.now()-T>(DIFF>1?1100:420))break}if(performance.now()-T>(DIFF>1?1100:420)&&d>1)break;if(k){best=k;l.sort((a,b)=>(b===k)-(a===k))}}
  this.pens=best[2]>=0?{n:s.n+1,x:best[2]}:null;return best[0]<0?{t:best[1]}:{f:best[0],t:best[1]}},
 ritardo:s=>s.fs?.fin?900:520,pausa:s=>s.to3?2300:1100});

// ================= Muri e corridoi. Tavolo 9x9; muri [verso, riga, colonna]: verso 0 orizzontale sotto la riga, 1 verticale a destra della colonna, lunghi due caselle
const blocca=m=>{const H=new Set(),V=new Set();for(const[o,r,c]of m)if(o){V.add(r*9+c);V.add(r*9+9+c)}else{H.add(r*9+c);H.add(r*9+c+1)}return{H,V}},
 va=(B,c,d)=>d===0?c>8&&!B.H.has(c-9)?c-9:-1:d===1?c%9<8&&!B.V.has(c)?c+1:-1:d===2?c<72&&!B.H.has(c)?c+9:-1:c%9&&!B.V.has(c-1)?c-1:-1,
 meta=p=>p?8:0,
 // Distanza dal traguardo, e la strada piu' corta
 lontano=(B,c,p,via)=>{const D=new Int8Array(81).fill(-1),da=new Int8Array(81),q=[c];D[c]=0;for(let i=0;i<q.length;i++){const x=q[i];if((x/9|0)===meta(p)){if(via){let y=x;while(y!==c){via.unshift(y);y=da[y]}}return D[x]}for(let d=0;d<4;d++){const y=va(B,x,d);if(y>=0&&D[y]<0){D[y]=D[x]+1;da[y]=x;q.push(y)}}}return-1},
 passi=(B,pos,p)=>{const a=pos[p],o=pos[1-p],r=[];for(let d=0;d<4;d++){const x=va(B,a,d);if(x<0)continue;if(x!==o){r.push(x);continue}const y=va(B,x,d);if(y>=0)r.push(y);else for(const e of[(d+1)%4,(d+3)%4]){const z=va(B,x,e);if(z>=0)r.push(z)}}return r},
 ci_sta=(m,[o,r,c])=>r>=0&&r<8&&c>=0&&c<8&&!m.some(([q,a,b])=>a===r&&b===c||q===o&&(o?b===c&&Math.abs(a-r)===1:a===r&&Math.abs(b-c)===1)),
 vale=(m,pos,w)=>{if(!ci_sta(m,w))return false;const B=blocca([...m,w]);return lontano(B,pos[0],0)>=0&&lontano(B,pos[1],1)>=0};
GAMES.muri=board({name:'Muri e corridoi',cat:'tavolo',np:[2],open:true,games:true,to:()=>[1,3],vale:(s,w)=>vale(s.m,s.pos,w),passi:s=>passi(blocca(s.m),s.pos,s.turn),info:'Attraversa il tavolo prima dell\'altro. A ogni turno fai un passo oppure piazzi un muro per allungargli la strada.',
 start(o){const{z,...s}=base('muri',o);return Object.assign(s,{tot:o.tot||z(),pos:[76,4],m:[],w:[10,10],mossa:null,fs:null})},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(a.resa){chiudi(s,1-p,{k:'resa',p});return s}if(s.turn!==p)return null;
  if(a.w){if(!s.w[p]||!Array.isArray(a.w)||!a.w.every(Number.isInteger)||!vale(s.m,s.pos,a.w))return null;s.w[p]--;s.m.push([+!!a.w[0],a.w[1],a.w[2],p]);s.mossa={w:1,p}}
  else{if(!this.passi(s).includes(a.c))return null;s.mossa={f:s.pos[p],t:a.c,p};s.pos[p]=a.c;if((a.c/9|0)===meta(p)){chiudi(s,p,{k:'murivince',p,v:s.w[p]});return s}}
  s.turn=1-p;s.giri=(s.giri||0)+1;if(s.giri>=240)chiudi(s,-1,{k:'patta',v:'Partita troppo lunga'});return s},
 cpu(s,p){const q=1-p,val=(m,pos,w)=>{const B=blocca(m),a=lontano(B,pos[p],p),b=lontano(B,pos[q],q);return b-a+(w[p]-w[q])*.28},B=blocca(s.m),io=lontano(B,s.pos[p],p),lui=lontano(B,s.pos[q],q),mu=[];
  // Muri che hanno senso: sulle strade piu' corte dell'avversario e accanto a quelli gia' messi
  const vicini=(m,pos,chi)=>{const S=new Set(),B=blocca(m),v=[];lontano(B,pos[1-chi],1-chi,v);let c=pos[1-chi];for(const n of v.slice(0,7)){const d=n-c,A=Math.min(c,n),r=A/9|0,k=A%9;if(Math.abs(d)===9){S.add([0,r,k].join());S.add([0,r,k-1].join())}else{S.add([1,r,k].join());S.add([1,r-1,k].join())}c=n}return[...S].map(x=>x.split(',').map(Number)).filter(w=>vale(m,pos,w))};
  const sue=(m,pos,w)=>{let b=1e9;const B=blocca(m);for(const c of passi(B,pos,q)){if((c/9|0)===meta(q))return-500;const P=[...pos];P[q]=c;b=Math.min(b,val(m,P,w))}if(w[q])for(const x of vicini(m,pos,q)){const W=[...w];W[q]--;b=Math.min(b,val([...m,x],pos,W))}return b};
  const l=[];for(const c of passi(B,s.pos,p)){if((c/9|0)===meta(p))return{c};const P=[...s.pos];P[p]=c;l.push([sue(s.m,P,s.w)+.12*(lontano(B,c,p)<io),{c}])}if(s.w[p])for(const x of vicini(s.m,s.pos,p)){const W=[...s.w];W[p]--;l.push([sue([...s.m,x],s.pos,W)-(s.giri<4?.8:0),{w:x}])}
  l.sort((a,b)=>b[0]-a[0]);const buone=l.filter(x=>x[0]>l[0][0]-(DIFF>1?.02:DIFF?rnd(6)?.05:1.100:rnd(3)?1.100:3));return pickOne(buone)[1]},
 ritardo:s=>s.fs?.fin?750:300,pausa:()=>1200});

// ================= Fuochi d'artificio. Carta c: colore c/5, numero dai tagli 1,1,1,2,2,3,3,4,4,5
const TAG=[1,1,1,2,2,3,3,4,4,5],FC=c=>c/10|0,FN=c=>TAG[c%10],QUANTE=[0,3,2,2,2,1];
GAMES.fuochi=coop({name:'Fuochi d\'artificio',cat:'tavolo',cpuNp:2,FC,FN,QUANTE,COL:['rosso','giallo','verde','blu','viola'],lun:[15,18,21],lunTitle:'Quanti punti per vincere?',lunBtn:k=>k+' punti',lunLabel:k=>'Servono '+k+' punti',info:'Vedi le carte degli altri ma non le tue. Datevi indizi e accendete i cinque fuochi in ordine, dall\'1 al 5.',
 start(o){const s=inizio('fuochi',o,{lun:[15,18,21].includes(+o.lun)?+o.lun:15,passo:'gioca',ok:null}),k=s.np>3?4:5;s.turn=s.first%s.np;s.mz=mix([...Array(50).keys()]);s.mano=s.names.map(()=>s.mz.splice(0,k).map(c=>this.nuova(c)));s.f=[0,0,0,0,0];s.sc=[];s.ind=8;s.err=0;s.resta=null;return s},
 // c: carta; C e N: colori e numeri ancora possibili per chi la tiene; h: ha ricevuto un indizio; v: quando
 nuova:c=>({c,C:31,N:62,h:0}),
 who:s=>s.phase==='play'?[s.turn]:[],punti:s=>s.f.reduce((a,b)=>a+b,0),
 fine(s){const v=this.punti(s);return esce(s,v>=s.lun?1:0,v>=s.lun?'fuvinta':'fupersa',{v})},
 play(s0,p,a){if(s0.phase!=='play'||!a||s0.turn!==p)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(a.i){const[q,t,v]=a.i;if(!s.ind||q===p||!s.mano[q])return null;const hit=x=>t==='c'?FC(x.c)===v:FN(x.c)===v;if(t!=='c'&&t!=='n'||!s.mano[q].some(hit))return null;s.ind--;s.ev={t:'ind',p,q,k:t,v,l:[]};s.mano[q].forEach((x,i)=>{const b=t==='c'?1<<v:1<<v,k=t==='c'?'C':'N';if(hit(x)){x[k]=b;x.h=1;x.t=s.n;s.ev.l.push(i)}else x[k]&=~b})}
  else{const g=a.g!==undefined,i=g?a.g:a.s,x=s.mano[p][i];if(!x)return null;const c=FC(x.c),n=FN(x.c);if(!g&&s.ind>=8)return null;s.mano[p].splice(i,1);s.ev={t:g?'gioca':'scarta',p,i,c:x.c,ok:1};
   if(g){if(s.f[c]===n-1){s.f[c]=n;if(n===5){s.ind=Math.min(8,s.ind+1);s.fs={n:s.n,k:'fucolore',p,v:this.COL[c]}}}else{s.err++;s.sc.push(x.c);s.ev.ok=0}}else{s.sc.push(x.c);s.ind++}
   if(s.mz.length)s.mano[p].push(this.nuova(s.mz.pop()));if(s.err>=3){return esce(s,0,'fupersa',{v:this.punti(s),e:1})}if(this.punti(s)===25)return this.fine(s)}
  if(s.resta===null){if(!s.mz.length)s.resta=s.np}else if(--s.resta<=0)return this.fine(s);
  s.turn=(p+1)%s.np;return s},
 // Quali carte puo' essere questa, viste le carte scoperte
 forse(s,p,x){const v=Array(50).fill(0).map(()=>0),r=[],vis={};const conta=c=>{const k=FC(c)*10+FN(c);vis[k]=(vis[k]||0)+1};s.sc.forEach(conta);s.f.forEach((n,c)=>{for(let i=1;i<=n;i++)vis[c*10+i]=(vis[c*10+i]||0)+1});s.mano.forEach((m,q)=>{if(q!==p)m.forEach(y=>conta(y.c))});for(let c=0;c<5;c++)if(x.C>>c&1)for(let n=1;n<6;n++)if(x.N>>n&1&&(vis[c*10+n]||0)<QUANTE[n])r.push([c,n,QUANTE[n]-(vis[c*10+n]||0)]);return r},
 morta:(s,c,n)=>{if(s.f[c]>=n)return true;for(let i=s.f[c]+1;i<n;i++)if(s.sc.filter(x=>FC(x)===c&&FN(x)===i).length>=QUANTE[i])return true;return false},
 cpu(s,p){const io=s.mano[p],P=io.map(x=>{const l=this.forse(s,p,x),t=l.reduce((a,y)=>a+y[2],0)||1;return{g:l.reduce((a,[c,n,k])=>a+(s.f[c]===n-1?k:0),0)/t,m:l.every(([c,n])=>this.morta(s,c,n)),l}}),
  sicura=P.map((x,i)=>[x.g,i]).filter(x=>x[0]>.99).sort((a,b)=>Math.min(...P[a[1]].l.map(y=>y[1]))-Math.min(...P[b[1]].l.map(y=>y[1])));if(sicura.length)return{g:sicura[0][1]};
  // Una carta appena indicata di solito e' da giocare: si rischia se gli errori lo permettono
  const fresca=P.map((x,i)=>[x.g,i]).filter(([g,i])=>io[i].h&&io[i].t>=s.n-s.np*2&&g>(s.err?.62:.42)).sort((a,b)=>b[0]-a[0]);if(s.err<2&&fresca.length)return{g:fresca[0][1]};
  const morte=P.findIndex(x=>x.m);
  if(s.ind){let best=null;for(let d=1;d<s.np;d++){const q=(p+d)%s.np;s.mano[q].forEach((x,i)=>{const c=FC(x.c),n=FN(x.c);if(s.f[c]!==n-1)return;const lui=y=>{const l=this.forse(s,q,y);return l.length&&l.every(([a,b])=>s.f[a]===b-1)};if(lui(x))return;for(const[k,v]of[['c',c],['n',n]]){const y={...x,[k==='c'?'C':'N']:1<<v},l=this.forse(s,q,y),t=l.reduce((a,z)=>a+z[2],0)||1,g=l.reduce((a,[A,B,K])=>a+(s.f[A]===B-1?K:0),0)/t;let male=0;s.mano[q].forEach((z,j)=>{if(j!==i&&(k==='c'?FC(z.c)===v:FN(z.c)===v)&&s.f[FC(z.c)]!==FN(z.c)-1)male+=k==='c'?.35:.5});if(k==='c'&&x.C===1<<v||k==='n'&&x.N===1<<v)continue;const val=g*3-male-d*.2+(n<3?.3:0);if(!best||val>best[0])best=[val,{i:[q,k,v]}]}})
    // Il prossimo sta per buttare una carta unica: si avvisa
    if(d===1&&s.ind<8){const m=s.mano[q],j=m.findIndex(y=>!y.h);if(j>=0){const c=FC(m[j].c),n=FN(m[j].c),ultima=!this.morta(s,c,n)&&QUANTE[n]-s.sc.filter(y=>FC(y)===c&&FN(y)===n).length===1;if(ultima&&(!best||best[0]<1.500))best=[1.500,{i:[q,'n',n]}]}}}
   if(best&&(best[0]>.6||s.ind>=8))return best[1];if(s.ind>=7){const q=(p+1)%s.np,m=s.mano[q],x=m.find(y=>!y.h)||m[0];if(x)return{i:[q,'n',FN(x.c)]}}}
  if(s.ind<8){if(morte>=0)return{s:morte};const v=io.map((x,i)=>[(x.h?4:0)+P[i].l.reduce((a,[c,n,k])=>a+(this.morta(s,c,n)?0:QUANTE[n]-s.sc.filter(y=>FC(y)===c&&FN(y)===n).length===1?3*k:k),0)/(P[i].l.reduce((a,y)=>a+y[2],0)||1)+i*.12,i]).sort((a,b)=>a[0]-b[0]);return{s:v[0][1]}}
  const g=P.map((x,i)=>[x.g,i]).sort((a,b)=>b[0]-a[0])[0];return{g:g[1]}},
 ritardo:s=>s.fs?.fin?1300:900,pausa:s=>2600+(s.fs?1800:0)});

// ================= In silenzio. Si giocano i numeri in ordine senza dirsi niente. passo: pronti (prima di ogni livello), gioca
GAMES.silenzio=coop({name:'In silenzio',cat:'gruppo',cpuNp:3,lun:[5,8,12],lunTitle:'Quanti livelli?',lunBtn:k=>k+' livelli',lunLabel:k=>k+' livelli',info:'Numeri da 1 a 100 da mettere in ordine, tutti insieme e senza dirsi niente. Bisogna sentire il momento giusto.',
 start(o){const s=inizio('silenzio',o,{lun:[5,8,12].includes(+o.lun)?+o.lun:8,lv:1,ste:1,ult:0,pila:[],voto:null,err:null});s.vite=Math.max(3,s.np);return this.dai(s)},
 dai(s){const m=mix(Array.from({length:100},(_,i)=>i+1));s.mano=s.names.map(()=>m.splice(0,Math.min(s.lv,s.np>3?9:12)).sort((a,b)=>a-b));s.ult=0;s.pila=[];s.voto=null;s.passo='pronti';s.ok=s.names.map((_,p)=>+!!s.bots[p]);return s},
 // I computer in fila dal numero piu' basso, cosi' muove quello giusto
 who:s=>s.phase!=='play'?[]:s.passo==='pronti'?umani(s).filter(p=>!s.ok[p]):[...umani(s),...tutti(s).filter(p=>s.bots[p]&&s.mano[p].length).sort((a,b)=>s.mano[a][0]-s.mano[b][0]).slice(0,1)],
 avanti(s){if(s.mano.some(m=>m.length))return s;if(s.lv>=s.lun)return esce(s,1,'sivinta',{v:s.vite});const pr=s.lv%3===0?'vita':s.lv%3===2?'stella':null;if(pr==='vita')s.vite++;if(pr==='stella')s.ste++;s.lv++;s.fs={n:s.n,k:'silivello',p:null,v:s.lv,w:pr};return this.dai(s)},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.err=null;if(s.passo==='pronti')return pronti(s,p,a,()=>{});
  if(a.stella!==undefined){// Tutti d'accordo: ognuno scopre la sua piu' bassa
   if(!s.ste)return null;if(!a.stella){if(!s.voto)return null;s.voto=null;s.ev={t:'no',p};return s}s.voto=s.voto||s.names.map((_,q)=>+!!s.bots[q]);if(s.voto[p])return null;s.voto[p]=1;s.ev={t:'voto',p};if(!s.voto.every(Boolean))return s;s.ste--;s.voto=null;s.ev={t:'stella',l:[]};s.mano.forEach((m,q)=>{if(m.length)s.ev.l.push([q,m.shift()])});return this.avanti(s)}
  const v=s.mano[p][0];if(a.g===undefined||a.g!==v)return null;s.mano[p].shift();s.ult=v;s.pila.push([v,p]);s.voto=null;s.ev={t:'gioca',p,v};const giu=[];s.mano.forEach((m,q)=>{while(m.length&&m[0]<v)giu.push([q,m.shift()])});
  if(giu.length){s.vite--;s.err=giu;s.fs={n:s.n,k:'sierrore',p,v:giu.map(x=>x[1]).sort((a,b)=>a-b).join(', ')};if(!s.vite)return esce(s,0,'sipersa',{v:s.lv})}return this.avanti(s)},
 // Aspetta quanto e' distante il suo numero, con un po' di incertezza
 pausa(s){if(s.passo==='pronti')return 900;const b=tutti(s).filter(p=>s.bots[p]&&s.mano[p].length).map(p=>s.mano[p][0]);if(!b.length)return 9e5;const d=Math.min(...b)-s.ult,soli=umani(s).every(p=>!s.mano[p].length);return soli?700:Math.max(900,d*(560+rnd(180))+rnd(700))+(s.fs?2300:0)},
 cpu:(s,p)=>s.passo==='pronti'?{ok:1}:{g:s.mano[p][0]},ritardo:()=>500});

// ================= Sulla stessa onda. Uno vede il bersaglio (0-100) e da' un indizio, gli altri spostano la lancetta
// Ogni riga: estremo sinistro | destro | indizi pronti per il computer con la posizione
const SPE=`Freddo|Caldo|ghiacciolo 4;frigorifero 14;cantina 30;primavera 52;termosifone 72;spiaggia ad agosto 85;forno acceso 97
Economico|Costoso|caffè al bar 8;pizza d'asporto 24;scarpe da ginnastica 42;telefono nuovo 66;automobile 82;yacht 98
Lento|Veloce|lumaca 3;passeggiata 22;bicicletta 42;autobus 55;treno 78;razzo 99
Leggero|Pesante|piuma 2;mela 16;zaino di scuola 42;valigia piena 58;frigorifero 80;elefante 97
Piccolo|Grande|formica 4;topo 15;gatto 32;mucca 68;elefante 86;balena 98
Dolce|Salato|miele 4;anguria 20;pane 50;pizza 68;patatine 86;acqua di mare 98
Facile|Difficile|respirare 2;fare un panino 13;andare in bicicletta 32;parcheggiare in salita 55;suonare il violino 82;andare sulla luna 98
Silenzioso|Rumoroso|neve che cade 3;biblioteca 12;ristorante pieno 62;traffico 74;concerto rock 93;esplosione 99
Brutto da mangiare|Buonissimo|cartone 3;cavolo bollito 26;insalata 46;pasta al pomodoro 74;lasagne della nonna 95
Vecchio|Nuovo|piramidi 2;castello 13;giradischi 35;videocassetta 45;computer portatile 78;appena uscito 98
Morbido|Duro|nuvola 2;cuscino 9;pane fresco 24;pallone 48;legno 78;diamante 99
Inutile|Utile|ombrello bucato 7;soprammobile 26;cravatta 40;cacciavite 77;telefono 90;acqua 99
Triste|Allegro|funerale 2;pioggia di lunedì 22;domenica sera 36;gelato 72;festa a sorpresa 90;ultimo giorno di scuola 95
Rilassante|Stressante|massaggio 3;amaca 7;leggere un libro 20;fare la spesa 52;trasloco 88;esame 92
Per bambini|Per adulti|ciuccio 2;altalena 10;cartoni animati 22;pizza 48;lavoro 82;mutuo 98
Si mangia subito|Ci vuole una vita|banana 3;panino 14;pasta 38;lasagne 65;ragù 82;vino invecchiato 97
Raro|Comune|unicorno 1;quadrifoglio 12;eclissi 8;arcobaleno 38;gatto nero 62;piccione 95
Innocuo|Pericoloso|coniglio 4;piccione 13;ape 42;coltello 64;squalo 87;vulcano 95
Asciutto|Bagnato|deserto 2;biscotto 14;asciugamano usato 48;erba al mattino 60;pioggia 86;mare 99
Da soli|In compagnia|dormire 18;leggere 10;cinema 58;cena 74;calcetto 90;matrimonio 97
Poco famoso|Famosissimo|il mio vicino 4;sindaco di paese 26;attore di teatro 45;calciatore 78;Leonardo da Vinci 97
Mattina|Notte|caffellatte 6;scuola 18;pranzo 42;merenda 56;cena 73;discoteca 95
Inverno|Estate|pupazzo di neve 3;cioccolata calda 14;castagne 28;margherite 58;gelato 84;ombrellone 97
Naturale|Artificiale|bosco 3;miele 14;pane 38;giardino 27;città 82;robot 98
Elegante|Sportivo|smoking 2;tacchi 9;camicia 26;jeans 55;felpa 78;tuta 95
Puzza|Profuma|calzini usati 5;gorgonzola 18;benzina 30;acqua 50;pane caldo 82;rose 95
Corto|Lungo|starnuto 3;canzone 22;partita di calcio 52;film lungo 65;estate 82;storia del mondo 99
Noioso|Divertente|fila alle poste 4;riunione 11;telegiornale 34;gita 70;luna park 94
Stretto|Largo|ago 2;corridoio 22;porta 32;strada 66;autostrada 82;oceano 99
Rotondo|Appuntito|pallone 2;arancia 6;uovo 18;matita 82;ago 98;forchetta 85
Segreto|Lo sanno tutti|password 2;regalo di compleanno 18;voto a scuola 44;pettegolezzo 65;il sole è caldo 98
Serve la forza|Serve la testa|sollevare pesi 3;trasloco 12;tennis 40;cucinare 58;scacchi 96
Sano|Malsano|broccoli 3;mela 7;pasta 42;pizza 62;patatine fritte 86;sigaretta 98
Terra|Cielo|talpa 3;fiore 14;albero 34;grattacielo 58;aquila 82;stella 99
Pulito|Sporco|sala operatoria 2;piatto lavato 9;scrivania 42;scarpe dopo la pioggia 78;discarica 98
Roba da pigri|Roba da sportivi|divano 3;ascensore 13;passeggiata 45;scale a piedi 62;corsa 86;maratona 99
Romantico|Per niente romantico|cena a lume di candela 3;tramonto al Passetto 6;mazzo di fiori 8;cinema 28;supermercato 78;dentista 95
Si trova in casa|Non si trova in casa|cucchiaio 3;televisore 10;chitarra 42;tenda da campeggio 52;tigre 97
Antipatico|Simpatico|zanzara 4;vigile che fa la multa 18;prof severo 26;vicino di casa 50;cucciolo 93;nonno 90
Bianco|Nero|neve 2;latte 5;nebbia 26;elefante 50;asfalto 78;carbone 98`.split('\n').map(r=>{const[a,b,l]=r.split('|');return{a,b,l:l.split(';').map(x=>{const k=x.lastIndexOf(' ');return[x.slice(0,k),+x.slice(k+1)]})}});
const punteggio=d=>d<=4?4:d<=9?3:d<=15?2:0;
GAMES.onda=coop({name:'Sulla stessa onda',cat:'gruppo',cpuNp:2,SPE,punteggio,lun:[5,8,12],lunTitle:'Quanti giri?',lunBtn:k=>k+' giri',lunLabel:k=>k+' giri',META:k=>Math.round(k*2.200),info:'Uno solo vede il bersaglio tra due estremi, per esempio freddo e caldo, e dà un indizio. Gli altri spostano la lancetta.',
 start(o){const s=inizio('onda',o,{lun:[5,8,12].includes(+o.lun)?+o.lun:8,ok:null,giro:0,tot1:0,usati:[],sto:[]});s.chi=umani(s).length<2&&s.bots.some(Boolean)?s.bots.findIndex(Boolean):s.first%s.np;s.fisso=+(umani(s).length<2);return this.tema(s,1)},
 tema(s,camb){let k;do k=rnd(SPE.length);while(s.usati.includes(k)&&s.usati.length<SPE.length-2);s.usati.push(k);s.k=k;s.v=50;s.fermi=s.names.map(()=>0);s.passo='indizio';s.camb=camb;const l=pickOne(SPE[k].l);s.ber=s.bots[s.chi]?Math.max(3,Math.min(97,l[1]+rnd(7)-3)):4+rnd(93);s.ind=null;return s},
 cerca:s=>umani(s).filter(p=>p!==s.chi),
 who(s){if(s.phase!=='play')return[];if(s.passo==='indizio')return[s.chi];if(s.passo==='visto')return umani(s).filter(p=>!s.fermi[p]);const l=this.cerca(s);return l.length?l:tutti(s).filter(p=>p!==s.chi).slice(0,1)},
 play(s0,p,a){if(s0.phase!=='play'||!a||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.ev=null;
  if(s.passo==='indizio'){if(a.cambia){if(!s.camb)return null;return this.tema(s,0)}const t=typeof a.i==='string'?a.i.trim().slice(0,40):'';if(!t||/\d/.test(t))return null;s.ind=t;s.passo='punta';s.ev={t:'ind',p};return s}
  if(s.passo==='punta'){if(a.v!==undefined){if(!(a.v>=0&&a.v<=100))return null;s.v=Math.round(a.v);s.fermi=s.names.map(()=>0);s.ev={t:'muove',p};return s}if(a.f!==1||s.fermi[p])return null;s.fermi[p]=1;s.ev={t:'fermo',p};if(this.cerca(s).some(q=>!s.fermi[q]))return s;
   const d=Math.abs(s.v-s.ber),x=punteggio(d);s.tot1+=x;s.sto.push([s.k,s.ind,x]);s.giro++;s.fermi=s.names.map(()=>0);s.ev={t:'visto',v:x};if(s.giro>=s.lun){const v=s.tot1,ok=v>=this.META(s.lun);return esce(s,ok?1:0,ok?'onvinta':'onpersa',{v,w:this.META(s.lun)})}s.passo='visto';if(x===4)s.fs={n:s.n,k:'oncentro',p:null};return s}
  if(a.ok!==1)return null;s.fermi[p]=1;if(umani(s).some(q=>!s.fermi[q]))return s;if(!s.fisso)s.chi=(s.chi+1)%s.np;return this.tema(s,1)},
 cpu(s,p){return s.passo==='indizio'?{i:[...SPE[s.k].l].sort((a,b)=>Math.abs(a[1]-s.ber)-Math.abs(b[1]-s.ber))[0][0]}:s.passo==='punta'?Math.abs(s.v-s.ber)>9?{v:Math.max(0,Math.min(100,s.ber+rnd(19)-9))}:s.fermi[p]?null:{f:1}:{ok:1}},
 pausa:()=>1800,ritardo:s=>s.fs?.k==='oncentro'||s.fs?.fin?2000:0});
}
