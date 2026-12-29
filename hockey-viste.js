// ---- Air hockey: tavolo, dita e collegamento diretto tra i due telefoni (WebRTC). Dalla stanza passano solo l'aggancio iniziale e i gol
{
const{spiega,capito}=VIEWS.aiuti,{tela,tondo}=VIEWS.tele,G=GAMES.hockey,{W,H,PR,MR,P0,P1,AN,DT}=G,K='#26130c',COL=['#e0352b','#2570c9'],CHI=['#ff8d7d','#8cc0ff'],SCU=['#8d1a14','#123f7c'],
 STUN=[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']},{urls:'stun:stun.cloudflare.com:3478'}],LENTO=7000;
let A=null;
// ---- Collegamento. Il giocatore 0 fa l'offerta, l'altro risponde; tutto sta nel documento CODICE-aria. Se cade si rifa' da capo
const nuovaRete=(r,mia,arriva)=>{let pc=null,dc=null,id='',off='',avuta=0,nata=0,chiesto=0,morto=false,prove=0,smetti=null,ultimo=null;const caso=()=>Math.random().toString(36).slice(2,9),
  scrivi=o=>r.cambia(r.cod+'-aria',v=>({n:(v?.n||0)+1,at:Date.now(),open:false,j:JSON.stringify(o)})).catch(()=>{}),
  apri=()=>{if(pc){pc.onconnectionstatechange=null;pc.close()}dc=null;pc=new RTCPeerConnection({iceServers:STUN});const q=pc;pc.onconnectionstatechange=()=>{if(q===pc&&/failed|closed/.test(q.connectionState))dc=null}},
  canale=c=>{c.binaryType='arraybuffer';c.onopen=()=>{dc=c;prove=0};c.onclose=()=>{if(dc===c)dc=null};c.onmessage=e=>arriva(new Float64Array(e.data));if(c.readyState==='open')dc=c},
  pronta=async()=>{const q=pc;if(q.iceGatheringState!=='complete')await new Promise(f=>{const t=setTimeout(f,2500);q.addEventListener('icegatheringstatechange',()=>{if(q.iceGatheringState==='complete'){clearTimeout(t);f()}})});return q.localDescription.sdp},
  offri=async()=>{nata=performance.now();avuta=0;off='';apri();const q=pc;canale(q.createDataChannel('aria',{ordered:false,maxRetransmits:0}));await q.setLocalDescription(await q.createOffer());const s=await pronta();if(morto||q!==pc)return;id=caso();off=s;scrivi({id,off})},
  rispondi=async o=>{id=o.id;nata=performance.now();apri();const q=pc;q.ondatachannel=e=>canale(e.channel);await q.setRemoteDescription({type:'offer',sdp:o.off});await q.setLocalDescription(await q.createAnswer());const s=await pronta();if(!morto&&q===pc)scrivi({id:o.id,off:o.off,ris:s})},
  chiedi=()=>{chiesto=performance.now();scrivi({chiede:caso()})};
 let visto='';const letto=async v=>{if(morto||!v)return;const o=ultimo=JSON.parse(v.j);try{
   if(!mia){if(o.ris&&o.id===id&&!avuta){avuta=performance.now();await pc.setRemoteDescription({type:'answer',sdp:o.ris})}else if(o.chiede&&o.chiede!==visto){visto=o.chiede;if(off&&!avuta)scrivi({id,off});else if(!nata||off)offri()}}
   else if(o.off&&!o.ris&&o.id!==id)rispondi(o);else if(o.off&&o.ris&&o.id!==id&&!chiesto)chiedi()}catch(e){console.warn(e)}};
 if(typeof RTCPeerConnection==='undefined')prove=9;else{smetti=r.guarda(r.cod+'-aria',letto,()=>{});if(!mia)offri().catch(()=>{})}
 return{manda:x=>{if(dc?.readyState==='open'&&dc.bufferedAmount<4096)try{dc.send(x)}catch{}},aperta:()=>dc?.readyState==='open',prove:()=>prove,
  // Chiamata a ogni fotogramma: se dopo la risposta non ci si collega, o se cade, si riprova
  cura(t){if(morto||dc?.readyState==='open'||prove>=9)return;if(!mia){if(avuta&&t-avuta>9000&&t-nata>9000){prove++;offri().catch(()=>{})}}else if(id&&t-nata>14000&&t-chiesto>14000){prove++;chiedi()}},
  chiudi(){morto=true;smetti?.();if(pc){pc.onconnectionstatechange=null;pc.close()}dc=null}}};

// ---- Partita in corso. Chi ha il disco nella sua meta' lo comanda, cosi' i propri colpi sono immediati; l'altro lo prevede e si corregge
const idg=s=>s.wins.reduce((a,b)=>a+b,0)*1000+(s.tot?s.tot[0]+s.tot[1]:0)*100+s.giro,altroLato=y=>y>H/2?0:1,
 riparti=(a,s,ora)=>{const f=a.gid!==undefined&&s.ev?.t==='gol'&&s.giro>1;a.gid=idg(s);Object.assign(a,{ep:0,own:s.batte,via:0,attesa:f?1700:2600,err:[0,0],gol:-1,manda:0,lato:ora,scia:[],lib:0});const d=G.nuovo(s.batte);if(a.d)a.d.m.forEach((m,q)=>{if(a.dita[q]||f)Object.assign(d.m[q],{x:m.x,y:m.y,tx:m.x,ty:m.y})});a.d=d;if(f)a.festa={p:s.ev.p,t:ora}},
 locale=a=>!a.V.net||a.V.s.bots[1-a.mia]||a.V.rete?.finta,cpu=(a,q)=>a.V.s.bots[q]||a.V.rete?.finta&&q!==a.mia,
 suoni=(a,ev,ora)=>{for(const[k,x,y,v,q]of ev){const n=Math.min(10,v/45|0);for(let i=0;i<n;i++){const g=Math.random()*6.283,u=20+Math.random()*v*.3;a.part.push({x,y,u:Math.cos(g)*u,v:Math.sin(g)*u,t:ora,c:k==='colpo'?COL[q]:'#4c6b80'})}if(a.part.length>90)a.part.splice(0,a.part.length-90);
   if(ora-a.su<45)continue;a.su=ora;if(k==='colpo'){v>110?Sound.slap():Sound.tic();if(a.dita[q]&&v>60)try{navigator.vibrate?.(v>250?18:9)}catch{}}else if(v>50)Sound.tic()}},
 riceve=(a,x)=>{if(x.length!==14||A!==a)return;const ora=performance.now(),o=1-a.mia,[gid,ep,own,px,py,vx,vy,mx,my,mu,mv,t,eco,ten]=x;if(t<=a.tu)return;a.tu=t;a.ult=ora;a.altro=gid;if(eco){const r=ora-eco-ten;if(r>=0&&r<3000)a.rtt=a.rtt?a.rtt*.9+r*.1:r}
  const lat=Math.min(.15,(a.rtt||0)/2000);a.rem={x:mx,y:my,u:mu,v:mv,t:ora,lat};if(gid!==a.gid||!a.partita(ora)||a.gol>=0)return;
  if(ep<a.ep||ep===a.ep&&(own===a.mia||a.own===a.mia))return;const v0=a.d.p,vis=[v0[0]+a.err[0],v0[1]+a.err[1]];if(own!==a.own)a.lato=ora;a.ep=ep;a.own=own;a.d.p=[px,py,vx,vy];
  // Il pacchetto e' di qualche istante fa: si porta avanti il disco di altrettanto
  const cop={p:a.d.p,m:a.d.m.map(m=>({...m}))};for(let i=Math.round(lat/DT);i>0;i--)if(G.passo(cop)>=0)break;a.err=[vis[0]-cop.p[0],vis[1]-cop.p[1]];if(Math.hypot(...a.err)>45)a.err=[0,0]},
 gol=(a,q,ora)=>{a.gol=q;a.manda=0;a.d.p[2]=a.d.p[3]=0;Sound.boom?.();Sound.chime(3);try{navigator.vibrate?.([60,40,120])}catch{}},
 muovi=(a,ora,dt)=>{const s=a.V.s,d=a.d,loc=locale(a),rete=a.rete,gioca=s.phase==='play';
  if(rete&&!loc)rete.cura(ora);const vivo=loc||rete&&rete.aperta()&&ora-a.ult<900;
  if(gioca&&!a.via&&(loc||vivo&&a.altro===a.gid))a.via=ora+a.attesa;
  // Collegamento saltato: tutto fermo finche' non torna
  if(!vivo&&a.via>ora-1e9&&a.via)a.via+=a.via>ora?dt*1000:0;a.vivo=vivo;const corre=gioca&&a.via&&ora>=a.via&&vivo&&a.gol<0;if(!corre)a.lato+=dt*1000;
  if(!loc&&a.rem){const r=a.rem,m=d.m[1-a.mia],e=Math.min(.08,r.lat+(ora-r.t)/1000);m.tx=r.x+r.u*e;m.ty=r.y+r.v*e;m.max=2500}
  [0,1].forEach(q=>{if(!cpu(a,q))return;const u=s.pts[1-q]-s.pts[q];if(corre)G.ia(d,q,Math.max(0,Math.min(5,2+u*.6+(DIFF-1)*1.7)),ora/1000,a.mem[q]);else{d.m[q].tx=W/2;d.m[q].ty=q?22:H-22;d.m[q].max=160}});
  a.acc=Math.min(.12,a.acc+dt);const ev=[];while(a.acc>=DT){a.acc-=DT;const r=G.passo(d,ev,!corre||a.gol>=0);if(!corre)continue;
   if(r>=0){if(loc||a.own===a.mia&&r===a.mia){gol(a,r,ora);break}d.p[1]=r?-PR:H+PR;d.p[2]=d.p[3]=0;continue}
   const l=altroLato(d.p[1]);if(l!==a.own&&Math.abs(d.p[1]-H/2)>1&&(l?d.p[3]<0:d.p[3]>0)){a.own=l;a.ep++;a.lato=ora}}
  suoni(a,ev,ora);
  // Sette secondi per rimandarlo di la', poi il disco passa all'altro
  if(corre&&a.gol<0&&ora-a.lato>LENTO&&(loc||a.own===a.mia)){const q=1-a.own;a.d.p=[W/2,q?H/2-26:H/2+26,0,0];a.own=q;a.ep++;a.lato=ora;a.err=[0,0];a.avviso={t:ora,x:'Troppo lento!'};Sound.swish()}
  a.err[0]*=Math.exp(-dt*11);a.err[1]*=Math.exp(-dt*11);
  // Il gol si scrive nella stanza; se non riesce si riprova
  if(a.gol>=0&&idg(s)===a.gid&&gioca&&ora-a.manda>500){a.manda=ora;a.V.act({g:s.giro,gol:1-a.gol})}
  if(rete&&!loc&&ora-a.inv>14){a.inv=ora;const m=d.m[a.mia];rete.manda(Float64Array.of(a.gid,a.ep,a.own,...d.p,m.x,m.y,m.vx,m.vy,ora,a.tu>0?a.tu:0,a.ult?ora-a.ult:0))}
  return corre};

// ---- Disegno
const fondo=(a,s)=>{const T=a.T,c=document.createElement('canvas');c.width=T.c.width;c.height=T.c.height;const x=c.getContext('2d');T.pr();x.setTransform(T.x.getTransform());gira(a,x);
  const R=(m,r)=>{x.beginPath();x.roundRect(-m,-m,W+2*m,H+2*m,r+m)};x.fillStyle='#0007';x.beginPath();x.roundRect(-6,-4,W+12,H+12,AN+6);x.fill();
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,SCU[1]);g.addColorStop(.499,SCU[1]);g.addColorStop(.501,SCU[0]);g.addColorStop(1,SCU[0]);R(6.500,AN);x.fillStyle=g;x.fill();x.strokeStyle=K;x.lineWidth=.8;x.stroke();
  const n=x.createLinearGradient(0,0,0,H);n.addColorStop(0,CHI[1]);n.addColorStop(.47,CHI[1]);n.addColorStop(.53,CHI[0]);n.addColorStop(1,CHI[0]);R(1.200,AN);x.fillStyle=n;x.fill();
  R(0,AN);x.fillStyle='#eef5fa';x.fill();x.save();x.clip();const i=x.createRadialGradient(W/2,H/2,10,W/2,H/2,110);i.addColorStop(0,'#fff');i.addColorStop(1,'#cfe0ec');x.fillStyle=i;x.fillRect(0,0,W,H);
  x.fillStyle='#a9c1d0';for(let u=5;u<W;u+=6)for(let v=6;v<H;v+=6){tondo(x,u,v,.42);x.fill()}
  for(const q of[0,1]){const y=q?0:H;x.fillStyle=COL[q]+'22';tondo(x,W/2,y,27);x.fill();x.strokeStyle=COL[q];x.lineWidth=1.1;tondo(x,W/2,y,27);x.stroke()}
  x.strokeStyle='#c9302a';x.lineWidth=1.4;x.beginPath();x.moveTo(0,H/2);x.lineTo(W,H/2);x.stroke();tondo(x,W/2,H/2,17);x.stroke();x.fillStyle='#c9302a';tondo(x,W/2,H/2,2);x.fill();x.restore();
  for(const q of[0,1]){const y=q?-6.500:H;x.fillStyle='#120807';x.fillRect(P0,y-(q?0:.6),P1-P0,7.1);x.fillStyle=COL[q];x.fillRect(P0,q?-6.500:H+5.300,P1-P0,1.2);for(const u of[P0,P1]){x.fillStyle='#fff6e2';tondo(x,u,q?-.6:H+.6,1.500);x.fill();x.strokeStyle=K;x.lineWidth=.5;x.stroke()}}
  return c},
 gira=(a,x)=>{if(a.V.view===1&&!a.V.same){x.translate(W,H);x.rotate(Math.PI)}},
 // Scritta dritta per chi guarda, qualunque sia il verso del tavolo
 scritta=(a,x,t,X,Y,z,c,al=1,ang=0)=>{const m=x.getTransform(),e=m.a*X+m.c*Y+m.e,f=m.b*X+m.d*Y+m.f,u=a.T.u*a.T.D;x.save();x.setTransform(u,0,0,u,e,f);x.rotate(ang);x.globalAlpha=al;x.font=`400 ${z}px "Alfa Slab One",Rockwell,serif`;x.textAlign='center';x.textBaseline='middle';if(c!=='#00000012'){x.lineWidth=z*.16;x.lineJoin='round';x.strokeStyle=K;x.strokeText(t,0,0)}x.fillStyle=c;x.fillText(t,0,0);x.restore()},
 manopola=(x,m,q)=>{x.fillStyle='#0003';tondo(x,m.x+1.1,m.y+1.7,MR);x.fill();x.fillStyle=COL[q];tondo(x,m.x,m.y,MR);x.fill();x.strokeStyle=K;x.lineWidth=.7;x.stroke();x.strokeStyle=CHI[q];x.lineWidth=.9;tondo(x,m.x,m.y,MR-1.300);x.stroke();x.fillStyle=SCU[q];tondo(x,m.x,m.y,MR*.58);x.fill();const g=x.createRadialGradient(m.x-1.300,m.y-1.500,.3,m.x,m.y,MR*.46);g.addColorStop(0,'#fff');g.addColorStop(.35,CHI[q]);g.addColorStop(1,COL[q]);x.fillStyle=g;tondo(x,m.x,m.y,MR*.46);x.fill()},
 disegna=(a,ora,corre)=>{const{T,d}=a,x=T.x,s=a.V.s;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,T.c.width,T.c.height);x.drawImage(a.sfondo,0,0);T.pr();gira(a,x);const due=a.V.same;
  for(const q of[0,1])scritta(a,x,String(s.pts[q]),W/2,q?H*.3:H*.7,34,'#00000012',1,due&&q?(T.gir?0:Math.PI):0);
  const P=[d.p[0]+a.err[0],d.p[1]+a.err[1]],v=Math.hypot(d.p[2],d.p[3]);if(corre){a.scia.push([...P,v]);if(a.scia.length>12)a.scia.shift()}else if(a.scia.length)a.scia.shift();
  a.scia.forEach(([X,Y,w],i)=>{if(w<90)return;x.globalAlpha=i/12*.28*Math.min(1,w/260);x.fillStyle='#f0a51a';tondo(x,X,Y,PR*(.45+i/12*.5));x.fill()});x.globalAlpha=1;
  if(a.gol<0&&s.phase==='play'){x.fillStyle='#0004';tondo(x,P[0]+.8,P[1]+1.200,PR);x.fill();x.fillStyle='#1b1412';tondo(x,P[0],P[1],PR);x.fill();x.strokeStyle='#f7c53f';x.lineWidth=1.1;tondo(x,P[0],P[1],PR-1);x.stroke();x.fillStyle='#f7c53f';tondo(x,P[0],P[1],1.300);x.fill();const L=ora-a.lato;if(corre&&L>LENTO-3000){x.strokeStyle='#e0201c';x.lineWidth=1.300;x.beginPath();x.arc(P[0],P[1],PR+2.200,-Math.PI/2,-Math.PI/2+6.2832*Math.max(0,(LENTO-L)/3000));x.stroke()}}
  d.m.forEach((m,q)=>manopola(x,m,q));
  a.part=a.part.filter(p=>ora-p.t<420);for(const p of a.part){const t=(ora-p.t)/1000;x.globalAlpha=1-t/.42;x.fillStyle=p.c;tondo(x,p.x+p.u*t,p.y+p.v*t,.8);x.fill()}x.globalAlpha=1;
  const dir=due&&!T.gir;
  if(a.festa){const t=(ora-a.festa.t)/1400;if(t>=1)a.festa=null;else{const p=a.festa.p,z=17*Math.min(1,t*6)*(1+Math.max(0,.25-t)*1.2);x.globalAlpha=.25*(1-t);x.fillStyle=COL[p];x.beginPath();x.roundRect(0,0,W,H,AN);x.fill();x.globalAlpha=1;for(let i=0;i<46;i++){const g=i*2.4,r=t*(40+i*37%60);x.fillStyle=[COL[p],'#f7c53f',CHI[p],'#fff6e2'][i%4];x.globalAlpha=1-t;x.fillRect(W/2+Math.cos(g)*r,(p?0:H)+(p?1:-1)*(H/2-30)+Math.sin(g)*r,2.2,1.3)}x.globalAlpha=1;for(const q of dir?[0,1]:[0])scritta(a,x,'GOL!',W/2,dir?q?H*.3:H*.7:H/2,Math.max(1,z*(T.gir?1.200:1)),'#f7c53f',Math.min(1,(1-t)*4),q?Math.PI:0)}}
  else if(s.phase==='play'&&a.via>ora){const n=Math.ceil((a.via-ora)/800);if(n<=3)for(const q of dir?[0,1]:[0])scritta(a,x,String(n),W/2,dir?q?H*.3:H*.7:H/2,24,'#f7c53f',1,q?Math.PI:0)}
  else if(a.avviso&&ora-a.avviso.t<1100)scritta(a,x,a.avviso.x,W/2,H/2,9.500,'#fff6e2')},
 stato=(a,ora)=>{const q=a.el.querySelector('.qs'),s=a.V.s,b=a.el.querySelector('[data-do=sost]');let t='';if(s.phase==='play'&&!locale(a)){const n=s.names[1-a.mia];t=a.vivo?a.rtt>220?'Connessione lenta':'':a.rete.prove()>=3?`Le due reti non si collegano. Provate con lo stesso Wi-Fi o cambiate rete`:a.ult?`${n} si è scollegato: aspetto…`:`Mi collego con ${n}…`;if(a.vivo)a.giu=ora}if(q.textContent!==t)q.textContent=t;const h=!t||a.vivo||ora-a.giu<15000;if(b.hidden!==h)b.hidden=h},
 ciclo=ora=>{const a=A;if(!a)return;if(!a.c.isConnected||a.T&&!a.c.offsetWidth){a.rete?.chiudi();A=null;return}const w=a.c.parentNode;if(w.clientWidth!==a.tw||w.clientHeight!==a.th){a.tw=w.clientWidth;a.th=w.clientHeight;if(a.tw&&a.th){a.T=tela({F:a.el},W,H,8,true);a.sfondo=fondo(a,a.V.s)}}
  ora=performance.now();const dt=Math.min(.1,(ora-a.t0)/1000);a.t0=ora;const c=muovi(a,ora,dt);if(a.T&&a.sfondo)disegna(a,ora,c);stato(a,ora);requestAnimationFrame(ciclo)},
 // La manopola sta un po' davanti al dito, cosi' si vede. Col mouse no
 dito=(a,e,q)=>{const p=a.T.da(e);let[x,y]=p;if(a.V.view===1&&!a.V.same){x=W-x;y=H-y}const fine=q?y:H-y,o=e.pointerType==='mouse'?0:9*Math.max(0,Math.min(1,fine/26));const m=a.d.m[q];m.tx=x;m.ty=q?y+o:y-o;m.max=1500},
 comandi=a=>{const c=a.c;c.onpointerdown=e=>{e.preventDefault();if(!a.T)return;let q=a.mia;if(a.V.same){let y=a.T.da(e)[1];q=y>H/2?0:1}else if(cpu(a,q))return;if(a.dita[q])return;a.dita[q]=e.pointerId;try{c.setPointerCapture(e.pointerId)}catch{}dito(a,e,q)};
  c.onpointermove=e=>{const l=[0,1].filter(q=>a.dita[q]===e.pointerId);if(l.length)dito(a,e,l[0])};c.onpointerup=c.onpointercancel=e=>{for(const q of[0,1])if(a.dita[q]===e.pointerId)a.dita[q]=0}};
VIEWS.hockey={nochips:true,stato:()=>A,
 draw(V){const{s,F}=V,ora=performance.now(),e=spiega('hockey',V,[['1','Muovi la manopola col dito, nella tua metà. Sta poco davanti al dito, così la vedi.'],['2','Colpisci il disco e mandalo nella porta dell\'altro. Rimbalza sulle sponde: usale.'],['3','Hai sette secondi per rimandarlo di là. Vince chi arriva a 7 gol.']]);if(e){F.innerHTML=e;return''}
  if(!A||A.k!==V.key||!A.el.isConnected||A.el.parentNode!==F){A?.rete?.chiudi();F.innerHTML=`<div class="bil ah"><div class="rgt"></div><div class="tel"><canvas aria-label="Tavolo da air hockey"></canvas></div><div class="ahs"><p class="qs"></p><button class="alt" data-do="sost" hidden>Continua contro il computer</button></div></div>`;
   const a=A={k:V.key,V,mia:V.view,el:F.firstElementChild,dita:[0,0],mem:[{},{}],part:[],su:0,acc:0,t0:ora,tu:0,ult:0,rtt:0,inv:0,giu:ora,partita:t=>a.via&&t>=a.via};a.c=a.el.querySelector('canvas');comandi(a);if(V.net&&V.rete&&!V.rete.finta)a.rete=nuovaRete(V.rete,V.view,x=>riceve(a,x));riparti(a,s,ora);requestAnimationFrame(ciclo)}
  const a=A;a.V=V;if(a.gid!==idg(s))riparti(a,s,ora);
  a.el.firstElementChild.innerHTML=(V.view===1&&!V.same?[1,0]:[0,1]).map(p=>`<span data-p="${p}" style="border-color:${COL[p]}">${V.pic(p)}<em>${V.nm(s.names[p])}</em><b>${s.pts[p]}</b></span>`).join('');return''},
 click(b,V){const d=b.dataset.do;if(d==='capito')return capito('hockey',V);if(d==='sost'){b.hidden=true;V.sost(1-V.view)}}};
Object.assign(VIEWS.feste,{hockvinti:(s,n)=>['HA VINTO!',n+' all\'air hockey, '+s.fs.v,'re']});
VIEWS.icone.hockey=()=>`<svg viewBox="0 0 60 60"><rect x="3" y="3" width="54" height="54" rx="10" fill="#dcebf5" stroke="${K}" stroke-width="3"/><path d="M4.500 30h51" stroke="#c9302a" stroke-width="3"/><circle cx="30" cy="30" r="10" fill="none" stroke="#c9302a" stroke-width="3"/><circle cx="20" cy="44" r="10" fill="${COL[0]}" stroke="${K}" stroke-width="2.500"/><circle cx="20" cy="44" r="4.500" fill="${CHI[0]}" stroke="${K}" stroke-width="2"/><circle cx="41" cy="16" r="9" fill="${COL[1]}" stroke="${K}" stroke-width="2.500"/><circle cx="41" cy="16" r="4" fill="${CHI[1]}" stroke="${K}" stroke-width="2"/><circle cx="38" cy="35" r="6" fill="#1b1412" stroke="#f7c53f" stroke-width="2"/></svg>`;
GAMES.hockey.rules=`<h3>Scopo</h3><p>Arrivare per primo a 7 gol.</p><h3>Come si gioca</h3><ul><li>Tocca la tua metà del tavolo e muovi il dito: la manopola lo segue, poco più avanti, così la vedi.</li><li>Più è veloce la mano, più forte parte il disco.</li><li>Non puoi passare la linea rossa di metà campo.</li><li>Chi prende gol riparte col disco.</li></ul><h3>Sette secondi</h3><p>Se il disco resta sette secondi nella tua metà passa all'altro. Negli ultimi tre lo circonda un anello rosso.</p><h3>In quanti</h3><p>Contro il computer, che gioca meglio quando sta perdendo e si rilassa quando vince; in due sullo stesso telefono, uno per lato; oppure online, ognuno dal suo.</p><h3>Online</h3><p>I due telefoni si collegano direttamente tra loro. Con lo stesso Wi-Fi o con reti di casa di solito va subito. Alcune reti mobili bloccano questi collegamenti: in quel caso il gioco lo dice.</p>`;
}
