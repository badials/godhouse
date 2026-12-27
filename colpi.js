// ---- Rapina al museo, Astronave in avaria, Torre in equilibrio. I disegni stanno in colpi-viste.js
{
const{esce,pronti,inizio,scaduto,coop,umani,dedalo,passo,strada}=COOP,tutti=s=>s.names.map((_,i)=>i),lim=(x,a,b)=>x<a?a:x>b?b:x,r3=x=>Math.round(x*1000)/1000,ga=()=>(Math.random()+Math.random()+Math.random()-1.500)/1.500;

// ================= Rapina al museo. Le guardie girano a orologio: dove sono dipende solo dall'ora, cosi' non serve mandare niente
const MW=9,MH=11,PG=640,PL=150,LUCE=7000,SEDE=(MH-1)*MW+4,gradi=(m,c)=>[0,1,2,3].filter(d=>passo(m,MW,MH,c,d)>=0);
GAMES.rapina=coop({name:'Rapina al museo',cat:'azione',cpuNp:3,MW,MH,PG,PL,SEDE,passoM:(m,c,d)=>passo(m,MW,MH,c,d),lun:[3,4,6],lunTitle:'Quante opere rubate?',lunBtn:k=>k+' opere',lunLabel:k=>k+' opere da rubare',info:'Uno guarda le telecamere e vede tutto, gli altri si muovono al buio. Parlatevi a voce: guardie da evitare, laser da spegnere.',
 start(o){const s=inizio('rapina',o,{lun:[3,4,6].includes(+o.lun)?+o.lun:4,all:0,max:3,fine:0,las:null});s.capo=s.bots.some(Boolean)&&umani(s).length===1?s.bots.findIndex(Boolean):s.first%s.np;const D=a=>{const d=Array(MW*MH).fill(-1),q=[a];d[a]=0;for(const c of q)for(let k=0;k<4;k++){const e=passo(s.m,MW,MH,c,k);if(e>=0&&d[e]<0){d[e]=d[c]+1;q.push(e)}}return d};
  s.max=2+Math.max(1,s.np-1);s.m=dedalo(MW,MH,.42);const d=D(SEDE),l=d.map((_,i)=>i).sort((a,b)=>d[b]-d[a]);s.usc=pickOne(l.filter(c=>c<MW*2&&d[c]>7).concat(l[0]));
  const lon=mix(l.filter(c=>d[c]>4&&c!==s.usc)),op=[];for(const c of lon){if(op.length>=s.lun)break;if(op.every(x=>Math.abs(x%MW-c%MW)+Math.abs((x/MW|0)-(c/MW|0))>2)&&gradi(s.m,c).length<3)op.push(c)}for(const c of lon){if(op.length>=s.lun)break;if(!op.includes(c))op.push(c)}s.op=op;s.pre=op.map(()=>-1);
  s.lc=[];const cor=mix(l.filter(c=>gradi(s.m,c).length===2&&d[c]>2&&c!==s.usc&&!op.includes(c)));for(const c of cor){if(s.lc.length>=6)break;if(s.lc.every(x=>Math.abs(x[0]%MW-c%MW)+Math.abs((x[0]/MW|0)-(c/MW|0))>1))s.lc.push([c,s.lc.length%3])}
  s.g=[];const ng={3:2,4:2,6:3}[s.lun];for(let t=0;t<900&&s.g.length<ng;t++){const a=pickOne(l),b=pickOne(l),r=strada(s.m,MW,MH,a,b);if(!r||r.length<6||r.length>13)continue;const p=[a];for(const k of r)p.push(passo(s.m,MW,MH,p.at(-1),k));if(p.some(c=>d[c]<3||s.g.some(g=>g.p.includes(c)))&&t<700||p.some(c=>d[c]<2))continue;s.g.push({p,o:rnd(40)})}
  s.pos=s.names.map(()=>SEDE);s.mv=s.names.map(()=>null);s.imm=s.names.map(()=>0);return s},
 ladri:s=>tutti(s).filter(p=>p!==s.capo),
 // Dove sta la guardia g al tempo t, verso dove guarda, e le caselle che vede
 guardia(s,g,t){const n=g.p.length-1,k=Math.max(0,t-s.ini)/PG+g.o,i=Math.floor(k)%(2*n),f=k-Math.floor(k),a=i<n?i:2*n-i,b=i<n?i+1:2*n-i-1,A=g.p[a],B=g.p[b],d=B===A+1?1:B===A-1?3:B>A?2:0;return{a:A,b:B,f,d}},
 vista(s,g,t){const q=this.guardia(s,g,t),c=q.f<.5?q.a:q.b,l=[c];let x=c;for(let i=0;i<3;i++){x=passo(s.m,MW,MH,x,q.d);if(x<0||s.lc.some(y=>y[0]===x)&&!this.spento(s,x,t))break;l.push(x)}return l},
 spento:(s,c,t)=>{const x=s.lc.find(y=>y[0]===c);return!x||!!s.las&&s.las.k===x[1]&&t<s.las.t},
 // La casella in cui si trova p al tempo t, passo dopo passo
 qui(s,p,t){const m=s.mv[p];if(!m)return[s.pos[p],s.pos[p],0];const k=Math.max(0,t-m.t0)/PL,i=k|0;return i>=m.p.length-1?[s.pos[p],s.pos[p],0]:[m.p[i],m.p[i+1],k-i]},
 visto(s,p,t){if(t<s.imm[p])return false;const[a,b,f]=this.qui(s,p,t),c=f<.5?a:b;return c!==SEDE&&s.g.some(g=>this.vista(s,g,t).includes(c))},
 // Si corre fino al primo incrocio, opera, uscita o laser acceso
 corsa(s,c,d,t){const p=[c];let x=c;for(let i=0;i<14;i++){const e=passo(s.m,MW,MH,x,d);if(e<0||!this.spento(s,e,t))break;p.push(e);x=e;const g=gradi(s.m,e);if(g.length!==2||!g.includes(d)||e===s.usc||s.op.some((o,j)=>o===e&&s.pre[j]<0))break}return p},
 manca:s=>s.pre.filter(x=>x<0).length,
 who:s=>s.phase!=='play'?[]:s.passo==='pronti'?umani(s).filter(p=>!s.ok[p]):tutti(s),
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0),t=Date.now();s.n++;s.last=null;s.fs=null;if(s.passo==='pronti')return pronti(s,p,a,s=>{s.fine=t+{3:210,4:270,6:360}[s.lun]*1000;s.imm=s.imm.map(()=>t+2500)});
  if(a.tempo)return scaduto(s)?esce(s,0,'ratempo'):null;
  if(a.l!==undefined){if(p!==s.capo||![0,1,2].includes(a.l)||s.las&&t<s.las.t-LUCE+2500)return null;s.las={k:a.l,t:t+LUCE};s.ev={t:'laser',k:a.l};return s}
  if(a.preso!==undefined){const q=a.preso;if(q===s.capo||!(q>=0&&q<s.np)||q!==p&&!s.bots[q]||t<s.imm[q]-400)return null;s.all++;s.mv[q]=null;s.pos[q]=SEDE;s.imm[q]=t+3000;s.ev={t:'preso',p:q};if(s.all>=s.max)return esce(s,0,'rapresi');s.fs={n:s.n,k:'raallarme',p:q,v:s.max-s.all};return s}
  if(a.d===undefined||p===s.capo||!(a.d>=0&&a.d<4))return null;const m=s.mv[p];if(m&&t<m.t0+(m.p.length-1)*PL-180)return null;const r=this.corsa(s,s.pos[p],a.d,t);if(r.length<2)return null;s.mv[p]={p:r,t0:t};s.pos[p]=r.at(-1);s.ev={t:'corre',p};
  const o=s.op.findIndex((c,j)=>c===s.pos[p]&&s.pre[j]<0);if(o>=0){s.pre[o]=p;s.pts[p]++;s.ev={t:'opera',p,o};if(!this.manca(s))s.fs={n:s.n,k:'ratutte',p}}
  if(!this.manca(s)&&this.ladri(s).every(q=>s.pos[q]===s.usc))return esce(s,1,'ravinta',{v:Math.max(0,Math.round((s.fine-t)/1000))});return s},
 cpu(s,p){if(s.passo==='pronti')return{ok:1};const t=Date.now();if(p===s.capo){// spegne il laser che un ladro ha davanti
   if(s.las&&t<s.las.t-LUCE+4000)return null;for(const q of this.ladri(s))for(let d=0;d<4;d++){const e=passo(s.m,MW,MH,s.pos[q],d);const x=e>=0&&s.lc.find(y=>y[0]===e);if(x&&!this.spento(s,e,t+1500))return{l:x[1]}}return null}
  const m=s.mv[p];if(m&&t<m.t0+(m.p.length-1)*PL)return null;const mete=this.manca(s)?s.op.filter((c,j)=>s.pre[j]<0):[s.usc];if(mete.includes(s.pos[p])&&!this.manca(s))return null;let b=null;for(const c of mete){const r=strada(s.m,MW,MH,s.pos[p],c);if(r&&(!b||r.length<b.length))b=r}if(!b||!b.length)return null;
  const salva=d=>{const r=this.corsa(s,s.pos[p],d,t);return r.length>1&&r.every((c,i)=>[0,300,700].every(k=>!s.g.some(g=>this.vista(s,g,t+i*PL+k).includes(c))))&&[1100,1700].every(k=>!s.g.some(g=>this.vista(s,g,t+r.length*PL+k-400).includes(r.at(-1))))};if(salva(b[0]))return{d:b[0]};
  if(s.g.some(g=>[400,900,1400].some(k=>this.vista(s,g,t+k).includes(s.pos[p])))){const l=[0,1,2,3].filter(salva);if(l.length)return{d:pickOne(l)}}return null},
 pausa:()=>450+rnd(350),ritardo:()=>250});

// ================= Astronave in avaria. Ognuno ha i suoi comandi e legge ordini che spesso servono agli altri
const N1='Turbo-frullatore|Scaldabagno quantico|Radar del Conero|Pompa del brodetto|Bussola del Passetto|Moscioli al plasma|Leva del caffè|Ventola stellare|Gravità portatile|Antenna storta|Tostapane cosmico|Freno a mano|Campanello d\'allarme|Cassetto dei calzini|Autopilota pigro|Scudo di stagnola|Lavastoviglie laser|Tergicristallo lunare|Generatore di scuse|Tubo misterioso|Motore di scorta|Asciugacapelli ionico|Clacson galattico|Rubinetto spaziale|Condizionatore solare|Bidone gravitazionale|Specchietto retrovisore|Sirena del porto|Frullino al neutrone|Telecomando della TV|Ancora magnetica|Citofono alieno|Valvola del vapore|Bottone rosso|Bottone blu|Cannocchiale|Stufa atomica|Serranda del garage|Orologio a cucù|Vasca di raffreddamento|Dado gigante|Macchina del fumo|Portacenere orbitale|Girarrosto stellare|Tasto da non toccare|Grondaia interstellare|Pentola a pressione|Trombone di emergenza'.split('|'),
 TA=['lev','man','pul','let'],LET=['A','B','C','D'];
GAMES.astro=coop({name:'Astronave in avaria',cat:'azione',cpuNp:2,LET,lun:[3,5,8],lunTitle:'Quanti settori da superare?',lunBtn:k=>k+' settori',lunLabel:k=>k+' settori',info:'Ognuno ha i suoi comandi, ma gli ordini che leggi servono spesso agli altri. Gridateli prima che scada il tempo!',
 start(o){return this.settore(inizio('astro',o,{lun:[3,5,8].includes(+o.lun)?+o.lun:5,lv:1,vita:100,pro:0,cont:0,sco:null}))},
 serve:s=>6+s.np*2+s.lv*2,durata:s=>Math.max(8,17-s.lv*1.100)*1000,
 settore(s){const k=Math.min(6,(s.np>3?4:s.np>2?4:5)+(s.lv>3?1:0)),nm=mix([...N1.keys()]);s.pan=s.names.map(()=>Array.from({length:k},(_,i)=>{const t=i===0?'pul':pickOne(TA);return{n:nm.pop(),t,v:t==='pul'?0:t==='lev'?rnd(2):t==='man'?rnd(5):rnd(4)}}));s.pro=0;s.spo=s.names.map(()=>0);s.sco=null;s.ord=s.names.map(()=>null);s.names.forEach((_,p)=>this.ordine(s,p,Date.now()+3500));return s},
 nome:c=>N1[c.n],
 ordine(s,p,da=Date.now()){const l=[];s.pan.forEach((m,q)=>m.forEach((c,i)=>{if(!s.ord.some((o,j)=>o&&j!==p&&o.q===q&&o.i===i)&&!(s.ult&&s.ult.q===q&&s.ult.i===i))for(let w=0;w<(q===p?1:3);w++)l.push([q,i])}));const[q,i]=pickOne(l),c=s.pan[q][i];let v=0;if(c.t==='lev')v=1-c.v;else if(c.t!=='pul')do v=rnd(c.t==='man'?5:4);while(v===c.v);s.ord[p]={id:++s.cont,q,i,v,f:da+this.durata(s)}},
 testo(s,o){const c=s.pan[o.q][o.i],n=N1[c.n];return c.t==='pul'?`Premi «${n}»`:c.t==='lev'?`${o.v?'Accendi':'Spegni'} «${n}»`:`«${n}» su ${c.t==='let'?LET[o.v]:o.v}`},
 who(s){if(s.phase!=='play')return[];if(s.passo==='pronti')return umani(s).filter(p=>!s.ok[p]);return[...umani(s),...tutti(s).filter(p=>s.bots[p]&&this.cpu(s,p))]},
 danno(s,v){s.vita=Math.max(0,s.vita-v);return s.vita?s:esce(s,0,'aspersa',{v:s.lv})},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0),t=Date.now();s.n++;s.last=null;s.fs=null;s.ev=null;if(s.passo==='pronti')return pronti(s,p,a,s=>{s.ord.forEach(o=>o.f=t+800+this.durata(s))});
  if(a.puli){if(!s.spo[p])return null;s.spo[p]--;s.ev={t:'puli',p};return s}
  if(a.scudo){if(!s.sco||s.sco.ok[p])return null;s.sco.ok[p]=1;s.ev={t:'scudo',p};if(s.sco.ok.every(Boolean)){s.sco=null;s.ev={t:'parato'}}return s}
  if(a.urto){if(!s.sco||t<s.sco.f-1200)return null;s.sco=null;s.ev={t:'urto'};return this.danno(s,18)}
  if(a.scad!==undefined){const q=s.ord.findIndex(o=>o.id===a.scad);if(q<0||t<s.ord[q].f-1200)return null;s.ult=s.ord[q];this.ordine(s,q);s.ev={t:'scad',p:q};if(!s.bots[q]&&s.spo[q]<3&&rnd(2))s.spo[q]=3;return this.danno(s,10+s.lv)}
  const c=s.pan[p][a.i];if(!c||!Number.isInteger(a.v)||a.v<0||a.v>(c.t==='man'?4:c.t==='let'?3:c.t==='lev'?1:0)||c.t!=='pul'&&c.v===a.v)return null;c.v=a.v;s.ev={t:'tocca',p,i:a.i};let ok=0;s.ord.forEach((o,q)=>{if(o.q===p&&o.i===a.i&&o.v===a.v){ok++;s.ult=o;this.ordine(s,q)}});
  if(ok){s.pro+=ok;s.pts[p]+=ok;s.ev={t:'bene',p,i:a.i};if(s.pro>=this.serve(s)){if(s.lv>=s.lun)return esce(s,1,'asvinta',{v:s.vita});s.lv++;s.vita=Math.min(100,s.vita+15);this.settore(s);s.fs={n:s.n,k:'aslivello',p:null,v:s.lv};return s}if(!s.sco&&s.pro%(s.np*2+2)===0){s.sco={ok:s.names.map((_,q)=>+!!s.bots[q]),f:t+Math.max(5000,8000-s.lv*300)}}}return s},
 cpu(s,p){if(s.passo==='pronti')return{ok:1};if(s.spo[p])return{puli:1};const o=s.ord.find(o=>o.q===p);return o?{i:o.i,v:o.v}:null},pausa:s=>(s.fs?3200:0)+2000+rnd(2600),ritardo:()=>0});

// ================= Torre in equilibrio. Corpi rigidi in due dimensioni: poligoni convessi, contatti ricavati dalle facce, impulsi in sequenza
const FORME=[{n:'Mattone',p:[[-.85,-.36],[.85,-.36],[.85,.36],[-.85,.36]]},{n:'Trave',p:[[-1.300,-.28],[1.300,-.28],[1.300,.28],[-1.300,.28]]},{n:'Cubo',p:[[-.52,-.52],[.52,-.52],[.52,.52],[-.52,.52]]},{n:'Trapezio',p:[[-.95,-.4],[.95,-.4],[.58,.4],[-.58,.4]]},{n:'Colonna',p:[[-.38,-.72],[.38,-.72],[.38,.72],[-.38,.72]]},{n:'Esagono',p:[[-.35,-.6],[.35,-.6],[.7,0],[.35,.6],[-.35,.6],[-.7,0]]}].map(f=>{let A=0,cx=0,cy=0,I=0;const n=f.p.length;for(let i=0;i<n;i++){const[a,b]=f.p[i],[c,d]=f.p[(i+1)%n],k=a*d-c*b;A+=k/2;cx+=(a+c)*k/6;cy+=(b+d)*k/6}cx/=A;cy/=A;const p=f.p.map(([x,y])=>[x-cx,y-cy]);for(let i=0;i<n;i++){const[a,b]=p[i],[c,d]=p[(i+1)%n];I+=(a*d-c*b)*(a*a+a*c+c*c+b*b+b*d+d*d)/12}return{...f,p,A,I}}),
 BASE={p:[[-1.700,-.3],[1.700,-.3],[1.700,.3],[-1.700,.3]]},
 mondo=b=>{const c=Math.cos(b.a),s=Math.sin(b.a);b.v=b.p.map(([x,y])=>[b.x+x*c-y*s,b.y+x*s+y*c]);b.x0=b.y0=1e9;b.x1=b.y1=-1e9;for(const[x,y]of b.v){if(x<b.x0)b.x0=x;if(x>b.x1)b.x1=x;if(y<b.y0)b.y0=y;if(y>b.y1)b.y1=y}},
 // Asse che separa di meno, tra le facce di A
 facce=(A,B)=>{let m=-1e9,k=0;for(let i=0;i<A.v.length;i++){const[a,b]=A.v[i],[c,d]=A.v[(i+1)%A.v.length],l=Math.hypot(c-a,d-b),nx=(d-b)/l,ny=(a-c)/l;let q=1e9;for(const[x,y]of B.v)q=Math.min(q,(x-a)*nx+(y-b)*ny);if(q>m){m=q;k=i}if(m>.01)return[m,k]}return[m,k]},
 contatti=(A,B)=>{if(A.x1<B.x0-.01||B.x1<A.x0-.01||A.y1<B.y0-.01||B.y1<A.y0-.01)return[];const[a,i]=facce(A,B);if(a>.01)return[];const[b,j]=facce(B,A);if(b>.01)return[];const inv=b>a+.004,R=inv?B:A,I=inv?A:B,k=inv?j:i,n=R.v.length,[x0,y0]=R.v[k],[x1,y1]=R.v[(k+1)%n],l=Math.hypot(x1-x0,y1-y0),tx=(x1-x0)/l,ty=(y1-y0)/l,nx=ty,ny=-tx;let w=1e9,e=0;const M=I.v.length;for(let q=0;q<M;q++){const[a,b]=I.v[q],[c,d]=I.v[(q+1)%M],z=Math.hypot(c-a,d-b),h=((d-b)*nx+(a-c)*ny)/z;if(h<w){w=h;e=q}}
  let P=[[...I.v[e],0],[...I.v[(e+1)%M],1]];for(const[sx,sy,ox,oy]of[[tx,ty,x0,y0],[-tx,-ty,x1,y1]]){const D=P.map(p=>(p[0]-ox)*sx+(p[1]-oy)*sy);if(D[0]<0&&D[1]<0)return[];if(D[0]<0||D[1]<0){const t=D[0]/(D[0]-D[1]),q=[P[0][0]+(P[1][0]-P[0][0])*t,P[0][1]+(P[1][1]-P[0][1])*t];if(D[0]<0)P[0]=[...q,2];else P[1]=[...q,3]}}
  const r=[];for(const p of P){const d=(p[0]-x0)*nx+(p[1]-y0)*ny;if(d<=.01)r.push({x:p[0],y:p[1],nx:inv?-nx:nx,ny:inv?-ny:ny,d,id:(inv?100:0)+k*10+e*1000+p[2],pn:0,pt:0})}return r},
 // corpi: [forma, x, y, angolo, chi]. Fa cadere l'ultimo e aspetta che tutto si fermi
 cade=(cor,fot=true)=>{const G=9.800,dt=1/120,MU=.62,L=cor.map(c=>{const f=FORME[c[0]];return{f:c[0],p:f.p,x:c[1],y:c[2],a:c[3],vx:0,vy:0,w:0,im:1/f.A,iI:1/f.I}}),S={p:BASE.p,x:0,y:-.3,a:0,vx:0,vy:0,w:0,im:0,iI:0},T=[S,...L],fo=[],giu=new Set();mondo(S);let calmo=0,k=0,mem=new Map(),ur=[],ultimo=L.at(-1),toc=false;ultimo.vy=-1;
  for(;k<120*9;k++){if(fot&&k%2===0)fo.push(L.map(b=>[r3(b.x),r3(b.y),r3(b.a)]));for(const b of L){b.vy-=G*dt;mondo(b)}const C=[],nm=new Map();for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const A=T[i],B=T[j];if(giu.has(A)||giu.has(B))continue;for(const c of contatti(A,B)){const key=i*64+j+':'+c.id,o=mem.get(key);if(o){c.pn=o.pn;c.pt=o.pt}nm.set(key,c);c.A=A;c.B=B;c.rx=c.x-A.x;c.ry=c.y-A.y;c.sx=c.x-B.x;c.sy=c.y-B.y;const a=c.rx*c.ny-c.ry*c.nx,b=c.sx*c.ny-c.sy*c.nx,tx=-c.ny,ty=c.nx,d=c.rx*ty-c.ry*tx,e=c.sx*ty-c.sy*tx;c.mn=1/(A.im+B.im+a*a*A.iI+b*b*B.iI);c.mt=1/(A.im+B.im+d*d*A.iI+e*e*B.iI);c.bi=-.18/dt*Math.min(0,c.d+.006);C.push(c)}}mem=nm;
   const imp=(c,x,y)=>{const{A,B}=c;A.vx-=x*A.im;A.vy-=y*A.im;A.w-=(c.rx*y-c.ry*x)*A.iI;B.vx+=x*B.im;B.vy+=y*B.im;B.w+=(c.sx*y-c.sy*x)*B.iI};if(!toc&&C.some(c=>c.B===ultimo||c.A===ultimo)){toc=true;ur.push([k/120,Math.min(1,Math.abs(ultimo.vy)/6)])}
   for(const c of C)imp(c,c.nx*c.pn-c.ny*c.pt,c.ny*c.pn+c.nx*c.pt);
   for(let q=0;q<22;q++)for(const c of C){const{A,B}=c;let vx=B.vx-B.w*c.sy-A.vx+A.w*c.ry,vy=B.vy+B.w*c.sx-A.vy-A.w*c.rx;const o=c.pt;c.pt=lim(o-(vx*-c.ny+vy*c.nx)*c.mt,-MU*c.pn,MU*c.pn);let d=c.pt-o;imp(c,-c.ny*d,c.nx*d);vx=B.vx-B.w*c.sy-A.vx+A.w*c.ry;vy=B.vy+B.w*c.sx-A.vy-A.w*c.rx;const p=c.pn;c.pn=Math.max(0,p+(c.bi-(vx*c.nx+vy*c.ny))*c.mn);d=c.pn-p;imp(c,c.nx*d,c.ny*d)}
   let v=0;for(const b of L){b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;b.w*=.999;if(!giu.has(b)){if(b.y<-2.500){giu.add(b);ur.push([k/120,.8])}else v=Math.max(v,Math.abs(b.vx),Math.abs(b.vy),Math.abs(b.w))}else if(b.y<-9){b.y=-9;b.vy=0;b.vx=0}}
   if(toc&&v<.035){if(++calmo>40)break}else calmo=0;if(L.every(b=>giu.has(b)))break}
  if(fot)fo.push(L.map(b=>[r3(b.x),r3(b.y),r3(b.a)]));return{f:fo,ur,ms:k/120*1000,c:L.map((b,i)=>giu.has(b)?null:[b.f,Math.round(b.x*1e4)/1e4,Math.round(b.y*1e4)/1e4,Math.round(b.a*1e4)/1e4,cor[i][4]])}},
 cima=c=>{let m=0;for(const[f,x,y,a]of c){const s=Math.sin(a),k=Math.cos(a);for(const[u,v]of FORME[f].p)m=Math.max(m,y+u*s+v*k)}return m};
GAMES.torre=coop({name:'Torre in equilibrio',cat:'azione',cpuNp:2,FORME,cade,cima,lun:[6,9,12],lunTitle:'Quanto deve essere alta?',lunBtn:k=>k+' metri',lunLabel:k=>`Torre di ${k} metri`,info:'Un pezzo a testa dalla gru, con il peso che conta davvero. Raggiungete la bandierina prima di perdere tre pezzi.',
 start(o){const s=inizio('torre',o,{lun:[6,9,12].includes(+o.lun)?+o.lun:9,passo:'gioca',ok:null,c:[],vite:3,tiro:null,alt:0,rec:0});s.turn=s.first%s.np;s.pr=[0,this.esce(),this.esce()];return s},
 esce:()=>[0,0,0,1,1,2,2,3,3,4,5][rnd(11)],who:s=>s.phase==='play'?[s.turn]:[],
 cadY:s=>s.alt+2.600,
 play(s0,p,a){if(s0.phase!=='play'||!a||s0.turn!==p||![a.x,a.a].every(Number.isFinite)||Math.abs(a.x)>3.200||Math.abs(a.a)>4)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;const pz=[s.pr[0],r3(a.x),r3(this.cadY(s)),r3(a.a),p],r=cade([...s.c,pz],false),per=r.c.filter(x=>!x).length;s.tiro={p,c:s.c,pz,ms:Math.round(r.ms),per,alt:s.alt};s.c=r.c.filter(Boolean);s.alt=r3(cima(s.c));s.rec=Math.max(s.rec,s.alt);s.pts[p]+=+!!r.c.at(-1);s.pr=[s.pr[1],s.pr[2],this.esce()];
  if(per){s.vite-=per;if(s.vite<=0){s.vite=0;return esce(s,0,'topersa',{v:s.rec.toFixed(1).replace('.',',')})}s.fs={n:s.n,k:'tocade',p,v:per,w:s.vite}}if(s.alt>=s.lun)return esce(s,1,'tovinta',{v:s.c.length});s.turn=(p+1)%s.np;return s},
 cpu(s,p){const f=s.pr[0],top=s.c.length?[...s.c].sort((a,b)=>b[2]-a[2])[0]:null,x0=top?top[1]:0;let b=null;const gi=[1,3,0,2].includes(f)?[0]:f===4?[0,1.5708]:[0];for(let i=0;i<7;i++){const x=lim(x0*(i%2?.4:.9)+ga()*.5,-1.500,1.500),a=pickOne(gi),r=cade([...s.c,[f,x,this.cadY(s),a,p]],false),k=r.c.filter(Boolean),m=k.length?Math.abs(k.reduce((t,c)=>t+c[1]*FORME[c[0]].A,0)/k.reduce((t,c)=>t+FORME[c[0]].A,0)):9,v=-r.c.filter(q=>!q).length*10+cima(k)-m*2;if(!b||v>b.v)b={v,x,a}}return{x:b.x+ga()*.12,a:b.a+ga()*.04}},
 ritardo:s=>(s.tiro?.ms||0)+300,pausa:s=>(s.tiro?.ms||0)+1700+(s.fs?2000:0)});
}
