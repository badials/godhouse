// ---- Arcade 1: Serpente, Blocchi, Spacca mattoni, Invasori
{
const N='#26130c',TAU=Math.PI*2,lim=(x,a,b)=>x<a?a:x>b?b:x,F='"Alfa Slab One",Rockwell,serif',
 tondo=(x,a,b,r,c,bo=2)=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=c;x.fill();if(bo){x.strokeStyle=N;x.lineWidth=bo;x.stroke()}},
 rett=(x,a,b,w,h,r,c,bo=2)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=c;x.fill();if(bo){x.strokeStyle=N;x.lineWidth=bo;x.stroke()}},
 scritta=(x,t,a,b,z,c='#fff6e2',al='center')=>{x.font=`${z}px ${F}`;x.textAlign=al;x.textBaseline='middle';x.lineJoin='round';x.strokeStyle=N;x.lineWidth=z*.2;x.strokeText(t,a,b);x.fillStyle=c;x.fillText(t,a,b)},
 // Scintille e punti che salgono
 effetti=()=>{const p=[],s=[];return{botto(a,b,c,n=12,v=90){for(let i=0;i<n;i++){const g=Math.random()*TAU,q=v*(.3+Math.random()*.8);p.push({a,b,u:Math.cos(g)*q,v:Math.sin(g)*q,t:.55+Math.random()*.3,c,r:1.2+Math.random()*2})}if(p.length>260)p.splice(0,p.length-260)},dice(a,b,t,c='#f7c53f',z=13){s.push({a,b,t,c,z,v:.9})},passo(d){for(const q of p){q.a+=q.u*d;q.b+=q.v*d;q.u*=.985;q.v=q.v*.985+90*d;q.t-=d}for(const q of s){q.b-=26*d;q.v-=d}for(const l of[p,s])for(let i=l.length;i--;)if((l===p?l[i].t:l[i].v)<=0)l.splice(i,1)},
  disegna(x){for(const q of p){x.globalAlpha=Math.min(1,q.t*2.5);x.fillStyle=q.c;x.beginPath();x.arc(q.a,q.b,q.r,0,TAU);x.fill()}for(const q of s){x.globalAlpha=Math.min(1,q.v*2);scritta(x,q.t,q.a,q.b,q.z,q.c)}x.globalAlpha=1}}},
 stelle=(w,h,n,r=Math.random)=>Array.from({length:n},()=>[r()*w,r()*h,.4+r()*1.1,r()*6]);
const corona=(x,a,b,r)=>{x.save();x.translate(a,b);x.scale(r/10,r/10);x.beginPath();x.moveTo(-9,7);x.lineTo(-11,-5);x.lineTo(-5,0);x.lineTo(0,-9);x.lineTo(5,0);x.lineTo(11,-5);x.lineTo(9,7);x.closePath();x.fillStyle='#f7c53f';x.fill();x.strokeStyle=N;x.lineWidth=2;x.lineJoin='round';x.stroke();x.fillStyle='#e0352b';for(const q of[-5,0,5]){x.beginPath();x.arc(q,3.500,1.500,0,TAU);x.fill()}x.restore()};
const denaro=(x,a,b,r)=>{tondo(x,a,b,r,'#f7c53f',r*.2);x.strokeStyle='#c5281f';x.lineWidth=r*.18;x.beginPath();x.arc(a,b,r*.58,0,TAU);x.stroke();tondo(x,a,b,r*.24,'#c5281f',0)};
ARCADE.aiuti={N,TAU,lim,F,tondo,rett,scritta,effetti,stelle,corona,denaro};

// ================= Serpente
ARCADE.serpe=K=>{const C=17,R=20,Q=20,W=C*Q,H=R*Q,fx=effetti(),DIR={su:[0,-1],giu:[0,1],sx:[-1,0],dx:[1,0]};let s=[[8,14],[8,15],[8,16],[8,17]],coda=[8,18],d='su',code=[],t=0,cibo,cor=null,mang=0,cresce=0,morto=0;
 const libera=()=>{let c;do c=[K.ri(C),K.ri(R)];while(s.some(q=>q[0]===c[0]&&q[1]===c[1])||cibo&&c[0]===cibo[0]&&c[1]===cibo[1]);return c};cibo=libera();
 const vel=()=>lim(6.2+mang*.16,6.2,14),volta=k=>{if(!DIR[k])return;const u=code.length?code[code.length-1]:d,a=DIR[u],b=DIR[k];if(a[0]+b[0]===0&&a[1]+b[1]===0||u===k||code.length>1)return;code.push(k)};
 const avanza=()=>{if(code.length)d=code.shift();const h=s[0],n=[h[0]+DIR[d][0],h[1]+DIR[d][1]];if(n[0]<0||n[1]<0||n[0]>=C||n[1]>=R||s.slice(0,cresce?undefined:-1).some(q=>q[0]===n[0]&&q[1]===n[1])){morto=.01;K.vibra(160);s.forEach((q,i)=>i%2||fx.botto(q[0]*Q+10,q[1]*Q+10,'#5fd068',5));K.fine(false,`Snake lungo ${s.length}, ${mang} monete.`);return}
  s.unshift(n);coda=s[s.length-1];if(cresce)cresce--;else s.pop();
  if(n[0]===cibo[0]&&n[1]===cibo[1]){mang++;cresce+=2;K.punti(10);K.suona('chime',Math.min(6,mang%7));K.vibra(12);fx.botto(n[0]*Q+10,n[1]*Q+10,'#f7c53f',9);fx.dice(n[0]*Q+10,n[1]*Q,'+10');cibo=libera();if(mang%5===0)cor={c:libera(),t:7}}
  if(cor&&n[0]===cor.c[0]&&n[1]===cor.c[1]){const p=20+Math.ceil(cor.t)*10;K.punti(p);K.suona('ding');fx.botto(n[0]*Q+10,n[1]*Q+10,'#e0352b',18,130);fx.dice(n[0]*Q+10,n[1]*Q,'+'+p,'#fff27a',17);cor=null}};
 return{W,H,ctl:[['sx','su','giu','dx'].map(k=>[k,{sx:'Sinistra',su:'Su',giu:'Giù',dx:'Destra'}[k]]),[]],premi:volta,scivola:volta,get stato(){return{s,cibo,d}},
  passo(q){fx.passo(q);t+=q*vel();if(t>=1){t-=1;avanza()}if(cor&&(cor.t-=q)<=0)cor=null},
  disegna(x,ora){x.fillStyle='#14304a';x.fillRect(0,0,W,H);for(let a=0;a<C;a++)for(let b=0;b<R;b++)if((a+b)%2){x.fillStyle='#193a58';x.fillRect(a*Q,b*Q,Q,Q)}
   denaro(x,cibo[0]*Q+10,cibo[1]*Q+10,7.5+Math.sin(ora*5)*.6);if(cor){x.globalAlpha=cor.t<2?.45+.55*Math.abs(Math.sin(ora*9)):1;corona(x,cor.c[0]*Q+10,cor.c[1]*Q+10,9+Math.sin(ora*7));x.globalAlpha=1}
   const k=morto?1:t,P=s.map(q=>[q[0]*Q+10,q[1]*Q+10]),n=P.length,z=[coda[0]*Q+10,coda[1]*Q+10];P[0]=[P[1][0]+(P[0][0]-P[1][0])*k,P[1][1]+(P[0][1]-P[1][1])*k];if(n>1&&!cresce)P.push([z[0]+(P[n-1][0]-z[0])*k,z[1]+(P[n-1][1]-z[1])*k]);
   x.lineJoin=x.lineCap='round';for(const[l,c]of[[18,N],[14,'#3aa84c'],[6,'#7be083']]){x.strokeStyle=c;x.lineWidth=l;x.beginPath();P.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.stroke()}
   const[a,b]=P[0],v=DIR[d];x.save();x.translate(a,b);x.rotate(Math.atan2(v[1],v[0]));if(ora%2<.35){x.strokeStyle='#ff5a4d';x.lineWidth=2;x.beginPath();x.moveTo(9,0);x.lineTo(16,0);x.lineTo(19,-3);x.moveTo(16,0);x.lineTo(19,3);x.stroke()}tondo(x,1,0,10.5,'#3aa84c');for(const e of[-1,1]){tondo(x,4,e*5,3.4,'#fff',1.2);tondo(x,5,e*5,1.7,N,0)}x.restore();fx.disegna(x)}}};

// ================= Blocchi
ARCADE.blocchi=K=>{const C=10,R=20,Q=20,LX=0,W=C*Q+64,H=R*Q,fx=effetti(),COL=['#39c2d7','#f7c53f','#a45fd6','#5fd068','#e0352b','#2f7fe0','#f08a2c'],
 PZ=[[[0,1],[1,1],[2,1],[3,1]],[[1,0],[2,0],[1,1],[2,1]],[[1,0],[0,1],[1,1],[2,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[2,0],[0,1],[1,1],[2,1]]];
 let G=Array.from({length:R},()=>Array(C).fill(0)),sacco=[],p,pross=[],ten=null,puo=true,righe=0,t=0,fermo=0,mosse=0,rip=0,via=[],viaT=0,sm=0,fila=0,trem=0;
 const pesca=()=>{if(!sacco.length){sacco=[0,1,2,3,4,5,6];for(let i=6;i>0;i--){const j=K.ri(i+1);[sacco[i],sacco[j]]=[sacco[j],sacco[i]]}}return sacco.pop()},dim=k=>k===0?4:k===1?4:3,
  celle=(q=p)=>q.c.map(([a,b])=>[a+q.x,b+q.y]),ok=q=>celle(q).every(([a,b])=>a>=0&&a<C&&b<R&&(b<0||!G[b][a])),liv=()=>1+(righe/10|0),cad=()=>Math.max(.045,.8*Math.pow(.82,liv()-1)),
  nuovo=k=>{while(pross.length<4)pross.push(pesca());p={k:k??pross.shift(),x:3,y:-1};while(pross.length<4)pross.push(pesca());p.c=PZ[p.k].map(q=>[...q]);p.y=p.k===0?-1:0;t=0;fermo=0;mosse=0;if(!ok(p)){p.y--;if(!ok(p)){trem=.4;K.vibra(200);K.fine(false,`${righe} ${righe===1?'riga':'righe'}, livello ${liv()}.`)}}},
  muovi=(a,b)=>{const q={...p,x:p.x+a,y:p.y+b};if(!ok(q))return false;p=q;if(a&&mosse++<14)fermo=0;return true},
  gira=v=>{if(p.k===1)return;const m=dim(p.k)-1,c=p.c.map(([a,b])=>v>0?[m-b,a]:[b,m-a]);for(const[a,b]of[[0,0],[1,0],[-1,0],[0,-1],[1,-1],[-1,-1],[2,0],[-2,0],[0,-2]]){const q={...p,c,x:p.x+a,y:p.y+b};if(ok(q)){p=q;if(mosse++<14)fermo=0;K.suona('tic');return}}},
  ombra=()=>{let q=p;while(ok({...q,y:q.y+1}))q={...q,y:q.y+1};return q},
  posa=()=>{for(const[a,b]of celle())if(b>=0)G[b][a]=p.k+1;K.suona('slap');puo=true;via=G.map((r,i)=>r.every(Boolean)?i:-1).filter(i=>i>=0);if(via.length){const n=via.length;fila++;const v=[0,100,300,500,800][n]*liv()+(fila>1?50*(fila-1)*liv():0);K.punti(v);viaT=.28;p=null;K.vibra(n===4?[40,40,120]:30);n===4?K.suona('fanfare'):K.suona('chime',n);if(n===4)trem=.35;for(const r of via)for(let c=0;c<C;c++)fx.botto(c*Q+10,r*Q+10,COL[G[r][c]-1],3,110);fx.dice(C*Q/2,via[0]*Q,(n===4?'GODHOUSE! ':'')+'+'+v,'#fff27a',n===4?20:16)}else{fila=0;nuovo()}},
  cade=()=>{const q=ombra();K.punti((q.y-p.y)*2);p=q;trem=.12;posa()},
  tieni=()=>{if(!puo||!p)return;const k=p.k,o=ten;ten=k;nuovo(o??undefined);puo=false;K.suona('swish')};
 nuovo();
 const faccia=(x,a,b,k,z=Q)=>{x.fillStyle=N;x.fillRect(a,b,z,z);const c=COL[k];x.fillStyle=c;x.fillRect(a+1,b+1,z-2,z-2);x.fillStyle='#fff5';x.fillRect(a+1,b+1,z-2,z*.18);x.fillRect(a+1,b+1,z*.16,z-2);x.fillStyle='#0003';x.fillRect(a+1,b+z*.82-1,z-2,z*.18)};
 const mini=(x,k,a,b,z)=>{const l=PZ[k],xs=l.map(q=>q[0]),ys=l.map(q=>q[1]),w=(Math.max(...xs)+Math.min(...xs)+1)/2,h=(Math.max(...ys)+Math.min(...ys)+1)/2;for(const[c,d]of l)faccia(x,a+(c-w)*z,b+(d-h)*z,k,z)};
 let ac=0,sc=0,giuT=0;
 return{W,H,ctl:[[['sx','Sinistra'],['giu','Giù'],['dx','Destra']],[['tieni','Tieni'],['gira','Gira'],['cade','Fai cadere']]],get stato(){return{G,p,righe}},pr:{muovi:(a,b)=>p&&muovi(a,b),gira:()=>p&&gira(1),cade:()=>p&&cade()},
  premi(k){if(!p)return;rip=0;if(k==='sx')muovi(-1,0)&&K.suona('tic');else if(k==='dx')muovi(1,0)&&K.suona('tic');else if(k==='gira'||k==='su')gira(1);else if(k==='cade'||k==='a')cade();else if(k==='tieni')tieni()},
  giu(){ac=sc=giuT=0},muovi(x,y,a,b){if(!p)return;ac+=a;sc+=b;if(Math.abs(ac)>Q){const s=Math.sign(ac);while(Math.abs(ac)>=Q){ac-=s*Q;if(muovi(s,0))K.suona('tic')}giuT=1;sc=0}else if(sc>Q&&!(giuT===1&&sc<Q*2)){sc-=Q;if(muovi(0,1))K.punti(1);t=0;giuT=giuT||2}},
  alza(x,y,ms,a,b){if(!p)return;if(ms<260&&Math.hypot(a,b)<9){gira(x<C*Q*.3?-1:1);return}if(ms<230&&b>Q*2&&b>Math.abs(a)*1.6)cade()},
  passo(q){fx.passo(q);if(trem>0)trem-=q;if(viaT>0){viaT-=q;if(viaT<=0){const l=liv();G=G.filter((r,i)=>!via.includes(i));while(G.length<R)G.unshift(Array(C).fill(0));righe+=via.length;via=[];if(liv()>l){K.testo('Livello '+liv());K.suona('ding')}nuovo()}return}if(!p)return;
   const T=K.tasti;if(T.sx||T.dx){rip+=q;if(rip>.17){rip-=.045;muovi(T.sx?-1:1,0)}}t+=q*(T.giu?Math.max(1,cad()/.045):1);const c=cad();if(ok({...p,y:p.y+1})){fermo=0;while(t>=c){t-=c;if(!muovi(0,1))break;if(T.giu)K.punti(1)}}else{t=0;fermo+=q;if(fermo>.48)posa()}},
  disegna(x,ora){x.fillStyle='#0f1230';x.fillRect(0,0,W,H);if(trem>0)x.translate((Math.random()-.5)*5*trem*3,(Math.random()-.5)*7*trem*3);x.fillStyle='#181c46';x.fillRect(LX,0,C*Q,H);x.strokeStyle='#ffffff0d';x.lineWidth=1;x.beginPath();for(let i=1;i<C;i++){x.moveTo(i*Q,0);x.lineTo(i*Q,H)}for(let i=1;i<R;i++){x.moveTo(0,i*Q);x.lineTo(C*Q,i*Q)}x.stroke();
   for(let b=0;b<R;b++)for(let a=0;a<C;a++)if(G[b][a]){if(via.includes(b)){const f=viaT/.28;x.globalAlpha=f;x.fillStyle='#fff';const w=Q*f;x.fillRect(a*Q+(Q-w)/2,b*Q,w,Q);x.globalAlpha=1}else faccia(x,a*Q,b*Q,G[b][a]-1)}
   if(p){x.globalAlpha=.9;x.strokeStyle=COL[p.k];x.lineWidth=2;for(const[a,b]of celle(ombra()))if(b>=0)x.strokeRect(a*Q+2,b*Q+2,Q-4,Q-4);x.globalAlpha=1;for(const[a,b]of celle())if(b>=0)faccia(x,a*Q,b*Q,p.k)}
   x.fillStyle='#0b0d26';x.fillRect(C*Q,0,64,H);x.strokeStyle='#f7c53f';x.lineWidth=2;x.beginPath();x.moveTo(C*Q+1,0);x.lineTo(C*Q+1,H);x.stroke();const m=C*Q+33;x.font='700 10px "Nunito Sans",sans-serif';x.textAlign='center';x.fillStyle='#fff6e2';x.fillText('PROSSIMI',m,14);pross.slice(0,3).forEach((k,i)=>mini(x,k,m,40+i*44,i?11:13));x.font='700 10px "Nunito Sans",sans-serif';x.fillStyle='#fff6e2';x.textAlign='center';x.fillText('TIENI',m,170);x.strokeStyle='#ffffff30';x.strokeRect(C*Q+8,178,50,42);if(ten!==null){x.globalAlpha=puo?1:.4;mini(x,ten,m,199,11);x.globalAlpha=1}
   for(const[n,v,y]of[['LIVELLO',liv(),256],['RIGHE',righe,306]]){x.font='700 10px "Nunito Sans",sans-serif';x.fillStyle='#fff6e2';x.textAlign='center';x.textBaseline='alphabetic';x.fillText(n,m,y);scritta(x,String(v),m,y+18,20,'#f7c53f')}x.textBaseline='alphabetic';fx.disegna(x)}}};

// ================= Spacca mattoni
ARCADE.mattoni=K=>{const W=300,H=400,C=10,MW=W/C,MH=15,Y0=46,fx=effetti(),COL={r:'#e0352b',o:'#f08a2c',g:'#f7c53f',v:'#5fd068',b:'#2f7fe0',p:'#a45fd6',x:'#8c93a3',d:'#d9a520'},
 LIV=[['rrrrrrrrrr','oooooooooo','gggggggggg','vvvvvvvvvv','bbbbbbbbbb'],['b.b.bb.b.b','bbbbbbbbbb','bgbbbbbbgb','bbbbrrbbbb','bbbrrrrbbb','bbbrrrrbbb'],['g...gg...g','gg.gggg.gg','gggggggggg','grggrrggrg','xxxxxxxxxx'],['..rr..rr..','.rrrrrrrr.','.rrrrrrrr.','..rrrrrr..','...rrrr...','....rr....'],['pp.pp.pp.p','.vv.vv.vv.','x.gg.gg.gx','.oo.oo.oo.','rr.rr.rr.r','.xx.xx.xx.'],['xbbbbbbbbx','xb......bx','xb.gggg.bx','xb.grrg.bx','xb.gggg.bx','xbbbbbbbbx']],
 PRE={L:['#2f7fe0','Racchetta lunga'],T:['#e0352b','Tre palle'],S:['#5fd068','Rallenta'],V:['#f7c53f','Vita in più'],F:['#a45fd6','Palla di fuoco']};
 let liv=0,M,palle,rx=W/2,rw=54,vite=3,premi=[],lungo=0,fuoco=0,combo=0,attesa=1,base;
 const RY=H-24,carica=()=>{const l=LIV[liv%LIV.length];M=[];l.forEach((r,b)=>[...r].forEach((c,a)=>c!=='.'&&M.push({a,b,c,v:c==='x'?2+(liv/LIV.length|0):1})));base=205+Math.min(150,liv*17);pronta();if(liv)K.testo('Livello '+(liv+1))},pronta=()=>{palle=[{x:rx,y:RY-7,u:0,v:0,su:1}];combo=0;attesa=1.1;premi=[];lungo=fuoco=0},
  parti=()=>{for(const p of palle)if(p.su){const g=-Math.PI/2+(K.rnd()-.5)*.7;p.u=Math.cos(g)*base;p.v=Math.sin(g)*base;p.su=0;K.suona('swish')}},
  rompi=(m,p)=>{const x=(m.a+.5)*MW,y=Y0+m.b*MH+7;m.v--;if(m.v>0&&!fuoco){K.suona('tic');fx.botto(x,y,'#fff',4,60);m.l=.12;return}m.v=0;combo++;const v=(m.c==='x'?25:10)+Math.min(40,(combo>>2)*5);K.punti(v);K.suona('chime',combo%7);fx.botto(x,y,COL[m.c],9,100);if(v>14&&combo%4===0)fx.dice(x,y,'+'+v,'#fff27a',12);
   if(K.rnd()<.13&&premi.length<2){const k='LLTTSSVF'[K.ri(8)];premi.push({x,y,k})}};
 carica();
 return{W,H,ctl:['striscia',[]],get stato(){return{palle,rx,M,liv,vite,premi}},sposta:v=>rx=lim(v,rw/2+3,W-rw/2-3),
  muovi(x,y,a){rx=lim(rx+a*1.25,rw/2+3,W-rw/2-3)},giu(){if(attesa<=.6)parti()},premi(k){if(k==='a'||k==='su')parti()},
  passo(q){fx.passo(q);const T=K.tasti;if(T.sx)rx-=330*q;if(T.dx)rx+=330*q;lungo=Math.max(0,lungo-q);fuoco=Math.max(0,fuoco-q);rw+=((lungo?86:54)-rw)*Math.min(1,q*9);rx=lim(rx,rw/2+3,W-rw/2-3);for(const m of M)if(m.l)m.l=Math.max(0,m.l-q);
   if(attesa>0&&(attesa-=q)<=0)attesa=0;if(!attesa&&palle[0]?.su&&(palle[0].t=(palle[0].t||0)+q)>1.4)parti();
   for(const p of palle){if(p.su){p.x=rx;continue}const sp=Math.hypot(p.u,p.v),vm=Math.min(base*1.45,sp+q*2.2);p.u*=vm/sp;p.v*=vm/sp;if(Math.abs(p.v)<45)p.v=(p.v<0?-1:1)*45;
    for(let i=0;i<2;i++){const x0=p.x,y0=p.y;p.x+=p.u*q/2;p.y+=p.v*q/2;if(p.x<5){p.x=5;p.u=Math.abs(p.u);K.suona('tic')}if(p.x>W-5){p.x=W-5;p.u=-Math.abs(p.u);K.suona('tic')}if(p.y<5){p.y=5;p.v=Math.abs(p.v);K.suona('tic')}
     if(p.v>0&&p.y>RY-5&&y0<=RY+4&&Math.abs(p.x-rx)<rw/2+5){const k=lim((p.x-rx)/(rw/2),-1,1),g=-Math.PI/2+k*1.08,s=Math.hypot(p.u,p.v);p.u=Math.cos(g)*s;p.v=Math.sin(g)*s;p.y=RY-6;combo=0;K.suona('slap');K.vibra(8)}
     for(const m of M){if(!m.v)continue;const a=m.a*MW,b=Y0+m.b*MH,cx=lim(p.x,a,a+MW),cy=lim(p.y,b,b+MH);if((p.x-cx)**2+(p.y-cy)**2>20)continue;rompi(m,p);if(!fuoco||m.v){const lat=x0<=a||x0>=a+MW;if(lat&&!(y0<=b||y0>=b+MH))p.u=x0<=a?-Math.abs(p.u):Math.abs(p.u);else p.v=y0<b+MH/2?-Math.abs(p.v):Math.abs(p.v)}break}}}
   M=M.filter(m=>m.v||m.l);palle=palle.filter(p=>p.y<H+12);
   for(const r of premi)r.y+=82*q;premi=premi.filter(r=>{if(r.y>RY-8&&r.y<RY+12&&Math.abs(r.x-rx)<rw/2+10){K.testo(PRE[r.k][1]);K.suona('ding');K.punti(20);fx.botto(r.x,r.y,PRE[r.k][0],14);if(r.k==='L')lungo=14;if(r.k==='F')fuoco=6;if(r.k==='V')vite=Math.min(5,vite+1);if(r.k==='S')for(const p of palle){p.u*=.7;p.v*=.7}if(r.k==='T'){const p=palle.find(p=>!p.su);if(p)for(const g of[-.4,.4])palle.push({...p,u:p.u*Math.cos(g)-p.v*Math.sin(g),v:p.u*Math.sin(g)+p.v*Math.cos(g)})}return false}return r.y<H+10});
   if(!M.some(m=>m.v)){liv++;K.punti(100*liv);K.suona('fanfare');carica();return}
   if(!palle.length){vite--;K.vibra(120);K.suona('slap');if(vite<=0)return K.fine(false,`Sei arrivato al livello ${liv+1}.`);pronta()}},
  disegna(x,ora){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2a1142');g.addColorStop(1,'#130a26');x.fillStyle=g;x.fillRect(0,0,W,H);for(let i=0;i<vite-1;i++)rett(x,10+i*24,12,19,7,3,'#fff6e2',1.5);scritta(x,'Livello '+(liv+1),W-10,17,13,'#f7c53f','right');
   for(const m of M){if(!m.v)continue;const a=m.a*MW,b=Y0+m.b*MH;rett(x,a+1,b+1,MW-2,MH-2,3,m.l?'#fff':COL[m.c],1.5);x.fillStyle='#fff4';x.fillRect(a+4,b+3,MW-8,2.5);if(m.c==='x'&&m.v===1){x.strokeStyle=N;x.lineWidth=1.3;x.beginPath();x.moveTo(a+9,b+2);x.lineTo(a+14,b+7);x.lineTo(a+11,b+12);x.stroke()}}
   for(const r of premi){rett(x,r.x-12,r.y-8,24,16,8,PRE[r.k][0],2);scritta(x,r.k==='V'?'♥':r.k,r.x,r.y+.5,11)}
   rett(x,rx-rw/2,RY,rw,11,5.5,'#fff6e2',2);x.fillStyle='#e0352b';x.fillRect(rx-rw/2+7,RY+1,7,9);x.fillRect(rx+rw/2-14,RY+1,7,9);
   for(const p of palle){if(fuoco){fx.botto(p.x,p.y,'#ff9a2e',1,20);tondo(x,p.x,p.y,8,'#ff6a1e88',0)}tondo(x,p.x,p.y,5.5,fuoco?'#ffe27a':'#fff',2)}fx.disegna(x)}}};

// ================= Invasori: i semi delle carte
ARCADE.alieni=K=>{const W=300,H=400,fx=effetti(),ST=stelle(W,H,46),CN=8;let onda=0,A=[],dir=1,vx=0,colpi=[],bombe=[],nx=W/2,vite=3,sp=0,inv=0,torri=[],ufo=null,ufoT=12,passoT=0,fr=0,morte=0;const NY=H-30;
 const punti=[40,30,20,10,10],forma=()=>{A=[];const r=Math.min(5,4+(onda>2));for(let b=0;b<r;b++)for(let a=0;a<CN;a++)A.push({a,b,x:26+a*31,y:52+b*27+Math.min(4,onda)*9,s:[1,2,0,3,3][b]});dir=1;colpi=[];bombe=[];if(onda%3===0)rifai()},
  rifai=()=>{torri=[];for(const c of[54,150,246])for(let i=0;i<9;i++)for(let j=0;j<6;j++){if(j===0&&i%2||j>3&&i>2&&i<6)continue;torri.push({x:c-20+i*4.5,y:H-84+j*4.5})}},vivi=()=>A.length;
 forma();
 const seme=(x,s,a,b,f)=>{x.save();x.translate(a,b);x.strokeStyle=N;x.lineWidth=1.8;x.lineJoin=x.lineCap='round';const g=f?2.5:-1;x.beginPath();x.moveTo(-5,6);x.lineTo(-7-g,11);x.moveTo(5,6);x.lineTo(7+g,11);x.stroke();
  if(s===0){denaro(x,0,0,9);x.fillStyle='#f7c53f';x.beginPath();x.arc(0,0,5.2,0,TAU);x.fill()}else if(s===1){x.fillStyle='#e0352b';x.beginPath();x.moveTo(-9.5,-8);x.lineTo(9.5,-8);x.quadraticCurveTo(9,4,2,5);x.lineTo(5,9);x.lineTo(-5,9);x.lineTo(-2,5);x.quadraticCurveTo(-9,4,-9.5,-8);x.fill();x.stroke()}else if(s===2){x.fillStyle='#8cc0ff';x.beginPath();x.moveTo(0,-11);x.lineTo(6,-3);x.lineTo(5,7);x.lineTo(-5,7);x.lineTo(-6,-3);x.closePath();x.fill();x.stroke();x.fillStyle='#f7c53f';x.fillRect(-9,5,18,3.500);x.strokeRect(-9,5,18,3.500)}else{x.fillStyle='#4fb35a';x.beginPath();x.roundRect(-6,-10,12,19,5);x.fill();x.stroke();x.beginPath();x.moveTo(-6,-2);x.lineTo(-10,-5-g);x.moveTo(6,-2);x.lineTo(10,-5-g);x.stroke()}
  for(const e of[-3,3]){tondo(x,e,-1,2.3,'#fff',1);tondo(x,e,-.4,1.1,N,0)}x.restore()};
 const nave=(x,a,b)=>{x.save();x.translate(a,b);x.beginPath();for(const[c,d]of[[-14,11],[-14,1],[-9,1],[-9,-3],[-4,-3],[-4,-10],[4,-10],[4,-3],[9,-3],[9,1],[14,1],[14,11]])x.lineTo(c,d);x.closePath();x.fillStyle='#f3dfb4';x.fill();x.strokeStyle=N;x.lineWidth=2;x.lineJoin='round';x.stroke();x.fillStyle='#c5281f';x.fillRect(-12.500,6,25,4);x.restore()};
 const spara=()=>{if(sp>0||morte>0||colpi.length>2)return;sp=.32;colpi.push({x:nx,y:NY-12});K.suona('tic')};
 return{W,H,ctl:[[['sx','Sinistra'],['dx','Destra']],[['a','SPARA']]],get stato(){return{A,nx,bombe,vite,onda}},premi(k){if(k==='a'||k==='su')spara()},muovi(x,y,a){nx=lim(nx+a*1.2,16,W-16)},giu(){spara()},tenuto:0,
  passo(q){fx.passo(q);sp-=q;inv=Math.max(0,inv-q);const T=K.tasti;if(morte>0){morte-=q;if(morte<=0){if(vite<=0)return K.fine(false,`Hai respinto ${onda} ${onda===1?'ondata':'ondate'}.`);nx=W/2;inv=2;bombe=[]}return}
   if(T.sx)nx-=165*q;if(T.dx)nx+=165*q;nx=lim(nx,16,W-16);if(T.a||T.su)spara();
   const n=vivi(),v=(9+onda*2.6)*(1+(1-n/(CN*4))*(1-n/(CN*4))*5.5);let gira=false;for(const a of A){a.x+=dir*v*q;if(a.x>W-15&&dir>0||a.x<15&&dir<0)gira=true}if(gira){dir=-dir;for(const a of A)a.y+=9}passoT+=q*v/9;if(passoT>1){passoT=0;fr^=1}
   if(A.some(a=>a.y>H-92))torri=torri.filter(t=>!A.some(a=>Math.abs(a.x-t.x)<11&&Math.abs(a.y-t.y)<11));if(A.some(a=>a.y>NY-16)){vite=0;morte=.9;fx.botto(nx,NY,'#f3dfb4',30,140);K.suona('boom');return}
   if(n&&K.rnd()<q*(.55+onda*.16+(1-n/32)*.5)&&bombe.length<3+onda){const c={};for(const a of A)if(!c[a.a]||a.y>c[a.a].y)c[a.a]=a;const l=Object.values(c),a=K.rnd()<.35?l.reduce((m,a)=>Math.abs(a.x-nx)<Math.abs(m.x-nx)?a:m):l[K.ri(l.length)];bombe.push({x:a.x,y:a.y+10,c:['#f7c53f','#ff6a5e','#8cc0ff','#7be083'][a.s]})}
   for(const c of colpi)c.y-=340*q;for(const b of bombe)b.y+=(115+onda*9)*q;
   const torre=(o,r)=>{const i=torri.findIndex(t=>Math.abs(t.x+2-o.x)<3.6&&Math.abs(t.y+2-o.y)<5);if(i<0)return false;const t=torri[i];torri=torri.filter(z=>(z.x-t.x)**2+(z.y-t.y)**2>r);fx.botto(o.x,o.y,'#d9bb80',3,50);return true};
   colpi=colpi.filter(c=>{if(c.y<0||torre(c,12))return false;const i=A.findIndex(a=>Math.abs(a.x-c.x)<12&&Math.abs(a.y-c.y)<12);if(i>=0){const a=A[i];A.splice(i,1);const p=punti[a.b]+onda*2;K.punti(p);fx.botto(a.x,a.y,['#f7c53f','#e0352b','#8cc0ff','#4fb35a'][a.s],14);fx.dice(a.x,a.y,'+'+p,'#fff27a',11);K.suona('chime',4-a.b);return false}if(ufo&&Math.abs(ufo.x-c.x)<15&&c.y<36){const p=[100,150,200,300][K.ri(4)];K.punti(p);fx.botto(ufo.x,24,'#f7c53f',26,150);fx.dice(ufo.x,30,'+'+p,'#fff27a',18);K.suona('ding');ufo=null;return false}return true});
   bombe=bombe.filter(b=>{if(b.y>H||torre(b,30))return false;if(!inv&&Math.abs(b.x-nx)<14&&Math.abs(b.y-NY)<11){vite--;morte=1.1;fx.botto(nx,NY,'#f3dfb4',30,140);K.suona('boom');K.vibra(180);return false}return true});
   ufoT-=q;if(ufoT<0&&!ufo&&n>4){ufo={x:-15,v:62};if(K.rnd()<.5)ufo={x:W+15,v:-62};ufoT=16+K.rnd()*9}if(ufo){ufo.x+=ufo.v*q;if(ufo.x<-20||ufo.x>W+20)ufo=null}
   if(!A.length){onda++;K.punti(50*onda);K.testo('Ondata '+(onda+1));K.suona('fanfare');forma()}},
  disegna(x,ora){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0a1030');g.addColorStop(1,'#25306a');x.fillStyle=g;x.fillRect(0,0,W,H);for(const[a,b,r,f]of ST){x.globalAlpha=.35+.5*Math.abs(Math.sin(ora+f));x.fillStyle='#fff';x.fillRect(a,b*.9,r,r)}x.globalAlpha=1;x.fillStyle='#2f7d43';x.fillRect(0,H-16,W,16);x.fillStyle=N;x.fillRect(0,H-17,W,2);
   for(const t of torri){x.fillStyle='#e6cf9e';x.fillRect(t.x,t.y,4.6,4.6)}for(const a of A)seme(x,a.s,a.x,a.y,fr);if(ufo)corona(x,ufo.x,24,13+Math.sin(ora*8));
   x.strokeStyle='#fff27a';x.lineWidth=3;x.lineCap='round';for(const c of colpi){x.beginPath();x.moveTo(c.x,c.y);x.lineTo(c.x,c.y-9);x.stroke()}for(const b of bombe){tondo(x,b.x,b.y,3.6,b.c,1.4)}
   if(morte<=0&&(!inv||ora*10%2<1.2))nave(x,nx,NY);for(let i=0;i<vite-(morte>0?0:1);i++){x.save();x.translate(14+i*19,H-7);x.scale(.45,.45);nave(x,0,0);x.restore()}fx.disegna(x)}}};
}
