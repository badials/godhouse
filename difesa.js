// ---- Difendi la Godhouse: regole, torri, mostri e ondate. I disegni in tre dimensioni stanno in difesa-viste.js
{
const{esce,pronti,inizio,scaduto,coop,umani}=COOP,tutti=s=>s.names.map((_,i)=>i),
 MAPPE=[[[1,0],[1,3],[6,3],[6,6],[2,6],[2,9],[5,9],[5,11]],[[6,0],[6,2],[1,2],[1,5],[4,5],[4,8],[1,8],[1,10],[6,10],[6,11]],[[3,0],[3,2],[6,2],[6,5],[1,5],[1,8],[6,8],[6,11]],[[4,0],[4,1],[1,1],[1,4],[4,4],[4,6],[6,6],[6,9],[2,9],[2,11]],[[1,0],[1,8],[3,8],[3,2],[6,2],[6,11]]],DW=8,DH=12,VEL=1.6,
 // c costo, d danno, r raggio, v secondi tra un colpo e l'altro, te solo contro chi cammina
 TORRI=[{n:'Arciere',c:40,d:6,r:2.4,v:.55,i:'Veloce, colpisce anche chi vola'},{n:'Cannone',c:70,d:13,r:2.3,v:1.5,a:1,te:1,i:'Colpisce anche chi sta vicino al bersaglio'},{n:'Gelo',c:60,d:3,r:2.1,v:.9,g:.5,i:'Rallenta i mostri'},{n:'Fulmine',c:90,d:10,r:2.5,v:1.25,k:3,i:'Salta da un mostro all\'altro'},{n:'Tamburo',c:80,d:0,r:1.6,v:0,b:.3,i:'Fa sparare più in fretta le armi nel cerchio'},
  {n:'Mortaio',c:110,d:30,r:4.2,mi:1.5,v:3,a:1.35,te:1,i:'Arriva lontanissimo, ma non colpisce chi è troppo vicino'},{n:'Veleno',c:65,d:4,r:2.2,v:1,ve:5,i:'Avvelena per tre secondi e ignora le corazze'},{n:'Balista',c:100,d:24,r:3.4,v:1.9,li:.4,i:'La freccia trapassa tutti quelli in fila'},{n:'Drago di fuoco',c:85,d:4,r:1.75,v:.25,co:.72,i:'Brucia tutti quelli davanti, ma da vicino'},{n:'Miniera',c:80,d:0,r:0,v:0,o:[14,24,40,64],i:'Non spara: ti dà monete a ogni ondata. Due al massimo'}],
 LIVT=[1,1.75,2.9,4.6],SU=[0,.9,1.5,2.4],raggio=t=>TORRI[t.t].r&&TORRI[t.t].r+t.l*(t.t===4?.2:.25),
 // h vita, v velocita', m monete, w vite tolte, c corazza, al vola, cu cura i vicini, fi si divide, bo capo
 MOSTRI=[{n:'Folletto',h:22,v:1.25,m:4,w:1},{n:'Lepre',h:15,v:2.3,m:4,w:1},{n:'Orco',h:95,v:.8,m:11,w:2},{n:'Guscio',h:46,v:1.1,m:8,w:1,c:2},{n:'Drago',h:300,v:.62,m:60,w:5,c:1,bo:1},{n:'Pipistrello',h:19,v:1.55,m:5,w:1,al:1},{n:'Sciamano',h:62,v:.95,m:12,w:2,cu:.05},{n:'Melma',h:52,v:.9,m:6,w:1,fi:8},{n:'Melmina',h:14,v:1.35,m:2,w:1},{n:'Golem',h:300,v:.5,m:70,w:6,c:4,bo:1},{n:'Re dei folletti',h:360,v:.55,m:0,w:10,c:2,bo:1}],
 celle=m=>{const l=[];MAPPE[m].slice(1).forEach(([x,y],i)=>{let[a,b]=MAPPE[m][i];if(!i)l.push([a,b]);while(a!==x||b!==y){a+=Math.sign(x-a);b+=Math.sign(y-b);l.push([a,b])}});return l},VIE=MAPPE.map((_,i)=>celle(i)),
 ondata=(o,tot)=>{const l=[],w=o+1,q=(k,n,d,t0)=>{n=Math.min(26,Math.round(n));for(let i=0;i<n;i++)l.push([t0+i*d,k])},f=w%10;
  if(w===tot){q(10,1,1,2);q(0,8+w*.5,.45,3);q(6,1+w/10,2,5);if(w>10)q(3,w*.3,.8,6)}else if(f===0){q(w%20?9:4,1,1,1);q(0,6+w*.5,.5,3);if(w>15)q(5,w*.3,.6,6)}
  else if(f===5){q(2,2+w*.22,1.3,0);q(1,4+w*.3,.4,4)}else if(f===1){q(0,6+w*.7,.55,0);if(w>9)q(3,w*.3,.8,3)}else if(f===2){q(1,5+w*.6,.42,0);q(0,3+w*.3,.6,3)}else if(f===3){q(3,3+w*.35,.95,0);q(0,3+w*.4,.5,2)}
  else if(f===4){q(5,4+w*.55,.6,0);q(0,3+w*.35,.5,3)}else if(f===6){q(7,2+w*.18,.9,0);q(6,1+w*.08,2.2,2)}else if(f===7){q(1,6+w*.6,.35,0);q(3,2+w*.3,.9,2)}else if(f===8){q(5,4+w*.5,.5,0);q(2,1+w*.16,1.5,1);if(w>9)q(6,w*.1,2,3)}else{q(0,5+w*.35,.5,0);q(7,w*.2,1,2);q(2,w*.15,1.6,3);q(5,w*.25,.6,5)}
  return l.sort((a,b)=>a[0]-b[0])},
 vita=(on,tot)=>1+on*(tot<11?.27:.2)+on*on*.016,
 // Un quarantesimo di secondo alla volta, sempre con lo stesso risultato. e: nemici, sp: spari da disegnare
 lotta=(s,on)=>{const via=VIE[s.map],T=s.tor.map(t=>({...t,...TORRI[t.t],k0:0,mu:LIVT[t.l]})),coda=ondata(on,s.lun),hp=vita(on,s.lun),S={t:0,e:[],sp:[],perse:0,mon:0,uccisi:0,fine:false,T};let id=0;for(const t of T)if(t.t!==4&&t.t!==9){t.bo=1+T.filter(b=>b.t===4&&(b.x-t.x)**2+(b.y-t.y)**2<=raggio(b)**2).reduce((a,b)=>a+b.b*b.mu/1.4,0);t.r2=raggio(t)**2;t.m2=(t.mi||0)**2}
  const D=.025,L=via.length-1,posa=e=>{const i=Math.max(0,e.p)|0,f=Math.max(0,e.p)-i;e.x=via[i][0]+(via[i+1][0]-via[i][0])*f;e.y=via[i][1]+(via[i+1][1]-via[i][1])*f;e.dx=via[i+1][0]-via[i][0];e.dy=via[i+1][1]-via[i][1]},
   nasce=(k,p)=>{const m=MOSTRI[k],e={k,h:m.h*hp,H:m.h*hp,p,g:0,vt:0,vd:0,id:id++};posa(e);S.e.push(e);return e};
  S.passo=()=>{S.t+=D;S.sp=[];while(coda.length&&coda[0][0]<=S.t)nasce(coda.shift()[1],0);
   const togli=(e,d)=>{e.h-=d;if(e.h<=0&&!e.mo){e.mo=1;S.mon+=MOSTRI[e.k].m;S.uccisi++}},male=(e,d)=>togli(e,Math.max(1,d-(MOSTRI[e.k].c||0)));
   for(const e of S.e){const m=MOSTRI[e.k];e.p+=m.v*D*(e.g>S.t?m.bo?.75:.5:1);if(e.p>=L){e.via=1;S.perse+=m.w;continue}posa(e);if(e.vt>S.t)togli(e,e.vd*D)}
   S.e=S.e.filter(e=>!e.via);for(const e of S.e)if(MOSTRI[e.k].cu&&e.h>0)for(const q of S.e)if(q!==e&&q.h>0&&!MOSTRI[q.k].bo&&(q.x-e.x)**2+(q.y-e.y)**2<1.7)q.h=Math.min(q.H,q.h+q.H*MOSTRI[e.k].cu*D);
   for(const t of T){if(!t.r2||t.k0>S.t)continue;let b=null;const ok=e=>e.h>0&&!(t.te&&MOSTRI[e.k].al),q2=e=>(e.x-t.x)**2+(e.y-t.y)**2;for(const e of S.e){if(!ok(e))continue;const q=q2(e);if(q>t.r2||q<t.m2)continue;if(!b||(t.t===2&&(b.g>S.t)!==(e.g>S.t)?b.g>S.t:t.t===6&&(b.vt>S.t)!==(e.vt>S.t)?b.vt>S.t:e.p>b.p))b=e}if(!b)continue;
    t.k0=S.t+t.v/t.bo;const d=t.d*t.mu;t.ax=b.x;t.ay=b.y;S.sp.push([t.t,t.x,t.y,b.x,b.y,t.l]);
    if(t.a){for(const e of S.e)if(ok(e)&&(e.x-b.x)**2+(e.y-b.y)**2<=(t.a+t.l*.1)**2)male(e,d)}
    else if(t.t===3){let c=b,l=[b];male(b,d);for(let i=1;i<t.k+t.l;i++){let n=null,v=2.9;for(const e of S.e)if(e.h>0&&!l.includes(e)){const q=(e.x-c.x)**2+(e.y-c.y)**2;if(q<v){v=q;n=e}}if(!n)break;S.sp.push([3,c.x,c.y,n.x,n.y,t.l,1]);l.push(n);male(n,d*.8);c=n}}
    else if(t.t===7||t.t===8){const l=Math.sqrt(q2(b))||1,ux=(b.x-t.x)/l,uy=(b.y-t.y)/l;for(const e of S.e){if(e.h<=0)continue;const x=e.x-t.x,y=e.y-t.y,a=x*ux+y*uy,z=Math.abs(x*uy-y*ux);if(t.t===7?a>-.2&&a*a<=t.r2&&z<=t.li:x*x+y*y<=t.r2&&a>=t.co*Math.sqrt(x*x+y*y))male(e,d)}}
    else{male(b,d);if(t.t===2)b.g=S.t+1.1+t.l*.35;if(t.t===6){b.vt=S.t+3;b.vd=Math.max(b.vt>S.t?b.vd:0,t.ve*t.mu)}}}
   S.morti=S.e.filter(e=>e.h<=0);S.e=S.e.filter(e=>e.h>0);for(const e of S.morti)if(MOSTRI[e.k].fi)for(const d of[-.25,.2])nasce(MOSTRI[e.k].fi,Math.min(L-.01,Math.max(0,e.p+d)));if(!S.e.length&&!coda.length||S.t>150)S.fine=true};return S},
 resa=t=>TORRI[9].o[t.l];
GAMES.difesa=coop({name:'Difendi la Godhouse',cat:'azione',cpuNp:2,MAPPE,VIE,DW,DH,TORRI,MOSTRI,SU,LIVT,raggio,resa,lotta,ondata,vita,VITE:15,VEL,TEMPO:70,lun:[10,20,30],lunTitle:'Quante ondate?',lunBtn:k=>k+' ondate',lunLabel:k=>`${k} ondate da respingere`,info:'I mostri marciano verso la Godhouse. Ognuno ha le sue monete e le sue armi: decidete insieme dove metterle e respingete tutte le ondate, fino al Re dei folletti.',
 start(o){const s=inizio('difesa',o,{lun:[10,20,30].includes(+o.lun)?+o.lun:10,map:rnd(MAPPE.length),on:0,vite:15,tor:[],film:null,fine:0,ucc:0}),n=s.np;s.mon=Array(n).fill(Math.round(190/n+(n>2?12:0)));const sp=mix([1,2,3,5,6,7,8]),al=mix([4,9]);s.tip=s.names.map((_,p)=>[0,...[...al,...sp].filter((_,i)=>i%n===p)].sort((a,b)=>a-b));return s},
 libera:(s,x,y)=>x>=0&&x<DW&&y>=0&&y<DH-1&&!VIE[s.map].some(c=>c[0]===x&&c[1]===y)&&!s.tor.some(t=>t.x===x&&t.y===y),costo:t=>Math.round(TORRI[t.t].c*SU[t.l+1]),vale:t=>Math.round(TORRI[t.t].c*(1+SU.slice(1,t.l+1).reduce((a,b)=>a+b,0))*.6),
 piena:(s,p,t)=>t===9&&s.tor.filter(q=>q.t===9&&q.p===p).length>1,
 who:s=>s.phase!=='play'?[]:s.passo==='pronti'?umani(s).filter(p=>!s.ok[p]):tutti(s).filter(p=>!s.via[p]),
 parte(s){const S=lotta(s,s.on);while(!S.fine)S.passo();const pr=s.vite;s.vite=Math.max(0,s.vite-S.perse);s.ucc+=S.uccisi;const d=Math.round(S.t*1000);s.film={on:s.on,ms:d,tor:s.tor.map(t=>({...t})),vite:pr,mon:[...s.mon]};s.on++;s.ev={t:'ondata',perse:pr-s.vite};if(!s.vite)return esce(s,0,'dfpersa',{v:s.on});if(s.on>=s.lun)return esce(s,1,'dfvinta',{v:s.vite});const g=Math.round((S.mon+20+s.on*4)*(1.1+(s.np-2)*.05)/s.np);s.mon=s.mon.map((m,p)=>m+g+s.tor.filter(t=>t.t===9&&t.p===p).reduce((a,t)=>a+resa(t),0));s.gua=g;s.via=s.names.map(()=>0);s.fine=Date.now()+d/VEL+this.TEMPO*1000;return s},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(s.passo==='pronti')return pronti(s,p,a,s=>{s.via=s.names.map(()=>0);s.fine=Date.now()+(this.TEMPO+20)*1000});
  if(a.o!==undefined&&a.o!==s.on)return null;if(a.tempo)return scaduto(s)?this.parte(s):null;
  if(a.go){if(s.via[p])return null;s.via[p]=1;s.ev={t:'pronta',p};return s.via.every(Boolean)?this.parte(s):s}
  if(a.dona!==undefined){if(!(a.dona>=0&&a.dona<s.np)||a.dona===p||s.mon[p]<20)return null;s.mon[p]-=20;s.mon[a.dona]+=20;s.ev={t:'dona',p,q:a.dona};return s}
  if(a.t!==undefined){if(!s.tip[p].includes(a.t)||!this.libera(s,a.x,a.y)||s.mon[p]<TORRI[a.t].c||this.piena(s,p,a.t))return null;s.mon[p]-=TORRI[a.t].c;s.tor.push({t:a.t,x:a.x,y:a.y,l:0,p});s.ev={t:'torre',p,i:s.tor.length-1};return s}
  const i=s.tor.findIndex(t=>t.x===a.x&&t.y===a.y),t=s.tor[i];if(!t)return null;if(a.u){if(t.l>2||s.mon[p]<this.costo(t))return null;s.mon[p]-=this.costo(t);t.l++;s.ev={t:'su',p,i};return s}if(a.z){if(t.p!==p&&!s.bots[t.p])return null;s.mon[p]+=this.vale(t);s.tor.splice(i,1);s.ev={t:'vende',p};return s}return null},
 cpu(s,p){if(s.passo==='pronti')return{ok:1};const via=VIE[s.map],m=s.mon[p],cop=(x,y,r,mi=0)=>via.filter(c=>{const q=(c[0]-x)**2+(c[1]-y)**2;return q<=r*r&&q>=mi*mi}).length,N=s.tor.length,pre=s.on<s.lun*.55,up=s.tor.filter(t=>t.l<3&&m>=this.costo(t)&&(t.t===9?t.p===p&&pre:t.t!==4||N>9)).sort((a,b)=>cop(b.x,b.y,2.4)/(b.l+1)-cop(a.x,a.y,2.4)/(a.l+1));
  if(up.length&&N>4+s.on*.9)return{o:s.on,u:1,x:up[0].x,y:up[0].y};const l=s.tip[p].filter(t=>TORRI[t].c<=m&&!this.piena(s,p,t)&&(t!==4||N>5&&s.tor.filter(q=>q.t===4).length<1+N/12)&&(t!==2||N>1)&&(t!==9||pre&&N>2));
  if(l.length&&N<36){const f=l.filter(x=>x),t=l.includes(9)?9:f.length&&Math.random()<.75?pickOne(f):l[0];let b=null;for(let x=0;x<DW;x++)for(let y=0;y<DH-1;y++)if(this.libera(s,x,y)){const v=(t===4?s.tor.filter(q=>(q.x-x)**2+(q.y-y)**2<=2.6).length*3:t===9?-cop(x,y,2.4):cop(x,y,TORRI[t].r,TORRI[t].mi))+Math.random()*1.5;if(!b||v>b[0])b=[v,x,y]}if(b)return{o:s.on,t,x:b[1],y:b[2]}}
  return up.length?{o:s.on,u:1,x:up[0].x,y:up[0].y}:{o:s.on,go:1}},
 ritardo:s=>s.film&&s.ev?.t==='ondata'?s.film.ms/VEL+300:0,pausa:s=>(s.ev?.t==='ondata'?s.film.ms/VEL:0)+900+rnd(1200)});
}
