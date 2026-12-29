// ---- Basket, Duello di carri, Bocce e Braccio di ferro. La fisica sta qui, cosi' tutti i telefoni rivedono lo stesso tiro. Disegni in sfide-viste.js
{
const chiudi=(s,w,f)=>{closeGame(s,w);s.last=null;s.fs={n:s.n,...f,fin:1}},r3=x=>Math.round(x*1000)/1000,num=(...a)=>a.every(Number.isFinite),lim=(x,a,b)=>x<a?a:x>b?b:x,ga=()=>(Math.random()+Math.random()+Math.random()-1.500)/1.500,umani=COOP.umani;

// ================= Duello di carri. Mondo largo 640, y verso l'alto; h: altezza del terreno ogni 5
const CW=640,CP=5,CN=CW/CP+1,CG=200,ARMI=[{n:'Colpo',r:30,d:30,q:99},{n:'Bombone',r:52,d:46,q:2},{n:'Tripla',r:22,d:17,q:2},{n:'Grappolo',r:21,d:14,q:2},{n:'Trivella',r:38,d:40,q:2},{n:'Terra',r:44,d:0,q:2}],
 alt=(h,x)=>{const k=lim(x/CP,0,CN-1.001),i=k|0;return h[i]+(h[i+1]-h[i])*(k-i)},
 scoppia=(h,x,y,r)=>{for(let i=0;i<CN;i++){const d=i*CP-x;if(Math.abs(d)>=r)continue;const q=Math.sqrt(r*r-d*d);if(h[i]>y-q)h[i]=Math.max(6,Math.round(h[i]-(Math.min(h[i],y+q)-(y-q))))}},
 ammucchia=(h,x,r)=>{for(let i=0;i<CN;i++){const d=i*CP-x;if(Math.abs(d)<r)h[i]=Math.min(420,Math.round(h[i]+Math.sqrt(r*r-d*d)*1.150))}},
 // Rifa' un tiro intero: scie a 60 fotogrammi al secondo, scoppi, terreno e danni
 spara=t=>{const A=ARMI[t.w],h=[...t.h],P=t.pos,dan=[0,0],sc=[],coda=[],a=t.an*Math.PI/180,v=t.po*4.100,x0=P[t.p],y0=alt(h,x0)+11;
  const parte=(a,v,x,y,t0,k)=>coda.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t0,k,f:[],n:0});
  for(const d of t.w===2?[-4,0,4]:[0]){const b=a+d*Math.PI/180;parte(b,v,x0+Math.cos(b)*24,y0+Math.sin(b)*24,0,0)}
  let ms=0;for(let i=0;i<coda.length;i++){const c=coda[i],dt=1/120;let dentro=-1,b=null,s=0;for(;s<120*14;s++){if(!(s%2))c.f.push([Math.round(c.x*10)/10,Math.round(c.y*10)/10]);const vy0=c.vy;c.vy-=CG*dt;c.vx+=t.vento*4*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;
     if(t.w===3&&!c.k&&vy0>0&&c.vy<=0){for(let j=0;j<5;j++){const q={x:c.x,y:c.y,vx:c.vx*.8+(j-2)*34,vy:30-Math.abs(j-2)*12,t0:c.t0+s/120,k:1,f:[],n:0};coda.push(q)}b=0;break}
     if(c.x<-60||c.x>CW+60){break}const car=P.findIndex((q,j)=>(j!==t.p||s>24)&&Math.hypot(c.x-q,c.y-alt(h,q)-8)<14);if(car>=0){b=[c.x,c.y,car];break}
     if(c.x>=0&&c.x<=CW&&c.y<=alt(h,c.x)){if(t.w===4){dentro=dentro<0?0:dentro+Math.hypot(c.vx,c.vy)*dt*.5;c.vx*=.97;c.vy=Math.max(c.vy*.97,-160);if(dentro>42||c.y<10){b=[c.x,c.y,-1];break}continue}b=[c.x,c.y,-1];break}if(c.y<-20)break}
    const fin=c.t0+s/120;ms=Math.max(ms,fin);if(b){const r=A.r;sc.push({x:r3(b[0]),y:r3(b[1]),r,t:fin,w:t.w});if(t.w===5)ammucchia(h,b[0],r);else{P.forEach((q,j)=>{const d=Math.hypot(b[0]-q,b[1]-alt(h,q)-8);dan[j]+=b[2]===j?A.d:A.d*lim(1-(d-14)/(r*.95),0,1)*.9});scoppia(h,b[0],b[1],r)}}}
  const cad=P.map(q=>Math.max(0,alt(t.h,q)-alt(h,q)));return{h,sc,scie:coda.map(c=>({f:c.f,t0:c.t0,k:c.k})),ms:ms*1000,dan:dan.map((d,j)=>Math.round(d+(cad[j]>22?Math.min(15,(cad[j]-22)*.4):0)))}},
 terreno=()=>{const a=[0,1,2,3].map(()=>Math.random()*6.283),tipo=rnd(3),h=Array.from({length:CN},(_,i)=>{const u=i/(CN-1);return 110+Math.sin(u*5+a[0])*26+Math.sin(u*11+a[1])*15+Math.sin(u*23+a[2])*5+(tipo===0?Math.exp(-((u-.5)**2)/.012)*105:tipo===1?-Math.exp(-((u-.5)**2)/.02)*60:Math.sin(u*3.1416+a[3]*.1)*30)});return h.map(x=>Math.round(Math.max(20,x)))},
 // Fin dove si puo' andare: salite troppo ripide fermano il carro
 vai=(h,pos,p,x1,benz)=>{let x=pos[p],u=0;const d=Math.sign(x1-x),o=pos[1-p];while(Math.abs(x1-x)>=1&&u<benz){const n=x+d;if(n<18||n>CW-18||Math.abs(n-o)<42||alt(h,n)-alt(h,x)>1.700)break;x=n;u++}return x};
GAMES.carri=board({name:'Duello di carri',cat:'azione',np:[2],open:true,games:true,to:()=>[1,2,3],ARMI,CW,CP,alt,spara,vai,info:'Scegli angolo e forza, guarda il vento e spara. Ogni colpo scava il terreno: vince l\'ultimo carro in piedi.',
 start(o){const{z,...s}=base('carri',o),h=terreno(),pos=[70+rnd(60),510+rnd(60)];for(const x of pos){const k=Math.round(x/CP),y=h[k];for(let i=k-4;i<=k+4;i++)h[i]=y}
  return Object.assign(s,{tot:o.tot||z(),h,pos,vita:[100,100],benz:[120,120],armi:[0,1].map(()=>ARMI.map(a=>a.q)),mira:[[55,60],[125,60]],vento:rnd(13)-6,giri:0,tiro:null,fs:null})},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(a.resa){s.tiro=null;chiudi(s,1-p,{k:'resa',p});return s}
  if(s.turn!==p||!num(a.an,a.po,a.x)||a.an<0||a.an>180||a.po<5||a.po>100||!ARMI[a.w]||!s.armi[p][a.w])return null;const x=vai(s.h,s.pos,p,Math.round(a.x),s.benz[p]);if(Math.abs(x-a.x)>1.500)return null;
  const da=s.pos[p];s.benz[p]=Math.max(0,s.benz[p]-Math.abs(x-da));s.pos[p]=x;const t={p,da,an:Math.round(a.an*2)/2,po:Math.round(a.po*2)/2,w:a.w,vento:s.vento,h:s.h,pos:[...s.pos],vita:[...s.vita]},r=spara(t);
  if(a.w)s.armi[p][a.w]--;s.mira[p]=[t.an,t.po];s.tiro={...t,ms:Math.round(r.ms+Math.abs(x-da)*14),dan:r.dan};s.h=r.h;s.vita=s.vita.map((v,j)=>Math.max(0,v-r.dan[j]));s.giri++;
  const m=s.vita.map(v=>v<=0);if(m[0]||m[1])chiudi(s,m[0]&&m[1]?-1:m[0]?1:0,m[0]&&m[1]?{k:'carpari'}:{k:'carvinta',p:m[0]?1:0,v:s.vita[m[0]?1:0]});else if(s.giri>=50){const w=s.vita[0]===s.vita[1]?-1:s.vita[0]>s.vita[1]?0:1;chiudi(s,w,w<0?{k:'carpari'}:{k:'carvinta',p:w,v:s.vita[w]})}
  else{s.turn=1-p;s.vento=lim(s.vento+rnd(7)-3,-10,10)}return s},
 cpu(s,p){const o=s.pos[1-p],Y=alt(s.h,o)+8,x0=s.pos[p],y0=alt(s.h,x0)+11;let b=null;for(let i=0;i<900;i++){const su=20+Math.random()*68,an=o>x0?su:180-su,po=25+Math.random()*75,a=an*Math.PI/180;let x=x0+Math.cos(a)*24,y=y0+Math.sin(a)*24,vx=Math.cos(a)*po*4.100,vy=Math.sin(a)*po*4.100,m=1e9;for(let k=0;k<420;k++){vy-=CG/60;vx+=s.vento*4/60;x+=vx/60;y+=vy/60;m=Math.min(m,Math.hypot(x-o,y-Y));if(x<0||x>CW||y<alt(s.h,x)){break}}if(!b||m<b.m)b={m,an,po}}
  const e=ERR()*Math.max(.5,2.100-s.giri*.13),l=s.armi[p].map((q,i)=>q&&i&&i<5?i:-1).filter(i=>i>0),w=b.m<18&&l.length&&rnd(5)<2?pickOne(l):0;return{an:lim(b.an+ga()*3*e,0,180),po:lim(b.po+ga()*4*e,5,100),x:x0,w}},
 ritardo:s=>(s.tiro?.ms||0)+(s.fs?.fin?1300:0),pausa:s=>(s.tiro?.ms||0)+2600});

// ================= Bocce. Metri: x di lato, y lontano da chi tira. Campo 4 x 18, sponde ai lati e in fondo
const BX=2,BL=18,BR=.15,PR=.075,BA=1.150,
 lancia=(b,t)=>{// b: palle ferme [x,y,r,m]; l'ultima e' quella tirata
  const l=b.map(q=>({x:q[0],y:q[1],r:q[2],m:q[3],vx:0,vy:0,z:0})),q={x:0,y:0,r:t.pal?PR:BR,m:t.pal?.12:1,vx:0,vy:0,z:0};l.push(q);const D=1.200+t.f*18.300;let volo=0,T=0;if(t.al){T=.5+D*.045;volo=T;q.vx=Math.sin(t.d)*D/T;q.vy=Math.cos(t.d)*D/T}else{const v=Math.sqrt(2*BA*D);q.vx=Math.sin(t.d)*v;q.vy=Math.cos(t.d)*v}
  const f=[],ur=[],dt=1/240;let k=0;for(;k<240*14;k++){if(k%4===0)f.push(l.map(b=>[r3(b.x),r3(b.y),r3(b.z)]));let muove=volo>0;if(volo>0){volo-=dt;const u=1-Math.max(0,volo)/T;q.z=4*(1+D*.05)*u*(1-u);if(volo<=0){q.z=0;q.vx*=.42;q.vy*=.42;ur.push([k/240,'terra',.7])}}
   for(const b of l){b.x+=b.vx*dt;b.y+=b.vy*dt;const v=Math.hypot(b.vx,b.vy);if(v>0&&!(b===q&&volo>0)){const n=Math.max(0,v-BA*(b.r<BR?1.250:1)*dt);b.vx*=n/v;b.vy*=n/v;if(n>0)muove=true}
    if(Math.abs(b.x)>BX-b.r){b.x=Math.sign(b.x)*(BX-b.r);if(Math.abs(b.vx)>.3)ur.push([k/240,'sponda',.4]);b.vx*=-.55}if(b.y>BL-b.r){b.y=BL-b.r;if(b.vy>.3)ur.push([k/240,'sponda',.6]);b.vy*=-.35}if(b.y<b.r&&b.vy<0){b.y=b.r;b.vy*=-.3}}
   for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const a=l[i],b=l[j],R=a.r+b.r;if(a.z>R*.9||b.z>R*.9)continue;const x=b.x-a.x,y=b.y-a.y,d=Math.hypot(x,y);if(d>=R||!d)continue;const nx=x/d,ny=y/d,o=R-d,M=a.m+b.m;a.x-=nx*o*b.m/M;a.y-=ny*o*b.m/M;b.x+=nx*o*a.m/M;b.y+=ny*o*a.m/M;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v>=0)continue;const J=-1.780*v/(1/a.m+1/b.m);a.vx-=J*nx/a.m;a.vy-=J*ny/a.m;b.vx+=J*nx/b.m;b.vy+=J*ny/b.m;if(-v>.15)ur.push([k/240,'palla',lim(-v/5,.15,1)])}
   if(!muove&&k>4)break}f.push(l.map(b=>[r3(b.x),r3(b.y),0]));return{f,ur,ms:k/240*1000,b:l.map(b=>[r3(b.x),r3(b.y)])}},
 dis=(s,b)=>Math.hypot(b[0]-s.pal[0],b[1]-s.pal[1])-BR-PR;
GAMES.bocce=board({name:'Bocce',cat:'azione',np:[2],open:true,BX,BL,BR,PR,BA,lancia,dis,lun:[7,12,15],lunTitle:'A quanti punti si arriva?',lunBtn:k=>k+' punti',lunLabel:k=>`A ${k} punti`,info:'Quattro bocce a testa: accosta al pallino, o boccia quelle dell\'altro. Ogni boccia più vicina vale un punto.',
 start(o){const{z,...s}=base('bocce',o);return this.nuova(Object.assign(s,{lun:[7,12,15].includes(+o.lun)?+o.lun:7,pts:z(),mano:0,apre:s.first%2,tiro:null,fs:null}))},
 nuova(s){s.mano++;s.passo='pallino';s.pal=null;s.b=[];s.res=[4,4];s.turn=s.apre;return s},
 who:s=>s.phase==='play'&&s.passo!=='conta'?[s.turn]:[],
 // Chi ha il punto e quante bocce valgono
 punto(s){const d=[0,1].map(p=>s.b.filter(b=>b[2]===p).map(b=>dis(s,b)).sort((a,b)=>a-b)),m=d.map(l=>l[0]??1e9),w=m[0]<m[1]?0:1;return m[0]===m[1]?{w:-1,v:0}:{w,v:d[w].filter(x=>x<m[1-w]).length,d}},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(a.resa){s.pts[1-p]=Math.max(s.pts[1-p],s.pts[p]+1);winOne(s,oneHot(2,1-p));s.fs={n:s.n,k:'resa',p,fin:1};return s}
  if(s.passo==='conta'){if(a.via!==s.mano)return null;s.tiro=null;return this.nuova(s)}
  if(s.turn!==p||!num(a.d,a.f)||Math.abs(a.d)>.5||a.f<0||a.f>1)return null;const pal=s.passo==='pallino',t={p,d:r3(a.d),f:r3(a.f),al:pal?0:+!!a.al,pal:+pal,pre:s.b,prp:s.pal},r=lancia(this.ferme(s),t);s.tiro={...t,ms:Math.round(r.ms)};
  if(pal){const q=r.b.at(-1);s.pal=q[1]<4.500?[q[0]*.5,6]:q[1]>BL-.6?[q[0],BL-1.200]:q;s.passo='gioca';return s}
  s.pal=r.b[0];s.b=[...s.b.map((b,i)=>[...r.b[i+1],b[2]]),[...r.b.at(-1),p]];s.res[p]--;
  const c=[0,1].map(q=>s.b.filter(b=>b[2]===q).length),o=this.punto(s);if(!s.res[0]&&!s.res[1]){s.passo='conta';if(o.w>=0){s.pts[o.w]+=o.v;s.apre=o.w;if(s.pts[o.w]>=s.lun){winOne(s,oneHot(2,o.w));s.fs={n:s.n,k:'bocvinta',p:o.w,v:s.pts.join(' a '),fin:1};return s}s.fs={n:s.n,k:'bocmano',p:o.w,v:o.v}}return s}
  let q=!c[1-p]?1-p:o.w<0?1-p:1-o.w;if(!s.res[q])q=1-q;s.turn=q;return s},
 ferme:s=>s.pal?[[...s.pal,PR,.12],...s.b.map(b=>[b[0],b[1],BR,1])]:[],
 cpu(s,p){const er=(x,e)=>x+ga()*e*ERR();if(s.passo==='pallino')return{d:er(0,.06),f:.3+Math.random()*.35,al:0};const F=this.ferme(s),val=t=>{const r=lancia(F,{...t,pal:0}),S={pal:r.b[0],b:[...s.b.map((b,i)=>[...r.b[i+1],b[2]]),[...r.b.at(-1),p]]},o=this.punto(S);const mie=S.b.filter(b=>b[2]===p).map(b=>dis(S,b));return(o.w===p?o.v:-o.v)*2-Math.min(...mie)*.6},[X,Y]=s.pal,D=Math.hypot(X,Y),d0=Math.atan2(X,Y);let b=null;
  const pr=[];for(let i=0;i<26;i++)pr.push({d:d0+ga()*.09,f:lim((D-1.200+ga()*1.300)/18.300,0,1),al:0});for(const q of s.b)if(q[2]!==p)for(let i=0;i<4;i++)pr.push({d:Math.atan2(q[0],q[1])+ga()*.02,f:lim((Math.hypot(q[0],q[1])-.25-1.200+ga()*.2)/18.300,0,1),al:1});for(const t of pr){const v=val(t);if(!b||v>b.v)b={v,t}}return{d:lim(er(b.t.d,.016),-.5,.5),f:lim(er(b.t.f,.028),0,1),al:b.t.al}},
 ritardo:s=>(s.tiro?.ms||0)+500,pausa:s=>(s.tiro?.ms||0)+1900+(s.fs?1500:0)});

// ================= Basket. Canestro nell'origine a 3,05 m; il tabellone sta dietro (z negativo). x di lato, y in alto, z verso chi tira
const KG=9.810,KH=3.050,KR=.2286,KB=.119,KM=2.100,KZ=-.4,POSTI=[[0,4.600,2],[-42,4.900,2],[42,4.900,2],[0,6.750,3],[-38,6.750,3],[38,6.750,3],[-70,5.400,2],[70,5.400,2],[0,8.500,3],[-22,5.800,2],[22,5.800,2]],
 giusta=(R)=>{const e=(R>6?51:53)*Math.PI/180,h=KH-KM;return{e,v:Math.sqrt(KG*R*R/(2*Math.cos(e)**2*(R*Math.tan(e)-h)))}},
 tira=(k,t)=>{const[g,R]=POSTI[k],a=g*Math.PI/180,{e,v}=giusta(R),w=v*(1+t[0]),dx=-Math.sin(a),dz=-Math.cos(a),c=Math.cos(t[1]),n=Math.sin(t[1]),ux=dx*c-dz*n,uz=dz*c+dx*n,p=[Math.sin(a)*R,KM,Math.cos(a)*R],V=[ux*Math.cos(e)*w,Math.sin(e)*w,uz*Math.cos(e)*w],f=[],ur=[],dt=1/480;let ok=0,te=0,cad=0,i=0;
  for(;i<480*4.500;i++){if(i%8===0)f.push(p.map(r3));const y0=p[1];V[1]-=KG*dt;for(let j=0;j<3;j++)p[j]+=V[j]*dt;const col=(nx,ny,nz,d,re,che)=>{p[0]+=nx*d;p[1]+=ny*d;p[2]+=nz*d;const q=V[0]*nx+V[1]*ny+V[2]*nz;if(q<0){V[0]-=(1+re)*q*nx;V[1]-=(1+re)*q*ny;V[2]-=(1+re)*q*nz;if(-q>.4)ur.push([i/480,che,lim(-q/6,.1,1)])}};
   // Tabellone
   if(Math.abs(p[0])<.915&&p[1]>2.900&&p[1]<3.975&&Math.abs(p[2]-KZ)<KB)col(0,0,p[2]>KZ?1:-1,KB-Math.abs(p[2]-KZ),.68,'tab');
   const d=Math.hypot(p[0],p[2]);if(d>.001){const X=p[0]/d*KR,Z=p[2]/d*KR,x=p[0]-X,y=p[1]-KH,z=p[2]-Z,l=Math.hypot(x,y,z);if(l<KB+.009&&l>0)col(x/l,y/l,z/l,KB+.009-l,.52,'ferro')}
   if(!ok&&V[1]<0&&y0>=KH&&p[1]<KH&&d<KR){ok=1;te=i/480;ur.push([te,'rete',1])}if(ok&&p[1]<KH&&p[1]>KH-.42){V[0]*=.985;V[2]*=.985;if(V[1]<-2.600)V[1]*=.985}
   if(p[1]<KB&&V[1]<0){p[1]=KB;V[1]*=-.72;V[0]*=.8;V[2]*=.8;ur.push([i/480,'terra',.8]);cad||=i/480}if(cad&&i/480>cad+.35)break}
  return{f,ur,ok,te:te*1000,ms:i/480*1000,pul:ok&&!ur.some(u=>u[1]==='ferro'||u[1]==='tab')}};
GAMES.basket=board({name:'Basket',cat:'azione',np:[2],online:true,POSTI,KH,KR,KB,KM,KZ,giusta,tira,TEMPO:45,attesa:()=>3e5,lun:[5,10,45],lunTitle:'Come si gioca?',lunBtn:k=>k===45?'45 secondi':k+' tiri',lunLabel:k=>k===45?'Gara a tempo':`${k} tiri a testa`,info:'Lancia la palla col dito. A turni, sempre dalla stessa posizione, oppure tutti e due insieme contro il tempo.',
 start(o){const{z,...s}=base('basket',o);Object.assign(s,{lun:[5,10,45].includes(+o.lun)?+o.lun:5,pts:z(),fatti:[0,0],posti:[],tiro:null,sto:[[],[]],fs:null,seme:rnd(1e6)});let l=[];while(s.posti.length<30){if(!l.length)l=mix([...POSTI.keys()].filter(k=>k!==s.posti.at(-1)));s.posti.push(l.pop())}s.posti[0]=0;if(s.lun===45){s.turn=-1;s.passo='pronti';s.ok=s.names.map((_,p)=>+!!s.bots[p])}else s.passo='turni';return s},
 who:s=>s.phase!=='play'?[]:s.passo==='pronti'?umani(s).filter(p=>!s.ok[p]):s.passo==='turni'?[s.turn]:[0,1],
 posto:s=>s.posti[Math.min(...s.fatti)%30],
 fine(s){const w=s.pts[0]===s.pts[1]?-1:s.pts[0]>s.pts[1]?0:1;winOne(s,w<0?[1,1]:oneHot(2,w));s.fs={n:s.n,k:w<0?'baspari':'basvinta',p:w<0?null:w,v:s.pts.join(' a '),fin:1};return s},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.ev=null;
  if(s.passo==='pronti')return COOP.pronti(s,p,a,s=>{s.passo='tempo';s.ini=Date.now()+3500;s.fine=s.ini+this.TEMPO*1000});
  if(s.passo==='tempo'){if(a.tempo)return Date.now()>=s.fine-900?this.fine(s):null;if(a.c!==2&&a.c!==3||Date.now()>s.fine+2500||Date.now()<s.ini)return null;s.pts[p]+=a.c;s.fatti[p]++;s.ev={t:'punto',p,v:a.c};return s}
  if(s.turn!==p||!Array.isArray(a.t)||!num(...a.t)||Math.abs(a.t[0])>.5||Math.abs(a.t[1])>.6)return null;const k=this.posto(s),t=a.t.map(x=>Math.round(x*1e4)/1e4),r=tira(k,t),v=r.ok?POSTI[k][2]:0;s.tiro={p,k,t,ok:r.ok,te:Math.round(r.te),ms:Math.round(r.ms)};s.fatti[p]++;s.pts[p]+=v;s.sto[p].push(v);if(v&&r.pul)s.fs={n:s.n,k:'baspul',p,v};s.turn=1-p;
  const[A,B]=s.fatti;if(A===B&&A>=s.lun){if(s.pts[0]!==s.pts[1]||A>=s.lun+10)return this.fine(s);if(A===s.lun)s.fs={n:s.n,k:'basoltre',p:null}}return s},
 cpu(s,p){if(s.passo==='pronti')return{ok:1};if(s.passo==='tempo')return{c:rnd(4)?2:3};return{t:[ga()*.034*[1.5,1,.7][DIFF],ga()*.034*[1.5,1,.7][DIFF]]}},
 ritardo:s=>s.tiro?(s.fs?.k==='baspul'?s.tiro.te+350:s.tiro.ms+250):0,pausa:s=>s.passo==='tempo'?Math.max(0,s.ini-Date.now())+2300+rnd(3300):(s.tiro?.ms||0)+2300+(s.fs?1700:0)});

// ================= Braccio di ferro. Tre prove di 3-4 secondi che si alternano; ognuno manda la sua forza (0-100) e il braccio si sposta. pos>0: vince il giocatore 0
const PROVE=['tocca','ago','tieni'];
GAMES.braccio=board({name:'Braccio di ferro',cat:'azione',np:[2],online:true,games:true,to:()=>[2,1,3],PROVE,attesa:()=>1e5,info:'Prove veloci di forza, ritmo e precisione. Chi fa meglio piega il braccio dell\'altro un po\' alla volta.',
 start(o){const{z,...s}=base('braccio',o);return Object.assign(s,{tot:o.tot||z(),turn:-1,passo:'gioca',pos:0,giro:0,f:[null,null],ult:null,prove:mix([0,1,2]).concat(mix([0,1,2]),mix([0,1,2]),mix([0,1,2]),mix([0,1,2])),seme:rnd(1e6),fs:null})},
 who:s=>s.phase==='play'?[0,1].filter(p=>s.f[p]===null):[],
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro||!num(a.f)||a.f<0||a.f>100||s0.f[p]!==null)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.f[p]=Math.round(a.f);if(s.f.some(x=>x===null))return s;
  const da=s.pos,d=(s.f[0]-s.f[1])*(.85+s.giro*.09);s.pos=lim(Math.round(s.pos+d),-100,100);s.ult={f:s.f,da,n:s.n,pr:s.prove[s.giro%15]};s.f=[null,null];s.giro++;if(Math.abs(s.pos)>=100||s.giro>=12){const w=s.pos===0?-1:s.pos>0?0:1;s.giu=+(Math.abs(s.pos)>=100);chiudi(s,w,w<0?{k:'brpari'}:{k:'brvinta',p:w,v:s.giu})}return s},
 cpu:(s,p)=>({g:s.giro,f:lim([44,58,72][DIFF]+ga()*30,20,96)}),ritardo:s=>s.fs?.fin?1900:0,pausa:s=>s.ult?.n===s.n?7000+rnd(900):5600});
}
