// ---- Beer Pong. Regole e fisica; i disegni stanno in birra-viste.js
{
// Metri, visti da chi tira: x a destra, y sopra il tavolo, z in avanti. Solo somme, prodotti e radici: cosi' il volo viene uguale su tutti i telefoni
const TL=2.400,TW=.305,CH=.120,CR=.046,CB=.032,BR=.020,SP=.096,Y0=.340,Z0=-.120,G=9.800,TAN=1.150,r3=x=>Math.round(x*1000)/1000,lim=(x,a,b)=>x<a?a:x>b?b:x,
 ga=()=>{let t=-6;for(let i=0;i<12;i++)t+=Math.random();return t},zeri=s=>s.names.map(()=>0),
 // Triangolo di n bicchieri, la punta verso chi tira
 tri=n=>{const f=n===10?4:n===6?3:n===3?2:1,o=[];for(let i=0;i<f;i++)for(let j=0;j<f-i;j++)o.push([r3((j-(f-i-1)/2)*SP),r3(TL-.075-(f===1?.083:0)-i*SP*.866),o.length]);return o},
 // m: il punto a cui si mira, all'altezza dei bordi
 tiro=([X,Z])=>{const D=Math.sqrt(X*X+(Z-Z0)*(Z-Z0)),h=D*Math.sqrt(G/(2*(D*TAN+Y0-CH)));return[X/D*h,h*TAN,(Z-Z0)/D*h]},
 vola=(m,cups)=>{let[vx,vy,vz]=tiro(m),x=0,y=Y0,z=Z0,b=0,i=-1,giu=-1,fermo=0,n=0;const P=[[x,y,z]],S=[],dt=1/480;
  for(;n<1900;n++){vy-=G*dt;x+=vx*dt;y+=vy*dt;z+=vz*dt;
   const sul=Math.abs(x)<TW&&z>0&&z<TL;
   if(sul&&y<BR&&y>-.03&&vy<0){y=BR;if(vy<-.35){b++;S.push([n,0]);vy=-vy*.760}else vy=0;vx*=vy?.930:.997;vz*=vy?.930:.997}
   if(y<CH+BR+.002)for(let k=0;k<cups.length;k++){const dx=x-cups[k][0],dz=z-cups[k][1],d=Math.sqrt(dx*dx+dz*dz)||1e-6;if(d>CR+BR+.01)continue;const ux=dx/d,uz=dz/d;
     if(giu===k||giu<0&&d<CR-.003&&y<CH-.004){giu=k;const R=CB+(CR-CB)*lim(y/CH,0,1)-BR;if(d>R){x=cups[k][0]+ux*R;z=cups[k][1]+uz*R;const v=vx*ux+vz*uz;if(v>0){vx-=1.350*v*ux;vz-=1.350*v*uz;S.push([n,1])}}if(y<.078)i=k;break}
     // Il bordo e' un anello sottile: conta il punto piu' vicino
     const ax=(d-CR)*ux,az=(d-CR)*uz,ay=y-CH,q=Math.sqrt(ax*ax+ay*ay+az*az);
     if(q<BR&&y>CH-.012){const nx=ax/(q||1),ny=ay/(q||1),nz=az/(q||1),v=vx*nx+vy*ny+vz*nz;x+=nx*(BR-q);y+=ny*(BR-q);z+=nz*(BR-q);if(v<0){vx-=1.520*v*nx;vy-=1.520*v*ny;vz-=1.520*v*nz;if(v<-.25)S.push([n,1])}}
     else if(y<=CH-.012&&d<CB+(CR-CB)*lim(y/CH,0,1)+BR&&giu!==k){const R=CB+(CR-CB)*lim(y/CH,0,1)+BR,v=vx*ux+vz*uz;x=cups[k][0]+ux*R;z=cups[k][1]+uz*R;if(v<0){vx-=1.400*v*ux;vz-=1.400*v*uz;if(v<-.25)S.push([n,1])}}}
   if(n%8===7)P.push([r3(x),r3(y),r3(z)]);
   if(i>=0||y<-.650)break;if(Math.abs(vx)+Math.abs(vy)+Math.abs(vz)<.12){if(++fermo>50)break}else fermo=0}
  P.push([r3(x),r3(y),r3(z)]);return{P,S:S.map(([n,k])=>[Math.round(n/.48),k]),i,b:b>0,ms:Math.round(n/.48)}},
 // Dove ricade all'altezza dei bordi dopo il primo rimbalzo sul tavolo
 rimba=m=>{const[vx,vy,vz]=tiro(m),t=(vy+Math.sqrt(vy*vy+2*G*(Y0-BR)))/G,z=Z0+vz*t;if(z<.02||z>TL)return null;const w=(G*t-vy)*.760,k=w*w-2*G*(CH-BR);if(k<0)return null;const u=(w+Math.sqrt(k))/G;return[vx*(t+.930*u),z+vz*.930*u]};
GAMES.birra=board({name:'Beer Pong',cat:'azione',np:[2,4],open:true,squ:s=>s.np===4?2:0,TL,TW,CH,CR,CB,BR,Y0,Z0,tri,vola,tiro,rimba,lun:[6,10],lunTitle:'Quanti bicchieri?',lunBtn:k=>k+' bicchieri',lunLabel:k=>k+' bicchieri a testa',info:'Due palline a turno, da lanciare nei bicchieri degli altri. Bordi e rimbalzi sono veri. In 4 si gioca a coppie.',
 start(o){const{z,...s}=base('birra',o),n=+o.lun===10?10:6,sq=s.first%2;s.turn=sq;return Object.assign(s,{lun:n,pts:[0,0],bic:[tri(n),tri(n)],b:0,cen:0,st:s.names.map(()=>[0,0]),sup:0,ult:0,ev:null,fs:null,rior:0})},
 sq:(s,p)=>p%2,
 // Chi della squadra ha la pallina b
 chi:(s,q,b)=>s.np===4?q+2*(b%2):q,
 cambia(s,q){s.b=0;s.cen=0;s.turn=this.chi(s,q,0);const l=s.bic[1-q];s.rior=0;if([6,3,1].includes(l.length)&&(l.length<s.lun||s.sup)){const t=tri(l.length);if(l.some((c,i)=>!t.some(d=>d[0]===c[0]&&d[1]===c[1]))){s.bic[1-q]=t.map((d,i)=>[d[0],d[1],l[i][2]]);s.rior=1}}},
 vince(s,q){winOne(s,oneHot(2,q));s.win=s.names.map((_,i)=>i%2===q);const t=s.names.filter((_,i)=>i%2===q);s.fs={n:s.n,k:'bpvinta',p:q,v:s.np===4?t:null,fin:1}},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!Array.isArray(a?.m)||a.m.length!==2||!a.m.every(Number.isFinite)||Math.abs(a.m[0])>1.500||a.m[1]<.3||a.m[1]>4)return null;const s=clone(s0),q=p%2,av=1-q,m=[...a.m];s.n++;s.last=null;s.fs=null;s.rior=0;
  // La mano non e' mai ferma del tutto
  if(!s.bots[p]){m[0]+=ga()*.009;m[1]+=ga()*.017}m[0]=r3(m[0]);m[1]=r3(m[1]);const pr=s.bic[av],r=vola(m,pr);s.st[p][0]++;s.ev={p,q,m,pr,i:r.i,ms:r.ms,rb:+(r.b&&r.i>=0),via:[]};
  if(r.i>=0){s.st[p][1]++;const via=[r.i];if(r.b&&pr.length>1){let z=-1,zd=9;pr.forEach((c,k)=>{const d=(c[0]-pr[r.i][0])**2+(c[1]-pr[r.i][1])**2;if(k!==r.i&&d<zd){zd=d;z=k}});via.push(z)}s.ev.via=via;s.pts[q]+=via.length;s.bic[av]=pr.filter((_,k)=>!via.includes(k));if(r.b)s.fs={n:s.n,k:'bprimb',p}}
  if(!s.bic[av].length){if(s.ult){s.ult=0;s.sup++;s.bic=[tri(3),tri(3)];s.fs={n:s.n,k:'bpsup'};this.cambia(s,av)}else{s.ult=1;s.fs={n:s.n,k:'bpultima',p:av};this.cambia(s,av)}return s}
  if(s.ult){if(r.i<0)this.vince(s,av);else s.turn=this.chi(s,q,++s.b);return s}
  s.b++;if(r.i>=0)s.cen++;if(s.b<2)s.turn=this.chi(s,q,1);else if(s.cen===2){s.fs={n:s.n,k:'bpindietro',p,v:s.np};this.cambia(s,q)}else this.cambia(s,av);return s},
 ritardo:s=>s.ev?s.ev.ms*1.350+500:0,pausa(s){return this.ritardo(s)+(s.fs?2100:0)+1100+rnd(500)},
 cpu(s,p){const l=s.bic[1-p%2],gap=s.bic[p%2].length-l.length,c=pickOne(l),e=[1.900,1.150,.62][DIFF]*(gap>2?1.25:gap<-2?.85:1);return{m:[c[0]+ga()*.036*e,c[1]+ga()*.085*e]}}});
}
