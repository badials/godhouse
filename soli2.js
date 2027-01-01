// ---- Altri solitari. Con le carte da scala: Spider, FreeCell, Piramide, Tre cime. Con quelle da briscola: Quattro re, Il Dieci, L'orologio, Uno due tre
{
const min=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`,liv=k=>+GH.store.get('liv-'+k)||0,scegliL=k=>i=>GH.store.set('liv-'+k,i),seq=n=>Array.from({length:n},(_,i)=>i),
 TINTA=['#c5281f','#c5281f','#23201f','#23201f'],SIG=['A',2,3,4,5,6,7,8,9,10,'J','Q','K'],NOMI=['asso','due','tre','quattro','cinque','sei','sette','fante','cavallo','re'],
 fc=c=>VIEWS.pezzi.fcard(c,false),
 // Carta da scala per le colonne strette: numero e seme grandi nella striscia che resta scoperta
 stretta=c=>{const s=c/13|0,v=c%13;return`<svg class="uk fr" viewBox="0 0 100 150" role="img" aria-label="${SIG[v]} di ${['cuori','quadri','fiori','picche'][s]}"><rect x="1" y="1" width="98" height="148" rx="9" fill="#fffdf6" stroke="#23201f" stroke-width="2"/><text x="${v===9?31:28}" y="43" font-size="${v===9?44:50}" font-weight="900" text-anchor="middle" fill="${TINTA[s]}" ${v===9?'letter-spacing="-6"':''}>${SIG[v]}</text><g fill="${TINTA[s]}">${VIEWS.pezzi.seme(s,74,27,1.55)}${VIEWS.pezzi.seme(s,50,98,3)}</g></svg>`},
 mescola=(K,l)=>{for(let i=l.length-1;i>0;i--){const j=K.ri(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
// Motore comune. s.p = pile di carte, s.g = quante sono coperte in ogni pila. Ogni solitario dice dove stanno le pile e cosa si puo' fare
function pazienza(K,id,d){const D=K.D,piano=d.forma==='ita'?1.7:1.5;let s=K.letta(),st=[],W=0,H=0,cw=50,ch=75,gx=6,finita=false,el=[],largo=null,auto=0,corsa=0;
 if(!s?.p||s.l!==d.l)s={...d.nuovo(l=>mescola(K,l)),l:d.l,mo:0,sec:0,pt:0};K.metti(s.pt);
 D.innerHTML=`<div class="sol sol-${id}"><div class="solp"></div><div class="solc"></div><footer><span id="solt"></span>${d.fortuna?'':'<button data-b="annulla">Annulla</button><button data-b="aiuto">Aiuto</button>'}<button data-b="basta">Finisci</button></footer></div>`;
 const R=D.firstElementChild,T=R.querySelector('.solc'),PO=R.querySelector('.solp');
 for(let c=0;c<d.n;c++){const e=document.createElement('div');e.className='sk';e.dataset.c=c;e.innerHTML=`<div class="fr"></div><div class="re">${VIEWS.disegnoDorso()}</div>`;T.append(e);el.push(e)}
 const facce=()=>{const l=!d.strette||cw>=58;if(l===largo)return;largo=l;for(let c=0;c<d.n;c++)el[c].firstChild.innerHTML=d.faccia(c,l)},
  geo=()=>({W,H,cw,ch,gx,X:(i,n=d.col)=>(W-n*cw-(n-1)*gx)/2+i*(cw+gx),Y:ch+Math.max(12,ch*.18)}),
  posti=()=>{const G=geo(),L=d.pile(G,s),o={};s.p.forEach((t,a)=>{const q=L[a],g=s.g[a]||0;if(!q)return;if(q.giu){let u=ch*(d.passo||(largo?.34:.36)),z=ch*.15;const su=t.length-g,sp=H-q.y-ch-4,tot=g*z+Math.max(0,su-1)*u;if(tot>sp){const r=sp/tot;u*=r;z*=r}let y=q.y;t.forEach((c,i)=>{o[c]=[q.x,y,i+1,i<g?1:0];y+=i<g?z:u})}
    else t.forEach((c,i)=>{const k=q.ventaglio?Math.max(0,i-(t.length-Math.min(t.length,q.ventaglio)))*cw*.28:0;o[c]=[q.x+k+(q.mucchio?Math.min(3,i/8):0),q.y,(q.z||0)+i+1,i<g||q.coperta?1:0]})});return{o,L}};
 const stampa=()=>{const{o,L}=posti();for(let c=0;c<d.n;c++){const q=o[c],e=el[c];if(!q){e.classList.add('sv');continue}e.classList.remove('sv');e.style.transform=`translate(${q[0]}px,${q[1]}px)`;e.style.zIndex=q[2];e.classList.toggle('gi',!!q[3]);e.classList.toggle('sel',!!s.sel?.includes(c));e.classList.toggle('bui',!!d.buia?.(s,c))}
   PO.innerHTML=L.map((q,a)=>!q||q.niente||s.p[a].length&&!q.sempre?'':`<i style="left:${q.x}px;top:${q.y}px;width:${cw}px;height:${ch}px">${q.segno||''}</i>`).join('');tempo();const b=R.querySelector('[data-b=annulla]');if(b)b.disabled=!st.length;d.extra?.(s,R,geo())},
  tempo=()=>R.querySelector('#solt').textContent=d.riga?d.riga(s):`${min(s.sec)} · ${s.mo} mosse`,
  copia=()=>{st.push(JSON.stringify(s));if(st.length>300)st.shift()},
  dove=c=>{for(let a=0;a<s.p.length;a++){const i=s.p[a].indexOf(c);if(i>=0)return[a,i]}return null},
  // Dopo ogni mossa: scopre, controlla la vittoria e salva
  dopo=()=>{if(finita)return;s.mo++;s.p.forEach((t,a)=>{if(d.scopri?.(a)&&t.length&&s.g[a]>=t.length){s.g[a]=t.length-1;s.pt+=d.pScopri||0}});d.dopo?.(s,api);K.metti(Math.max(0,s.pt));stampa();K.salva(s);if(d.vinta(s))vince();else if(d.persa?.(s))setTimeout(()=>!finita&&d.persa(s)&&basta(d.persa(s)),d.attesa||900);else if(d.finisci&&!auto&&d.finisci(s))auto=setTimeout(corri,corsa?75:260)},
  corri=()=>{auto=0;if(finita)return;const m=d.finisci(s);if(!m)return;copia();m();K.suona('chime',3);corsa=1;dopo();corsa=0},
  basta=t=>{if(finita)return;finita=true;clearTimeout(auto);s.sel=null;K.fine(false,t)},
  vince=()=>{if(finita)return;finita=true;const b=d.premio?d.premio(s):Math.max(100,2000-Math.floor(s.sec)*2-s.mo*2);s.pt+=b;K.metti(s.pt);for(let c=0;c<d.n;c++)if(!el[c].classList.contains('sv')){el[c].classList.add('via');el[c].style.transitionDelay=c*14+'ms';el[c].style.transform=`translate(${Math.random()*W}px,${H+220}px) rotate(${Math.random()*700-350}deg)`}K.fine(true,d.fortuna?`Ti è riuscito! Premio: ${b} punti.`:`In ${min(s.sec)} e ${s.mo} mosse. Premio finale: ${b} punti.`)},
  no=c=>{if(!el[c])return;el[c].classList.remove('no');void el[c].offsetWidth;el[c].classList.add('no')},
  sposta=(c,a)=>{const[b,i]=dove(c)||[];if(b===undefined||a===b||!d.prendi(s,b,i)||!d.metti(s,s.p[b].slice(i),a,b))return false;copia();const l=s.p[b].splice(i);s.p[a].push(...l);d.mossa?.(s,b,a,l);K.suona('swish');dopo();return true},
  daSola=c=>{const q=dove(c);if(!q||!d.prendi(s,q[0],q[1]))return false;const l=s.p[q[0]].slice(q[1]);const m=d.scelte(s,q[0],q[1]).find(a=>a!==q[0]&&d.metti(s,l,a,q[0]));return m===undefined?false:sposta(c,m)},
  tocca=c=>{if(finita)return;if(d.tocca){const q=JSON.stringify(s),r=d.tocca(s,c,api);if(r){st.push(q);if(st.length>300)st.shift();if(r==='sel'){stampa();st.pop()}else dopo()}else no(c);return}if(!daSola(c))no(c)},
  api={K,el,no,stampa,basta,get finita(){return finita}};
 let dr=null;R.onpointerdown=e=>{if(finita||e.target.closest('footer'))return;const r=T.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=e.target.closest('.sk');
   if(d.pila){const L=posti().L,a=d.pila(s),q=a!==undefined&&L[a];if(q&&x>=q.x-4&&x<=q.x+cw+4&&y>=q.y-4&&y<=q.y+ch+4){const q0=JSON.stringify(s),f=d.mazzo(s,api);if(f){st.push(q0);K.suona('swish');dopo()}return}}
   if(!k)return;const c=+k.dataset.c,q=dove(c);if(!q)return;const mu=!d.tocca&&d.prendi(s,q[0],q[1]),l=mu?s.p[q[0]].slice(q[1]):[c],o=posti().o;dr={c,l,x,y,mu,o:l.map(z=>o[z]),m:0};R.setPointerCapture(e.pointerId)};
 R.onpointermove=e=>{if(!dr?.mu)return;const r=T.getBoundingClientRect(),x=e.clientX-r.left-dr.x,y=e.clientY-r.top-dr.y;if(!dr.m&&Math.hypot(x,y)<7)return;dr.m=1;dr.dx=x;dr.dy=y;dr.l.forEach((c,i)=>{el[c].classList.add('su');el[c].style.zIndex=300+i;el[c].style.transform=`translate(${dr.o[i][0]+x}px,${dr.o[i][1]+y}px)`})};
 R.onpointerup=R.onpointercancel=e=>{if(!dr)return;const q=dr;dr=null;for(const c of q.l)el[c].classList.remove('su');if(!q.m)return e.type==='pointerup'&&tocca(q.c);
  // Si lascia sulla pila piu' vicina tra quelle che accettano
  const x=q.o[0][0]+q.dx,y=q.o[0][1]+q.dy,L=posti().L,[b]=dove(q.c);const v=L.map((z,a)=>{if(!z||a===b)return null;const X=Math.abs(z.x-x),h=z.giu?H-z.y:ch,Y=y<z.y?z.y-y:Math.max(0,y-(z.y+h-ch));return X<cw*.85&&Y<ch*.6&&d.metti(s,q.l,a,b)?[a,X+Y]:null}).filter(Boolean).sort((a,b)=>a[1]-b[1])[0];if(!v||!sposta(q.c,v[0]))stampa()};
 R.querySelector('footer').onclick=e=>{const b=e.target.closest('button')?.dataset.b;if(!b||finita)return;if(b==='annulla'&&st.length){clearTimeout(auto);auto=0;const z=s.sec;s=JSON.parse(st.pop());s.sec=z;s.sel=null;K.metti(Math.max(0,s.pt));stampa();K.salva(s)}else if(b==='aiuto'){const c=d.aiuto(s);if(c>=0||c?.length)for(const x of[].concat(c)){el[x].classList.remove('no','aiu');void el[x].offsetWidth;el[x].classList.add('aiu')}else K.testo(c===-1?d.giraT||'Gira il mazzo':'Nessuna mossa utile')}else if(b==='basta')basta(d.conto(s))};
 let ts=0;return{dom:true,tieni:true,...(d.livelli&&{livelli:d.livelli,livello:()=>liv(id),scegli:i=>{scegliL(id)(i);GH.store.set('sala-'+id+'-'+GH.myId,null)}}),
  misura(w,h){const or=innerWidth>innerHeight&&innerHeight<=560;W=Math.min(w-(or?0:0),d.max||860,h*(d.allarga||1.3));H=or?h:h-58;gx=Math.max(3,W*.01);cw=Math.min((W-gx*(d.col+1))/d.col,H/(d.righe||4.8)/piano);ch=cw*piano;const q=R;q.style.setProperty('--cw',cw+'px');q.style.setProperty('--ch',ch+'px');q.style.setProperty('--w',W+'px');facce();stampa()},
  passo(q){if(finita)return;s.sec+=q;ts+=q;if(ts>1){ts=0;tempo()}},esci(){s.sel=null;K.salva(s)},get stato(){return{s,d,tocca,daSola,sposta,mazzo:()=>{const q=JSON.stringify(s);if(!finita&&d.mazzo?.(s,api)){st.push(q);dopo();return true}},get finita(){return finita}}}}}
const va=c=>c%13+1,se=c=>c/13|0,ro=c=>se(c)<2;

// ================= Spider: 104 carte, dieci colonne. Si completa dal re all'asso dello stesso seme
ARCADE.spider=K=>{const l=K.giorno?1:liv('spider'),SE=l===0?[3]:l===1?[3,0]:[3,0,2,1],f=c=>SE[(c/13|0)%SE.length]*13+c%13,v=c=>c%13,sm=c=>SE[(c/13|0)%SE.length];
 const fila=(s,a,i)=>{const t=s.p[a];if(i<(s.g[a]||0))return false;for(let k=i;k<t.length-1;k++)if(v(t[k])!==v(t[k+1])+1||sm(t[k])!==sm(t[k+1]))return false;return true},metti=(s,q,a)=>{if(a>9)return false;const t=s.p[a];return!t.length||v(t.at(-1))===v(q[0])+1};
 return pazienza(K,'spider',{l,n:104,col:10,strette:true,righe:5.4,allarga:1.5,max:1000,livelli:['1 seme','2 semi','4 semi'],faccia:(c,g)=>g?fc(f(c)):stretta(f(c)),
  nuovo:me=>{const m=me(seq(104)),p=[];for(let a=0;a<10;a++)p.push(m.splice(0,a<4?6:5));return{p:[...p,m,[]],g:[5,5,5,5,4,4,4,4,4,4,50,0],fa:0,pt:500}},
  pile:({X,Y},s)=>[...seq(10).map(a=>({x:X(a),y:Y,giu:1})),{x:X(0),y:2,mucchio:1,coperta:1},{x:X(9),y:2,sempre:1,segno:s.fa?s.fa+'/8':'0/8',z:0}],
  prendi:(s,a,i)=>a<10&&fila(s,a,i),metti,scopri:a=>a<10,mossa:s=>s.pt--,
  scelte:(s,a,i)=>{const t=s.p[a],c=t[i];return seq(10).filter(b=>!(i===0&&!s.p[b].length)).sort((x,y)=>{const q=b=>{const z=s.p[b];return!z.length?-1:sm(z.at(-1))===sm(c)?50+z.length:1};return q(y)-q(x)})},
  dopo(s,A){for(let a=0;a<10;a++){const t=s.p[a],i=t.length-13;if(i>=s.g[a]&&v(t[i])===12&&fila(s,a,i)){s.p[11].push(...t.splice(i).reverse());s.fa++;s.pt+=100;A.K.suona('fanfare');if(t.length&&s.g[a]>=t.length)s.g[a]=t.length-1}}},
  pila:s=>s.p[10].length?10:undefined,mazzo(s,A){if(seq(10).some(a=>!s.p[a].length)){A.K.testo('Prima riempi le colonne vuote');return false}for(let a=0;a<10;a++)s.p[a].push(s.p[10].pop());s.g[10]=s.p[10].length;return true},giraT:'Distribuisci dal mazzo',
  aiuto(s){let m=null;for(let a=0;a<10;a++)for(let i=s.g[a];i<s.p[a].length;i++){if(!fila(s,a,i))continue;for(let b=0;b<10;b++){if(b===a||!s.p[b].length||!metti(s,s.p[a].slice(i),b))continue;const c=s.p[a][i],su=s.p[a][i-1],ug=sm(s.p[b].at(-1))===sm(c),gia=i>s.g[a]&&v(su)===v(c)+1;const w=(ug?3:0)+(i===s.g[a]?2:0)-(gia?sm(su)===sm(c)?9:ug?0:3:0);if(w>0&&(!m||w>m[0]))m=[w,c]}break}return m?m[1]:s.p[10].length?-1:-2},
  vinta:s=>s.fa===8,conto:s=>`${s.fa} ${s.fa===1?'scala completa':'scale complete'} su 8.`})};

// ================= FreeCell: tutte le carte scoperte, quattro posti liberi
ARCADE.freecell=K=>{const fila=(t,i)=>{for(let k=i;k<t.length-1;k++)if(va(t[k])!==va(t[k+1])+1||ro(t[k])===ro(t[k+1]))return false;return true},
  metti=(s,q,a,b)=>{const t=s.p[a],c=q[0];if(a>=12)return q.length===1&&se(c)===a-12&&t.length===va(c)-1;if(a>=8)return q.length===1&&!t.length;if(t.length&&!(ro(t.at(-1))!==ro(c)&&va(t.at(-1))===va(c)+1))return false;
   const li=seq(4).filter(k=>!s.p[8+k].length).length,vu=seq(8).filter(k=>!s.p[k].length&&k!==a).length;return q.length<=(li+1)*2**vu},
  cima=(s,c)=>s.p[12+se(c)].length===va(c)-1;
 return pazienza(K,'freecell',{l:0,n:52,col:8,strette:true,righe:5.2,allarga:1.4,faccia:(c,g)=>g?fc(c):stretta(c),
  nuovo:me=>{const m=me(seq(52)),p=seq(16).map(()=>[]);m.forEach((c,i)=>p[i%8].push(c));return{p,g:[]}},
  pile:({X,Y})=>[...seq(8).map(a=>({x:X(a),y:Y,giu:1})),...seq(4).map(a=>({x:X(a),y:2})),...seq(4).map(a=>({x:X(4+a),y:2,segno:'♥♦♣♠'[a]}))],
  prendi:(s,a,i)=>a<8?fila(s.p[a],i):i===s.p[a].length-1,metti,mossa(s,b,a,l){if(a>=12)s.pt+=10;if(b>=12)s.pt-=10},
  scelte:(s,a,i)=>{const c=s.p[a][i],te=a<8&&i===0;return[12+se(c),...seq(8).filter(b=>s.p[b].length),...(te?[]:seq(8).filter(b=>!s.p[b].length)),...(a<8?[8,9,10,11]:[])]},
  finisci(s){if(seq(8).some(a=>!fila(s.p[a],0)&&s.p[a].some((c,i)=>i&&va(c)>va(s.p[a][i-1]))))return null;for(let a=0;a<12;a++){const c=s.p[a].at(-1);if(c!==undefined&&cima(s,c))return()=>{s.p[a].pop();s.p[12+se(c)].push(c);s.pt+=10}}return null},
  aiuto(s){for(let a=0;a<12;a++){const c=s.p[a].at(-1);if(c!==undefined&&cima(s,c))return c}for(let a=0;a<12;a++){const t=s.p[a];if(!t.length)continue;let i=t.length-1;if(a<8)while(i>0&&fila(t,i-1))i--;if(a<8&&i===0&&va(t[0])===13)continue;for(let b=0;b<8;b++)if(b!==a&&s.p[b].length&&metti(s,t.slice(i),b,a))return t[i]}const l=seq(4).some(k=>!s.p[8+k].length)||seq(8).some(k=>!s.p[k].length);return l?seq(8).filter(a=>s.p[a].length).map(a=>s.p[a].at(-1)).sort((x,y)=>va(x)-va(y)).slice(0,1):-2},
  vinta:s=>seq(4).every(k=>s.p[12+k].length===13),conto:s=>`${seq(4).reduce((n,k)=>n+s.p[12+k].length,0)} carte sistemate su 52.`})};

// ================= Piramide: si tolgono le coppie che fanno 13
ARCADE.piramide=K=>{const riga=[],sotto=i=>{const r=riga[i];return r===6?[]:[i+r+1,i+r+2]};for(let r=0;r<7;r++)for(let k=0;k<=r;k++)riga.push(r);
 // pile 0-27 = posti della piramide, 28 mazzo, 29 scarti, 30 tolte
 const libera=(s,a)=>a<28?s.p[a].length&&sotto(a).every(b=>!s.p[b].length):a===29&&s.p[29].length>0,pos=(s,c)=>s.p.findIndex(t=>t.includes(c)),cime=s=>seq(30).filter(a=>a!==28&&libera(s,a)).map(a=>s.p[a].at(-1)),
  coppia=s=>{const l=cime(s);for(const a of l){if(va(a)===13)return[a];for(const b of l)if(a<b&&va(a)+va(b)===13)return[a,b]}return null},
  futura=s=>{const l=cime(s),m=[...s.p[28],...s.p[29]];return s.giri>0&&m.some(c=>va(c)===13||l.some(b=>b!==c&&va(b)+va(c)===13))||s.p[28].some(c=>va(c)===13||l.some(b=>va(b)+va(c)===13))||s.p[28].length>1&&s.p[28].some((c,i)=>i&&va(c)+va(s.p[28][i-1])===13)};
 return pazienza(K,'piramide',{l:0,n:52,col:7,righe:5,allarga:1.15,max:760,faccia:c=>fc(c),
  nuovo:me=>{const m=me(seq(52)),p=seq(28).map(()=>[m.pop()]);return{p:[...p,m,[],[]],g:[],giri:2}},
  pile:({X,cw,ch,gx,H})=>{const y0=6,dy=Math.min(ch*.55,(H-ch*2-30)/6);return[...seq(28).map(i=>{const r=riga[i],k=i-r*(r+1)/2;return{x:X(3)+(k-r/2)*(cw+gx),y:y0+r*dy,z:r*2,niente:1}}),{x:X(2),y:H-ch-2,coperta:1,mucchio:1,segno:'↻',z:40},{x:X(3),y:H-ch-2,z:40},null]},
  buia:(s,c)=>{const a=pos(s,c);return a<28&&!libera(s,a)},
  tocca(s,c,A){const a=pos(s,c);if(a===28||!libera(s,a))return false;const via=l=>{for(const x of l){s.p[pos(s,x)].pop();s.p[30].push(x);s.pt+=10}s.sel=null;A.K.suona('chime',3);return true};if(va(c)===13)return via([c]);const b=s.sel?.[0];if(b===c){s.sel=null;return'sel'}if(b!==undefined&&va(b)+va(c)===13)return via([b,c]);s.sel=[c];return'sel'},
  pila:()=>28,mazzo(s,A){s.sel=null;if(s.p[28].length){s.p[29].push(s.p[28].pop());return true}if(!s.p[29].length||!s.giri){if(s.p[29].length)A.K.testo('Hai finito i giri del mazzo');return false}s.giri--;s.p[28]=s.p[29].reverse();s.p[29]=[];return true},
  aiuto:s=>coppia(s)||(futura(s)?-1:-2),vinta:s=>seq(28).every(a=>!s.p[a].length),premio:s=>Math.max(200,1200-Math.floor(s.sec)-s.mo*2)+s.giri*200,
  persa:s=>!coppia(s)&&!futura(s)&&`Nessuna coppia rimasta. ${seq(28).filter(a=>s.p[a].length).length} carte ancora nella piramide.`,
  riga:s=>`Mazzo ${s.p[28].length} · ${s.giri===0?'ultimo giro':`giri ${s.giri}`}`,conto:s=>`${seq(28).filter(a=>s.p[a].length).length} carte ancora nella piramide.`})};

// ================= Tre cime: una carta sopra o sotto quella scoperta
ARCADE.cime=K=>{const P=[];for(let r=0;r<4;r++)for(let t=0;t<3;t++)for(let k=0;k<=r;k++)if(r<3)P.push([r,t*3+(3-r)/2+k]);for(let k=0;k<10;k++)P.push([3,k]);
 const sopra=P.map(([r,x])=>P.map(([q,y],j)=>q===r+1&&Math.abs(y-x)<.6?j:-1).filter(j=>j>=0)),libera=(s,a)=>s.p[a].length&&sopra[a].every(b=>!s.p[b].length),vic=(a,b)=>{const q=Math.abs(va(a)-va(b));return q===1||q===12},base=s=>s.p[29].at(-1),buone=s=>seq(28).filter(a=>libera(s,a)&&vic(s.p[a][0],base(s))).map(a=>s.p[a][0]);
 return pazienza(K,'cime',{l:0,n:52,col:10,strette:true,righe:4.4,allarga:1.7,max:1050,faccia:(c,g)=>g?fc(c):stretta(c),
  nuovo:me=>{const m=me(seq(52)),p=seq(28).map(()=>[m.pop()]);return{p:[...p,m,[m.pop()]],g:[],fila:0,meglio:0}},
  pile:({X,cw,ch,gx,H},s)=>{const dy=ch*.6,y0=Math.max(8,Math.min(H*.12,(H-ch*4.2)/2));return[...P.map(([r,x],a)=>({x:X(0)+x*(cw+gx),y:y0+r*dy,z:r*2,niente:1,coperta:!libera(s,a)})),{x:X(3.5),y:Math.min(H-ch-2,y0+ch*3.6),coperta:1,mucchio:1,z:20},{x:X(5.5),y:Math.min(H-ch-2,y0+ch*3.6),z:20}]},
  tocca(s,c,A){const a=s.p.findIndex(t=>t.includes(c));if(a>27||!libera(s,a)||!vic(c,base(s)))return false;s.p[a]=[];s.p[29].push(c);s.fila++;s.meglio=Math.max(s.meglio,s.fila);s.pt+=10*s.fila;A.K.suona('chime',Math.min(6,s.fila));if(s.fila>2)A.K.testo(s.fila+' di fila!');return true},
  pila:s=>s.p[28].length?28:undefined,mazzo(s){if(!s.p[28].length)return false;s.p[29].push(s.p[28].pop());s.fila=0;return true},
  aiuto:s=>{const l=buone(s);return l.length?l[0]:s.p[28].length?-1:-2},vinta:s=>seq(28).every(a=>!s.p[a].length),premio:s=>500+s.p[28].length*50,
  persa:s=>!s.p[28].length&&!buone(s).length&&`${seq(28).filter(a=>s.p[a].length).length} carte rimaste. Serie più lunga: ${s.meglio}.`,
  riga:s=>`Mazzo ${s.p[28].length} · serie ${s.fila}`,conto:s=>`${seq(28).filter(a=>s.p[a].length).length} carte rimaste. Serie più lunga: ${s.meglio}.`})};

// ---- Con le carte da briscola: 0-39, denari coppe spade bastoni, valore 1-10
const iv=c=>c%10+1,is=c=>c/10|0,ic=c=>VIEWS.carta(c),segni=['Denari','Coppe','Spade','Bastoni'];
// ================= Quattro re: come il classico, ma si alternano i semi
ARCADE.quattrore=K=>{const metti=(s,q,a)=>{const t=s.p[a],c=q[0];if(a>=8)return q.length===1&&is(c)===a-8&&t.length===iv(c)-1;if(a>5)return false;return t.length?is(t.at(-1))!==is(c)&&iv(t.at(-1))===iv(c)+1:iv(c)===10},fila=(s,a,i)=>i>=(s.g[a]||0);
 return pazienza(K,'quattrore',{l:0,passo:.5,n:40,forma:'ita',col:6,righe:4.7,allarga:1.1,max:820,faccia:c=>ic(c),
  nuovo:me=>{const m=me(seq(40)),p=[];for(let a=0;a<6;a++)p.push(m.splice(0,a+1));return{p:[...p,m,[],[],[],[],[]],g:[0,1,2,3,4,5,m.length]}},
  pile:({X,Y},s)=>[...seq(6).map(a=>({x:X(a),y:Y,giu:1})),{x:X(0),y:2,coperta:1,mucchio:1,segno:'↻'},{x:X(1),y:2},...seq(4).map(a=>({x:X(2+a),y:2,segno:`<small>${segni[a]}</small>`}))],
  prendi:(s,a,i)=>a<6?fila(s,a,i):a!==6&&i===s.p[a].length-1,metti,scopri:a=>a<6,pScopri:5,mossa(s,b,a){if(a>=8)s.pt+=10;if(b>=8)s.pt-=10;if(b===7&&a<6)s.pt+=3},
  scelte:(s,a,i)=>{const c=s.p[a][i];return[...(a>=8?[]:[8+is(c)]),...seq(6).filter(b=>!(iv(c)===10&&a<6&&i===0)).sort((x,y)=>s.p[y].length-s.p[x].length)]},
  pila:()=>6,mazzo(s){if(!s.p[6].length&&!s.p[7].length)return false;if(s.p[6].length)s.p[7].push(s.p[6].pop());else{s.p[6]=s.p[7].reverse();s.p[7]=[]}s.g[6]=s.p[6].length;return true},
  finisci(s){if(s.p[6].length||s.p[7].length||seq(6).some(a=>s.g[a]))return null;for(let a=0;a<6;a++){const c=s.p[a].at(-1);if(c!==undefined&&metti(s,[c],8+is(c)))return()=>{s.p[a].pop();s.p[8+is(c)].push(c);s.pt+=10}}return null},
  aiuto(s){const l=[7,0,1,2,3,4,5];for(const a of l){const c=s.p[a].at(-1);if(c!==undefined&&metti(s,[c],8+is(c)))return c}for(const a of l){const t=s.p[a],i=a===7?t.length-1:s.g[a];if(i<0||!t.length||a<6&&i===0&&iv(t[0])===10)continue;if(a<6&&i===0){if(seq(6).some(b=>b!==a&&s.p[b].length&&metti(s,t.slice(i),b)))return t[i];continue}if(seq(6).some(b=>b!==a&&metti(s,t.slice(i),b)))return t[i]}return s.p[6].length||s.p[7].length?-1:-2},
  vinta:s=>seq(4).every(k=>s.p[8+k].length===10),conto:s=>`${seq(4).reduce((n,k)=>n+s.p[8+k].length,0)} carte sistemate su 40.`})};

// ================= Il Dieci: dodici carte in tavola, si tolgono quelle che insieme fanno dieci
ARCADE.dieci=K=>{const trova=l=>{let m=null;const g=(i,t,q)=>{if(t===10){if(!m||q.length>m.length)m=q;return}for(let j=i;j<l.length;j++)if(t+iv(l[j])<=10)g(j+1,t+iv(l[j]),[...q,l[j]])};g(0,0,[]);return m},tav=s=>seq(12).map(a=>s.p[a][0]).filter(c=>c!==undefined);
 return pazienza(K,'dieci',{l:0,n:40,forma:'ita',col:4,righe:4.35,allarga:.95,max:640,faccia:c=>ic(c),attesa:1300,
  nuovo:me=>{const m=me(seq(40));return{p:[...seq(12).map(()=>[m.pop()]),m,[]],g:[]}},
  pile:({X,cw,ch,gx,H})=>{const g=Math.max(5,gx*1.5),y=Math.max(2,(H-ch*4-g*3)/2);return[...seq(12).map(a=>({x:X(a%4),y:y+(a/4|0)*(ch+g)})),{x:X(0),y:y+3*(ch+g),coperta:1,mucchio:1},null]},
  tocca(s,c,A){const a=s.p.findIndex(t=>t.includes(c));if(a>11)return false;const l=s.sel||[];if(l.includes(c)){s.sel=l.filter(x=>x!==c);return'sel'}const q=[...l,c],t=q.reduce((n,x)=>n+iv(x),0);if(t>10){s.sel=[c];return iv(c)===10?false:'sel'}if(t<10){s.sel=q;return'sel'}
   for(const x of q){const b=s.p.findIndex(t=>t.includes(x));s.p[b]=[];s.p[13].push(x)}s.pt+=10*q.length*q.length;if(q.length>2)A.K.testo(q.length+' carte insieme!');for(let b=0;b<12;b++)if(!s.p[b].length&&s.p[12].length)s.p[b].push(s.p[12].pop());s.sel=null;A.K.suona('chime',q.length);return true},
  extra(s,R,{X,cw,ch,gx,H}){let e=R.querySelector('.soto');if(!e){e=document.createElement('b');e.className='soto';R.querySelector('.solp').after(e)}const g=Math.max(5,gx*1.5),y=Math.max(2,(H-ch*4-g*3)/2)+3*(ch+g),t=(s.sel||[]).reduce((n,x)=>n+iv(x),0);e.style.cssText=`left:${X(1)}px;top:${y}px;width:${3*cw+2*gx}px;height:${ch}px`;e.innerHTML=t?`${t}<small>mancano ${10-t}</small>`:'<small>Tocca le carte che insieme fanno 10</small>'},
  aiuto:s=>trova(tav(s))||-2,vinta:s=>s.p[13].length===40,premio:()=>400,persa:s=>!trova(tav(s))&&s.p[13].length<40&&`Nessuna somma fa 10. Ne hai tolte ${s.p[13].length} su 40.`,riga:s=>`Mazzo ${s.p[12].length} · tolte ${s.p[13].length}`,conto:s=>`Ne hai tolte ${s.p[13].length} su 40.`})};

// ================= L'orologio: ogni carta va alla sua ora, al quarto re e' finita
ARCADE.orologio=K=>{return pazienza(K,'orologio',{l:0,n:40,forma:'ita',fortuna:true,col:5,righe:4.9,allarga:1,max:640,faccia:c=>ic(c),attesa:1200,
  // pile 0-8 = ore dall'asso al cavallo, 9 = re al centro. s.c = carta in mano, in cima alla pila 10
  nuovo:me=>{const m=me(seq(40)),p=seq(10).map(()=>m.splice(0,4));p.push([p[9].pop()]);return{p,g:[4,4,4,4,4,4,4,4,4,3,0],fa:seq(10).map(()=>0)}},
  pile:({W,H,cw,ch},s)=>{const cx=(W-cw)/2,rx=(W-cw)/2-4,cy=(H-ch)/2,ry=cy-4;return[...seq(9).map(k=>{const a=(k+1)/9*Math.PI*2-Math.PI/2;return{x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry,sempre:0,segno:`<small>${k+1}</small>`}}),{x:cx-cw*.34,y:cy},{x:cx+cw*.42,y:cy,z:60,niente:1}]},
  tocca(s,c,A){return gira(s,A)},extra(s,R,{W,H,cw,ch}){const a=s.p[10][0],l=R.querySelectorAll('.sk');l.forEach(x=>x.classList.remove('vai'));if(a!==undefined)l[a].classList.add('vai')},
  vinta:s=>s.fa.every(x=>x===4),premio:()=>2000,persa:s=>!s.p[10].length&&s.fa.some(x=>x<4)&&`È uscito il quarto re. Carte girate: ${s.fa.reduce((a,b)=>a+b,0)} su 40.`,riga:s=>`Carte a posto: ${s.fa.reduce((a,b)=>a+b,0)} su 40`,conto:s=>`Carte girate: ${s.fa.reduce((a,b)=>a+b,0)} su 40.`});
 // La carta in mano va sotto la sua pila, scoperta; poi si prende quella coperta in cima alla stessa pila
 function gira(s,A){const c=s.p[10].pop();if(c===undefined)return false;const k=iv(c)-1;s.fa[k]++;s.pt+=10;const t=s.p[k],g=s.g[k];const pr=g>0?t.splice(g-1,1)[0]:undefined;if(g>0)s.g[k]=g-1;t.push(c);if(pr!==undefined)s.p[10].push(pr);A.K.suona('swish');return true}};

// ================= Uno, due, tre: si gira contando, se esce il numero chiamato si perde
ARCADE.unoduetre=K=>{const V=['Uno','Due','Tre'];return pazienza(K,'unoduetre',{l:0,n:40,forma:'ita',fortuna:true,col:2,righe:2.1,allarga:.8,max:520,faccia:c=>ic(c),attesa:1300,
  nuovo:me=>({p:[me(seq(40)),[]],g:[40,0],k:0}),pile:({X,cw,ch,gx,H})=>[{x:X(0),y:(H-ch)*.6,coperta:1,mucchio:1},{x:X(1),y:(H-ch)*.6,mucchio:1}],
  pila:s=>s.p[0].length?0:undefined,mazzo:(s,A)=>{if(s.ko||!s.p[0].length)return false;const c=s.p[0].pop();s.g[0]=s.p[0].length;s.p[1].push(c);const n=s.k%3+1;s.k++;if(iv(c)===n)s.ko=c+1;else s.pt+=10;return true},tocca:()=>false,
  extra(s,R,{H,ch}){let e=R.querySelector('.soco');if(!e){e=document.createElement('b');e.className='soco';e.setAttribute('role','status');R.append(e)}e.style.height=(H-ch)*.6+'px';const t=!s.k?'Tocca il mazzo':V[(s.k-1)%3]+'!';if(e.dataset.k!=s.k){e.dataset.k=s.k;e.innerHTML=`<span class="${s.ko?'ko':''}">${t}</span><small>${s.ko?'È uscito proprio '+["l'asso",'il due','il tre'][iv(s.ko-1)-1]:s.p[0].length?'Adesso si dice «'+V[s.k%3].toLowerCase()+'»':''}</small>`}},
  vinta:s=>!s.p[0].length&&!s.ko,premio:()=>3000,persa:s=>s.ko&&`Carte passate: ${s.p[1].length-1} su 40.`,riga:s=>`${s.p[1].length-(s.ko?1:0)} carte passate su 40`,conto:s=>`Carte passate: ${s.p[1].length} su 40.`})};
}
