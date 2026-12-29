// ---- Giochi d'azione: rigori, biliardo e minigolf. La fisica e' la stessa per tutti: chi tira manda direzione e forza, gli altri rivedono lo stesso colpo
{
const T3=x=>Math.round(x*1000)/1000,radq=Math.sqrt,
 // Direzione [dx,dy] lunga 1 e forza da 0 a 1, arrotondate: niente seni e coseni, cosi' ogni telefono calcola gli stessi numeri
 colpo=t=>{if(!Array.isArray(t)||t.length!==3||!t.every(Number.isFinite))return null;const l=radq(t[0]*t[0]+t[1]*t[1]);if(l<.5||l>2||t[2]<=0||t[2]>1)return null;return[t[0]/l,t[1]/l,t[2]]};

// ---- Rigori. Porta divisa in 6: 0-2 in alto, 3-5 in basso, da sinistra a destra di chi guarda
GAMES.rigori=board({name:'Rigori',cat:'azione',np:[2],games:true,to:()=>[1,3],TIRI:5,info:'Cinque rigori a testa, uno tira e l\'altro para. Scegliete insieme, in segreto. Il portiere para solo se indovina il punto esatto. In alto puoi anche mandarla fuori.',
 start(o){const{z,...s}=base('rigori',o);return Object.assign(s,{mg:maglie(o),tot:o.tot||z(),pts:[0,0],tiri:[[],[]],giro:1,passo:'scelta',tira:s.first,ris:[null,null],es:null,turn:-1,ev:null,fs:null})},
 who:s=>s.phase==='play'&&s.passo==='scelta'?[0,1].filter(p=>s.ris[p]===null):[],
 // Finita? Dopo 5 a testa a oltranza; prima si chiude se l'altro non puo' piu' arrivare
 vince(s){const[a,b]=s.tiri.map(l=>l.length),N=this.TIRI,d=s.pts[0]-s.pts[1];if(a<=N&&b<=N){const ra=N-a,rb=N-b;if(d>rb)return 0;if(-d>ra)return 1;if(ra||rb)return null}return a===b&&d?+(d<0):null},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='esito'){if(a.via!==s.giro)return null;const w=this.vince(s);if(w!==null){closeGame(s,w);s.last=null;s.fs={n:s.n,k:'rigvinti',p:w,v:s.pts[w]+' a '+s.pts[1-w],fin:1};return s}s.giro++;s.tira=1-s.tira;s.passo='scelta';s.ris=[null,null];s.es=null;return s}
  if(!(p===0||p===1)||s.ris[p]!==null||a.g!==s.giro||!(a.r>=0&&a.r<6)||a.r%1)return null;s.ris[p]=a.r;s.ev={p,t:'scelto'};if(s.ris[1-p]===null)return s;
  const z=s.ris[s.tira],k=s.ris[1-s.tira],alto=z<3,caso=rnd(100);
  s.es=alto&&caso<(z===1?8:14)?(caso%2?'traversa':'fuori'):z===k?'parata':'gol';
  s.passo='esito';s.tiri[s.tira].push(+(s.es==='gol'));if(s.es==='gol')s.pts[s.tira]++;s.ev={t:'tiro',p:s.tira};s.fs={n:s.n,k:'rig'+s.es,p:s.es==='parata'?1-s.tira:s.tira};return s},
 ritardo:s=>s.passo==='esito'?1500:200,pausa:s=>s.passo==='scelta'?1100:900,cpu:s=>({g:s.giro,r:rnd(100)<40?3+2*rnd(2):rnd(6)})});

// ---- Biliardo: palla 8. Tavolo 100x200, palla 0 bianca, 1-7 piene, 8 nera, 9-15 rigate
const BW=100,BH=200,BR=3.1,BUCHE=[[0,0,5.9],[BW,0,5.9],[-1.4,BH/2,5.7],[BW+1.4,BH/2,5.7],[0,BH,5.9],[BW,BH,5.9]],VB=255,AB=48,
 // Un colpo intero: posizioni finali, palle in buca in ordine, prima palla toccata. film: una foto ogni 1/60 di secondo
 bil=(b0,[dx,dy,f],film)=>{const D=1/300,P=b0.map(q=>q&&[...q]),V=P.map(()=>[0,0]),in_=[],ur=[];let prima=null,sp=0,t=0;V[0]=[dx*f*VB,dy*f*VB];const foto=film?[P.map(q=>q&&[...q])]:null;
  for(let k=1;k<4200;k++){let moto=false;for(let i=0;i<16;i++){const q=P[i],v=V[i];if(!q||!v[0]&&!v[1])continue;moto=true;const l=radq(v[0]*v[0]+v[1]*v[1]),n=l-AB*D;if(n<=.4){v[0]=v[1]=0;continue}v[0]*=n/l;v[1]*=n/l;q[0]+=v[0]*D;q[1]+=v[1]*D;
     let giu=false;for(const[x,y,r]of BUCHE){const a=q[0]-x,c=q[1]-y;if(a*a+c*c<r*r){giu=true;break}}
     if(giu){in_.push(i);ur.push([t,'b',i]);P[i]=null;v[0]=v[1]=0;continue}
     if(q[0]<BR){q[0]=2*BR-q[0];v[0]=Math.abs(v[0])*.8;v[1]*=.97;sp++}else if(q[0]>BW-BR){q[0]=2*(BW-BR)-q[0];v[0]=-Math.abs(v[0])*.8;v[1]*=.97;sp++}
     if(q[1]<BR){q[1]=2*BR-q[1];v[1]=Math.abs(v[1])*.8;v[0]*=.97;sp++}else if(q[1]>BH-BR){q[1]=2*(BH-BR)-q[1];v[1]=-Math.abs(v[1])*.8;v[0]*=.97;sp++}}
   for(let i=0;i<16;i++){const a=P[i];if(!a)continue;for(let j=i+1;j<16;j++){const c=P[j];if(!c)continue;const x=c[0]-a[0],y=c[1]-a[1],q=x*x+y*y;if(q>=4*BR*BR||q===0)continue;const d=radq(q),nx=x/d,ny=y/d,e=(2*BR-d)/2;a[0]-=nx*e;a[1]-=ny*e;c[0]+=nx*e;c[1]+=ny*e;const u=(V[i][0]-V[j][0])*nx+(V[i][1]-V[j][1])*ny;if(u<=0)continue;const w=u*.975;V[i][0]-=nx*w;V[i][1]-=ny*w;V[j][0]+=nx*w;V[j][1]+=ny*w;if(!i&&prima===null)prima=j;ur.push([t,'u',u])}}
   t+=D;if(film&&k%5===0)foto.push(P.map(q=>q&&[...q]));if(!moto)break}
  return{b:P.map(q=>q&&q.map(T3)),buche:in_,prima,sponde:sp,ms:Math.round(t*1000),foto,urti:ur}},
 libero=(b,x,y,salta=0)=>x>=BR&&x<=BW-BR&&y>=BR&&y<=BH-BR&&b.every((q,i)=>i===salta||!q||(q[0]-x)**2+(q[1]-y)**2>=4*BR*BR),
 posto=(b,x,y,i)=>{for(let r=0;r<60;r+=1.5)for(let k=0;k<12;k++){const a=k*Math.PI/6,X=T3(x+Math.cos(a)*r),Y=T3(y+Math.sin(a)*r);if(libero(b,X,Y,i))return[X,Y]}return[x,y]},
 gruppoDi=i=>i===0||i===8?null:+(i>8);
GAMES.biliardo=board({name:'Biliardo',cat:'azione',np:[2],open:true,games:true,to:()=>[1,3],BW,BH,BR,BUCHE,bil,libero,info:'Palla 8: uno ha le piene e l\'altro le rigate. Mandale tutte in buca, poi chiudi con la nera. Se la nera entra prima, hai perso.',
 start(o){const{z,...s}=base('biliardo',o),b=Array(16).fill(null);b[0]=[50,150];
  // Triangolo: nera al centro, agli angoli in fondo una piena e una rigata
  const v=mix([1,2,3,4,5,6,7,9,10,11,12,13,14,15]),k=v.findIndex(x=>x<8),p1=v.splice(k,1)[0],r1=v.splice(v.findIndex(x=>x>8),1)[0],t=[];let n=0;for(let r=0;r<5;r++)for(let c=0;c<=r;c++)t.push([r,c]);const ang=mix([p1,r1]);
  t.forEach(([r,c],i)=>{const id=i===4?8:i===10?ang[0]:i===14?ang[1]:v[n++];b[id]=[T3(50+(c-r/2)*(2*BR+.12)),T3(56-r*(BR*1.745))]});
  return Object.assign(s,{tot:o.tot||z(),b,gr:[null,null],mano:false,apre:true,pri:null,tiro:null,dur:0,ev:null,fs:null,di:null})},
 restano:(s,p)=>s.gr[p]===null?null:s.b.filter((q,i)=>q&&gruppoDi(i)===s.gr[p]).length,
 // Palle che si possono toccare per prime
 mie(s,p){const g=s.gr[p];return s.b.map((q,i)=>i).filter(i=>i&&s.b[i]&&(g===null?i!==8:this.restano(s,p)?gruppoDi(i)===g:i===8))},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const t=colpo(a.t);if(!t)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.di=null;
  if(a.c){if(!s.mano&&!s.apre||!libero(s.b,+a.c[0],+a.c[1])||s.apre&&a.c[1]<145)return null;s.b[0]=[T3(+a.c[0]),T3(+a.c[1])]}
  const leg=this.mie(s,p),chiude=leg.length===1&&leg[0]===8,r=bil(s.b,t),B=r.buche,apre=s.apre;s.pri=s.b;s.tiro=t;s.dur=r.ms;s.b=r.b;s.mano=false;s.apre=false;
  const fallo=B.includes(0)?'La bianca è finita in buca':r.prima===null?'Non ha toccato niente':!leg.includes(r.prima)?r.prima===8?'Ha toccato prima la nera':'Ha toccato prima una palla dell\'altro':null,col=B.filter(i=>i&&i!==8);
  s.ev={t:'tiro',p,buche:B,fallo};
  if(B.includes(8)){if(apre)s.b[8]=posto(s.b,50,56,8);else{const ok=chiude&&!fallo,w=ok?p:1-p;closeGame(s,w);s.last=null;s.fs={n:s.n,k:ok?'nera':'neraprima',p:ok?p:p,fin:1};if(!s.b[0])s.b[0]=[50,150];return s}}
  if(!fallo&&!apre&&s.gr[p]===null&&col.length){const g=gruppoDi(col[0]);s.gr[p]=g;s.gr[1-p]=1-g;s.di=g}
  if(!s.b[0])s.b[0]=posto(s.b,50,150,0);
  const mie=col.filter(i=>s.gr[p]===null||gruppoDi(i)===s.gr[p]);
  if(fallo){s.mano=true;s.turn=1-p;s.fs={n:s.n,k:'fallo',p,v:fallo}}else if(mie.length){if(mie.length>1)s.fs={n:s.n,k:'doppia',p,v:mie.length}}else s.turn=1-p;return s},
 ritardo:s=>s.dur+250,pausa:s=>(s.dur||0)+1300,
 // Il computer cerca la palla piu' facile, controlla che la strada sia libera e poi sbaglia un po' la mira
 cpu(s,p){const C=s.b[0],leg=this.mie(s,p),via=(ax,ay,bx,by,no)=>{const x=bx-ax,y=by-ay,l=radq(x*x+y*y)||1;return s.b.every((q,i)=>{if(!q||no.includes(i))return true;const u=((q[0]-ax)*x+(q[1]-ay)*y)/l;if(u<0||u>l)return true;const d=Math.abs((q[0]-ax)*y-(q[1]-ay)*x)/l;return d>2*BR*.98})},l=[];
  if(s.apre)return{t:[T3((rnd(100)-50)/1500),-1,.97]};
  for(const i of leg)for(const[bx,by]of BUCHE){const q=s.b[i],x=Math.max(1.5,Math.min(BW-1.5,bx))-q[0],y=Math.max(1.5,Math.min(BH-1.5,by))-q[1],d=radq(x*x+y*y),gx=q[0]-x/d*2*BR,gy=q[1]-y/d*2*BR,vx=gx-C[0],vy=gy-C[1],e=radq(vx*vx+vy*vy)||1,cos=(vx*x+vy*y)/(e*d);if(cos<.28||!via(C[0],C[1],gx,gy,[0,i])||!via(q[0],q[1],q[0]+x,q[1]+y,[0,i]))continue;if(Math.abs(bx-50)>51&&Math.abs(x)/d<.35)continue;l.push({v:cos*1.5-(d+e)/260,t:[vx/e,vy/e,Math.min(.95,.24+radq(d/cos+e*.7)/28)]})}
  l.sort((a,b)=>b.v-a.v);let t=null;for(const x of l.slice(0,5)){const r=bil(s.b,x.t);if(!r.buche.includes(0)&&leg.includes(r.prima)&&r.buche.some(i=>leg.includes(i))){t=x.t;break}}
  if(!t){let m=null;for(let k=0;k<26;k++){const i=pickOne(leg),q=s.b[i],a=(Math.random()-.5)*.08,x=q[0]-C[0],y=q[1]-C[1],e=radq(x*x+y*y)||1,u=k<13?[x/e-a*y/e,y/e+a*x/e,.35+Math.random()*.4]:[Math.random()-.5,Math.random()-.5,.6],h=radq(u[0]**2+u[1]**2);u[0]/=h;u[1]/=h;const r=bil(s.b,u),v=(leg.includes(r.prima)?2:0)-(r.buche.includes(0)?3:0)-(r.buche.includes(8)&&leg[0]!==8?9:0)+Math.random()*.3;if(!m||v>m.v)m={v,t:u}}t=m.t}
  const e=ERR()*(Math.random()+Math.random()+Math.random()-1.5)*.028;return{t:[T3(t[0]-e*t[1]),T3(t[1]+e*t[0]),T3(t[2])]}}});

// ---- Minigolf. Campo 100x160. Ogni buca: t partenza, b buca, q muri (x,y,larghezza,altezza), s sabbia, a acqua, f frecce che spingono (x,y,l,h,dx,dy), r funghi che rimbalzano (x,y,raggio)
const GW=100,GH=160,GR=2.3,GB=3.9,VG=205,AG=42,SABB=170,SPINTA=190,MAXC=8,
 CAMPI=[{n:'Riscaldamento',p:2,t:[50,142],b:[50,22],q:[[34,78,32,6]]},
 {n:'La esse',p:3,t:[20,145],b:[80,18],q:[[0,102,68,6],[32,52,68,6]]},
 {n:'La spiaggetta',p:3,t:[50,145],b:[50,18],s:[[18,58,64,26]],q:[[0,68,18,6],[82,68,18,6]]},
 {n:'Il laghetto',p:3,t:[50,146],b:[50,20],a:[[28,64,44,30]]},
 {n:'Flipper',p:3,t:[50,146],b:[50,18],r:[[30,92,7],[70,92,7],[50,66,8],[24,44,6],[76,44,6]]},
 {n:'Scala mobile',p:2,t:[16,145],b:[84,20],q:[[30,40,6,120]],f:[[6,60,20,50,0,-1]]},
 {n:'Il corridoio',p:3,t:[14,146],b:[86,146],q:[[28,40,6,120],[66,40,6,120]],r:[[50,18,6]]},
 {n:'Controcorrente',p:2,t:[50,146],b:[50,18],f:[[36,56,28,34,0,1]],q:[[30,56,6,34],[64,56,6,34]]},
 {n:'Il Passetto',p:4,t:[14,146],b:[86,16],a:[[30,96,70,10],[0,54,70,10]],s:[[74,54,26,10]]},
 {n:'La fortezza',p:3,t:[50,148],b:[50,58],q:[[30,38,40,6],[30,38,6,42],[64,38,6,42],[30,80,14,6],[56,80,14,6]]},
 {n:'Zig zag',p:4,t:[12,150],b:[88,12],q:[[0,120,74,5],[26,90,74,5],[0,60,74,5],[26,30,74,5]]},
 {n:'Il Conero',p:4,t:[50,150],b:[50,14],q:[[44,96,12,12],[20,70,12,12],[68,70,12,12],[44,44,12,12]],s:[[30,20,14,14],[56,20,14,14]],a:[[0,96,18,12],[82,96,18,12]]}],
 dentro=(l,x,y)=>l?.find(([a,b,w,h])=>x>=a&&x<=a+w&&y>=b&&y<=b+h),
 golf=(c,da,[dx,dy,f],film)=>{const D=1/300,q=[...da],v=[dx*f*VG,dy*f*VG],ur=[];let t=0,es='ferma';const foto=film?[[...q]]:null;
  for(let k=1;k<4500;k++){const fr=dentro(c.f,q[0],q[1]);if(fr){v[0]+=fr[4]*SPINTA*D;v[1]+=fr[5]*SPINTA*D}
   const l=radq(v[0]*v[0]+v[1]*v[1]),n=Math.min(VG*1.15,l-(dentro(c.s,q[0],q[1])?SABB:AG)*D);if(n<=.6&&!fr)break;if(l>0&&n>0){v[0]*=n/l;v[1]*=n/l}
   q[0]+=v[0]*D;q[1]+=v[1]*D;
   if(q[0]<GR){q[0]=GR;v[0]=Math.abs(v[0])*.78;ur.push(t)}else if(q[0]>GW-GR){q[0]=GW-GR;v[0]=-Math.abs(v[0])*.78;ur.push(t)}
   if(q[1]<GR){q[1]=GR;v[1]=Math.abs(v[1])*.78;ur.push(t)}else if(q[1]>GH-GR){q[1]=GH-GR;v[1]=-Math.abs(v[1])*.78;ur.push(t)}
   for(const[x,y,w,h]of c.q||[]){const px=Math.max(x,Math.min(x+w,q[0])),py=Math.max(y,Math.min(y+h,q[1])),a=q[0]-px,b=q[1]-py,d2=a*a+b*b;if(d2>=GR*GR)continue;let nx,ny,d=radq(d2);if(d>1e-6){nx=a/d;ny=b/d}else{const o=[q[0]-x,x+w-q[0],q[1]-y,y+h-q[1]],m=o.indexOf(Math.min(...o));nx=[-1,1,0,0][m];ny=[0,0,-1,1][m];d=-o[m]}q[0]+=nx*(GR-d);q[1]+=ny*(GR-d);const u=v[0]*nx+v[1]*ny;if(u<0){v[0]-=1.78*u*nx;v[1]-=1.78*u*ny;ur.push(t)}}
   for(const[x,y,r]of c.r||[]){const a=q[0]-x,b=q[1]-y,d=radq(a*a+b*b);if(d>=GR+r||!d)continue;const nx=a/d,ny=b/d;q[0]=x+nx*(GR+r);q[1]=y+ny*(GR+r);const u=v[0]*nx+v[1]*ny;if(u<0){v[0]-=2*u*nx;v[1]-=2*u*ny;v[0]+=nx*22;v[1]+=ny*22;ur.push(t)}}
   t+=D;if(film&&k%5===0)foto.push([...q]);
   if(dentro(c.a,q[0],q[1])){es='acqua';break}
   const a=q[0]-c.b[0],b=q[1]-c.b[1];if(a*a+b*b<(GB-.6)**2&&v[0]*v[0]+v[1]*v[1]<105*105){es='buca';q[0]=c.b[0];q[1]=c.b[1];break}}
  if(film)foto.push([...q]);return{q:q.map(T3),es,ms:Math.round(t*1000),foto,urti:ur}},
 // Quanta strada manca davvero alla buca, girando intorno ai muri: serve al computer
 MAPPE={},strada=i=>MAPPE[i]||=(()=>{const c=CAMPI[i],S=4,X=GW/S,Y=GH/S,d=Array(X*Y).fill(1e9),no=(x,y)=>(c.q||[]).some(([a,b,w,h])=>x>a-GR&&x<a+w+GR&&y>b-GR&&y<b+h+GR)||dentro(c.a,x,y),f=[(c.b[1]/S|0)*X+(c.b[0]/S|0)];d[f[0]]=0;for(let k=0;k<f.length;k++){const q=f[k],x=q%X,y=q/X|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,w=y+b,z=w*X+u;if(u<0||w<0||u>=X||w>=Y||d[z]<=d[q]+1||no(u*S+2,w*S+2))continue;d[z]=d[q]+1;f.push(z)}}return([x,y])=>d[Math.min(Y-1,y/S|0)*X+Math.min(X-1,x/S|0)]*S})();
GAMES.minigolf=board({name:'Minigolf',cat:'azione',np:[2,3,4,5,6],CAMPI,GW,GH,GR,GB,MAXC,golf,strada,to:()=>[6,3,9],toTitle:'Quante buche?',toLabel:k=>k+' buche',info:'Tirate tutti insieme, ognuno la sua pallina. Muri, sabbia, acqua e frecce: vince chi finisce con meno colpi.',
 start(o){const{z,...s}=base('minigolf',o),v=(o.viste||[]).slice(-(CAMPI.length-s.to)),l=CAMPI.map((_,i)=>i),buche=mix(l.filter(i=>!v.includes(i))).slice(0,s.to).sort((a,b)=>CAMPI[a].p-CAMPI[b].p);return this.nuova(Object.assign(s,{pts:z(),buche,viste:[...v,...buche],giro:0,carta:Array.from({length:s.np},()=>[]),turn:-1,ev:null,fs:null}))},
 nuova(s){s.giro++;const c=CAMPI[s.buche[s.giro-1]];s.passo='gioca';s.palla=Array.from({length:s.np},()=>[...c.t]);s.col=Array(s.np).fill(0);s.ok=Array(s.np).fill(false);s.tiri=Array(s.np).fill(null);return s},
 who:s=>s.phase==='play'&&s.passo==='gioca'?s.names.map((_,i)=>i).filter(p=>!s.ok[p]):[],
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='carta'){if(a.via!==s.giro)return null;if(s.giro>=s.to){winOne(s,s.pts);const w=best(s.pts);s.fs={n:s.n,k:w<0?'golfpari':'golfine',p:w<0?null:w,v:-Math.max(...s.pts),fin:1};return s}return this.nuova(s)}
  if(!this.who(s).includes(p)||a.g!==s.giro||a.k!==s.col[p])return null;const t=colpo(a.t);if(!t)return null;const c=CAMPI[s.buche[s.giro-1]],da=s.palla[p],r=golf(c,da,t);
  s.col[p]+=r.es==='acqua'?2:1;if(r.es!=='acqua')s.palla[p]=r.q;s.tiri[p]={n:s.n,da,t,es:r.es,ms:r.ms};s.ev={t:'tiro',p,es:r.es};
  if(r.es==='buca'||s.col[p]>=MAXC){s.ok[p]=true;const v=r.es==='buca'?Math.min(MAXC,s.col[p]):MAXC;s.carta[p].push(v);s.pts[p]-=v;if(r.es==='buca'&&s.col[p]===1)s.fs={n:s.n,k:'inuno',p}}
  if(s.ok.every(Boolean))s.passo='carta';return s},
 ritardo:s=>s.ev?.t==='tiro'&&s.tiri[s.ev.p]?s.tiri[s.ev.p].ms+150:100,pausa(s){const l=this.who(s).filter(p=>s.bots[p]);return 800+rnd(700)+Math.max(0,...l.map(p=>(s.tiri[p]?.ms||0)*(l.length>1?.45:1)))},
 cpu(s,p){const i=s.buche[s.giro-1],c=CAMPI[i],da=s.palla[p],m=strada(i);let b=null;const x=c.b[0]-da[0],y=c.b[1]-da[1],l=radq(x*x+y*y)||1;for(let k=0;k<46;k++){const a=Math.random()*6.2832,t=k<8?[x/l+(k-4)*.012*y/l,y/l-(k-4)*.012*x/l,Math.min(1,.25+l/170+k*.02)]:[Math.cos(a),Math.sin(a),.25+Math.random()*.75],r=golf(c,da,colpo(t)),v=r.es==='buca'?-50:r.es==='acqua'?900:m(r.q);if(!b||v<b.v)b={v,t}}
  const e=ERR()*(Math.random()+Math.random()-1)*.05,t=b.t;return{g:s.giro,k:s.col[p],t:[T3(t[0]-e*t[1]),T3(t[1]+e*t[0]),T3(Math.min(1,t[2]*(1+(Math.random()-.5)*.08)))]}}});
}
