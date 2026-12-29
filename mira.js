// ---- Ping pong e Tiro con l'arco. Regole e fisica; i disegni stanno in mira-viste.js
{
const lim=(x,a,b)=>x<a?a:x>b?b:x,r3=x=>Math.round(x*1000)/1000,ga=()=>(Math.random()+Math.random()+Math.random()-1.500)/1.500,num=(...a)=>a.every(Number.isFinite),zeri=s=>s.names.map(()=>0);

// ================= Ping pong. Metri, visti da chi colpisce: x a destra, y sopra il tavolo, z in avanti, la rete a z=0
const SL=1.250,L=1.370,LX=.7625,RE=.1525,R=.020,FZ=L+.280,
 g1=s=>9.800+s*7,
 // La velocita' massima che passa sopra la rete da qui
 vmax=(b,a)=>{const u=-b.z/(a.d-b.z),h=RE+R+.018-b.y*(1-u)-R*u,D=Math.hypot(a.x-b.x,a.d-b.z);return h<=0?30:D/Math.sqrt(h*2/(g1(a.s)*u*(1-u)))},
 // Il volo intero: pezzi di parabola, com'e' finita e dove si puo' ribattere
 volo=(b,a,srv)=>{const P=[],g=g1(a.s);let t=0,p={...b};const pezzo=(vx,vy,vz,G,T,ax=0)=>{const q={t0:t,T,x:p.x,y:p.y,z:p.z,vx,vy,vz,G,ax};P.push(q);t+=T;p={x:p.x+vx*T+ax*T*T/2,y:p.y+vy*T-G*T*T/2,z:p.z+vz*T};return q},cade=(vx,vz,vy=0)=>pezzo(vx,vy,vz,9.800,(vy+Math.sqrt(vy*vy+19.600*Math.max(.01,p.y+.760)))/9.800);
  if(srv){const z=-.720,T=(z-p.z)/a.v;pezzo((a.x-p.x)*.35/T*.6,(R-p.y+4.900*T*T)/T,a.v,9.800,T);p.y=R}
  const D=Math.hypot(a.x-p.x,a.d-p.z),T=D/a.v,vz=(a.d-p.z)/T,ax=a.k*2.400,vx=(a.x-p.x)/T-ax*T/2,vy=(R-p.y+g*T*T/2)/T,tr=-p.z/vz,yr=p.y+vy*tr-g*tr*tr/2,xr=p.x+vx*tr+ax*tr*tr/2;
  if(yr<RE+R&&Math.abs(xr)<.92){pezzo(vx,vy,vz,g,tr,ax);p.z=-.025;cade(vx*.1,-.35,.3);const q=P.at(-1);return{P,e:'rete',ms:t*1000,t1:q.t0}}
  pezzo(vx,vy,vz,g,T,ax);if(Math.abs(p.x)>LX+.012||p.z>L+.012){p.y=R;cade(vx,vz,vy-g*T);return{P,e:'fuori',ms:t*1000}}
  p.y=R;const tb=t,vb=Math.abs(vy-g*T)*.86*(1-.12*a.s),v2=vz*(.82+.14*a.s),x2=vx*.85+ax*T*.8+a.k*.5,G=9.800+a.s*2,tp=(FZ-p.z)/v2,k=vb*vb-2*G*.09,td=k>0?(vb+Math.sqrt(k))/G:vb/G,th=Math.min(tp,td),h={x:r3(p.x+x2*th),y:r3(Math.max(.05,p.y+vb*th-G*th*th/2)),z:r3(p.z+v2*th)};pezzo(x2,vb,v2,G,th);const tt=t;cade(x2,v2,vb-G*th);return{P,e:'ok',tb,th:tt,h,ms:t*1000}},
 dove=(V,t)=>{let q=V.P[0];for(const x of V.P)if(t>=x.t0)q=x;const u=Math.min(t-q.t0,q.T);return[q.x+q.vx*u+q.ax*u*u/2,q.y+q.vy*u-q.G*u*u/2,q.z+q.vz*u]};
GAMES.pong=board({name:'Ping pong',cat:'azione',np:[2],online:true,L,LX,RE,R,FZ,SL,volo,dove,vmax,lun:[7,11],lunDef:11,lunTitle:'A quanto si arriva?',lunBtn:k=>k+' punti',lunLabel:k=>`A ${k} punti`,attesa:()=>1e5,info:'Uno contro uno in 3D: colpisci la pallina col dito al momento giusto. Veloce, tagliata o angolata, decidi tu.',
 start(o){const{z,...s}=base('pong',o);Object.assign(s,{lun:+o.lun===7?7:11,pts:z(),batte:s.first%2,colpo:null,sc:0,rec:0,fine:null,fs:null});return this.servizio(s)},
 servizio(s){const n=s.pts[0]+s.pts[1],pari=Math.min(...s.pts)>=s.lun-1;s.turn=(s.first+(pari?n:n>>1))%2;s.batte=s.turn;s.srv=1;s.palla={x:.18,y:.24,z:-L-.12};s.sc=0;return s},
 punto(s,w,k){s.pts[w]++;s.rec=Math.max(s.rec,s.sc);s.fine={k,w,sc:s.sc};const[a,b]=[s.pts[w],s.pts[1-w]];if(a>=s.lun&&a-b>1){winOne(s,oneHot(2,w));s.fs={n:s.n,k:'povinta',p:w,v:a+' a '+b,fin:1};return s}const m=Math.max(a,b)>=s.lun-1&&a!==b;if(s.sc>=12)s.fs={n:s.n,k:'poscambio',p:w,v:s.sc};this.servizio(s);s.mp=+m;return s},
 play(s0,p,a){if(s0.phase!=='play'||!a||s0.turn!==p)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.fine=null;if(a.m){if(s.srv)return null;s.colpo={...s.colpo,m:1,da:s.colpo.th+240,ms:Math.max(350,s.colpo.ms-s.colpo.th-240)};return this.punto(s,1-p,'mancata')}
  const c=a.c;if(!c||!num(c.x,c.d,c.v,c.s,c.k)||Math.abs(c.x)>2||c.d<.1||c.d>2.500||c.v<2||c.v>20||Math.abs(c.s)>1||Math.abs(c.k)>1||s.srv&&c.v>7.600)return null;const q={x:r3(c.x),d:r3(c.d),v:r3(c.v),s:r3(c.s),k:r3(c.k)},V=volo(s.palla,q,s.srv);s.colpo={p,c:q,b:s.palla,srv:s.srv,ms:Math.round(V.ms*SL)};s.sc++;
  if(V.e!=='ok')return this.punto(s,1-p,V.e);s.srv=0;s.palla={x:-V.h.x,y:V.h.y,z:-V.h.z};s.colpo.th=Math.round(V.th*1000*SL);s.turn=1-p;return s},
 // Un colpo pulito verso x,d con la forza voluta (0-1), senza mandarlo in rete
 colpo(b,x,d,f,s,srv){const a={x,d,s,k:0,v:0};a.v=srv?4.600+f*2.300:lim(4.200+f*10,3.600,Math.min(16,vmax(b,a)*.97));if(srv){for(let i=0;i<9&&volo(b,a,1).e==='rete';i++)a.v-=.35}return a},
 cpu(s,p){if(s.srv){const a=this.colpo(s.palla,ga()*.5,.75+Math.random()*.4,Math.random()*.8,Math.random()*.5,1);a.k=ga()*.4;return{c:a}}const c=s.colpo.c,b=s.palla,gap=s.pts[p]-s.pts[1-p],pm=.080+Math.max(0,c.v-6)*.032+Math.max(0,Math.abs(b.x)-.25)*.16+Math.abs(c.k)*.05+Math.max(0,c.d-1.150)*.3+gap*.007+s.sc*.006;if(Math.random()<pm*[1.9,1,.5][DIFF])return{m:1};
  const alta=b.y>.300,a=this.colpo(b,lim(ga()*.85,-.7,.7),.7+Math.random()*.42,alta?.55+Math.random()*.35:Math.random()*.55,alta?.2:Math.random()<.2?-.5:.25+Math.random()*.5);a.x+=ga()*.13;a.d+=ga()*.13;a.k=Math.random()<.25?ga()*.6:0;a.v*=1+ga()*.03;return{c:a}},
 dopo:s=>s.colpo?(s.fine?s.colpo.ms+650:s.colpo.th):0,
 ritardo(s){return s.fine?s.colpo.ms+300:0},pausa(s){return s.colpo&&!s.fine?Math.max(120,s.colpo.th-20):this.dopo(s)+1500+(s.fs?1900:0)}});

// ================= Tiro con l'arco. Il bersaglio ha raggio 1, ogni anello e' largo un decimo; [0,0] e' il centro, y verso l'alto
const anello=(x,y)=>{const r=Math.max(0,Math.hypot(x,y)-.015);return r>1?0:Math.max(1,10-Math.floor(r*10))},DIST=[30,50,70];
GAMES.arco=board({name:'Tiro con l\'arco',cat:'azione',np:[2,3,4,5,6],open:true,anello,lun:[3,5],lunTitle:'Quante serie da tre frecce?',lunBtn:k=>k+' serie',lunLabel:k=>k+' serie da tre',spinta:g=>g.v*.045*g.d/50,info:'Tieni premuto per tendere l\'arco, mira e lascia. Conta il vento, la distanza e la mano ferma. Le ultime serie hanno il bersaglio che si muove.',
 start(o){const{z,...s}=base('arco',o),k=+o.lun===5?5:3,ord=k===3?[0,1,2]:[0,1,1,2,2];return Object.assign(s,{lun:k,pts:zeri(s),serie:0,fatti:0,gare:ord.map((d,i)=>({d:DIST[d],v:i?(rnd(2)?1:-1)*(1+rnd(8)):rnd(5)-2,m:+(i===k-1||k===5&&i===2)})),fre:[],sto:s.names.map(()=>[]),x:zeri(s),ev:null,fs:null})},
 gara:s=>s.gare[Math.min(s.serie,s.lun-1)],
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!Array.isArray(a?.t)||a.t.length!==2||!a.t.every(x=>num(x)&&Math.abs(x)<9))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;const[x,y]=a.t.map(r3),v=anello(x,y);if(!s.fre.length)s.pre=null;s.fre.push([x,y,v]);s.pts[p]+=v;const cx=Math.hypot(x,y)<=.055;if(cx)s.x[p]++;s.ev={p,x,y,v,i:s.fre.length-1,g:s.serie};if(cx)s.fs={n:s.n,k:'arx',p};
  if(s.fre.length===3){const t=s.fre.reduce((a,f)=>a+f[2],0);s.sto[p].push(t);if(t===30)s.fs={n:s.n,k:'ar30',p};s.pre={p,fre:s.fre,t,g:s.serie};s.fre=[];s.turn=(p+1)%s.np;if(++s.fatti%s.np===0){s.serie++;if(s.serie>=s.lun){// a pari punti decidono i centri perfetti
     const w=s.pts.map((v,q)=>v*100+s.x[q]),m=Math.max(...w),c=w.filter(v=>v===m).length;winOne(s,w);s.fs={n:s.n,k:c>1?'arpari':'arvinta',p:c>1?null:w.indexOf(m),v:Math.max(...s.pts),fin:1}}}}return s},
 cpu(s,p){const g=this.gara(s),e=.300*[1.5,1,.62][DIFF]*(g.d/50)**.6*(g.m?1.450:1);return{t:[ga()*e*1.500,ga()*e*1.500]}},ritardo:()=>1150,pausa:s=>(s.ev?1500:0)+(s.fs?2100:0)+1500+rnd(500)});
}
