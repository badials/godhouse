// ---- Giochi aggiunti il 26/12/2026: dama, scacchi, oca, domino, memory, impiccato, nomi cose citta', tabu'. Il disegno sta in tavolo-viste.js
// ritardo(s): millisecondi prima della festa a tutto schermo. pausa(s): quanto aspetta il computer prima di muovere
{
// Fine di una partita con festa a tutto schermo; w = vincitore o -1
const chiudi=(s,w,f)=>{closeGame(s,w);s.last=null;s.fs={n:s.n,...f,fin:1}},
 // Bianco (0) e' chi comincia, nero (1) l'altro
 col=(s,p)=>p===s.first%2?0:1,dentro=(r,c)=>r>=0&&r<8&&c>=0&&c<8,
 // Le posizioni gia' viste, per la patta
 ripetuta=(s,k)=>{s.viste.push(k);return s.viste.filter(x=>x===k).length>2};

// ---- Dama italiana. Pezzi: 1 pedina bianca, 2 dama bianca, 3 pedina nera, 4 dama nera. Caselle scure: riga+colonna pari
const DD=[[-1,-1],[-1,1],[1,-1],[1,1]],dc=x=>x>2?1:0,dk=x=>x===2||x===4;
function salti(b,da){const x=b[da],c=dc(x),k=dk(x),out=[];
 (function va(i,p,g){let any=false;const r=i>>3,q=i&7;for(const[dr,d]of DD){if(!k&&dr!==(c?1:-1)||!dentro(r+2*dr,q+2*d))continue;const m=(r+dr)*8+q+d,t=(r+2*dr)*8+q+2*d,y=b[m];if(!y||dc(y)===c||!k&&dk(y)||g.includes(m)||b[t]&&t!==da)continue;any=true;va(t,[...p,t],[...g,m])}
  if(!any&&g.length)out.push({p,g})})(da,[da],[]);return out}
function mosseDama(b,c){let l=[];for(let i=0;i<64;i++)if(b[i]&&dc(b[i])===c)l.push(...salti(b,i));
 if(l.length){// si prende il piu' possibile; a parita' con la dama, poi piu' dame, poi la dama prima
  const top=f=>{const m=Math.max(...l.map(f));l=l.filter(x=>f(x)===m)};top(x=>x.g.length);top(x=>+dk(b[x.p[0]]));top(x=>x.g.filter(i=>dk(b[i])).length);top(x=>x.g.reduce((a,i)=>a*2+ +dk(b[i]),0));return l}
 for(let i=0;i<64;i++)if(b[i]&&dc(b[i])===c)for(const[dr,d]of DD){const r=(i>>3)+dr,q=(i&7)+d;if(!dk(b[i])&&dr!==(c?1:-1)||!dentro(r,q)||b[r*8+q])continue;l.push({p:[i,r*8+q],g:[]})}return l}
const faiDama=(b,m)=>{b=[...b];const x=b[m.p[0]],t=m.p.at(-1);b[m.p[0]]=0;for(const g of m.g)b[g]=0;b[t]=x===1&&t<8?2:x===3&&t>55?4:x;return b},
 valDama=(b,c)=>{let v=0;for(let i=0;i<64;i++){const x=b[i];if(!x)continue;const r=i>>3,q=i&7,k=dc(x),z=dk(x)?270+(r>1&&r<6&&q>1&&q<6?12:0):100+(k?r:7-r)*4+(r===(k?0:7)?9:0)+(q>1&&q<6?3:0);v+=k===c?z:-z}return v};
GAMES.dama=board({name:'Dama',cat:'tavolo',np:[2],open:true,games:true,to:()=>[1,3],info:'La dama con le regole italiane: chi può mangiare deve farlo, e la pedina non mangia la dama.',
 colore:col,mosse:s=>s.phase==='play'?mosseDama(s.b,col(s,s.turn)):[],
 start(o){const{z,...s}=base('dama',o);return Object.assign(s,{tot:o.tot||z(),b:Array.from({length:64},(_,i)=>((i>>3)+(i&7))%2?0:i<24?3:i>39?1:0),mossa:null,quiete:0,viste:[],resa:null,fs:null})},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(a.resa){s.resa=p;s.mossa=null;chiudi(s,1-p,{k:'resa',p});return s}
  if(s.turn!==p||!Array.isArray(a.p))return null;const k=a.p.join(),m=this.mosse(s).find(x=>x.p.join()===k);if(!m)return null;const x=s.b[m.p[0]],b=faiDama(s.b,m),nuova=b[m.p.at(-1)]!==x;
  s.mossa={p:m.p,g:m.g.map(i=>[i,s.b[i]]),x,nuova};s.b=b;if(m.g.length||!dk(x)){s.quiete=0;s.viste=[]}else s.quiete++;s.turn=1-p;
  if(!this.mosse(s).length)chiudi(s,p,{k:'damav',p,v:b.some(y=>y&&dc(y)===col(s,1-p))?'bloccato':'mangiato'});
  else if(s.quiete>=80||ripetuta(s,b.join('')+s.turn))chiudi(s,-1,{k:'patta',v:s.quiete>=80?'40 mosse senza mangiare':'Stessa posizione per tre volte'});
  else if(nuova)s.fs={n:s.n,k:'dama',p};else if(m.g.length>2)s.fs={n:s.n,k:'mangia',p,v:m.g.length};return s},
 durata:s=>s.mossa?(s.mossa.p.length-1)*(s.mossa.g.length?430:330)+150:0,ritardo(s){return this.durata(s)+(s.fs?.fin?700:150)},pausa(s){return this.durata(s)+700},
 cpu(s,p){const c=col(s,p),fine=performance.now()+[60,260,900][DIFF],l=mix(this.mosse(s));if(l.length<2)return{p:l[0].p};
  const go=(b,t,d,A,B)=>{const m=mosseDama(b,t);if(!m.length)return-9000-d;if(d<=0&&!m[0].g.length)return valDama(b,t);if(performance.now()>fine)throw 0;for(const x of m){const v=-go(faiDama(b,x),1-t,d-1,-B,-A);if(v>A)A=v;if(A>=B)break}return A};
  let r=l[0];try{for(let d=1;d<[2,7,12][DIFF];d++){let A=-1e6,q=null;for(const x of l){const v=-go(faiDama(s.b,x),1-c,d-1,-1e6,-A+[60,12,3][DIFF])+rnd([60,12,3][DIFF]);if(v>A){A=v;q=x}}r=q}}catch(e){if(e)throw e}return{p:r.p}}});

// ---- Scacchi. Pezzi: 1 pedone 2 cavallo 3 alfiere 4 torre 5 donna 6 re, +6 se neri. ca: arrocchi ancora possibili (1 e 2 bianco corto e lungo, 4 e 8 nero)
const sc=x=>x>6?1:0,st=x=>x>6?x-6:x,HOP=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],RET=[[1,0],[-1,0],[0,1],[0,-1]],OGN=[...RET,...DD],
 VAL=[0,100,320,335,500,950,0];
function colpita(b,i,c){const r=i>>3,q=i&7,o=c*6;for(const[y,x]of HOP)if(dentro(r+y,q+x)&&b[(r+y)*8+q+x]===2+o)return true;
 const d=c?-1:1;for(const x of[-1,1])if(dentro(r+d,q+x)&&b[(r+d)*8+q+x]===1+o)return true;
 for(const[y,x]of OGN){const dr=!y||!x;for(let k=1;;k++){const R=r+y*k,Q=q+x*k;if(!dentro(R,Q))break;const z=b[R*8+Q];if(!z)continue;if(sc(z)===c){const t=st(z);if(t===5||t===(dr?4:3)||k===1&&t===6)return true}break}}return false}
const reDi=(b,c)=>b.indexOf(6+c*6),inScacco=(b,c)=>colpita(b,reDi(b,c),1-c);
// Muove senza controllare: P={b,ca,ep}
function muovi(P,m){const b=[...P.b],[f,t,pr]=m,x=b[f],c=sc(x),k=st(x);let ep=-1,ca=P.ca;b[f]=0;if(k===1){if(t===P.ep)b[t+(c?-8:8)]=0;if(Math.abs(t-f)===16)ep=(t+f)/2}
 if(k===6&&Math.abs(t-f)===2){const a=t>f?t+1:t-2,d=t>f?t-1:t+1;b[d]=b[a];b[a]=0}b[t]=pr?pr+c*6:x;
 if(k===6)ca&=c?3:12;for(const[i,v]of[[63,1],[56,2],[7,4],[0,8]])if(f===i||t===i)ca&=~v;return{b,ca,ep}}
function grezze(P,c,solo){const{b,ca,ep}=P,l=[];for(let i=0;i<64;i++){const x=b[i];if(!x||sc(x)!==c)continue;const k=st(x),r=i>>3,q=i&7;
  if(k===1){const d=c?1:-1,su=(t)=>{if(t<8||t>55)for(const z of solo?[5]:[5,2,4,3])l.push([i,t,z]);else l.push([i,t])},t=i+d*8;if((!solo||t<8||t>55)&&!b[t]){su(t);if(!solo&&r===(c?1:6)&&!b[t+d*8])l.push([i,t+d*8])}for(const x2 of[-1,1])if(dentro(r+d,q+x2)){const u=t+x2;if(b[u]&&sc(b[u])!==c||u===ep)su(u)}continue}
  for(const[y,x2]of k===2?HOP:k===3?DD:k===4?RET:OGN)for(let n=1;;n++){const R=r+y*n,Q=q+x2*n;if(!dentro(R,Q))break;const t=R*8+Q;if(!b[t]){if(!solo)l.push([i,t])}else{if(sc(b[t])!==c)l.push([i,t]);break}if(k===2||k===6)break}
  if(k===6&&!solo&&!colpita(b,i,1-c)){if(ca&(c?4:1)&&!b[i+1]&&!b[i+2]&&!colpita(b,i+1,1-c))l.push([i,i+2]);if(ca&(c?8:2)&&!b[i-1]&&!b[i-2]&&!b[i-3]&&!colpita(b,i-1,1-c))l.push([i,i-2])}}return l}
const legali=(P,c)=>grezze(P,c).filter(m=>!inScacco(muovi(P,m).b,c)),
 posto=(k,i,c,fine)=>{const r=c?i>>3:7-(i>>3),q=i&7,m=3.5-Math.max(Math.abs(q-3.5),Math.abs(r-3.5)),z=7-Math.abs(q-3.5)-Math.abs(r-3.5);return k===1?r*r*1.6+(q>1&&q<6?r*3:0)-(r===1&&(q===3||q===4)?12:0):k===2?m*13-18-(r?0:8):k===3?m*7-(r?0:10):k===4?(r===6?18:0)+(q===3||q===4?6:0):k===5?m*2:fine?z*5:(r?-r*18:0)+(q<3||q>5?18:0)},
 valScacchi=(b,c)=>{let v=0,g=0;for(const x of b)if(x&&st(x)>1&&st(x)<6)g+=VAL[st(x)];const f=g<2700;for(let i=0;i<64;i++){const x=b[i];if(x){const k=st(x),z=VAL[k]+posto(k,i,sc(x),f);v+=sc(x)===c?z:-z}}return v},
 pochi=b=>{const l=b.filter(x=>x&&st(x)<6).map(st);return!l.length||l.length===1&&(l[0]===2||l[0]===3)};
GAMES.scacchi=board({name:'Scacchi',cat:'tavolo',np:[2],open:true,games:true,to:()=>[1,3],info:'Gli scacchi completi: arrocco, presa al varco e promozione. Tocchi un pezzo e vedi dove può andare.',
 colore:col,mosse:s=>s.phase==='play'?legali(s,col(s,s.turn)):[],
 start(o){const{z,...s}=base('scacchi',o),f=[4,2,3,5,6,3,2,4];return Object.assign(s,{tot:o.tot||z(),b:[...f.map(x=>x+6),...Array(8).fill(7),...Array(32).fill(0),...Array(8).fill(1),...f],ca:15,ep:-1,mossa:null,scacco:false,quiete:0,viste:[],resa:null,fs:null})},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(a.resa){s.resa=p;s.mossa=null;chiudi(s,1-p,{k:'resa',p});return s}
  if(s.turn!==p||!Array.isArray(a.m))return null;const[f,t,pr]=a.m,m=this.mosse(s).find(x=>x[0]===f&&x[1]===t&&(x[2]||0)===(pr||0));if(!m)return null;const c=col(s,p),x=s.b[f],var_=st(x)===1&&t===s.ep,preso=var_?t+(c?-8:8):s.b[t]?t:-1,arr=st(x)===6&&Math.abs(t-f)===2;
  s.mossa={f,t,x,g:preso>=0?[preso,s.b[preso]]:null,arr:arr?t>f?[t+1,t-1]:[t-2,t+1]:null,pr:pr||0};Object.assign(s,muovi(s,m));if(st(x)===1||preso>=0){s.quiete=0;s.viste=[]}else s.quiete++;s.turn=1-p;s.scacco=inScacco(s.b,1-c);
  const no=!this.mosse(s).length;if(no&&s.scacco)chiudi(s,p,{k:'matto',p});else if(no)chiudi(s,-1,{k:'patta',v:'Stallo: '+s.names[1-p]+' non può muovere'});else if(pochi(s.b))chiudi(s,-1,{k:'patta',v:'Nessuno può più dare matto'});else if(s.quiete>=100)chiudi(s,-1,{k:'patta',v:'50 mosse senza mangiare né muovere pedoni'});
  else if(ripetuta(s,s.b.map(y=>y.toString(16)).join('')+s.turn+s.ca+s.ep))chiudi(s,-1,{k:'patta',v:'Stessa posizione per tre volte'});else if(pr)s.fs={n:s.n,k:'promosso',p,v:['','','cavallo','alfiere','torre','donna'][pr]};return s},
 durata:s=>s.mossa?520:0,ritardo(s){return this.durata(s)+(s.fs?.fin?900:150)},pausa:()=>1000,
 cpu(s,p){const c=col(s,p),fine=performance.now()+[80,380,1500][DIFF],ord=(P,l)=>l.map(m=>[m,(P.b[m[1]]?VAL[st(P.b[m[1]])]*8-VAL[st(P.b[m[0]])]+5000:0)+(m[2]?9e3:0)]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);let nodi=0;
  const quieta=(P,t,A,B,d)=>{const v=valScacchi(P.b,t);if(v>=B)return v;if(v>A)A=v;if(d>5)return A;for(const m of ord(P,grezze(P,t,true))){if(st(P.b[m[1]])===6)return 5e4;const w=-quieta(muovi(P,m),1-t,-B,-A,d+1);if(w>A)A=w;if(A>=B)break}return A},
   go=(P,t,d,A,B)=>{if(!(++nodi&63)&&performance.now()>fine)throw 0;if(d<=0)return quieta(P,t,A,B,0);let any=false;for(const m of ord(P,grezze(P,t))){const Q=muovi(P,m);if(inScacco(Q.b,t))continue;any=true;const v=-go(Q,1-t,d-1,-B,-A);if(v>A)A=v;if(A>=B)break}return any?A:inScacco(P.b,t)?-2e4-d:0};
  let l=ord(s,mix(this.mosse(s))),r=l[0];try{for(let d=1;d<[2,4,6][DIFF];d++){let A=-1e6;const v=[];for(const m of l){const Q=muovi(s,m),w=-go(Q,1-c,d-1,-1e6,-A+[170,18,5][DIFF])+rnd([170,18,5][DIFF]);v.push([m,w]);if(w>A)A=w}v.sort((a,b)=>b[1]-a[1]);l=v.map(x=>x[0]);r=l[0]}}catch(e){if(e)throw e}return{m:r}}});

// ---- Gioco dell'oca. pos 0 = partenza. Il lancio decide tutto: ev.via dice tutte le caselle toccate, per l'animazione
const OCHE=[5,9,14,18,23,27,32,36,41,45,50,54,59],SPEC={6:'ponte',16:'sium',19:'osteria',25:'sberla',31:'pozzo',35:'cavallo',40:'bastoni',42:'labirinto',48:'re',52:'prigione',58:'scheletro',63:'fine'};
GAMES.oca=board({name:"Gioco dell'oca",cat:'tavolo',np:[2,3,4,5,6],open:true,games:true,to:()=>[1,3],info:'Due dadi, 63 caselle e tanta sfortuna. Con le oche si vola, ma occhio al pozzo, alla prigione e al due di bastoni.',OCHE,SPEC,
 start(o){const{z,...s}=base('oca',o);return Object.assign(s,{tot:o.tot||z(),pos:z(),fermo:z(),ev:null,fs:null,giro:0})},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a?.lancia)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.giro++;return this.mossa(s,p,[rnd(6)+1,rnd(6)+1])},
 mossa(s,p,d){const via=[],da=s.pos[p],n=d[0]+d[1];let i=da,dir=1,ancora=false,f=null,sc=null;const passi=k=>{for(let j=0;j<k;j++){if(i===63)dir=-1;i+=dir;via.push([i,1])}},salta=t=>{i=t;via.push([t,0])};
  if(!da&&n===9){salta(d.includes(6)?26:53);f={k:'nove',v:i}}else passi(n);
  for(let z=0;z<9;z++){const c=SPEC[i];if(OCHE.includes(i)){passi(n);continue}
   if(c==='ponte'){salta(12)}else if(c==='sberla'){salta(22);f={k:'sberla'}}else if(c==='bastoni'){salta(33);f={k:'bastoni'}}else if(c==='labirinto'){salta(30);f={k:'labirinto'}}else if(c==='scheletro'){salta(0);f={k:'scheletro'}}
   else if(c==='sium'||c==='re'){ancora=true;f={k:c}}else if(c==='osteria'){s.fermo[p]=1;f={k:c}}
   else if(c==='pozzo'||c==='prigione'){s.pos.forEach((x,q)=>{if(q!==p&&x===i)s.fermo[q]=0});s.fermo[p]=3;f={k:c}}
   else if(c==='cavallo'){const l=s.pos.map((x,q)=>[x,q]).filter(([x,q])=>q!==p&&x>i&&x<63).sort((a,b)=>a[0]-b[0])[0];if(l){sc={q:l[1],da:l[0],a:i};s.pos[l[1]]=i;s.fermo[p]=s.fermo[l[1]];s.fermo[l[1]]=0;salta(l[0]);f={k:c,q:l[1]}}}break}
  s.pos[p]=i;s.ev={p,d,da,via,sc,salta:[]};if(i===63){chiudi(s,p,{k:'ocav',p});return s}
  if(f)s.fs={n:s.n,p,...f};if(ancora)return s;
  for(let q=p,z=0;z<40;z++){q=(q+1)%s.np;if(s.fermo[q]>0){s.fermo[q]--;s.ev.salta.push(q);continue}s.turn=q;break}return s},
 // Un lancio dura 1100, poi 190 a casella e 650 a salto
 durata:s=>s.ev?1150+s.ev.via.reduce((t,[,k])=>t+(k?190:650),0):0,ritardo(s){return this.durata(s)+200},pausa(s){return this.durata(s)+600},cpu:()=>({lancia:1})});

// ---- Domino. Tessere 0-27, TS[id]=[a,b]. catena: [id, girata] da sinistra a destra
const TS=[];for(let a=0;a<7;a++)for(let b=a;b<7;b++)TS.push([a,b]);
const punt=l=>l.reduce((t,i)=>t+TS[i][0]+TS[i][1],0);
GAMES.domino=board({name:'Domino',cat:'tavolo',solo:false,hand:true,np:[2,3,4],to:()=>[50,100,150],info:'Attacca le tessere con lo stesso numero e resta senza per primo: prendi i punti rimasti in mano agli altri. In 4 si gioca a coppie.',TS,punt,
 start(o){const{z,...s}=base('domino',o),d=mix([...TS.keys()]);return Object.assign(s,{tot:o.tot||z(),hands:fill(o.np,()=>d.splice(0,7)),deck:d,catena:[],capi:null,ev:null,nuova:null,pts:z(),sum:null,fs:null})},
 // Dove puo' andare: 0 sinistra, 1 destra
 dove(s,i){if(!s.capi)return[1];const[a,b]=TS[i],r=[0,1].filter(k=>a===s.capi[k]||b===s.capi[k]);return r.length>1&&s.capi[0]===s.capi[1]?[1]:r},
 puo(s,p){return s.hands[p].some(i=>this.dove(s,i).length)},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0),h=s.hands[p];s.n++;s.last=null;s.fs=null;
  if(a.pesca){if(this.puo(s,p)||!s.deck.length)return null;const c=s.deck.pop();h.push(c);s.nuova=c;s.ev={p,t:'pesca',k:1,salta:[]};if(!s.deck.length&&!this.puo(s,p))this.avanti(s,p);return s}
  if(!h.includes(a.i)||!this.dove(s,a.i).includes(a.k))return null;const[x,y]=TS[a.i];s.hands[p]=h.filter(i=>i!==a.i);s.nuova=null;
  if(!s.capi){s.catena=[[a.i,0]];s.capi=[x,y]}else if(a.k){const g=+(x!==s.capi[1]);s.catena.push([a.i,g]);s.capi[1]=g?x:y}else{const g=+(y!==s.capi[0]);s.catena.unshift([a.i,g]);s.capi[0]=g?y:x}
  s.ev={p,t:'gioca',i:a.i,k:a.k,salta:[]};if(!s.hands[p].length){this.fine(s,side(s,p),{k:'domino',p});return s}this.avanti(s,p);return s},
 avanti(s,p){for(let z=1;z<=s.np;z++){const q=(p+z)%s.np;if(this.puo(s,q)||s.deck.length){s.turn=q;return}s.ev.salta.push(q)}this.fine(s,null,{k:'bloccato'})},
 fine(s,w,f){const m=s.tot.map((_,k)=>s.hands.reduce((t,h,p)=>t+(side(s,p)===k?punt(h):0),0));if(w===null){const l=Math.min(...m);w=m.filter(x=>x===l).length===1?m.indexOf(l):-1}
  const altri=w<0?0:m.reduce((t,x,k)=>t+(k===w?0:x),0)-(f.k==='bloccato'?m[w]:0);s.resto=m;s.sum=[[f.k==='domino'?'Tessere rimaste agli altri':'Domino bloccato',m.map((_,k)=>k===w?altri:0)]];s.pts=s.sum[0][1];s.fs={n:s.n,...f,v:w<0?'Pari: nessun punto':'',fin:1};closeHand(s,s.pts,s.to)},
 ritardo:s=>s.fs?.fin?900:0,pausa:()=>1150,
 cpu(s,p){const h=s.hands[p],l=[];for(const i of h)for(const k of this.dove(s,i)){const[a,b]=TS[i],r=s.capi?(a===s.capi[k]?b:a):a;l.push([{i,k},a+b+(a===b?4:0)+2*h.filter(j=>j!==i&&TS[j].includes(r)).length+rnd(3)])}return l.length?l.reduce((a,b)=>b[1]>a[1]?b:a)[0]:{pesca:1}}});

// ---- Memory con le carte piacentine. to = quante coppie. g: le carte girate adesso
GAMES.memory=board({name:'Memory',cat:'carte',np:[2,3,4,5,6],open:true,to:()=>[12,8,20],toTitle:'Quante coppie?',toLabel:k=>k+' coppie',info:'Le nostre piacentine coperte sul tavolo: gira due carte e trova le coppie uguali. Chi indovina continua.',
 start(o){const{z,...s}=base('memory',o),c=mix([...Array(40).keys()]).slice(0,s.to);return Object.assign(s,{pts:z(),c:mix([...c,...c]),di:Array(s.to*2).fill(null),g:[],visti:[],fila:0,ev:null,fs:null})},
 play(s0,p,a){const i=a?.i;if(s0.phase!=='play'||s0.turn!==p||!(i>=0)||s0.di[i]!==null||s0.c[i]===undefined)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;if(s.g.length>1)s.g=[];if(s.g[0]===i)return null;s.g.push(i);s.visti=[i,...s.visti.filter(x=>x!==i)].slice(0,40);
  if(s.g.length===1){s.ev={p,t:'gira'};return s}const[x,y]=s.g;
  if(s.c[x]===s.c[y]){s.di[x]=s.di[y]=p;s.pts[p]++;s.fila++;s.ev={p,t:'coppia',x,y};s.g=[];if(s.di.every(q=>q!==null))winOne(s,s.pts);if(s.fila>2||s.phase==='end')s.fs={n:s.n,k:s.phase==='end'?'memofine':'filotto',p,v:s.fila,...(s.phase==='end'&&{fin:1})}}
  else{s.ev={p,t:'no'};s.fila=0;s.turn=(p+1)%s.np}return s},
 ritardo:()=>1100,pausa:s=>s.ev?.t==='no'?2300:s.ev?.t==='coppia'?1500:1000,
 // Il computer si ricorda solo le ultime carte viste, e non sempre
 cpu(s,p){const lib=s.c.map((_,i)=>i).filter(i=>s.di[i]===null),me=s.visti.filter(i=>s.di[i]===null).slice(0,[2,7,30][DIFF]).filter((i,k)=>DIFF>1||(i*7+s.n+k)%(DIFF?6:2)>0),ign=l=>{const n=l.filter(i=>!s.visti.includes(i));return pickOne(n.length?n:l)};
  if(s.g.length===1){const f=s.g[0],m=me.find(i=>i!==f&&s.c[i]===s.c[f]);return{i:m??ign(lib.filter(i=>i!==f))}}
  const x=me.find((i,k)=>me.some((j,h)=>h>k&&s.c[j]===s.c[i]));return{i:x??ign(lib)}}});

// ---- Impiccato: uno sceglie la parola, gli altri la indovinano prima che scoppino i 7 palloncini
const NOACC=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase(),LETT=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],PAROLE=Object.entries(TEMI).flatMap(([t,l])=>l.map(w=>[w,t])).filter(([w])=>w.length>4&&/^\p{L}+$/u.test(w));
GAMES.impiccato=board({name:'Impiccato',cat:'gruppo',np:[2,3,4,5,6,7,8],open:true,LETT,to:()=>[1,2,3],toTitle:'Quanti giri?',toLabel:k=>k===1?'1 giro':k+' giri',info:'A turno uno scrive una parola segreta e gli altri la indovinano lettera per lettera. Sette errori e i palloncini sono finiti.',VITE:7,
 start(o){const{z,...s}=base('impiccato',o);return this.nuova(Object.assign(s,{pts:z(),giro:0,ev:null,fs:null,usate:[]}),s.first)},
 nuova(s,c){s.giro++;s.capo=c;s.turn=c;s.step='parola';s.w=null;s.ind='';s.let=[];s.err=0;s.dette=[];s.esito=null;return s},
 // Ognuno sceglie la parola tante volte quanti sono i giri
 who:s=>s.phase!=='play'||s.step==='svela'?[]:[s.turn],
 vieta(w){w=String(w||'').trim();return!/^[\p{L}' ]+$/u.test(w)?'Solo lettere e spazi':NOACC(w).replace(/[^A-Z]/g,'').length<3?'Almeno 3 lettere':w.length>24?'Al massimo 24 caratteri':w.split(' ').some(x=>x.length>14)?'Parola troppo lunga':null},
 scoperta:s=>[...NOACC(s.w)].every(c=>!LETT.includes(c)||s.let.includes(c)),
 dopo(s,p){let q=p;do q=(q+1)%s.np;while(q===s.capo);s.turn=q},
 fine(s,p){s.esito=p==null?'persa':'presa';s.vinta=p??null;s.step='svela';if(p==null)s.pts[s.capo]+=5;s.fs={n:s.n,k:p==null?'scoppiati':'indovinata',p:p??s.capo,v:s.w.toUpperCase()};if(s.giro>=s.np*s.to){winOne(s,s.pts);s.fs.fin=1}},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.step==='svela')return a.via===s.giro?this.nuova(s,(s.capo+1)%s.np):null;if(s.turn!==p)return null;
  if(s.step==='parola'){if(a.caso){const l=PAROLE.filter(x=>!s.usate.includes(x[0])),[w,t]=pickOne(l);s.w=w;s.ind=t}else{const w=String(a.w||'').trim().replace(/\s+/g,' ');if(this.vieta(w))return null;s.w=w;s.ind=String(a.ind||'').trim().slice(0,30)}s.usate.push(s.w);s.step='gioca';s.ev={p,t:'scelta'};this.dopo(s,p);return s}
  if(a.l){if(!LETT.includes(a.l)||s.let.includes(a.l))return null;s.let.push(a.l);const k=[...NOACC(s.w)].filter(c=>c===a.l).length;if(k){s.pts[p]+=k;s.ev={p,t:'si',l:a.l,k};if(this.scoperta(s)){s.pts[p]+=2;this.fine(s,p)}return s}s.ev={p,t:'no',l:a.l}}
  else if(a.sol){const n=t=>NOACC(t).replace(/[^A-Z]/g,'');if(!n(a.sol))return null;if(n(a.sol)===n(s.w)){s.ev={p,t:'sol'};s.pts[p]+=3+new Set([...n(s.w)].filter(c=>!s.let.includes(c))).size;this.fine(s,p);return s}s.dette.push(String(a.sol).slice(0,24));s.ev={p,t:'no',w:String(a.sol).slice(0,24)}}else return null;
  s.err++;if(s.err>=this.VITE)this.fine(s,null);else this.dopo(s,p);return s},
 ritardo:()=>900,pausa:s=>s.step==='gioca'&&s.ev?.t==='no'?1700:1300,
 cpu(s,p){if(s.step==='parola')return{caso:1};const W=[...NOACC(s.w)],ok=PAROLE.filter(([w])=>{const c=[...NOACC(w)];return c.length===W.length&&c.every((x,i)=>s.let.includes(W[i])?x===W[i]:!s.let.includes(x))&&!s.dette.includes(w)}),lib=LETT.filter(l=>!s.let.includes(l));
  if(ok.length===1&&rnd(3))return{sol:ok[0][0]};const f=l=>ok.length?ok.filter(([w])=>NOACC(w).includes(l)).length:26-'EAIONLRTSCDPUMVGHFBQZKJWXY'.indexOf(l),v=lib.map(l=>[l,f(l)*(.7+Math.random()*.6)]);return{l:v.reduce((a,b)=>b[1]>a[1]?b:a)[0]}}});

// ---- Nomi, cose, citta'. r[p]: le risposte, no[p][c]: chi contesta
const CATEG=['Nome','Cosa','Città','Animale','Cibo','Mestiere','Famoso'],RISP=Object.fromEntries(`A:Anna,Armadio,Ancona,Aquila,Arancia,Avvocato,Alberto Sordi
B:Bruno,Bottiglia,Bologna,Balena,Biscotto,Barista,Ludwig van Beethoven
C:Carla,Cuscino,Cagliari,Cavallo,Ciauscolo,Cuoco,Cristoforo Colombo
D:Davide,Divano,Dublino,Delfino,Datteri,Dentista,Dante Alighieri
E:Elena,Elastico,Empoli,Elefante,Erbette,Elettricista,Albert Einstein
F:Fabio,Forchetta,Fano,Formica,Focaccia,Falegname,Federico Fellini
G:Giulia,Giacca,Genova,Gatto,Gelato,Giornalista,Galileo Galilei
I:Irene,Imbuto,Imola,Iguana,Insalata,Idraulico,Isaac Newton
L:Luca,Lampada,Loreto,Leone,Lasagne,Lattaio,Leonardo da Vinci
M:Marta,Martello,Milano,Mucca,Mela,Muratore,Wolfgang Amadeus Mozart
N:Nicola,Nastro,Napoli,Nutria,Nocciola,Notaio,Napoleone
O:Olga,Ombrello,Osimo,Orso,Oliva,Oste,Omero
P:Paolo,Pentola,Pesaro,Pecora,Pane,Pilota,Luciano Pavarotti
R:Rita,Radio,Roma,Rana,Ravioli,Regista,Raffaello
S:Sara,Sedia,Senigallia,Serpente,Salame,Sarto,Socrate
T:Teresa,Tavolo,Torino,Tigre,Torta,Tassista,Totò
V:Vera,Valigia,Venezia,Volpe,Vincisgrassi,Veterinario,Giuseppe Verdi`.split('\n').map(x=>[x[0],x.slice(2).split(',')])),
 pulita=t=>norm(t).slice(0,30);
GAMES.nomicose=board({name:'Nomi, cose, città',cat:'gruppo',np:[8],min:2,online:true,cpuNp:4,talk:true,CATEG,to:()=>[5,3,8],toTitle:'Quante lettere?',toLabel:k=>k+' lettere',info:'Esce una lettera e tutti scrivono, ognuno sul suo telefono. Chi finisce grida STOP! Da 2 a 8 giocatori.',TEMPO:90,
 start(o){const{z,...s}=base('nomicose',o);return this.lettera(Object.assign(s,{pts:z(),alive:Array(o.np).fill(true),giro:0,uscite:[]}))},
 lettera(s){s.giro++;s.l=pickOne(Object.keys(RISP).filter(x=>!s.uscite.includes(x)));s.uscite.push(s.l);s.step='scrivi';s.r=Array(s.np).fill(null);s.stop=null;s.no=fill(s.np,()=>CATEG.map(()=>[]));s.ok=Array(s.np).fill(false);s.va=null;s.fs={n:s.n,k:'lettera',v:s.l};return s},
 who(s){return s.phase!=='play'?[]:s.names.map((_,i)=>i).filter(i=>s.step==='scrivi'?!s.r[i]:!s.ok[i])},
 // Vale se comincia con la lettera (anche il cognome, per i famosi)
 valida:(s,c,t)=>{const n=pulita(t);return n.length>1&&(n[0]===s.l.toLowerCase()||c===6&&String(t).trim().split(/\s+/).some(w=>norm(w)[0]===s.l.toLowerCase()))},
 // Contestata se lo dice almeno meta' degli altri
 buona(s,p,c){return this.valida(s,c,s.r[p][c])&&s.no[p][c].length<Math.max(1,(s.np-1)/2)},
 conta(s){return s.names.map((_,p)=>CATEG.map((_,c)=>{if(!this.buona(s,p,c))return 0;const al=s.names.map((_,q)=>q).filter(q=>q!==p&&this.buona(s,q,c));return!al.length?20:al.some(q=>pulita(s.r[q][c])===pulita(s.r[p][c]))?5:10}))},
 play(s0,p,a){if(s0.phase!=='play'||!a||a.giro!==s0.giro)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.step==='scrivi'){if(s.r[p]||!Array.isArray(a.r))return null;s.r[p]=CATEG.map((_,c)=>String(a.r[c]||'').trim().slice(0,30));if(a.stop&&s.stop===null){if(!s.r[p].every(t=>pulita(t).length>1))return null;s.stop=p;s.fs={n:s.n,k:'stop',p}}if(s.r.every(Boolean)){s.step='voto';s.va=this.conta(s)}return s}
  if(a.no){const[q,c]=a.no;if(q===p||!s.no[q]?.[c]||!this.valida(s,c,s.r[q][c])||s.ok[p])return null;const l=s.no[q][c],k=l.indexOf(p);k<0?l.push(p):l.splice(k,1);s.va=this.conta(s);return s}
  if(!a.ok||s.ok[p])return null;s.ok[p]=true;if(s.ok.every(Boolean)){s.va.forEach((v,q)=>s.pts[q]+=sum(v));if(s.giro>=s.to)winOne(s,s.pts);else this.lettera(s)}return s},
 attesa:s=>s.step==='scrivi'&&s.stop===null?130000:45000,ritardo:()=>0,pausa:s=>s.step==='voto'?1500:s.stop!==null?1500:s.bots.every((b,i)=>b||s.r[i])?1200:26000+rnd(14000),
 // Il computer ogni tanto lascia una casella vuota
 cpu(s,p){if(s.step==='voto')return{giro:s.giro,ok:1};return{giro:s.giro,r:RISP[s.l].map((w,c)=>rnd(10)<(c===6?4:7)?w:'')}}});
}

// ---- Tabu'. Ogni riga: parola da far indovinare, poi le cinque vietate. Carte scritte da noi
{
const carte=t=>t.trim().split('\n').map(r=>{const[a,b]=r.split(':');return[a,b.split(',')]}),
CARTE=carte(`Ombrello:pioggia,aprire,manico,bagnarsi,acqua
Pizza:margherita,Napoli,forno,pomodoro,mozzarella
Semaforo:rosso,verde,giallo,macchina,incrocio
Gelato:cono,freddo,estate,gusti,leccare
Frigorifero:freddo,cucina,cibo,congelatore,aprire
Pinguino:Antartide,uccello,ghiaccio,nero,bianco
Ascensore:salire,piano,palazzo,scale,pulsante
Matrimonio:sposi,chiesa,anello,festa,moglie
Dentista:denti,carie,bocca,trapano,dottore
Vulcano:lava,eruzione,Etna,Vesuvio,montagna
Orologio:ora,tempo,polso,lancette,minuti
Spiaggia:mare,sabbia,ombrellone,estate,sole
Fotografia:macchina,scatto,ricordo,immagine,telefono
Zanzara:pungere,estate,insetto,sangue,prurito
Telecomando:televisione,canale,tasti,divano,pile
Scuola:studiare,insegnante,banco,compiti,bambini
Gondola:Venezia,barca,canale,remo,acqua
Astronauta:spazio,Luna,tuta,razzo,stelle
Compleanno:torta,candeline,festa,anni,regalo
Caffè:tazzina,espresso,bar,mattina,nero
Pirata:nave,tesoro,benda,uncino,mare
Treno:binario,stazione,vagone,viaggio,ferrovia
Palestra:pesi,muscoli,allenarsi,sudare,attrezzi
Lavatrice:panni,sporco,detersivo,centrifuga,lavare
Vampiro:sangue,denti,Dracula,notte,aglio
Calcio:pallone,squadra,porta,campo,undici
Portiere:porta,guanti,parare,calcio,rete
Fantasma:lenzuolo,morto,paura,castello,spirito
Pandoro:Natale,zucchero,dolce,panettone,velo
Presepe:Natale,Gesù,pastori,capanna,statuine
Tombola:numeri,Natale,cinquina,cartella,estrarre
Capodanno:mezzanotte,brindisi,botti,dicembre,festa
Babbo Natale:renne,regali,barba,rosso,camino
Befana:scopa,calza,carbone,gennaio,vecchia
Carnevale:maschera,coriandoli,scherzo,febbraio,costume
Pasqua:uovo,cioccolato,colomba,primavera,domenica
Ferragosto:agosto,mare,vacanza,estate,grigliata
Ciauscolo:salame,spalmare,pane,Marche,maiale
Vincisgrassi:lasagne,Marche,forno,besciamella,ragù
Stoccafisso:pesce,Ancona,patate,merluzzo,secco
Olive ascolane:fritte,ripiene,carne,Ascoli,verdi
Verdicchio:vino,bianco,Jesi,bottiglia,Marche
Conero:monte,Ancona,mare,Sirolo,Portonovo
Portonovo:mare,Conero,moscioli,spiaggia,Ancona
Moscioli:cozze,mare,Portonovo,scoglio,guscio
Passetto:Ancona,monumento,ascensore,scalinata,mare
Numana:mare,Sirolo,Conero,porto,spiaggia
Grotte di Frasassi:stalattiti,Genga,sottoterra,buio,visitare
Leopardi:Recanati,poeta,infinito,siepe,Silvia
Rossini:Pesaro,opera,musica,barbiere,compositore
Raffaello:pittore,Urbino,Rinascimento,quadro,Madonna
Valentino Rossi:moto,Tavullia,quarantasei,campione,pilota
Traghetto:nave,porto,Croazia,Grecia,auto
Autostrada:casello,macchina,pedaggio,corsia,veloce
Patente:guidare,esame,macchina,foglio,punti
Autovelox:velocità,multa,foto,macchina,strada
Parcheggio:macchina,posto,strisce,blu,lasciare
Bicicletta:pedali,ruote,sella,casco,manubrio
Elicottero:volare,pale,pilota,aereo,girare
Sottomarino:mare,acqua,periscopio,nave,immergersi
Aeroporto:aereo,volo,valigia,partire,pista
Valigia:viaggio,vestiti,partire,ruote,chiudere
Passaporto:documento,viaggio,estero,foto,frontiera
Tenda:campeggio,dormire,montare,picchetti,finestra
Bussola:nord,ago,orientarsi,direzione,magnete
Faro:mare,luce,nave,notte,torre
Sirena:mare,pesce,coda,donna,ambulanza
Squalo:pinna,denti,mare,film,mordere
Polpo:tentacoli,mare,otto,patate,ventose
Riccio:spine,mare,capelli,palla,animale
Lumaca:lenta,guscio,bava,strisciare,insalata
Giraffa:collo,lungo,macchie,Africa,alta
Pavone:coda,piume,ruota,uccello,colori
Gallina:uova,pollaio,gallo,coccodè,becco
Mucca:latte,muggire,macchie,stalla,erba
Unicorno:corno,cavallo,fantasia,arcobaleno,magico
Drago:fuoco,volare,squame,cavaliere,leggenda
Dinosauro:estinto,preistoria,lucertola,fossile,meteorite
Mummia:Egitto,bende,piramide,sarcofago,faraone
Gladiatore:Colosseo,Roma,combattere,spada,arena
Colosseo:Roma,gladiatori,arena,antico,monumento
Torre di Pisa:storta,pendente,Toscana,campanile,monumento
Vaticano:Papa,Roma,chiesa,San Pietro,Stato
Sardegna:isola,mare,mirto,Cagliari,nuraghi
Parigi:Francia,Eiffel,capitale,Louvre,amore
Australia:canguro,Sydney,lontano,koala,isola
Giappone:sushi,Tokyo,manga,samurai,Asia
Sushi:pesce,riso,Giappone,crudo,bacchette
Kebab:carne,piadina,panino,spiedo,cipolla
Carbonara:uovo,guanciale,pasta,Roma,pecorino
Tiramisù:mascarpone,caffè,savoiardi,dolce,cacao
Nutella:nocciole,cioccolato,spalmare,barattolo,pane
Popcorn:cinema,mais,scoppiare,sale,burro
Peperoncino:piccante,rosso,bruciare,Calabria,bocca
Aglio:puzza,spicchio,vampiro,cipolla,alito
Cipolla:piangere,tagliare,rossa,Tropea,soffritto
Spaghetti:pasta,forchetta,lunghi,sugo,arrotolare
Grattugia:formaggio,parmigiano,cucina,pasta,sfregare
Padella:friggere,cucina,fornello,manico,uova
Barbecue:carne,brace,griglia,giardino,carbone
Birra:bionda,boccale,schiuma,luppolo,bere
Spritz:aperitivo,arancione,ghiaccio,prosecco,bicchiere
Cameriere:ristorante,vassoio,tavolo,ordinare,servire
Parrucchiere:capelli,tagliare,forbici,shampoo,testa
Idraulico:tubo,acqua,riparare,perdita,lavandino
Pompiere:fuoco,incendio,scala,camion,sirena
Carabiniere:divisa,barzelletta,arrestare,polizia,militare
Detective:indagare,delitto,lente,Sherlock,indizi
Ladro:rubare,polizia,maschera,furto,casa
Mago:bacchetta,cilindro,coniglio,trucco,magia
Clown:circo,naso,ridere,rosso,trucco
Notaio:firma,casa,testamento,atto,studio
Meccanico:macchina,riparare,officina,motore,olio
Veterinario:animali,dottore,cane,gatto,curare
Bagnino:spiaggia,salvare,mare,torretta,rosso
Sveglia:mattina,suonare,dormire,alzarsi,letto
Cuscino:letto,dormire,testa,morbido,federa
Specchio:riflesso,guardarsi,bagno,vetro,Biancaneve
Forbici:tagliare,carta,lame,barbiere,sasso
Martello:chiodo,battere,attrezzo,Thor,falce
Trapano:buco,muro,punta,dentista,rumore
Scala:salire,gradini,alto,pioli,poker
Citofono:suonare,casa,rispondere,campanello,porta
Aspirapolvere:pulire,sacchetto,casa,rumore,tappeto
Ferro da stiro:camicia,caldo,vapore,pieghe,asse
Carta igienica:bagno,rotolo,strappo,pulirsi,water
Doccia:acqua,lavarsi,bagno,sapone,bagnato
Computer:tastiera,schermo,mouse,internet,programma
Password:segreta,entrare,account,lettere,dimenticare
Selfie:foto,telefono,braccio,social,scattare
Joystick:videogioco,leva,console,tasti,giocare
Videogioco:console,giocare,schermo,livello,joystick
Cuffie:musica,orecchie,ascoltare,filo,audio
Chitarra:corde,suonare,plettro,musica,rock
Karaoke:cantare,microfono,testo,canzone,schermo
Discoteca:ballare,musica,notte,deejay,luci
Sanremo:festival,canzone,fiori,cantanti,Liguria
Titanic:nave,iceberg,affondare,film,DiCaprio
Pinocchio:naso,bugie,Geppetto,legno,burattino
Cenerentola:scarpetta,mezzanotte,zucca,principe,sorellastre
Biancaneve:nani,mela,strega,specchio,principe
Robin Hood:arco,frecce,rubare,ricchi,foresta
Rigore:calcio,undici,portiere,area,tirare
Fuorigioco:calcio,guardalinee,linea,attaccante,bandierina
Arbitro:fischietto,cartellino,partita,rigore,calcio
Allenatore:squadra,panchina,calcio,formazione,mister
Tennis:racchetta,pallina,Sinner,rete,campo
Sci:neve,montagna,discesa,bastoncini,inverno
Nuoto:piscina,acqua,vasca,cuffia,stile
Surf:onda,tavola,mare,California,equilibrio
Bowling:birilli,palla,strike,pista,scarpe
Scacchi:re,pedone,matto,scacchiera,alfiere
Briscola:carte,carico,asso,seme,mazzo
Jolly:carta,mazzo,matta,scala,valere
Dadi:lanciare,numeri,sei,cubo,Yatzee
Lotteria:biglietto,vincere,fortuna,numeri,soldi
Banca:soldi,conto,rapina,prestito,bancomat
Bolletta:pagare,luce,gas,scadenza,casa
Tasse:pagare,Stato,soldi,evasore,commercialista
Condominio:palazzo,riunione,amministratore,vicini,scale
Suocera:moglie,marito,madre,nuora,genero
Nonna:madre,vecchia,cucinare,nipoti,nonno
Gemelli:uguali,fratelli,due,segno,camicia
Bacio:labbra,amore,bocca,dare,Perugina
Gelosia:amore,tradire,fidanzato,sospetto,controllare
Solletico:ridere,piedi,ascelle,toccare,dita
Singhiozzo:respiro,acqua,spavento,hic,diaframma
Starnuto:naso,salute,raffreddore,etciù,fazzoletto
Sbadiglio:sonno,bocca,noia,stanco,aprire
Sonnambulo:dormire,camminare,notte,svegliare,letto
Febbre:termometro,calda,malato,influenza,fronte
Tatuaggio:pelle,ago,inchiostro,disegno,braccio
Barba:rasoio,viso,peli,uomo,baffi
Arcobaleno:colori,pioggia,sole,cielo,sette
Nebbia:vedere,fitta,Milano,guidare,grigia
Temporale:tuono,fulmine,pioggia,lampo,nuvole
Terremoto:tremare,scossa,Richter,casa,terra
Valanga:neve,montagna,travolgere,scendere,bianca
Deserto:sabbia,cammello,caldo,Sahara,oasi
Cactus:spine,deserto,pianta,verde,acqua
Quadrifoglio:fortuna,foglie,quattro,verde,trovare
Spaventapasseri:campo,corvi,paglia,contadino,uccelli`),
VOLG=carte(`Scorreggia:puzza,aria,rumore,culo,fagioli
Rutto:bocca,bere,birra,rumore,stomaco
Cesso:bagno,water,tirare,sedersi,brutto
Merda:cacca,marrone,cesso,puzza,pestare
Piscio:pipì,bagno,vescica,giallo,scappare
Culo:sedere,dietro,sedersi,fortuna,chiappe
Tette:seno,reggiseno,donna,due,davanti
Vaffanculo:mandare,insulto,Grillo,dito,litigare
Coglione:stupido,insulto,palla,due,scemo
Stronzo:insulto,cattivo,cacca,persona,cesso
Cazzata:stupidaggine,errore,dire,fare,sbagliare
Figuraccia:vergogna,brutta,merda,imbarazzo,fare
Diarrea:bagno,correre,pancia,cacca,liquida
Supposta:medicina,culo,infilare,febbre,farmacia
Preservativo:sesso,gomma,infilare,farmacia,incinta
Mutande:intimo,sotto,sedere,elastico,slip
Perizoma:mutande,filo,sedere,intimo,sexy
Reggiseno:tette,donna,gancetti,intimo,coppe
Sbronza:bere,ubriaco,alcol,vomitare,sbornia
Vomito:bocca,stomaco,ubriaco,nausea,rimettere
Limonare:baciare,lingua,bocca,amore,limone
Sveltina:sesso,veloce,fare,letto,minuti
Pornostar:film,sesso,attrice,nuda,Rocco
Spogliarello:nudo,vestiti,palo,ballare,togliere
Orgasmo:sesso,piacere,venire,urlare,finto
Kamasutra:sesso,posizioni,libro,India,letto
Mannaggia:imprecare,dire,accidenti,parolaccia,arrabbiarsi
Bestemmia:Dio,parolaccia,Madonna,chiesa,peccato
Cornuto:tradire,moglie,corna,insulto,arbitro
Rompicoglioni:insistere,palle,insulto,fastidio,noioso`);
const TUTTE=[...CARTE,...VOLG],NV=CARTE.length;
GAMES.tabu=board({name:'Tabù',cat:'gruppo',np:[10],min:4,online:true,talk:true,TUTTE,to:()=>[4,3,6],toTitle:'Quanti turni per squadra?',toLabel:k=>k+' turni per squadra',casa:'Una carta su quattro è volgare. Spegnilo se gioca qualcuno che potrebbe offendersi.',casaN:'Parole volgari',casaSi:true,TEMPO:60,SALTI:3,
 info:'Da 4 a 10 in due squadre: fai indovinare la parola ai tuoi senza dire quelle vietate. Si gioca a voce, nella stessa stanza o in chiamata.',
 start(o){const{z,...s}=base('tabu',o);let team=o.team?.length===o.np?[...o.team]:null;if(!team){team=Array(o.np).fill(0);mix([...team.keys()]).forEach((p,i)=>team[p]=i%2)}
  return Object.assign(s,{pts:z(),nostre:!!o.nostre,alive:Array(o.np).fill(true),team,sq:rnd(2),punti:[0,0],giro:0,chi:[-1,-1],via:(o.via||[]).slice(-120),step:'squadre',carta:null,k:0,salti:0,fatte:[],ev:null,win:null,fs:null})},
 gente:(s,t)=>s.team.map((x,i)=>x===t?i:-1).filter(i=>i>=0),pronte(s){return[0,1].every(t=>this.gente(s,t).length>1)},
 who:s=>s.phase!=='play'||s.step==='squadre'?[]:[s.turn],won:(s,p)=>!!s.win?.[p],foe:(s,p,q)=>s.team[p]!==s.team[q],
 // Pesca una carta mai uscita, tra le volgari una volta su quattro
 pesca(s){const f=v=>TUTTE.map((_,i)=>i).filter(i=>(i>=NV)===v&&!s.via.includes(i));let l=f(s.nostre&&!rnd(4));if(!l.length)l=f(false);if(!l.length){s.via=[];l=f(false)}s.carta=pickOne(l);s.via.push(s.carta);s.k++},
 tocca(s){const l=this.gente(s,s.sq);s.chi[s.sq]=(s.chi[s.sq]+1)%l.length;s.turn=l[s.chi[s.sq]];s.step='pronti';s.carta=null},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.step==='squadre'){if(a.sq===0||a.sq===1){if(s.team[p]===a.sq)return null;s.team[p]=a.sq;return s}if(!a.go||!this.pronte(s))return null;this.tocca(s);return s}
  if(s.step==='pronti'){if(p!==s.turn)return null;if(a.via){s.step='via';s.giro++;s.salti=0;s.fatte=[];this.pesca(s);s.ev={t:'via'};return s}return null}
  // k: la carta a cui si riferisce, cosi' due tocchi insieme non valgono doppio
  if(a.k!==s.k||a.giro!==s.giro)return null;const segna=t=>{s.fatte.push([s.carta,t]);s.ev={t,p}};
  if(a.vietata){if(s.team[p]===s.sq)return null;segna('no');s.punti[s.sq]--;s.fs={n:s.n,k:'vietata',p:s.turn};this.pesca(s);return s}
  if(p!==s.turn)return null;if(a.si){segna('si');s.punti[s.sq]++;this.pesca(s);return s}
  if(a.salta){if(s.salti>=this.SALTI)return null;s.salti++;segna('salta');this.pesca(s);return s}
  if(!a.tempo)return null;segna('tempo');s.fs={n:s.n,k:'tempo',v:s.fatte.filter(x=>x[1]==='si').length};s.fine=s.turn;s.sq=1-s.sq;
  if(s.giro>=s.to*2){const[x,y]=s.punti;s.step='fine';s.win=s.team.map(t=>x!==y&&t===(x>y?0:1));s.pts=s.win.map(Number);s.phase='end';s.endn=s.n;s.win.forEach((w,i)=>{if(w)s.wins[i]++});s.fs.fin=1}else this.tocca(s);return s},
 attesa:s=>s.step==='via'?110000:60000,ritardo:()=>0,pausa:s=>s.step==='via'?3200:2200,
 // Senza voce il computer non puo' giocare: se prende il posto di qualcuno chiude il suo turno
 cpu:s=>s.step==='pronti'?{via:1}:{giro:s.giro,k:s.k,tempo:1}});
}

// ---- Altri giochi con le piacentine: dubito, sette e mezzo, rubamazzo
{
const senza=(h,l)=>h.filter(c=>!l.includes(c));
// ---- Dubito: si cala coperto dichiarando un numero. ult: l'ultima calata {p,c,v}. tolti: i numeri usciti di gioco (quattro uguali)
GAMES.dubito=board({name:'Dubito',cat:'carte',hand:true,np:[3,4,5,6,7,8],games:true,to:()=>[1,3],info:'Cali le carte coperte e dici che numero sono. Puoi mentire, ma se qualcuno grida DUBITO! e ti becca, ti prendi tutto il mucchio.',
 start(o){const{z,...s}=base('dubito',o),d=mix([...Array(40).keys()]);s.hands=fill(o.np,()=>[]);d.forEach((c,i)=>s.hands[(s.first+i)%s.np].push(c));Object.assign(s,{tot:o.tot||z(),pila:[],ult:null,num:null,tolti:[],svela:null,via4:[],k:0,ev:null,fs:null});s.hands.forEach((_,p)=>this.quattro(s,p));return s},
 // Quattro carte dello stesso numero in mano escono dal gioco
 quattro(s,p){for(let v=1;v<11;v++){const l=s.hands[p].filter(c=>val(c)===v);if(l.length===4){s.hands[p]=senza(s.hands[p],l);s.tolti.push(v);s.via4.push([p,v])}}},
 liberi:s=>[1,2,3,4,5,6,7,8,9,10].filter(v=>!s.tolti.includes(v)),
 vince(s,p){closeGame(s,p);s.last=null;s.fs={n:s.n,k:'dubfine',p,fin:1}},
 play(s0,p,a){if(s0.phase!=='play'||!a||a.k!==s0.k)return null;const s=clone(s0),u=s.ult;s.n++;s.k++;s.last=null;s.fs=null;s.via4=[];
  if(a.dubito){if(!u||u.p===p)return null;const vero=u.c.every(c=>val(c)===u.v),chi=vero?p:u.p,n=s.pila.length;s.svela={p:u.p,c:u.c,v:u.v,vero,d:p,n};s.hands[chi].push(...s.pila);s.pila=[];s.ult=null;s.num=null;s.ev={p,t:'dubito',chi,n};s.fs={n:s.n,k:vero?'eravero':'bugiardo',p:chi,v:n};
   if(vero&&!s.hands[u.p].length){this.vince(s,u.p);return s}this.quattro(s,chi);s.turn=vero?u.p:p;if(!s.hands[chi].length){this.vince(s,chi);return s}return s}
  if(s.turn!==p)return null;
  if(u&&!s.hands[u.p].length){if(!a.credo)return null;s.ev={p,t:'credo'};this.vince(s,u.p);return s}
  const c=a.cala;if(!Array.isArray(c)||c.length<1||c.length>4||new Set(c).size!==c.length||c.some(x=>!s.hands[p].includes(x)))return null;const v=s.num??a.num;if(!this.liberi(s).includes(v))return null;
  s.hands[p]=senza(s.hands[p],c);s.pila.push(...c);s.num=v;s.ult={p,c,v};s.svela=null;s.ev={p,t:'cala',n:c.length,v};s.turn=(p+1)%s.np;return s},
 ritardo:s=>s.fs?.k==='dubfine'?300:250,pausa:s=>s.ev?.t==='dubito'?3200:s.ult?2100:1500,
 cpu(s,p){const h=s.hands[p],u=s.ult,k=s.k;if(u){const mie=h.filter(c=>val(c)===u.v).length,fine=!s.hands[u.p].length;if(mie+u.c.length>4||Math.random()<(fine?.72:.05+.09*u.c.length+.1*mie+(s.hands[u.p].length<3?.15:0)-(s.pila.length>14?.05:0)))return{k,dubito:1};if(fine)return{k,credo:1}}
  const lib=this.liberi(s);let v=s.num;if(v===null)v=lib.reduce((b,x)=>{const n=h.filter(c=>val(c)===x).length+Math.random()*.6;return n>b[1]?[x,n]:b},[lib[0],-1])[0];
  const buone=h.filter(c=>val(c)===v),resto=mix(senza(h,buone));let c=buone;if(!c.length)c=resto.slice(0,rnd(4)?1:2);else if(c.length<3&&resto.length&&!rnd(5))c=[...c,resto[0]];return{k,cala:c.slice(0,4),...(s.num===null&&{num:v})}}});

// ---- Sette e mezzo. Mazziere a turno. Figure mezzo punto, re di denari matta. Una carta coperta a testa, le altre scoperte
const MATTA=9,mez=c=>val(c)>7?.5:val(c),punti7=h=>{const t=h.filter(c=>c!==MATTA).reduce((a,c)=>a+mez(c),0);if(!h.includes(MATTA))return t;const r=7.5-t;return t+(r>=1?Math.min(7,Math.floor(r)):.5)},
 dico=t=>t===.5?'mezzo':t%1?Math.floor(t)+' e mezzo':String(t);
GAMES.sette=board({name:'Sette e mezzo',cat:'carte',np:[2,3,4,5,6,7,8],PUNTATE:[10,50,100,200],punti:punti7,dico,to:()=>[2,1,3],toTitle:'Quante volte fa il mazziere ognuno?',toLabel:k=>k===1?'1 volta a testa':k+' volte a testa',info:'Il classico di Natale: avvicinati a sette e mezzo senza sballare. Il mazziere gira, il re di denari è la matta, le fiches sono finte.',
 start(o){const{z,...s}=base('sette',o);return this.dai(Object.assign(s,{pts:z().map(()=>1000),giro:0,fs:null}),s.first)},
 dai(s,m){s.giro++;s.maz=m;s.deck=mix([...Array(40).keys()]);s.hands=fill(s.np,()=>[s.deck.pop()]);s.bet=Array(s.np).fill(0);s.stato=Array(s.np).fill('');s.esito=null;s.passo='gioca';s.turn=(m+1)%s.np;s.ev={t:'dai'};return s},
 who:s=>s.phase==='play'&&s.passo==='gioca'?[s.turn]:[],
 mostra:(s,p,q)=>q===p||s.passo==='scoperte'||s.phase!=='play'||s.stato[q]==='sballa'||s.stato[q]==='reale'||s.stato[q]==='sette',
 avanti(s,p){if(p!==s.maz){s.turn=(p+1)%s.np;if(s.turn!==s.maz)return;if(s.stato.every((x,q)=>q===s.maz||x==='sballa')){s.stato[s.maz]='sta';return this.conta(s)}return}this.conta(s)},
 // In parita' vince il mazziere. Sette e mezzo con due carte vale doppio
 conta(s){const m=s.maz,b=punti7(s.hands[m]),sb=b>7.5;s.esito=s.names.map((_,p)=>{if(p===m)return 0;const t=punti7(s.hands[p]);return s.stato[p]==='sballa'||!sb&&t<=b?-s.bet[p]*(s.stato[m]==='reale'?2:1):s.bet[p]*(s.stato[p]==='reale'?2:1)});s.esito[m]=-sum(s.esito);
  // Chi ha sballato paga la puntata semplice
  s.esito=s.esito.map((x,p)=>p!==m&&s.stato[p]==='sballa'?-s.bet[p]:x);s.esito[m]=0;s.esito[m]=-sum(s.esito);s.pts=s.pts.map((x,p)=>x+s.esito[p]);s.passo='scoperte'},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='scoperte'){if(a.via!==s.giro)return null;if(s.giro>=s.np*s.to){winOne(s,s.pts);return s}return this.dai(s,(s.maz+1)%s.np)}
  if(s.turn!==p)return null;const m=p===s.maz;
  if(a.punta){if(m||s.bet[p]||!this.PUNTATE.includes(a.punta))return null;s.bet[p]=a.punta;s.ev={p,t:'punta'};return s}
  if(!m&&!s.bet[p])return null;if(a.sto){s.stato[p]='sta';s.ev={p,t:'sto'};this.avanti(s,p);return s}
  if(!a.carta||!s.deck.length)return null;const c=s.deck.pop();s.hands[p].push(c);s.ev={p,t:'carta',c};const t=punti7(s.hands[p]);
  if(t>7.5){s.stato[p]='sballa';this.avanti(s,p)}else if(t===7.5){s.stato[p]=s.hands[p].length===2?'reale':'sette';s.fs={n:s.n,k:'settem',p,v:s.stato[p]};this.avanti(s,p)}return s},
 ritardo:()=>800,pausa:s=>s.ev?.t==='punta'?900:1500,
 cpu(s,p){const h=s.hands[p],t=punti7(h),m=p===s.maz;if(!m&&!s.bet[p])return{punta:h[0]===MATTA||t>=6||t===.5?pickOne([100,200]):t>=4?10:pickOne([50,50,100])};
  if(!s.deck.length)return{sto:1};if(m){const v=s.names.map((_,q)=>q).filter(q=>q!==p&&s.stato[q]!=='sballa'),max=Math.max(...v.map(q=>s.stato[q]==='sette'||s.stato[q]==='reale'?7.5:0));return t<(max===7.5?7.5:4.5+rnd(3)*.5)?{carta:1}:{sto:1}}
  return t<5||h.includes(MATTA)&&t<7||t===5&&!rnd(3)?{carta:1}:{sto:1}}});

// ---- Rubamazzo: si prende come a scopa, oppure si ruba il mazzetto di chi ha in cima lo stesso numero
GAMES.ruba=board({name:'Rubamazzo',cat:'carte',hand:true,np:[2,3,4],games:true,to:()=>[1,3],info:'Prendi le carte uguali o la somma, ma soprattutto ruba il mazzetto agli altri: basta avere lo stesso numero della carta in cima.',
 start(o){const{z,...s}=base('ruba',o),d=mix([...Array(40).keys()]);return Object.assign(s,{tot:o.tot||z(),table:d.splice(0,4),hands:fill(o.np,()=>d.splice(0,3)),deck:d,mazzi:fill(o.np,()=>[]),ultimo:null,resto:null,ev:null,fs:null})},
 // Cosa si puo' fare con una carta: r = rubare a, t = prendere dal tavolo
 scelte(s,p,c){const v=val(c),l=[];s.mazzi.forEach((m,q)=>{if(q!==p&&m.length&&val(m.at(-1))===v)l.push({r:q})});const u=s.table.filter(x=>val(x)===v);if(u.length)for(const x of u)l.push({t:[x]});else{const T=s.table;(function va(i,n,g){if(n===v&&g.length>1)l.push({t:g});for(let j=i;j<T.length;j++)if(n+val(T[j])<=v)va(j+1,n+val(T[j]),[...g,T[j]])})(0,0,[])}return l},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a||!s0.hands[p].includes(a.c))return null;const l=this.scelte(s0,p,a.c),x=l.length?l[a.i??-1]:null;if(l.length&&!x)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.resto=null;s.hands[p]=senza(s.hands[p],[a.c]);
  if(!x){s.table.push(a.c);s.ev={p,t:'lascia',c:a.c}}
  else if(x.r!=null){const m=s.mazzi[x.r];s.mazzi[p].push(...m,a.c);s.mazzi[x.r]=[];s.ultimo=p;s.ev={p,t:'ruba',c:a.c,q:x.r,n:m.length};s.fs={n:s.n,k:'rubato',p,q:x.r,v:m.length}}
  else{s.table=senza(s.table,x.t);s.mazzi[p].push(...x.t,a.c);s.ultimo=p;s.ev={p,t:'prende',c:a.c,g:x.t}}
  s.turn=(p+1)%s.np;if(s.hands.every(h=>!h.length)){if(s.deck.length)s.hands=s.hands.map(()=>s.deck.splice(0,3));else{if(s.ultimo!==null&&s.table.length){s.resto={p:s.ultimo,n:s.table.length};s.mazzi[s.ultimo].push(...s.table);s.table=[]}const n=s.mazzi.map(m=>m.length);s.conto=n;closeGame(s,best(n));s.last=null;s.fs={n:s.n,k:'rubafine',p:s.w<0?null:s.w,v:Math.max(...n),fin:1}}}return s},
 ritardo:s=>s.fs?.fin?1300:750,pausa:()=>1400,
 cpu(s,p){let b=null;for(const c of s.hands[p]){const l=this.scelte(s,p,c);if(!l.length){const v=s.table.length&&s.table.some(x=>val(x)+val(c)<11)?-1:0;const m=-3+v-(s.hands[p].filter(x=>val(x)===val(c)).length>1?-1:0)+Math.random();if(!b||m>b[0])b=[m,{c}];continue}l.forEach((x,i)=>{const v=(x.r!=null?s.mazzi[x.r].length*1.6+2:x.t.length+1)+Math.random()*.8;if(!b||v>b[0])b=[v,{c,i}]})}return b[1]}});
}

// ---- Scopone scientifico: la scopa di sempre, ma 10 carte a testa subito e tavolo vuoto. Punti classici
GAMES.scopone=scopa('scopone',{name:'Scopone scientifico',np:[4],target:21,to:()=>[21,11],ace:false,info:'La scopa dei maestri: a coppie, 10 carte a testa subito e tavolo vuoto. Conta ricordarsi quello che è uscito.',
 start(o){const{z,...s}=base('scopone',o),d=shuffle();return Object.assign(s,{tot:o.tot||z(),fatte:o.fatte||z(),table:[],deck:[],hands:fill(4,()=>d.splice(0,10)),caps:[[],[]],sc:z(),took:null,decl:[]})}});

// ---- Briscola chiamata, in 5. Asta al ribasso: chi arriva piu' in basso sceglie il seme, e chi ha quella carta e' il socio segreto
{
const RV=[1,3,10,9,8,7,6,5,4,2],NV=['Asso','Tre','Re','Cavallo','Fante','Sette','Sei','Cinque','Quattro','Due'],OLTRE=[65,70,80,90,100],pt=c=>GAMES.briscola.pts(c),rk=c=>GAMES.briscola.rank(c),
 forte=c=>[4,.9,3.2,1,1,1,1,1.6,1.9,2.3][c%10];
GAMES.chiamata=board({name:'Briscola chiamata',cat:'carte',hand:true,np:[5],to:()=>[5,10,3],toTitle:'Quante mani?',toLabel:k=>k+' mani',info:'In 5: si fa l\'asta, chi vince chiama una carta e chi ce l\'ha è il suo socio. Ma nessuno sa chi è, finché non la gioca.',NV,OLTRE,
 livello:l=>l<9?NV[l]:l===9?'Due':'Due a '+OLTRE[l-10],meta:l=>l>9?OLTRE[l-10]:61,
 start(o){const{z,...s}=base('chiamata',o);return this.dai(Object.assign(s,{pts:z(),giro:0,fs:null,ev:null}),s.first)},
 dai(s,a){const d=mix([...Array(40).keys()]);s.apre=a;s.turn=a;s.hands=fill(5,()=>d.splice(0,8));s.passo='asta';s.off=null;s.passa=Array(5).fill(false);s.dette=Array(5).fill(null);s.seme=null;s.chiama=null;s.socio=null;s.noto=false;s.tav=[];s.ult=null;s.prese=Array(5).fill(0);s.carte=Array(5).fill(0);s.esito=null;return s},
 who:s=>s.phase==='play'&&s.passo!=='conta'?[s.turn]:[],carta:s=>s.seme==null?null:s.seme*10+RV[Math.min(9,s.off.l)]-1,
 vince(tav,b){return tav.reduce((m,x)=>{const a=suit(x.c)===b,o=suit(m.c)===b;return a&&!o||suit(x.c)===suit(m.c)&&rk(x.c)>rk(m.c)?x:m})},
 prossimo(s,p){for(let i=1;i<6;i++){const q=(p+i)%5;if(!s.passa[q])return q}return p},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='conta'){if(a.via!==s.giro)return null;if(s.giro>=s.to){winOne(s,s.pts);return s}return this.dai(s,(s.apre+1)%5)}
  if(s.turn!==p)return null;
  if(s.passo==='asta'){if(a.off!=null){const l=a.off;if(!(l>=0&&l<10+OLTRE.length)||l%1||s.off&&l<=s.off.l)return null;s.off={p,l};s.dette[p]=l;s.ev={p,t:'offre',l}}else if(a.passo){s.passa[p]=true;s.ev={p,t:'passa'}}else return null;
   const vivi=s.passa.filter(x=>!x).length;if(!vivi){this.dai(s,(s.apre+1)%5);s.ev={t:'rifai'};return s}
   if(vivi===1&&s.off){s.passo='seme';s.turn=s.chiama=s.off.p}else s.turn=this.prossimo(s,p);return s}
  if(s.passo==='seme'){if(!(a.seme>=0&&a.seme<4))return null;s.seme=a.seme;s.giro++;const c=this.carta(s);s.socio=s.hands.findIndex(h=>h.includes(c));s.passo='gioca';s.turn=s.apre;s.fs={n:s.n,k:'chiamata',p,v:NV[Math.min(9,s.off.l)]+' di '+SUITS[s.seme]};s.ev={p,t:'seme'};return s}
  const c=a.c;if(!s.hands[p].includes(c))return null;s.hands[p]=s.hands[p].filter(x=>x!==c);s.tav.push({p,c});s.ult=null;s.ev={p,t:'gioca',c};
  if(c===this.carta(s)&&!s.noto){s.noto=true;s.fs={n:s.n,k:p===s.chiama?'dasolo':'socio',p}}
  if(s.tav.length<5){s.turn=(p+1)%5;return s}
  const w=this.vince(s.tav,s.seme).p,v=s.tav.reduce((t,x)=>t+pt(x.c),0);s.prese[w]+=v;s.carte[w]+=5;s.ult={t:s.tav,w,v};s.tav=[];s.turn=w;
  if(!s.hands[w].length){const solo=s.socio===s.chiama,mie=s.prese[s.chiama]+(solo?0:s.prese[s.socio]),ok=mie>=this.meta(s.off.l),k=ok?1:-1;s.esito={mie,ok,d:s.names.map((_,q)=>q===s.chiama?k*(solo?4:2):q===s.socio?k:-k)};s.pts=s.pts.map((x,q)=>x+s.esito.d[q]);s.passo='conta';s.noto=true;s.fs={n:s.n,k:ok?'chiavinta':'chiapersa',p:s.chiama,v:mie}}
  return s},
 ritardo:s=>s.fs?.k==='chiavinta'||s.fs?.k==='chiapersa'?2300:s.fs?.k==='chiamata'?0:700,pausa:s=>s.ult?2500:s.passo==='gioca'?1300:1500,
 cpu(s,p){const h=s.hands[p];
  if(s.passo==='asta'||s.passo==='seme'){const val4=[0,1,2,3].map(q=>h.filter(c=>suit(c)===q).reduce((t,c)=>t+forte(c),0)+h.filter(c=>suit(c)!==q&&pt(c)>9).length*.7),ha=(q,l)=>h.includes(q*10+RV[Math.min(9,l)]-1);
   if(s.passo==='seme')return{seme:val4.map((v,q)=>[v-(ha(q,s.off.l)?50:0),q]).sort((a,b)=>b[0]-a[0])[0][1]};
   const l=s.off?s.off.l+1:0;if(l>9)return{passo:1};return val4.some((v,q)=>v>=5.1+l*.27+(rnd(3)-1)*.4&&!ha(q,l))?{off:l}:{passo:1}}
  // Chi sa di essere socio aiuta chi chiama; gli altri lo scoprono solo quando la carta e' uscita
  const b=s.seme,amico=q=>p===s.chiama?s.noto&&q===s.socio:p===s.socio?q===s.chiama:s.noto?q!==s.chiama&&q!==s.socio:q!==s.chiama,costo=c=>pt(c)*2+(suit(c)===b?9:0)+rk(c)*.1,basse=[...h].sort((x,y)=>costo(x)-costo(y));
  if(!s.tav.length)return{c:basse[0]};const m=this.vince(s.tav,b),pot=s.tav.reduce((t,x)=>t+pt(x.c),0),ultimo=s.tav.length===4,prende=c=>this.vince([...s.tav,{p,c}],b).p===p;
  if(amico(m.p)&&(ultimo||s.tav.length>2&&suit(m.c)===b)){const l=h.filter(c=>suit(c)!==b).sort((x,y)=>pt(y)-pt(x));if(l.length)return{c:l[0]}}
  const vin=h.filter(prende).sort((x,y)=>costo(x)-costo(y));if(vin.length&&!amico(m.p)){const lisce=vin.filter(c=>suit(c)!==b);if(ultimo&&lisce.length)return{c:lisce.sort((x,y)=>pt(y)-pt(x))[0]};if(pot>=8||pot>=4&&costo(vin[0])<12)return{c:vin[0]}}
  return{c:basse[0]}}});

// ---- Corsa dei cavalli. La corsa si decide tutta insieme in s.corsa e poi si guarda: ogni passo e' una carta girata
const META=7,PASSO=620;
GAMES.corsa=board({name:'Corsa dei cavalli',cat:'casino',np:[2,3,4,5,6,7,8],META,PASSO,PUNTATE:[50,100,200],to:()=>[5,3,10],toTitle:'Quante corse?',toLabel:k=>k+' corse',info:'Punta sul tuo cavallo e tifa: ogni carta girata fa correre il seme uscito. Occhio alle tappe, che rimandano indietro.',
 start(o){const{z,...s}=base('corsa',o);return this.nuova(Object.assign(s,{pts:z().map(()=>1000),giro:0,fs:null}))},
 nuova(s){s.giro++;s.passo='punta';s.bet=Array(s.np).fill(null);s.corsa=null;s.tappe=null;s.esito=null;return s},
 who:s=>s.phase==='play'&&s.passo==='punta'?s.names.map((_,i)=>i).filter(i=>!s.bet[i]):[],
 // Posizioni dopo i primi k passi
 dove(s,k){const q=[0,0,0,0];for(const x of s.corsa.slice(0,k))q[x.s]=Math.max(0,q[x.s]+(x.t==null?1:-1));return q},
 corri(s){for(;;){const d=mix([...Array(40).keys()].filter(c=>val(c)!==9)),T=d.splice(0,META-1),l=[],q=[0,0,0,0];let t=0,w=-1;while(d.length){const c=d.pop();q[suit(c)]++;l.push({c,s:suit(c)});if(q[suit(c)]>=META){w=suit(c);break}while(t<META-1&&q.every(x=>x>t)){const x=T[t];l.push({c:x,s:suit(x),t});q[suit(x)]=Math.max(0,q[suit(x)]-1);t++}}if(w<0)continue;s.corsa=l;s.tappe=T;s.vince=w;return}},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='corsa')return a.via===s.giro?this.nuova(s):null;
  if(s.bet[p]||!(a.cav>=0&&a.cav<4)||a.cav%1||!this.PUNTATE.includes(a.f))return null;s.bet[p]=[a.cav,a.f];if(!s.bet.every(Boolean))return s;
  this.corri(s);s.passo='corsa';s.prima=s.pts;s.esito=s.bet.map(([c,f])=>c===s.vince?f*3:-f);s.pts=s.pts.map((x,i)=>x+s.esito[i]);s.fs={n:s.n,k:'arrivo',v:SUITS[s.vince],q:s.vince};if(s.giro>=s.to){winOne(s,s.pts);s.fs.fin=1}return s},
 durata:s=>s.corsa?1100+s.corsa.length*PASSO:0,ritardo(s){return this.durata(s)+500},pausa:()=>1100,cpu:()=>({cav:rnd(4),f:pickOne([50,100,100,200])})});

// ---- Indovina il codice: ognuno nasconde 4 cifre da 0 a 9 e cerca quelle dell'altro
const COL6=10,LUN=4,TUTTI6=Array.from({length:COL6**LUN},(_,i)=>[i%10,(i/10|0)%10,(i/100|0)%10,i/1000|0]),
 giudica=(c,g)=>{let n=0,b=0;const a=[],d=[];c.forEach((x,i)=>x===g[i]?n++:(a.push(x),d.push(g[i])));for(const x of a){const i=d.indexOf(x);if(i>=0){b++;d.splice(i,1)}}return[n,b]},
 // Un segno per cifra: 2 posto giusto, 1 c'e' ma altrove, 0 niente. La somma torna sempre con giudica
 segni=(c,g)=>{const m=g.map((x,i)=>x===c[i]?2:0),d=c.filter((x,i)=>x!==g[i]);g.forEach((x,i)=>{if(m[i])return;const j=d.indexOf(x);if(j>=0){m[i]=1;d.splice(j,1)}});return m};
GAMES.codice=board({name:'Indovina il codice',cat:'tavolo',np:[2],games:true,to:()=>[1,3],MAX:9,giudica,segni,casaN:'Modo facile',casaSi:true,casa:'Vedi quali numeri sono giusti, non solo quanti.',info:'Ognuno nasconde una fila di 4 numeri da 0 a 9. A turno provate a indovinare quella dell\'altro, con gli indizi.',
 start(o){const{z,...s}=base('codice',o);return Object.assign(s,{tot:o.tot||z(),nostre:!!o.nostre,cod:[null,null],ten:[[],[]],passo:'scegli',ev:null,fs:null})},
 who:s=>s.phase!=='play'?[]:s.passo==='scegli'?[0,1].filter(p=>!s.cod[p]):[s.turn],vale:g=>Array.isArray(g)&&g.length===LUN&&g.every(x=>x>=0&&x<COL6&&x%1===0),
 play(s0,p,a){if(a?.facile){if(s0.phase!=='play'||s0.nostre||!s0.bots[1-p]||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.ev=null;s.nostre=true;return s}if(s0.phase!=='play'||!a||!this.vale(a.g)||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='scegli'){s.cod[p]=a.g;if(s.cod.every(Boolean)){s.passo='gioca';s.turn=s.first}return s}
  const[n,b]=giudica(s.cod[1-p],a.g);s.ten[p].push([a.g,n,b]);s.ev={p,n,b};s.turn=1-p;
  // Chi comincia ha un tentativo in piu': l'altro puo' sempre pareggiare i turni
  if(p!==s.first){const ok=[0,1].map(q=>s.ten[q].at(-1)?.[1]===LUN);if(ok[0]||ok[1]){const w=ok[0]&&ok[1]?-1:+ok[1];closeGame(s,w);s.last=null;s.fs={n:s.n,k:w<0?'codpari':'codice',p:w<0?null:w,v:'L\'hanno trovato tutti e due',fin:1}}else if(s.ten[p].length>=this.MAX){closeGame(s,-1);s.last=null;s.fs={n:s.n,k:'codpari',v:'Tentativi finiti',fin:1}}}return s},
 ritardo:()=>1500,pausa:()=>1700,
 cpu(s,p){if(s.passo==='scegli')return{g:pickOne(TUTTI6)};const ma=s.nostre&&s.ten[p].map(([g])=>segni(s.cod[1-p],g)),l=TUTTI6.filter(c=>s.ten[p].every(([g,n,b],i)=>{if(s.nostre){const m=segni(c,g);return m.every((x,j)=>x===ma[i][j])}const r=giudica(c,g);return r[0]===n&&r[1]===b}));if(DIFF>1&&!s.nostre&&l.length>2){const S=mix(l).slice(0,140),C=[...S.slice(0,40),...fill(30,()=>pickOne(TUTTI6))];let m=null;for(const g of s.ten[p].length?C:[[0,1,2,3]]){const k={};for(const c of S){const r=giudica(c,g).slice(0,2).join();k[r]=(k[r]||0)+1}const v=Object.values(k).reduce((t,x)=>t+x*x,0);if(!m||v<m[0])m=[v,g]}return{g:m[1]}}return{g:s.ten[p].length&&s.ten[p].length<[7,4,0][DIFF]&&!rnd(DIFF?s.nostre?2:3:2)?pickOne(TUTTI6):pickOne(l)}}});
}

// ---- 13 indizi: ognuno vede il caso degli altri ma non il suo. Carta = tipo*10+colore (0 persona, 1 luogo, 2 arma)
{
const CARTEI=[['Cuoca','Marinaio','Fioraia','Bagnino','Ballerina','Postino','Infermiera','Notaio','Contessa','Barbiere'],['Cantina','Porto','Parco','Spiaggia','Teatro','Ufficio','Ospedale','Cimitero','Biblioteca','Piazza'],['Coltello','Fiocina','Forbici','Fionda','Arco','Martello','Siringa','Pistola','Candela','Balestra']],
 PRIMA=[[0,2,4,6,8],[0,4,5,6,8],[0,2,5,6,8]],CATEI=['Donne','Uomini','Al chiuso','All\'aperto','Armi da vicino','Armi da lontano'],COLI=['rosso','blu','verde','giallo','viola','arancio','bianco','nero','marrone','rosa'],
 tipo=c=>c/10|0,colI=c=>c%10,catI=c=>tipo(c)*2+ +!PRIMA[tipo(c)].includes(colI(c)),conta=(l,d)=>l.filter(c=>d<10?colI(c)===d:catI(c)===d-10).length;
GAMES.indizi=board({name:'13 indizi',cat:'tavolo',np:[2,3,4,5,6],games:true,to:()=>[1,3],casaN:'Modo facile',casaSi:true,casa:'Una mossa a testa, senza lenti da contare.',info:'Chi è stato, dove e con cosa? Le tue tre carte le vedono gli altri, tu no. Fai domande e scoprile per primo.',
 // senza: niente lenti. scelta: in 2, regola completa, si sceglie quale segreta contare
 senza:s=>s.np===2||!!s.nostre,scelta:s=>s.np===2&&!s.nostre,dritta:s=>s.np===2&&!!s.nostre,COLB:[['rossa','rosse'],['blu','blu'],['verde','verdi'],['gialla','gialle'],['viola','viola'],['arancio','arancio'],['bianca','bianche'],['nera','nere'],['marrone','marroni'],['rosa','rosa']],TIPI:[['donna','donne'],['uomo','uomini'],['luogo al chiuso','luoghi al chiuso'],['luogo all\'aperto','luoghi all\'aperto'],['arma da vicino','armi da vicino'],['arma da lontano','armi da lontano']],
 CARTEI,CATEI,COLI,tipo,colI,catI,conta,nome:c=>CARTEI[tipo(c)][colI(c)],domanda:d=>d<10?'carte color '+COLI[d]:CATEI[d-10].toLowerCase(),
 // I colori in gioco sono 4 piu' i giocatori: cosi' ognuno ha sempre 13 carte possibili
 start(o){const{z,...s}=base('indizi',o),n=o.np,K=4+n,P=[0,1,2].map(t=>mix(Array.from({length:K},(_,i)=>t*10+i))),h=fill(n,()=>P.map(l=>l.pop())),r=mix(P.flat());h.forEach(x=>x.push(r.pop(),r.pop()));
  // Dalle 5 carte si passa a sinistra un caso, meglio se non tutto dello stesso colore
  const mio=[],nasc=[];h.forEach((x,p)=>{let c;for(let i=0;i<20;i++){const m=mix(x);c=[0,1,2].map(t=>m.find(y=>tipo(y)===t));if(new Set(c.map(colI)).size>1)break}mio[(p+1)%n]=c;nasc[p]=x.filter(y=>!c.includes(y))});
  return Object.assign(s,{tot:o.tot||z(),nostre:!!o.nostre,id:rnd(1e9),K,mio,nasc,inf:r,visti:fill(n,()=>[]),lenti:Array(n).fill(1),ris:8-n,log:[],ev:null,fs:null})},
 vede(s,p){return[...s.mio.flatMap((m,q)=>q===p?[]:m),...s.nasc[p]]},
 // La lente spesa va a chi non ne ha (il primo in senso orario), altrimenti torna al mucchio
 rende(s,p){s.lenti[p]--;for(let i=1;i<s.np;i++){const q=(p+i)%s.np;if(!s.lenti[q]){s.lenti[q]++;return}}s.ris++},
 passa(s,p){const l=!this.senza(s);if(l&&s.lenti[p])return;const q=(p+1)%s.np;s.turn=q;if(l&&!s.lenti[q]){if(s.ris)s.ris--;else{const m=s.lenti.indexOf(Math.max(...s.lenti));s.lenti[m]--}s.lenti[q]++}},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0),due=this.scelta(s),senza=this.senza(s);s.n++;s.last=null;s.fs=null;
  if(a.chiedi){const[q,d,l]=a.chiedi;if(!(q>=0&&q<s.np)||q===p||!(d>=0&&d<16)||d%1||d<10&&d>=s.K||due&&l!==0&&l!==1)return null;const v=this.dritta(s)?s.mio[p]:due?[...s.mio[p],s.nasc[q][l]]:this.vede(s,q),n=conta(v,d);if(!senza){s.lenti[p]--;s.lenti[q]++}s.log.push({p,q,d,n,...(due&&{l})});s.ev={p,t:'chiedi'};this.passa(s,p);return s}
  if(a.info!=null){const c=s.inf[a.info];if(c===undefined||s.visti[p].includes(a.info))return null;if(!senza)this.rende(s,p);s.visti[p].push(a.info);s.log.push({p,i:a.info});s.ev={p,t:'info',i:a.info};this.passa(s,p);return s}
  const x=a.accusa;if(!Array.isArray(x)||x.length!==3||x.some((c,t)=>!(c>=t*10&&c<t*10+s.K)||c%1))return null;const v=this.vede(s,p);if(x.some(c=>v.includes(c)))return null;
  const ok=x.every((c,t)=>c===s.mio[p][t]);s.log.push({p,x,ok});s.ev={p,t:'accusa'};if(ok){chiudiI(s,p,{k:'risolto',p,v:x.map(c=>this.nome(c)).join(', ')});return s}
  if(!senza){this.rende(s,p);s.ris+=s.lenti[p];s.lenti[p]=0}s.fs={n:s.n,k:'innocente',p};this.passa(s,p);return s},
 ritardo:()=>500,pausa:()=>2300,
 // Casi ancora possibili per p, viste tutte le risposte: per ogni testimone deve esistere una coppia di carte nascoste che torna
 casi(s,p,sente=()=>true){const v=[...this.vede(s,p),...s.visti[p].map(i=>s.inf[i])],lib=[];for(let t=0;t<3;t++)lib.push(Array.from({length:s.K},(_,i)=>t*10+i).filter(c=>!v.includes(c)));const tutte=lib.flat(),dom={};for(const[i,e]of s.log.entries())if(e.d!=null&&e.q!==p&&sente(e,i))(dom[e.q]=dom[e.q]||[]).push(e);
  const no=s.log.filter(e=>e.x&&!e.ok&&e.p===p).map(e=>e.x.join()),noti={};for(const q in dom)noti[q]=s.mio.flatMap((m,k)=>k===p||k===+q?[]:m);const out=[];
  for(const a of lib[0])for(const b of lib[1])for(const c of lib[2]){const x=[a,b,c];if(no.includes(x.join()))continue;let ok=true;for(const q in dom){if(this.dritta(s)){if(!dom[q].every(e=>conta(x,e.d)===e.n)){ok=false;break}continue}const resto=tutte.filter(y=>!x.includes(y));if(!resto.some((y,i)=>resto.some((w,j)=>i!==j&&(!this.scelta(s)?i<j:true)&&dom[q].every(e=>conta([...noti[q],...x,...(this.scelta(s)?[e.l?w:y]:[y,w])],e.d)===e.n)))){ok=false;break}}if(ok)out.push(x)}return out},
 // Il computer ricorda le risposte che ha avuto lui, ma solo una parte di quelle degli altri: altrimenti e' imbattibile
 cpu(s,p){const c=this.casi(s,p,(e,i)=>e.p===p||(s.id+i*7919+p*104729)%10<(s.np===2?4:3));if(c.length===1||c.length===2&&!rnd(3)||c.length<7&&s.log.length>10*s.np&&!rnd(3))return{accusa:pickOne(c)};const l=s.inf.map((_,i)=>i).filter(i=>!s.visti[p].includes(i));if(l.length&&!rnd(6))return{info:pickOne(l)};
  let b=null;for(let i=0;i<(this.dritta(s)?1:4);i++){const d=rnd(3)?10+rnd(6):rnd(s.K),q=(p+1+rnd(s.np-1))%s.np,k={};for(const x of c){const n=conta(x,d);k[n]=(k[n]||0)+1}const v=Math.max(...Object.values(k),0)+rnd(3);if(!b||v<b[0])b=[v,q,d]}return{chiedi:[b[1],b[2],...(this.scelta(s)?[rnd(2)]:[])]}}});
const chiudiI=(s,w,f)=>{closeGame(s,w);s.last=null;s.fs={n:s.n,...f,fin:1}};

// ---- Numeri fortunati: giardino 4x4, numeri crescenti in ogni riga e colonna. Tessera = colore*20 + numero-1
const nu=t=>t%20+1,va4=(b,t,i)=>{const v=nu(t),r=i>>2,c=i&3;for(let k=0;k<4;k++){const x=b[r*4+k],y=b[k*4+c];if(k!==c&&x!==null&&(k<c?nu(x)>=v:nu(x)<=v))return false;if(k!==r&&y!==null&&(k<r?nu(y)>=v:nu(y)<=v))return false}return true},
 // Quanto promette un giardino: caselle piene, e quanti numeri entrano ancora in quelle vuote
 vale4=b=>{let v=0;for(let i=0;i<16;i++){if(b[i]!==null){v+=4;continue}let k=0;for(let n=0;n<20;n++)k+=va4(b,n,i);v+=k?Math.log2(k):-4}return v};
GAMES.fortuna=board({name:'Numeri fortunati',cat:'tavolo',np:[2,3,4],open:true,games:true,to:()=>[1,3],info:'Riempi il tuo giardino per primo: i numeri devono crescere in ogni riga e in ogni colonna. Quello che scarti può servire agli altri.',nu,va:va4,
 start(o){const{z,...s}=base('fortuna',o),d=mix([...Array(20*o.np).keys()]);const b=fill(o.np,()=>{const l=[];for(let i=d.length;i--&&l.length<4;)if(!l.some(x=>nu(x)===nu(d[i])))l.push(d.splice(i,1)[0]);l.sort((x,y)=>nu(x)-nu(y));const g=Array(16).fill(null);l.forEach((t,i)=>g[i*5]=t);return g});
  return Object.assign(s,{tot:o.tot||z(),b,deck:d,tav:[],mano:null,ev:null,fs:null})},
 posti:(s,p,t)=>[...Array(16).keys()].filter(i=>va4(s.b[p],t,i)),piene:b=>b.filter(x=>x!==null).length,
 fine(s,p){const n=s.b.map(this.piene);if(n[p]===16)chiudiI(s,p,{k:'giardino',p});else if(!s.deck.length){const w=best(n);chiudiI(s,w,{k:w<0?'giapari':'giapiu',p:w<0?null:w,v:Math.max(...n)})}else{s.turn=(p+1)%s.np;if(n[p]===15&&s.ev.t==='mette'&&s.ev.via==null)s.fs={n:s.n,k:'quasi',p}}},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(a.pesca){if(s.mano!==null||!s.deck.length)return null;s.mano=s.deck.pop();s.ev={p,t:'pesca',c:s.mano};return s}
  if(a.lascia){if(s.mano===null)return null;s.tav.push(s.mano);s.ev={p,t:'lascia',c:s.mano};s.mano=null;this.fine(s,p);return s}
  const i=a.i;if(!(i>=0&&i<16)||i%1)return null;let t=s.mano,da='mazzo';if(t===null){t=a.t;if(!s.tav.includes(t))return null;da='tavolo'}if(!va4(s.b[p],t,i))return null;if(da==='tavolo')s.tav=s.tav.filter(x=>x!==t);s.mano=null;const via=s.b[p][i];s.b[p][i]=t;if(via!==null)s.tav.push(via);s.ev={p,t:'mette',c:t,i,da,via};this.fine(s,p);return s},
 ritardo:s=>s.fs?.fin?900:500,pausa:s=>s.mano!==null?1300:1200,
 cpu(s,p){const b=s.b[p],ora=vale4(b),prova=t=>{let m=null;for(const i of this.posti(s,p,t)){const g=[...b];g[i]=t;const v=vale4(g)-ora+Math.random()*.3;if(!m||v>m[0])m=[v,i]}return m};
  if(s.mano!==null){const m=prova(s.mano);return m&&(m[0]>.15||this.piene(b)===15&&b[m[1]]===null)?{i:m[1]}:{lascia:1}}
  let k=null;for(const t of s.tav){const m=prova(t);if(m&&(!k||m[0]>k[0]))k=[...m,t]}if(k&&(k[0]>1.1||this.piene(b)>12&&b[k[1]]===null)||!s.deck.length&&k)return{t:k[2],i:k[1]};return{pesca:1}}});

// ---- Mago: 0-51 carte francesi (asso alto), 52-55 maghi, 56-59 giullari. A ogni mano una carta in piu'
const mg=c=>c>51&&c<56,gi=c=>c>55,smg=c=>c/13|0,vmg=c=>c%13||13,forza=c=>c%13===0?14:c%13+1,PALI=['cuori','quadri','fiori','picche'];
GAMES.mago=board({name:'Mago',cat:'scala',hand:true,np:[3,4,5,6],PALI,mg,gi,palo:smg,to:n=>[Math.min(10,60/n),5,...(60/n>10?[60/n]:[])],toTitle:'Quante mani?',toLabel:k=>k+' mani',info:'Prima di giocare dici quante prese farai: conta indovinarle giuste. Con 4 maghi che vincono sempre e 4 giullari che perdono sempre.',
 start(o){const{z,...s}=base('mago',o);return this.dai(Object.assign(s,{pts:z(),giro:0,fs:null,ev:null}),s.first)},
 dai(s,m){const d=mix([...Array(60).keys()]);s.giro++;s.maz=m;s.hands=fill(s.np,()=>d.splice(0,s.giro));s.gira=d.length?d[0]:null;s.seme=s.gira===null||gi(s.gira)?null:mg(s.gira)?null:smg(s.gira);s.detti=Array(s.np).fill(null);s.prese=Array(s.np).fill(0);s.tav=[];s.ult=null;s.esito=null;s.passo=s.gira!==null&&mg(s.gira)?'seme':'dico';s.turn=s.passo==='seme'?m:(m+1)%s.np;s.ev={t:'dai'};return s},
 who:s=>s.phase==='play'&&s.passo!=='conta'?[s.turn]:[],
 // Seme da rispondere: la prima carta che non e' un giullare; se e' un mago non c'e' obbligo
 chiesto(tav){const x=tav.find(x=>!gi(x.c));return x&&!mg(x.c)?smg(x.c):null},
 puo(s,p){const h=s.hands[p],q=this.chiesto(s.tav);return q===null||!h.some(c=>c<52&&smg(c)===q)?h:h.filter(c=>c>51||smg(c)===q)},
 vince(s,tav){const m=tav.find(x=>mg(x.c));if(m)return m;const f=tav.filter(x=>x.c<52);if(!f.length)return tav[0];const q=this.chiesto(tav),b=f.filter(x=>smg(x.c)===s.seme),l=b.length?b:f.filter(x=>smg(x.c)===q);return l.reduce((a,x)=>forza(x.c)>forza(a.c)?x:a)},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='conta'){if(a.via!==s.giro)return null;if(s.giro>=s.to){winOne(s,s.pts);return s}return this.dai(s,(s.maz+1)%s.np)}
  if(s.turn!==p)return null;if(s.passo==='seme'){if(!(a.seme>=0&&a.seme<4)||a.seme%1)return null;s.seme=a.seme;s.passo='dico';s.turn=(s.maz+1)%s.np;s.ev={p,t:'seme'};return s}
  if(s.passo==='dico'){if(!(a.dico>=0&&a.dico<=s.giro)||a.dico%1)return null;s.detti[p]=a.dico;s.ev={p,t:'dico'};s.turn=(p+1)%s.np;if(s.detti.every(x=>x!==null)){s.passo='gioca';s.turn=(s.maz+1)%s.np}return s}
  const c=a.c;if(!this.puo(s,p).includes(c))return null;s.hands[p]=s.hands[p].filter(x=>x!==c);s.tav.push({p,c});s.ult=null;s.ev={p,t:'gioca',c};if(mg(c)&&s.tav.filter(x=>mg(x.c)).length===1)s.fs={n:s.n,k:'mago',p};
  if(s.tav.length<s.np){s.turn=(p+1)%s.np;return s}const w=this.vince(s,s.tav).p;s.prese[w]++;s.ult={t:s.tav,w};s.tav=[];s.turn=w;
  if(!s.hands[w].length){s.esito=s.detti.map((d,q)=>d===s.prese[q]?20+10*d:-10*Math.abs(d-s.prese[q]));s.pts=s.pts.map((x,q)=>x+s.esito[q]);s.passo='conta';const k=s.esito.filter(x=>x>0).length;s.fs={n:s.n,k:'magoconta',v:k}}return s},
 ritardo:s=>s.fs?.k==='magoconta'?2100:650,pausa:s=>s.ult?2400:s.passo==='gioca'?1250:1100,
 cpu(s,p){const h=s.hands[p];if(s.passo==='seme')return{seme:[0,1,2,3].map(q=>[h.filter(c=>c<52&&smg(c)===q).reduce((t,c)=>t+4+forza(c),Math.random()),q]).sort((a,b)=>b[0]-a[0])[0][1]};
  if(s.passo==='dico'){const k=4/s.np,lunghi=[0,1,2,3].map(q=>h.filter(c=>c<52&&smg(c)===q).length);const v=h.reduce((t,c)=>t+(mg(c)?.97:gi(c)?0:smg(c)===s.seme?Math.min(.95,.2+Math.pow((forza(c)-1)/13,1.3)*.8)*(s.giro<4?1:.95):Math.pow(forza(c)/14,5)*.72*k*(lunghi[smg(c)]>5?.6:1)),0);return{dico:Math.max(0,Math.min(s.giro,Math.round(v+(Math.random()-.5)*.3)))}}
  const l=this.puo(s,p),vuole=s.detti[p]-s.prese[p],pesa=c=>mg(c)?99:gi(c)?-1:forza(c)+(smg(c)===s.seme?20:0),su=[...l].sort((a,b)=>pesa(a)-pesa(b)),vince=c=>this.vince(s,[...s.tav,{p,c}]).p===p,ultimo=s.tav.length===s.np-1;
  if(vuole>0){const v=su.filter(vince);if(!s.tav.length){const f=vuole>=h.length?su.at(-1):su.filter(c=>c<52&&smg(c)!==s.seme&&forza(c)>12)[0];return{c:f??(rnd(2)?su.at(-1):su[0])}}if(v.length)return{c:ultimo?v[0]:v.at(vuole>=h.length-1?-1:Math.floor(v.length/2))};return{c:su[0]}}
  if(!s.tav.length)return{c:su.find(c=>c>=0)};const no=su.filter(c=>!vince(c));return{c:no.length?no.at(-1):ultimo?su.at(-1):su[0]}}});
}

// ---- Dadi bugiardi: ognuno vede solo i suoi. Gli uno sono jolly e non si chiamano
{
const finita=(s,w,f)=>{closeGame(s,w);s.last=null;s.fs={n:s.n,...f,fin:1}},
 // Probabilita' che almeno k dadi su n escano (1/3 l'uno, contando i jolly)
 almeno=(n,k)=>{if(k<=0)return 1;if(k>n)return 0;let p=0,c=1;for(let i=0;i<=n;i++){if(i)c=c*(n-i+1)/i;if(i>=k)p+=c*Math.pow(1/3,i)*Math.pow(2/3,n-i)}return p};
GAMES.bugia=board({name:'Dadi bugiardi',cat:'dadi',np:[2,3,4,5,6],games:true,to:()=>[1,3],info:'Ognuno nasconde i suoi 5 dadi. Si dice quanti ce ne sono in tutto di un numero, si rilancia e si bluffa. Chi sbaglia perde un dado.',
 start(o){const{z,...s}=base('bugia',o);Object.assign(s,{tot:o.tot||z(),ndadi:Array(o.np).fill(5),giro:0,fs:null});return this.lancia(s)},
 lancia(s){s.giro++;s.d=s.ndadi.map(n=>fill(n,()=>0).map(()=>rnd(6)+1).sort());s.off=null;s.passo='gioca';s.esito=null;s.ev={t:'lancia'};return s},
 tutti:s=>sum(s.ndadi),quanti:(l,v)=>l.filter(x=>x===v||x===1).length,
 dopo(s,p){for(let i=1;i<=s.np;i++){const q=(p+i)%s.np;if(s.ndadi[q])return q}},
 // Si alza il numero di dadi, oppure si tiene quello e si sale di faccia
 vale(s,q,v){return q%1===0&&v%1===0&&q>=1&&q<=this.tutti(s)&&v>=2&&v<=6&&(!s.off||q>s.off.q||q===s.off.q&&v>s.off.v)},
 minimo(s){return!s.off?[1,2]:s.off.v<6?[s.off.q,s.off.v+1]:s.off.q<this.tutti(s)?[s.off.q+1,2]:null},
 who:s=>s.phase==='play'&&s.passo==='gioca'?[s.turn]:[],
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.passo==='conta'){if(a.via!==s.giro)return null;const l=s.esito.perde;s.turn=s.ndadi[l]?l:this.dopo(s,l);return this.lancia(s)}
  if(s.turn!==p)return null;
  if(a.dubito){if(!s.off)return null;const c=s.d.map(l=>this.quanti(l,s.off.v)),n=sum(c),vero=n>=s.off.q,l=vero?p:s.off.p;s.esito={p,q:s.off.p,n,vero,perde:l};s.ndadi[l]--;s.passo='conta';s.ev={p,t:'dubita'};const vivi=s.ndadi.filter(Boolean).length;
   if(vivi===1){finita(s,s.ndadi.findIndex(Boolean),{k:'bugiav',p:s.ndadi.findIndex(Boolean)});return s}s.fs={n:s.n,k:s.ndadi[l]?vero?'cera':'smasch':'senzadadi',p:l,v:n};return s}
  if(!this.vale(s,a.q,a.v))return null;s.off={p,q:a.q,v:a.v};s.ev={p,t:'offre'};s.turn=this.dopo(s,p);return s},
 durata:s=>900+s.esito.n*260,ritardo(s){return s.esito?this.durata(s)+500:300},pausa:s=>s.ev?.t==='lancia'?2300:1900,
 cpu(s,p){const io=s.d[p],U=this.tutti(s)-io.length,pr=(q,v)=>almeno(U,q-this.quanti(io,v)),m=this.minimo(s);
  if(!m)return{dubito:1};const l=[],b=s.off?s.off.q:Math.max(1,Math.round(this.tutti(s)/3));for(let q=Math.max(1,b-(s.off?0:1));q<=b+2;q++)for(let v=2;v<7;v++)if(this.vale(s,q,v))l.push([pr(q,v)-(q-b)*.06+Math.random()*(rnd(5)?.12:.45),q,v]);l.sort((a,b)=>b[0]-a[0]);
  if(s.off&&(!l.length||pr(s.off.q,s.off.v)<Math.min(.5,l[0][0]*.75)&&pr(s.off.q,s.off.v)<.2+Math.random()*.22||pr(s.off.q,s.off.v)===0))return{dubito:1};
  return l.length?{q:l[0][1],v:l[0][2]}:{q:m[0],v:m[1]}}});

// ---- Diecimila: sei dadi, si mettono da parte quelli che valgono e si decide se rischiare
// Punti dei dadi scelti, 0 se anche uno solo non vale niente
const punti10=l=>{if(!l.length)return 0;const n=[0,0,0,0,0,0,0];l.forEach(x=>n[x]++);if(l.length===6){if(n.slice(1).every(x=>x===1))return 1500;if(n.filter(x=>x===2).length===3)return 1500}let t=0;for(let v=1;v<7;v++){const k=n[v];if(k>2)t+=(v===1?1000:v*100)*2**(k-3);else if(k){if(v===1)t+=100*k;else if(v===5)t+=50*k;else return 0}}return t},
 // Posti dei dadi che valgono qualcosa
 buoni10=d=>{if(d.length===6&&punti10(d)===1500)return d.map((_,i)=>i);return d.map((_,i)=>i).filter(i=>d[i]===1||d[i]===5||d.filter(x=>x===d[i]).length>2)};
GAMES.diecimila=board({name:'Diecimila',cat:'dadi',np:[2,3,4,5,6],open:true,to:()=>[10000,5000],toTitle:'A quanti punti?',toLabel:k=>k.toLocaleString('it-IT')+' punti',casaN:'Ingresso a 500',casaSi:true,casa:'I primi punti si segnano solo se ne fai almeno 500 in un turno.',info:'Lanci sei dadi e metti da parte quelli che valgono. Poi scegli: ti fermi e segni, o rilanci e rischi di perdere tutto.',punti:punti10,buoni:buoni10,
 start(o){const{z,...s}=base('diecimila',o);return Object.assign(s,{pts:z(),nostre:!!o.nostre,d:null,presi:[],acc:0,fin:null,giri:0,ev:null,fs:null})},
 minimo:(s,p)=>s.nostre&&!s.pts[p]?500:50,
 cambia(s,p){s.d=null;s.presi=[];s.acc=0;s.turn=(p+1)%s.np;if(s.fin!==null&&s.turn===s.fin){const w=best(s.pts);winOne(s,s.pts);s.last=null;s.fs={n:s.n,k:w<0?'diecipari':'diecifine',p:w<0?null:w,v:Math.max(...s.pts),fin:1}}},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a||!Array.isArray(a.r||a.sto))return null;const s=clone(s0),l=a.r||a.sto;s.n++;s.last=null;s.fs=null;
  if(s.d){if(new Set(l).size!==l.length||l.some(i=>!(i>=0&&i<s.d.length)||i%1))return null;const v=punti10(l.map(i=>s.d[i]));if(!v)return null;s.acc+=v;s.presi.push(...l.map(i=>s.d[i]));if(s.presi.length%6===0)s.presi=[]}else if(l.length||a.sto)return null;
  if(a.sto){if(s.acc<this.minimo(s,p))return null;s.pts[p]+=s.acc;s.ev={p,t:'segna',v:s.acc};if(s.fin===null&&s.pts[p]>=s.to){s.fin=p;s.fs={n:s.n,k:'ultimogiro',p,v:s.pts[p]}}else if(s.acc>=2000)s.fs={n:s.n,k:'colpaccio',p,v:s.acc};this.cambia(s,p);return s}
  const tutti=s.d&&!s.presi.length,k=6-s.presi.length;s.d=fill(k,()=>0).map(()=>rnd(6)+1);s.ev={p,t:'lancia',d:s.d,tutti:!!tutti,presi:[...s.presi]};
  if(!buoni10(s.d).length){s.ev.perso=s.acc;s.fs={n:s.n,k:'bruciato',p,v:s.acc};this.cambia(s,p)}else if(punti10(s.d)===1500&&k===6)s.fs={n:s.n,k:'servito',p};return s},
 ritardo:s=>s.ev?.t==='lancia'?1900:500,pausa:s=>s.d?2500:1500,
 cpu(s,p){if(!s.d)return{r:[]};let l=buoni10(s.d);const T=()=>s.acc+punti10(l.map(i=>s.d[i])),resta=()=>s.d.length-l.length,min=this.minimo(s,p),testa=Math.max(...s.pts.map((x,q)=>q===p?0:x)),serve=s.fin!==null?testa-s.pts[p]+1:0;
  if(!resta())return serve&&T()>=serve&&T()>=min?{sto:l}:{r:l};const soglia=[0,250,300,450,900,2000][resta()],basta=T()>=Math.max(min,serve||soglia);if(basta||s.pts[p]+T()>=s.to&&T()>=min&&!serve)return{sto:l};
  // Se rilancia, meglio tenere solo il dado migliore e averne di piu' in mano
  if(l.length>1&&l.every(i=>s.d.filter(x=>x===s.d[i]).length<3)&&punti10(s.d)!==1500){const u=l.find(i=>s.d[i]===1)??l[0];l=[u]}return{r:l}}});
}
