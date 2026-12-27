// ---- Air hockey. Qui stanno regole, fisica e computer; disegno e collegamento tra i telefoni in hockey-viste.js
{
const W=100,H=180,PR=5,MR=7.8,P0=30,P1=70,AN=14,DT=1/240,VMAX=400,
 // Tavolo: d.p = disco [x,y,vx,vy]; d.m = manopole {x,y,vx,vy,tx,ty,max}. Il giocatore 0 sta in basso (y grande)
 nuovo=b=>({p:[W/2,b?H/2-26:H/2+26,0,0],m:[0,1].map(q=>{const y=q?26:H-26;return{x:W/2,y,vx:0,vy:0,tx:W/2,ty:y,max:1500}})}),
 meta=(q,y)=>q?Math.max(MR,Math.min(H/2-MR,y)):Math.max(H/2+MR,Math.min(H-MR,y)),larg=x=>Math.max(MR,Math.min(W-MR,x)),
 rimbalza=(p,nx,ny,e)=>{const v=p[2]*nx+p[3]*ny;if(v<0){p[2]-=(1+e)*v*nx;p[3]-=(1+e)*v*ny}return-v},
 // Sponde, angoli tondi e pali. ev riceve cio' che si deve sentire
 sponde=(p,ev)=>{let u=0;const porta=p[0]>P0&&p[0]<P1;
  if(p[1]<0||p[1]>H){if(p[0]<P0+PR){p[0]=P0+PR;p[2]=Math.abs(p[2])*.6}else if(p[0]>P1-PR){p[0]=P1-PR;p[2]=-Math.abs(p[2])*.6}return}
  const ax=p[0]<AN?AN:p[0]>W-AN?W-AN:0,ay=p[1]<AN?AN:p[1]>H-AN?H-AN:0;
  if(ax&&ay){const x=ax-p[0],y=ay-p[1],l=Math.hypot(x,y);if(l>AN-PR){const nx=x/l,ny=y/l;p[0]=ax-nx*(AN-PR);p[1]=ay-ny*(AN-PR);u=rimbalza(p,nx,ny,.9)}}
  else{if(p[0]<PR){p[0]=PR;u=rimbalza(p,1,0,.92)}else if(p[0]>W-PR){p[0]=W-PR;u=rimbalza(p,-1,0,.92)}
   if(!porta){if(p[1]<PR){p[1]=PR;u=Math.max(u,rimbalza(p,0,1,.92))}else if(p[1]>H-PR){p[1]=H-PR;u=Math.max(u,rimbalza(p,0,-1,.92))}}
   else for(const x of[P0,P1])for(const y of[0,H]){const a=p[0]-x,b=p[1]-y,l=Math.hypot(a,b);if(l<PR&&l>0){p[0]=x+a/l*PR;p[1]=y+b/l*PR;u=Math.max(u,rimbalza(p,a/l,b/l,.85))}}}
  if(u>25)ev?.push(['muro',p[0],p[1],u])},
 // Un passo di 1/240 di secondo. Restituisce chi ha preso gol, oppure -1
 passo=(d,ev,fermo)=>{const p=d.p;d.m.forEach((m,q)=>{let x=(larg(m.tx)-m.x)*.24,y=(meta(q,m.ty)-m.y)*.24;const l=Math.hypot(x,y),k=m.max*DT;if(l>k){x*=k/l;y*=k/l}m.x+=x;m.y+=y;m.vx=x/DT;m.vy=y/DT});if(fermo)return-1;
  p[0]+=p[2]*DT;p[1]+=p[3]*DT;p[2]*=1-.28*DT;p[3]*=1-.28*DT;
  d.m.forEach((m,q)=>{const x=p[0]-m.x,y=p[1]-m.y,l=Math.hypot(x,y);if(l>=PR+MR)return;const nx=l?x/l:0,ny=l?y/l:q?1:-1;p[0]=m.x+nx*(PR+MR);p[1]=m.y+ny*(PR+MR);
   const v=(p[2]-m.vx)*nx+(p[3]-m.vy)*ny;if(v<0){p[2]-=1.86*v*nx;p[3]-=1.86*v*ny;if(v<-12)ev?.push(['colpo',p[0]-nx*PR,p[1]-ny*PR,-v,q])}
   // Disco schiacciato contro la sponda: e' la manopola che si ferma
   sponde(p);const a=p[0]-m.x,b=p[1]-m.y,s=Math.hypot(a,b);if(s<PR+MR-.01&&s>0){m.x=larg(p[0]-a/s*(PR+MR));m.y=meta(q,p[1]-b/s*(PR+MR))}});
  const v=Math.hypot(p[2],p[3]);if(v>VMAX){p[2]*=VMAX/v;p[3]*=VMAX/v}
  sponde(p,ev);return p[1]<-PR?1:p[1]>H+PR?0:-1},
 // Il computer: difende davanti alla porta, aggira il disco se gli e' passato dietro, altrimenti carica. liv da 0 a 5; o e' la sua memoria
 ia=(d,q,liv,t,o)=>{const p=d.p,m=d.m[q],g=y=>q?y:H-y,py=g(p[1]),vy=q?p[3]:-p[3],my=g(m.y),er=Math.sin(t*1.7+q*2)*(6.5-liv),vai=(x,y,v)=>{m.tx=x;m.ty=g(y);m.max=v},V=150+liv*48;
  if(!o.t||t>o.t){o.t=t+.35+Math.random()*.5;o.mira=[8,50,92,50,20,80][Math.random()*6|0]}
  if(py>H/2+3)return vai(W/2+(p[0]-W/2)*.42+er*.5,20+liv,V*.7);
  if(vy<-70){// arriva veloce: dove sara' davanti alla porta, sponde comprese
   let x=p[0]+p[2]*Math.max(0,(py-24)/-vy);const L=W-2*PR;x=((x-PR)%(2*L)+2*L)%(2*L);x=PR+(x>L?2*L-x:x);
   // Riflessi: decide dove andare solo ogni tanto, e con un errore
   if(!(t<o.r)||t-(o.v||-9)>.6){o.r=t+.34-liv*.045;o.x=x+(Math.random()+Math.random()-1)*(19-liv*2.6)}o.v=t;return vai(Math.max(24,Math.min(76,o.x)),18,V)}
  // Il disco e' alle sue spalle: prima si sposta di lato, poi scende
  if(py<my+3){const c=p[0]<W/2?1:-1,x=p[0]+c*16;return vai(x,Math.abs(m.x-p[0])<PR+MR?my:Math.max(MR,py-13),V*1.3)}
  // Si mette dietro al disco, sulla linea verso il punto a cui mira, e poi affonda
  let ax=o.mira-p[0],ay=H-py;const l=Math.hypot(ax,ay);ax/=l;ay/=l;const bx=p[0]-ax*20,by=Math.max(MR,py-ay*20),al=Math.abs((m.x-p[0])*ay-(my-py)*ax);
  if(al<3.5+(5-liv)*.6)return vai(p[0]+ax*9+er*.25,py+ay*9,V*1.55);vai(bx,by,V*1.1)};
GAMES.hockey=board({name:'Air hockey',cat:'azione',np:[2],open:true,games:true,to:()=>[1,3],GOL:7,W,H,PR,MR,P0,P1,AN,DT,nuovo,passo,ia,meta,larg,info:'Uno contro uno in tempo reale: muovi la manopola col dito e manda il disco in porta. Vince chi arriva a 7 gol. In due anche sullo stesso telefono.',
 start(o){const{z,...s}=base('hockey',o);return Object.assign(s,{tot:o.tot||z(),pts:[0,0],giro:1,batte:s.first,turn:0,ev:null,fs:null})},
 who:s=>s.phase==='play'?[0,1].filter(p=>!s.bots[p]):[],cpu:()=>null,ritardo:s=>s.fs?.fin?1300:0,
 // L'unica cosa che passa dalla stanza e' il gol. Online lo dichiara chi lo ha preso
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro||a.gol!==0&&a.gol!==1||s0.ids&&!s0.bots[1-p]&&a.gol===p)return null;const s=clone(s0),w=a.gol;s.n++;s.last=null;s.fs=null;s.pts[w]++;s.ev={t:'gol',p:w};s.batte=1-w;s.giro++;
  if(s.pts[w]>=this.GOL){closeGame(s,w);s.last=null;s.fs={n:s.n,k:'hockvinti',p:w,v:s.pts[w]+' a '+s.pts[1-w],fin:1}}return s}});
}
