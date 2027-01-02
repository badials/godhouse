// ---- Motore 3D della Godhouse: piccolo, senza librerie. Un solo canvas per tutta la pagina, che passa da una mappa all'altra
var TRE=(()=>{
const TAU=6.28318,lim=(v,a,b)=>v<a?a:v>b?b:v,li=(a,b,t)=>{t=lim((t-a)/(b-a),0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,
 hex=c=>typeof c==='string'?[1,3,5].map(i=>Math.pow(parseInt(c.slice(i,i+2),16)/255,2.2)):c,
 sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 // Matrici a colonne
 mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 persp=(f,a,n,z)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])},
 orto=(r,n,z)=>new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(z-n),0,0,0,-(z+n)/(z-n),1]),
 guarda=(e,a)=>{const z=norm(sub(e,a)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])},
 modello=(p,ry=0,rx=0,rz=0,s=1)=>{const[a,b,c]=Array.isArray(s)?s:[s,s,s],cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);return new Float32Array([(cy*cz+sy*sx*sz)*a,cx*sz*a,(-sy*cz+cy*sx*sz)*a,0,(-cy*sz+sy*sx*cz)*b,cx*cz*b,(sy*sz+cy*sx*cz)*b,0,sy*cx*c,-sx*c,cy*cx*c,0,p[0],p[1],p[2],1])};
// ---- Forme. Ogni vertice: posizione, normale, colore, modo (0 normale, 1 acqua, 2 con figura), uv
const B=()=>({v:[]}),ver=(m,p,n,c,o=0,u=0,w=0)=>m.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],o,u,w),
 tri=(m,a,b,c,k,o=0)=>{k=hex(k);const n=norm(cross(sub(b,a),sub(c,a)));ver(m,a,n,k,o);ver(m,b,n,k,o);ver(m,c,n,k,o)},quad=(m,a,b,c,d,k)=>{tri(m,a,b,c,k);tri(m,a,c,d,k)},
 gira=(x,z,r)=>[x*Math.cos(r)+z*Math.sin(r),-x*Math.sin(r)+z*Math.cos(r)],
 // Scatola col centro della base in p
 box=(m,p,[w,h,d],k,r=0)=>{const q=(a,b,c)=>{const[x,z]=gira(a*w/2,c*d/2,r);return[p[0]+x,p[1]+b*h,p[2]+z]};quad(m,q(-1,0,1),q(1,0,1),q(1,1,1),q(-1,1,1),k);quad(m,q(1,0,-1),q(-1,0,-1),q(-1,1,-1),q(1,1,-1),k);quad(m,q(1,0,1),q(1,0,-1),q(1,1,-1),q(1,1,1),k);quad(m,q(-1,0,-1),q(-1,0,1),q(-1,1,1),q(-1,1,-1),k);quad(m,q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1),k);quad(m,q(-1,0,-1),q(1,0,-1),q(1,0,1),q(-1,0,1),k)},
 tetto=(m,p,[w,h,d],k,r=0)=>{const q=(a,b,c)=>{const[x,z]=gira(a*w/2,c*d/2,r);return[p[0]+x,p[1]+b*h,p[2]+z]};quad(m,q(-1,0,1),q(1,0,1),q(1,1,0),q(-1,1,0),k);quad(m,q(1,0,-1),q(-1,0,-1),q(-1,1,0),q(1,1,0),k);tri(m,q(1,0,1),q(1,0,-1),q(1,1,0),k);tri(m,q(-1,0,-1),q(-1,0,1),q(-1,1,0),k)},
 cil=(m,p,r0,r1,h,k,n=12,liscio=true,kt)=>{const c=hex(k),t=hex(kt||k),s=(r0-r1)/h;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=(w,r,y)=>[p[0]+Math.sin(w)*r,p[1]+y,p[2]+Math.cos(w)*r],na=norm([Math.sin(a),s,Math.cos(a)]),nb=norm([Math.sin(b),s,Math.cos(b)]),q=[P(a,r0,0),P(b,r0,0),P(b,r1,h),P(a,r1,h)];if(liscio){ver(m,q[0],na,c);ver(m,q[1],nb,c);ver(m,q[2],nb,c);ver(m,q[0],na,c);ver(m,q[2],nb,c);ver(m,q[3],na,c)}else quad(m,...q,c);if(r1>0)tri(m,q[3],q[2],[p[0],p[1]+h,p[2]],t);tri(m,q[1],q[0],p,c)}},
 sfe=(m,p,r,k,sy=1,n=12,f)=>{const c=hex(k),P=(i,j)=>{const a=i/n*TAU,b=j/(n/2)*Math.PI,u=[Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a)],g=f?f(i%n,j):1;return[[p[0]+u[0]*r*g,p[1]+u[1]*r*sy*g,p[2]+u[2]*r*g],norm([u[0],u[1]/sy,u[2]])]};for(let i=0;i<n;i++)for(let j=0;j<n/2;j++){const a=P(i,j),b=P(i,j+1),d=P(i+1,j+1),e=P(i+1,j);if(f){if(j<n/2-1)tri(m,a[0],b[0],d[0],c);if(j)tri(m,a[0],d[0],e[0],c)}else{for(const q of[a,b,d,a,d,e])ver(m,...q,c)}}},
 // Figura piana con un'immagine dell'atlante: quattro angoli, in senso antiorario da in basso a sinistra
 fig=(m,a,b,c,d,i,k)=>{k=hex(k);const n=norm(cross(sub(b,a),sub(c,a))),u=i%8/8,v=(i>>3)/8,e=.004,q=.125;const A=[u+e,v+q-e],C=[u+q-e,v+e];ver(m,a,n,k,2,A[0],A[1]);ver(m,b,n,k,2,C[0],A[1]);ver(m,c,n,k,2,C[0],C[1]);ver(m,a,n,k,2,A[0],A[1]);ver(m,c,n,k,2,C[0],C[1]);ver(m,d,n,k,2,A[0],C[1])},
 caso=s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296),
 alea=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},
 rumore=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);return mix(mix(alea(i,j),alea(i+1,j),u),mix(alea(i,j+1),alea(i+1,j+1),u),v)};
// Curva morbida tra i punti, presa a passi uguali
const curva=(l,n)=>{const f=[],P=i=>l[lim(i,0,l.length-1)];for(let i=0;i<l.length-1;i++)for(let k=0;k<24;k++){const t=k/24,a=P(i-1),b=P(i),c=P(i+1),d=P(i+2);f.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}f.push(l.at(-1));const s=[0];for(let i=1;i<f.length;i++)s.push(s[i-1]+Math.hypot(f[i][0]-f[i-1][0],f[i][2]-f[i-1][2]));const L=s.at(-1),o=[];for(let i=0,j=0;i<=n;i++){const d=L*i/n;while(j<s.length-2&&s[j+1]<d)j++;const t=lim((d-s[j])/((s[j+1]-s[j])||1),0,1);o.push([0,1,2].map(k=>mix(f[j][k],f[j+1][k],t)))}return o};
// Terreno: base(x,z) e' la forma dell'isola, vie le strade che il terreno deve seguire. Restituisce anche l'altezza in ogni punto
const terreno=(m,{x0,x1,z0,z1,st=.45,base,vie,col,lar=1})=>{
 const nx=Math.round((x1-x0)/st),nz=Math.round((z1-z0)/st),W=nx+1,H=new Float32Array(W*(nz+1)),D=new Float32Array(W*(nz+1)).fill(9);
 const alt=(x,z)=>{let w=0,y=0,d=99;for(const p of vie){const a=p[0]-x,b=p[2]-z,q=a*a+b*b;if(q>9)continue;const u=1/(q+.04)/(q+.04);w+=u;y+=u*p[1];if(q<d)d=q}d=Math.sqrt(d);const b=base(x,z);return[w?mix(b,y/w-.06,1-li(.75*lar,2.3*lar,d)):b,d]};
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const[h,d]=alt(x0+i*st,z0+j*st);H[j*W+i]=h;D[j*W+i]=d}
 const V=(i,j)=>{const a=(alea(i,j)-.5)*st*.5,b=(alea(j+99,i)-.5)*st*.5,k=D[j*W+i]<1?0:1;return[x0+i*st+a*k,H[j*W+i],z0+j*st+b*k]};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=V(i,j),b=V(i,j+1),c=V(i+1,j+1),d=V(i+1,j);if(Math.max(a[1],b[1],c[1],d[1])<-.5)continue;const T=(p,q,r,e)=>{const n=norm(cross(sub(q,p),sub(r,p)));tri(m,p,q,r,col((p[0]+q[0]+r[0])/3,(p[1]+q[1]+r[1])/3,(p[2]+q[2]+r[2])/3,n[1],e,alea(i*7+p[0]*9|0,j*5+1)))},di=Math.min(D[j*W+i],D[(j+1)*W+i],D[j*W+i+1],D[(j+1)*W+i+1]);if((i+j)%2){T(a,b,c,di);T(a,c,d,di)}else{T(a,b,d,di);T(b,c,d,di)}}
 return(x,z)=>{const u=lim((x-x0)/st,0,nx-.001),v=lim((z-z0)/st,0,nz-.001),i=u|0,j=v|0,a=u-i,b=v-j;return mix(mix(H[j*W+i],H[j*W+i+1],a),mix(H[(j+1)*W+i],H[(j+1)*W+i+1],a),b)}},
 // Mare: il colore dipende da quanto e' basso il fondale
 mare=(m,h,{x0,x1,z0,z1},y=0,st=1)=>{const C=(x,z)=>{const d=y-h(x,z);return d<.25?hex('#c8f2ec'):d<1.1?hex('#45c4cf'):d<2?hex('#1f95bd'):hex('#1470a4')},R=46;
  const g=(a,b)=>{const p=[a,y,b];return[p,[0,1,0],C(a,b),1]};for(let x=x0;x<x1;x+=st)for(let z=z0;z<z1;z+=st){const a=g(x,z),b=g(x,z+st),c=g(x+st,z+st),d=g(x+st,z);for(const q of[a,b,c,a,c,d])ver(m,...q)}
  const L=hex('#1470a4'),f=(a,b,c,d)=>{const p=(x,z)=>ver(m,[x,y,z],[0,1,0],L,1);p(a,b);p(a,d);p(c,d);p(a,b);p(c,d);p(c,b)};f(x0-R,z0-R,x1+R,z0);f(x0-R,z1,x1+R,z1+R);f(x0-R,z0,x0,z1);f(x1,z0,x1+R,z1)};
// ---- Cose gia' pronte per le mappe
const albero=(m,p,s=1,k='#2f8a46')=>{cil(m,p,.09*s,.06*s,.5*s,'#7a4a28',6);for(let i=0;i<3;i++)cil(m,[p[0],p[1]+(.35+i*.36)*s,p[2]],(.52-i*.13)*s,0,.62*s,k,8,false)},
 pino=(m,p,s=1)=>{cil(m,p,.1*s,.07*s,1.05*s,'#8a5a36',6);sfe(m,[p[0],p[1]+1.2*s,p[2]],.68*s,'#2c7d3f',.5,10,(i,j)=>.88+alea(i,j)*.24)},
 cespo=(m,p,s=1,k='#3f9a45')=>sfe(m,[p[0],p[1]+.1*s,p[2]],.3*s,k,.75,8,(i,j)=>.85+alea(i+p[0]*9|0,j)*.3),
 sasso=(m,p,s=1,k='#a79f92')=>sfe(m,[p[0],p[1]+.05*s,p[2]],.34*s,k,.7,7,(i,j)=>.75+alea(i+p[2]*7|0,j+3)*.5),
 casa=(m,p,[w,h,d],k,r=0,t='#c4532f')=>{box(m,[p[0],p[1]-.5,p[2]],[w,h+.5,d],k,r);tetto(m,[p[0],p[1]+h,p[2]],[w*1.16,w*.38,d*1.22],t,r);const[a,b]=gira(0,d/2+.012,r);box(m,[p[0]+a,p[1],p[2]+b],[w*.2,h*.42,.03],'#6b3d22',r);for(const s of[-1,1]){const[u,v]=gira(s*w*.3,d/2+.012,r);box(m,[p[0]+u,p[1]+h*.52,p[2]+v],[w*.17,h*.22,.03],'#4f86a8',r)}},
 ombrellone=(m,p,k)=>{cil(m,p,.03,.03,.75,'#f3e6c8',5);for(let i=0;i<8;i++){const a=i/8*TAU,b=(i+1)/8*TAU,y=p[1]+.62;tri(m,[p[0]+Math.sin(a)*.5,y,p[2]+Math.cos(a)*.5],[p[0]+Math.sin(b)*.5,y,p[2]+Math.cos(b)*.5],[p[0],y+.25,p[2]],i%2?'#fff6e2':k)}};
// Pedina: corpo rotondo con braccia e piedi; la testa e' l'avatar, messo sopra dalla pagina
const pedina=k=>m=>{cil(m,[0,.06,0],.36,.2,.56,k,14);cil(m,[0,.3,0],.305,.285,.08,'#fff6e2',14);sfe(m,[0,.56,0],.17,k,.6);for(const s of[-1,1]){sfe(m,[s*.14,.05,.07],.11,'#3a2418',.6,8);sfe(m,[s*.36,.38,.08],.1,'#ffe0b8',1,8)}},
 dado=(v,k='#fff6e2',n=6)=>m=>{const q=.5,a=[1,2,3,4,5,6,7,8,9,10,11,12].filter(x=>x!==v&&x<=Math.max(n,6)),f=(b,c,d,e,i)=>{quad(m,b,c,d,e,k);const z=(p,g)=>p.map((t,j)=>t*1.004);fig(m,z(b),z(c),z(d),z(e),i,k)};
  f([-q,-q,q],[q,-q,q],[q,q,q],[-q,q,q],v);f([-q,q,q],[q,q,q],[q,q,-q],[-q,q,-q],v);f([q,-q,q],[q,-q,-q],[q,q,-q],[q,q,q],a[0]);f([-q,-q,-q],[-q,-q,q],[-q,q,q],[-q,q,-q],a[1]);f([q,-q,-q],[-q,-q,-q],[-q,q,-q],[q,q,-q],a[2]);f([-q,-q,-q],[q,-q,-q],[q,-q,q],[-q,-q,q],a[3])},
 // Casella: disco con bordo chiaro e figura sopra
 casella=(m,p,k,i,r=.62)=>{cil(m,[p[0],p[1]-.16,p[2]],r*1.08,r*1.04,.2,'#fff3d6',20);cil(m,[p[0],p[1]+.04,p[2]],r*.9,r*.86,.055,k,20);if(i!=null){const a=r*.6,y=p[1]+.1;fig(m,[p[0]-a,y,p[2]+a],[p[0]+a,y,p[2]+a],[p[0]+a,y,p[2]-a],[p[0]-a,y,p[2]-a],i,k)}},
 castello=m=>{const O='#f2b82e';box(m,[0,0,0],[.9,.62,.7],O);for(const a of[-1,1])for(const b of[-1,1]){cil(m,[a*.46,0,b*.36],.19,.18,.95,'#f8cf57',10);cil(m,[a*.46,.95,b*.36],.25,0,.36,'#c9382b',10)}box(m,[0,.62,0],[.42,.5,.4],'#f8cf57');tetto(m,[0,1.12,0],[.5,.3,.52],'#c9382b');box(m,[0,0,.36],[.26,.36,.04],'#7c1d22');cil(m,[0,1.35,0],.02,.02,.5,'#5d3a1c',5);tri(m,[0,1.83,0],[0,1.58,0],[.36,1.7,0],'#2f7fe0');tri(m,[0,1.58,0],[0,1.83,0],[.36,1.7,0],'#2f7fe0')},
 nuvola=m=>{for(const[a,b,r]of[[0,0,.8],[.8,-.1,.6],[-.8,-.12,.58],[.3,.3,.55]])sfe(m,[a,b,0],r,'#ffffff',.7,10)},
 barca=(k='#e0352b')=>m=>{const q=[[-.45,0],[.45,0],[.3,.9],[0,1.2],[-.3,.9]];box(m,[0,0,-.1],[.6,.26,1.3],k);tri(m,[-.3,0,.55],[.3,0,.55],[0,.26,1.05],k);tri(m,[.3,0,.55],[.3,.26,.55],[0,.26,1.05],k);tri(m,[-.3,.26,.55],[-.3,0,.55],[0,.26,1.05],k);tri(m,[-.3,.26,.55],[0,.26,1.05],[.3,.26,.55],k);cil(m,[0,.2,0],.035,.03,1.7,'#8a5a36',6);for(const s of[0,1]){const l=[[0,.45,-.04],[0,1.85,-.04],[0,.45,-.95]];s?tri(m,l[0],l[1],l[2],'#fff6e2'):tri(m,l[1],l[0],l[2],'#fff6e2')}},
 pallone=m=>{sfe(m,[0,1.5,0],.95,'#e0352b',1.1,14);for(let i=0;i<4;i++){const a=i*TAU/4;box(m,[Math.sin(a)*.2,.1,Math.cos(a)*.2],[.02,.5,.02],'#5d3a1c')}cil(m,[0,1.28,0],.99,.99,.24,'#f7c53f',14);box(m,[0,-.2,0],[.42,.34,.42],'#a8703c')};
// ---- Atlante delle figure: 1-12 numeri, poi i segni delle caselle
const SEGNI=['','1','2','3','4','5','6','7','8','9','10','11','12','+3','−3','?','borsa','ladro','tesoro','spade','freccia','via','su','giu','casa','borraccia','vento','cima','onda','stella'],
 atlante=()=>{const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),F='"Alfa Slab One",Rockwell,serif';SEGNI.forEach((s,i)=>{if(!s)return;x.save();x.translate(i%8*128+64,(i>>3)*128+64);x.textAlign='center';x.textBaseline='middle';x.lineJoin=x.lineCap='round';const n=i<13,C=n?'#7c1d22':'#fffdf4';x.fillStyle=x.strokeStyle=C;x.lineWidth=13;
  const t=(s,z)=>{x.font=`400 ${z}px ${F}`;x.fillText(s,0,5)},l=(...p)=>{x.beginPath();p.forEach((q,j)=>j?x.lineTo(...q):x.moveTo(...q));x.stroke()},p=(...q)=>{x.beginPath();q.forEach((w,j)=>j?x.lineTo(...w):x.moveTo(...w));x.closePath();x.fill()};
  if(n)t(s,s.length>1?74:90);else if(/^[+−?]/.test(s))t(s,s==='?'?108:78);else if(s==='via')t('VIA',56);
  else if(s==='borsa'){p([-38,-12],[38,-12],[46,46],[-46,46]);x.beginPath();x.arc(0,-14,24,Math.PI,0);x.stroke()}
  else if(s==='ladro'){x.beginPath();x.ellipse(0,0,52,26,0,0,TAU);x.fill();x.fillStyle='#26130c';for(const a of[-22,22]){x.beginPath();x.ellipse(a,0,13,10,0,0,TAU);x.fill()}}
  else if(s==='tesoro'){x.beginPath();x.arc(0,-4,42,Math.PI,0);x.fill();x.fillRect(-42,2,84,40);x.fillStyle='#8a5a10';x.fillRect(-10,-12,20,28)}
  else if(s==='spade'){l([-40,-42],[34,32]);l([40,-42],[-34,32]);l([10,42],[42,10]);l([-10,42],[-42,10])}
  else if(s==='freccia')p([-16,46],[-16,0],[-46,0],[0,-50],[46,0],[16,0],[16,46]);
  else if(s==='su'){l([-34,10],[0,-28],[34,10]);l([-34,44],[0,6],[34,44])}else if(s==='giu'){l([-34,-10],[0,28],[34,-10]);l([-34,-44],[0,-6],[34,-44])}
  else if(s==='casa'){p([-50,0],[0,-48],[50,0]);p([-36,0],[36,0],[36,44],[-36,44])}
  else if(s==='borraccia'){x.beginPath();x.roundRect(-28,-20,56,66,16);x.fill();x.fillRect(-12,-46,24,20)}
  else if(s==='vento'){for(const[y,w]of[[-26,22],[0,42],[26,10]]){x.beginPath();x.moveTo(-46,y);x.lineTo(w-10,y);x.arc(w-10,y-12,12,1.57,-2,true);x.stroke()}}
  else if(s==='cima'){p([-52,44],[-8,-36],[14,6],[24,-12],[52,44])}else if(s==='onda'){for(const y of[-22,8,38]){x.beginPath();for(let a=-46;a<=46;a+=4)x.lineTo(a,y+Math.sin(a*.14)*9);x.stroke()}}
  else if(s==='stella'){x.beginPath();for(let j=0;j<10;j++){const r=j%2?20:50,a=j*.6283-1.5708;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()}x.restore()});return c};
// ---- La scheda grafica
const VS=`#version 300 es
in vec3 p;in vec3 n;in vec3 c;in vec3 u;uniform mat4 V,M,L;uniform float T;out vec3 N,C,P;out vec4 S;out vec2 U;flat out int O;
void main(){vec4 w=M*vec4(p,1.);if(u.x>.5&&u.x<1.5){float e=1.-smoothstep(15.,18.,max(abs(w.x),abs(w.z)));w.y+=(sin(w.x*.9+T*1.4)+sin(w.z*1.3-T))*.035*e;}P=w.xyz;N=mat3(M)*n;C=c;U=u.yz;O=int(u.x+.5);S=L*w;gl_Position=V*w;}`,
FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 N,C,P;in vec4 S;in vec2 U;flat in int O;uniform vec3 D,K,A,G,E,Y;uniform vec4 Q;uniform vec2 R;uniform float T;uniform sampler2D F;uniform sampler2DShadow H;out vec4 o;
void main(){vec3 n=normalize(N),b=C*Q.rgb;if(O==2){vec4 t=texture(F,U);b=mix(b,pow(t.rgb,vec3(2.2)),t.a);}vec3 v=normalize(E-P);
if(O==1){vec2 q=P.xz;float a=sin(q.x*1.9+sin(q.y*1.3+T*.7)*1.6+T*.9)*sin(q.y*2.3+sin(q.x*1.1-T*.5)*1.4-T*.6);b+=smoothstep(.72,.95,a)*.16;n=normalize(vec3(sin(q.x*1.7+T)*.06,1.,cos(q.y*1.9-T*.8)*.06));}
float d=max(dot(n,D),0.),s=1.;vec3 w=S.xyz*.5+.5;if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.&&w.z<1.&&d>0.){float e=.0016+.003*(1.-d),k=1./2048.;s=0.;for(int i=-1;i<2;i+=1)for(int j=-1;j<2;j+=1)s+=texture(H,vec3(w.xy+vec2(i,j)*k*1.3,w.z-e));s/=9.;}
vec3 l=mix(Y,A,n.y*.5+.5)+K*d*s;vec3 r=b*l;if(O==1)r+=K*pow(max(dot(reflect(-D,n),v),0.),60.)*.5*s;r+=b*A*pow(1.-max(dot(n,v),0.),3.)*.35;float f=smoothstep(R.x,R.y,length(E-P));r=mix(r,G,f);r=r/(1.+r*.18);o=vec4(pow(r,vec3(1./2.2)),1.)*Q.a;}`,
OS=`#version 300 es
in vec3 p;uniform mat4 M,L;void main(){gl_Position=L*M*vec4(p,1.);}`,OF=`#version 300 es
precision mediump float;void main(){}`;
let g=null,cv=null,pr,po,ombra,fbo,tex,meshes={},un={},uo={},rotto=false,cam=null,ris=2;const SH=2048;
const prog=(a,b)=>{const q=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,a],[g.FRAGMENT_SHADER,b]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(q,h)}['p','n','c','u'].forEach((n,i)=>g.bindAttribLocation(q,i,n));g.linkProgram(q);if(!g.getProgramParameter(q,g.LINK_STATUS))throw Error(g.getProgramInfoLog(q));return q};
const accendi=()=>{if(g&&!rotto)return true;rotto=false;meshes={};cv=document.createElement('canvas');cv.className='tre';g=cv.getContext('webgl2',{antialias:true,powerPreference:'high-performance'});if(!g)return false;
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();rotto=true});
 try{pr=prog(VS,FS);po=prog(OS,OF)}catch(e){console.warn('3D',e);g=null;return false}
 for(const k of['V','M','L','T','D','K','A','G','E','Y','Q','R','F','H'])un[k]=g.getUniformLocation(pr,k);for(const k of['M','L'])uo[k]=g.getUniformLocation(po,k);
 ombra=g.createTexture();g.bindTexture(g.TEXTURE_2D,ombra);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,SH,SH,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(g.TEXTURE_2D,a,b);
 fbo=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fbo);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,ombra,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.bindFramebuffer(g.FRAMEBUFFER,null);
 tex=g.createTexture();figure();document.fonts?.load?.('40px "Alfa Slab One"').then(figure,()=>{});g.enable(g.DEPTH_TEST);g.enable(g.CULL_FACE);return true},
 figure=()=>{if(!g)return;g.bindTexture(g.TEXTURE_2D,tex);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,atlante());g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)},
 // Una forma si costruisce una volta sola e resta nella scheda grafica
 forma=(k,f)=>{if(meshes[k])return meshes[k];const m=B();f(m);const a=g.createVertexArray(),b=g.createBuffer();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(m.v),g.STATIC_DRAW);for(let i=0;i<4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,48,i*12)}g.bindVertexArray(null);return meshes[k]={a,b,n:m.v.length/12}},
 butta=k=>{const m=meshes[k];if(m){g.deleteBuffer(m.b);g.deleteVertexArray(m.a);delete meshes[k]}},
 // cose: [forma, matrice, tinta?, senza ombra?]. luce: {d,k,a,y,cielo,neb:[da,a]}
 disegna=({cam:c,cose,t,luce:l,centro,raggio=14})=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||rotto)return false;const r=Math.min(ris,devicePixelRatio||1),W=Math.round(w*r),Z=Math.round(h*r);if(cv.width!==W||cv.height!==Z){cv.width=W;cv.height=Z}
  const d=norm(l.d),ct=centro||c.at,ve=mul(orto(raggio,1,90),guarda([ct[0]+d[0]*45,ct[1]+d[1]*45,ct[2]+d[2]*45],ct)),V=mul(persp(c.fov,w/h,.3,160),guarda(c.da,c.at));cam={V,w,h,k:h/2/Math.tan(c.fov/2)};
  g.bindFramebuffer(g.FRAMEBUFFER,fbo);g.viewport(0,0,SH,SH);g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(po);g.uniformMatrix4fv(uo.L,false,ve);g.disable(g.CULL_FACE);for(const[m,q,,no]of cose){if(no)continue;g.uniformMatrix4fv(uo.M,false,q);g.bindVertexArray(m.a);g.drawArrays(g.TRIANGLES,0,m.n)}g.enable(g.CULL_FACE);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,Z);const G=hex(l.cielo);g.clearColor(...G.map(v=>Math.pow(v/(1+v*.18),1/2.2)),1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(pr);g.uniformMatrix4fv(un.V,false,V);g.uniformMatrix4fv(un.L,false,ve);g.uniform1f(un.T,t);for(const[k,v]of[['D',d],['K',l.k],['A',l.a],['Y',l.y],['G',G],['E',c.da]])g.uniform3fv(un[k],v);g.uniform2fv(un.R,l.neb);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tex);g.uniform1i(un.F,0);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,ombra);g.uniform1i(un.H,1);g.activeTexture(g.TEXTURE0);
  for(const[m,q,ti]of cose){g.uniformMatrix4fv(un.M,false,q);g.uniform4fv(un.Q,ti||[1,1,1,1]);g.bindVertexArray(m.a);g.drawArrays(g.TRIANGLES,0,m.n)}g.bindVertexArray(null);return true},
 // Dal mondo allo schermo: [x, y, scala] in pixel della pagina
 punto=p=>{const V=cam.V,w=V[3]*p[0]+V[7]*p[1]+V[11]*p[2]+V[15],x=V[0]*p[0]+V[4]*p[1]+V[8]*p[2]+V[12],y=V[1]*p[0]+V[5]*p[1]+V[9]*p[2]+V[13];return w<.1?null:[(x/w+1)/2*cam.w,(1-y/w)/2*cam.h,cam.k/w]};
// Telecamera morbida: guarda un punto da un giro, un'altezza e una distanza
const ripresa=()=>({at:null,gi:0,al:.7,di:12,verso(q,dt,v=3.2){const k=this.at?1-Math.exp(-dt*v):1;this.at=this.at?this.at.map((a,i)=>mix(a,q.at[i],k)):[...q.at];let d=q.gi-this.gi;d-=Math.round(d/TAU)*TAU;this.gi+=d*k;this.al=mix(this.al,q.al,k);this.di=mix(this.di,q.di,k)},occhio(fov=.72){const c=Math.cos(this.al);return{fov,at:this.at,da:[this.at[0]+Math.sin(this.gi)*c*this.di,this.at[1]+Math.sin(this.al)*this.di,this.at[2]+Math.cos(this.gi)*c*this.di]}}});
const GIORNO={d:[.5,.9,.45],k:[1.12,1.02,.84],a:[.36,.45,.58],y:[.22,.2,.17],cielo:'#a9dcf2',neb:[34,78]},SERA={d:[-.75,.42,.35],k:[1.45,.78,.4],a:[.4,.35,.5],y:[.24,.17,.2],cielo:'#f5a36b',neb:[30,74]};
return{get c(){return cv},get rotto(){return rotto},meno(){ris=ris>1?1:.7},accendi,forma,butta,disegna,punto,ripresa,modello,curva,terreno,mare,B,box,tetto,cil,sfe,tri,quad,fig,casella,castello,pedina,dado,albero,pino,cespo,sasso,casa,ombrellone,nuvola,barca,pallone,caso,alea,rumore,lim,li,mix,hex,gira,GIORNO,SERA,SEGNI:k=>SEGNI.indexOf(k),TAU}})();
