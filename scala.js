// ---- Giochi con le carte da scala, e Uomo nero con le piacentine. Regole; il disegno e' in scala-viste.js
// Carta: 0-103 due mazzi da 52 (seme*13 + valore-1), 104-107 jolly. Semi: cuori, quadri, fiori, picche
const FS=['cuori','quadri','fiori','picche'],FN=['Asso','2','3','4','5','6','7','8','9','10','Fante','Donna','Re'],
 jol=c=>c>103,fs=c=>Math.floor(c%52/13),fv=c=>c%13+1,fnome=c=>jol(c)?'Jolly':FN[fv(c)-1]+' di '+FS[fs(c)],
 mazzo2=j=>mix([...Array(j?108:104).keys()]),senza=(a,b)=>a.filter(x=>!b.includes(x)),unici=a=>new Set(a).size===a.length;
// ---- Combinazioni. o: {pin: il 2 fa da jolly, max: scala piu' lunga, semi: nei gruppi semi tutti diversi}
// Risultato: {t:'scala'|'gruppo', c: carte in ordine, pos: posto di ognuna (1-14 nelle scale, valore nei gruppi), w: indice della matta o -1}
function gruppo(cs,o){const mat=cs.filter(c=>jol(c)||o.pin&&fv(c)===2),nat=senza(cs,mat);
 if(cs.length<3||mat.length>1||nat.length<2||nat.some(c=>fv(c)!==fv(nat[0])))return null;
 if(o.semi&&(cs.length>4||!unici(nat.map(fs))))return null;
 const c=[...nat].sort((a,b)=>fs(a)-fs(b)).concat(mat);return{t:'gruppo',c,pos:c.map(()=>fv(nat[0])),w:mat.length?c.length-1:-1}}
function scala(cs,o){if(cs.length<3||cs.length>(o.max||14))return null;const js=cs.filter(jol);if(js.length>1)return null;
 // Chi fa da matta: il jolly, oppure nessuno, oppure un 2 se si gioca con le pinelle
 const chi=js.length?js:[null,...(o.pin?cs.filter(c=>fv(c)===2):[])];
 for(const m of chi){const n=cs.filter(c=>c!==m);if(n.length<2||n.some(c=>fs(c)!==fs(n[0])))continue;const as=n.filter(c=>fv(c)===1),al=n.filter(c=>fv(c)>1),v=al.map(fv);if(as.length>2||!al.length||!unici(v))continue;
  const modi=as.length===2?[[1,14]]:as.length?[[1],[14]]:[[]];
  for(const a of modi){const p=al.map(c=>[fv(c),c]).concat(as.map((c,i)=>[a[i],c])).sort((x,y)=>x[0]-y[0]),lo=p[0][0],hi=p.at(-1)[0],buchi=hi-lo+1-p.length;
   if(m===null){if(buchi)continue}
   else if(buchi>1)continue;
   else if(buchi===1){let k=lo;while(p[k-lo][0]===k)k++;p.splice(k-lo,0,[k,m])}
   else if(hi<14)p.push([hi+1,m]);else if(lo>1)p.unshift([lo-1,m]);else continue;
   return{t:'scala',c:p.map(x=>x[1]),pos:p.map(x=>x[0]),w:m===null?-1:p.findIndex(x=>x[1]===m)}}}
 return null}
const combina=(cs,o)=>unici(cs)?gruppo(cs,o)||scala(cs,o):null;
// Attacca le carte cs al gioco g. Con o.fissa il jolly sta dov'e' e si puo' prendere mettendo la carta che sostituisce
function attacca(g,cs,o){if(!cs.length)return null;if(!o.fissa){const n=combina([...g.c,...cs],o);return n&&n.t===g.t?{g:n,presi:[]}:null}
 let c=[...g.c],pos=[...g.pos],w=g.w,resto=[...cs];const presi=[];
 while(resto.length){let ok=false;for(const x of[...resto].sort((a,b)=>jol(a)-jol(b))){
   if(g.t==='gruppo'){const sm=c.filter(y=>!jol(y)).map(fs);if(jol(x)){if(w>=0||c.length>3)continue;w=c.length;c.push(x);pos.push(pos[0])}
    else{if(fv(x)!==pos[0]||sm.includes(fs(x)))continue;if(c.length>3){if(w<0)continue;presi.push(c[w]);c.splice(w,1,x);w=-1}else{c.push(x);pos.push(pos[0])}}}
   else{const s=fs(c.find(y=>!jol(y))),lo=pos[0],hi=pos.at(-1);
    if(jol(x)){if(w>=0)continue;if(hi<14){c.push(x);pos.push(hi+1);w=c.length-1}else if(lo>1){c.unshift(x);pos.unshift(lo-1);w=0}else continue}
    else{if(fs(x)!==s)continue;const v=fv(x),e=w>=0&&(pos[w]===v||v===1&&pos[w]===14);if(e){presi.push(c[w]);c[w]=x;w=-1}
     else if(v===hi+1||v===1&&hi===13){c.push(x);pos.push(hi+1)}else if(v===lo-1){c.unshift(x);pos.unshift(v);if(w>=0)w++}else continue}}
   resto=resto.filter(y=>y!==x);ok=true;break}
  if(!ok)return null}
 return{g:{...g,c,pos,w},presi}}
// Punti di una carta al suo posto, per l'apertura
const pValore=(g,i)=>g.t==='gruppo'?(g.pos[i]===1?11:Math.min(10,g.pos[i])):g.pos[i]===14?11:Math.min(10,g.pos[i]),
 valeGioco=g=>sum(g.c.map((_,i)=>pValore(g,i)));
// Tutte le combinazioni possibili con le carte in mano, per il computer e per i suggerimenti
function possibili(h,o){const r=[],visti=new Set(),mat=h.filter(c=>jol(c)||o.pin&&fv(c)===2),m=mat.find(jol)??mat[0],nat=h.filter(c=>!jol(c)),
  add=cs=>{const g=combina(cs,o);if(!g)return;const k=[...cs].sort((a,b)=>a-b).join();if(!visti.has(k)){visti.add(k);r.push(g)}};
 for(let v=1;v<14;v++){if(o.pin&&v===2)continue;let g=nat.filter(c=>fv(c)===v);if(o.semi)g=g.filter((c,i)=>g.findIndex(x=>fs(x)===fs(c))===i);
  if(g.length>2){add(g);if(o.semi&&g.length===4)for(const x of g)add(senza(g,[x]))}
  if(m!==undefined&&g.length>1){add([...g.slice(0,o.semi?3:9),m]);if(g.length>2)for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)add([g[i],g[j],m])}}
 for(let s=0;s<4;s++){const a=Array(15).fill(null);for(const c of nat)if(fs(c)===s){a[fv(c)]=c;if(fv(c)===1)a[14]=c}
  for(let i=1;i<13;i++)for(let j=i+2;j<15&&j-i<(o.max||14);j++){const t=a.slice(i,j+1),b=t.filter(x=>x===null).length;if(b>1)break;if(!unici(t.filter(x=>x!==null)))continue;if(!b)add(t);else if(m!==undefined&&!t.includes(m))add(t.map(x=>x??m))}
  if(m!==undefined)for(let i=1;i<14;i++)if(a[i]!==null&&a[i+1]!==null&&a[i]!==m&&a[i+1]!==m)add([a[i],a[i+1],m])}
 return r}
// Insieme di combinazioni senza carte in comune che vale di piu'. peso: punti di una combinazione
function migliori(h,o,peso){const l=possibili(h,o).map(g=>[peso(g),g]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,60);let best=[0,[]],giri=0;
 const va=(i,usate,p,sc)=>{if(p>best[0])best=[p,sc];if(giri++>4000)return;for(let k=i;k<l.length;k++){const g=l[k][1];if(!g.c.some(c=>usate.has(c)))va(k+1,new Set([...usate,...g.c]),p+l[k][0],[...sc,g])}};
 va(0,new Set(),0,[]);return best[1]}
// Quanto una carta puo' ancora servire: vicine dello stesso seme e carte dello stesso valore
const utile=(h,c,o={})=>jol(c)||o.pin&&fv(c)===2?99:sum(h.filter(x=>x!==c&&!jol(x)).map(x=>{if(fv(x)===fv(c))return o.semi&&fs(x)===fs(c)?0:2;if(fs(x)!==fs(c))return 0;const a=fv(c)===1&&fv(x)>10?14:fv(c),b=fv(x)===1&&fv(c)>10?14:fv(x),d=Math.abs(a-b);return d===1?2:d===2?1:0}));
const tieniUna=(h,cs)=>h.length-cs.length>0;

// ---- Scala 40 e Ramino: si apre, si attacca, si chiude con uno scarto. I punti restano a chi ha le carte in mano
const PEN=c=>jol(c)?25:fv(c)===1?11:Math.min(10,fv(c));
const eliminazione=(g,x)=>GAMES[g]=board({cat:'scala',hand:true,np:[2,3,4,5,6],o:{max:14,semi:true,fissa:true},toTitle:'A quanti punti si esce?',toLabel:k=>'fuori a '+k+' punti',won:(s,p)=>!!s.win?.[p],...x,
 start(o){const{z,...s}=base(g,o);s.tot=o.tot||z();s.vivi=s.tot.map(t=>t<s.to);while(!s.vivi[s.first])s.first=(s.first+1)%s.np;s.turn=s.first;const d=mazzo2(true);
  return Object.assign(s,{hands:s.vivi.map(v=>v?d.splice(0,this.carte):[]),scarti:[d.pop()],deck:d,giochi:[],passo:'pesca',aperto:s.vivi.map(()=>0),giro:0,preso:null,ev:null,pts:z(),win:null,fs:null})},
 // Il jolly si scarta solo per chiudere (o se non si ha altro), e chi lo trova scartato non lo raccoglie
 puo:(h,c,s)=>h.length<2||c!==s.preso&&(!jol(c)||h.every(x=>jol(x)||x===s.preso)),
 dopo:(s,p)=>{let q=p;do q=(q+1)%s.np;while(!s.vivi[q]);return q},
 pesca(s){if(!s.deck.length){s.deck=mix(s.scarti.splice(0,s.scarti.length-1))}return s.deck.pop()},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0),h=s.hands[p];s.n++;s.last=null;s.fs=null;
  if(s.passo==='pesca'){if(a.pesca){// Mazzo finito per la terza volta: non chiude piu' nessuno, si contano le carte
    if(!s.deck.length){s.rim=(s.rim||0)+1;if(s.rim>2)return this.chiude(s,-1)}const c=this.pesca(s);if(c===undefined)return this.chiude(s,-1);h.push(c);s.preso=null;s.nuova=c;s.ev={p,t:'pesca'}}
   else if(a.scarti&&s.scarti.length&&!jol(s.scarti.at(-1))){const c=s.scarti.pop();h.push(c);s.preso=c;s.nuova=c;s.ev={p,t:'raccoglie',c}}else return null;s.passo='gioca';return s}
  if(a.cala){const l=a.cala,tutte=l.flat();if(!l.length||!unici(tutte)||tutte.some(c=>!h.includes(c))||!tieniUna(h,tutte))return null;const gs=l.map(c=>combina(c,this.o));if(gs.some(g=>!g))return null;
   const v=sum(gs.map(valeGioco)),prima=!s.aperto[p];if(prima&&v<this.apre)return null;
   s.hands[p]=senza(h,tutte);s.giochi.push(...gs.map(g=>({...g,p})));if(prima){s.aperto[p]=s.n;s.inUna=this.apre||s.giro>=0?p:null;if(this.apre)s.fs={n:s.n,k:'apertura',p,v}}s.ev={p,t:'cala',v,k:gs.length};return s}
  if(a.attacca){const{g:i,c}=a.attacca,g=s.giochi[i];if(!s.aperto[p]||!g||!c?.length||c.some(x=>!h.includes(x))||!tieniUna(h,c))return null;const r=attacca(g,c,this.o);if(!r)return null;
   s.giochi[i]=r.g;s.hands[p]=[...senza(h,c),...r.presi];s.ev={p,t:r.presi.length?'jolly':'attacca',k:c.length};return s}
  if(a.scarta!=null){const c=a.scarta;if(!h.includes(c)||!this.puo(h,c,s))return null;s.hands[p]=senza(h,[c]);s.scarti.push(c);s.ev={p,t:'scarta',c};s.preso=s.nuova=null;
   if(!s.hands[p].length)return this.chiude(s,p);s.inUna=null;s.turn=this.dopo(s,p);s.passo='pesca';if(s.turn===s.first&&++s.giro>99)return this.chiude(s,-1);return s}
  return null},
 // inUna: ha calato tutto in un turno solo, i punti degli altri valgono doppio
 chiude(s,p){const x=p>=0&&s.inUna===p?2:1;s.pts=s.hands.map(h=>sum(h.map(PEN))*x);s.tot=s.tot.map((t,i)=>t+s.pts[i]);s.chi=p;s.doppio=x>1;s.phase='hand';s.fs=p<0?{n:s.n,k:'finito',fin:1}:{n:s.n,k:x>1?'inmano':'chiude',p,fin:1};s.ev={p,t:p<0?'finito':'chiude'};
  if(s.tot.filter((t,i)=>s.vivi[i]&&t<s.to).length<2){const l=s.vivi.map((v,i)=>v?i:-1).filter(i=>i>=0),w=p>=0?p:l.reduce((b,i)=>s.tot[i]<s.tot[b]?i:b);s.w=w;s.win=s.names.map((_,i)=>i===w);winOne(s,s.win.map(Number));s.w=w}else s.w=p;return s},
 cpu(s,p){const h=s.hands[p],o=this.o,ap=s.aperto[p];
  if(s.passo==='pesca'){const c=s.scarti.at(-1);if(c===undefined)return{pesca:1};const pes=g=>valeGioco(g)+1,con=migliori([...h,c],o,pes),sz=migliori(h,o,pes),v=l=>sum(l.map(valeGioco));
   if(jol(c))return{pesca:1};if(h.length>2&&con.some(g=>g.c.includes(c))&&v(con)>v(sz)&&(ap||v(con)>=(this.apre||0)*.6)||ap&&s.giochi.some(g=>attacca(g,[c],o)))return{scarti:1};return{pesca:1}}
  let l=migliori(h,o,valeGioco);while(l.length&&!tieniUna(h,l.flatMap(g=>g.c))){const g=l.at(-1),i=g.c.findIndex((c,i)=>(i===0||i===g.c.length-1)&&combina(senza(g.c,[c]),o));if(i<0)l=l.slice(0,-1);else l=[...l.slice(0,-1),combina(senza(g.c,[g.c[i]]),o)]}
  if(l.length&&(ap||sum(l.map(valeGioco))>=(this.apre||0)))return{cala:l.map(g=>g.c)};
  if(ap&&h.length>1)for(let i=0;i<s.giochi.length;i++)for(const c of h)if(!(jol(c)&&h.length>3)&&attacca(s.giochi[i],[c],o))return{attacca:{g:i,c:[c]}};
  const ok=h.filter(c=>this.puo(h,c,s)),w=c=>utile(h,c,o)*4-PEN(c)*(ap?1:.35)+rnd(10)/9;return{scarta:ok.reduce((b,c)=>w(c)<w(b)?c:b)}}});
eliminazione('scala40',{name:'Scala 40',carte:13,apre:40,to:()=>[101,201],info:'Tris e scale: per aprire servono almeno 40 punti. Chi resta con le carte in mano le paga, e a 101 o 201 punti è fuori.'});
eliminazione('ramino',{name:'Ramino',carte:10,apre:0,to:()=>[101,201],info:'Come Scala 40 ma più svelto: 10 carte e si cala quando si vuole, senza punti minimi.'});

// ---- Burraco e Pinnacola: due squadre (o due giocatori), giochi della propria parte, il 2 fa da matta
const BP=c=>jol(c)?30:fv(c)===2?20:fv(c)===1?15:fv(c)>7?10:5,PP=c=>jol(c)?25:fv(c)===2?20:fv(c)===1?15:fv(c)>6?10:5,
 matta=c=>jol(c)||fv(c)===2,
 // Tipo di burraco: pulito, semipulito (sette carte vere di fila accanto alla matta) o sporco
 tipoB=g=>g.c.length<7?null:g.w<0?'pulito':(g.t==='gruppo'?g.c.length-1:Math.max(g.w,g.c.length-1-g.w))>=7?'semipulito':'sporco',
 PB={pulito:200,semipulito:150,sporco:100};
const coppie=(g,x)=>GAMES[g]=board({cat:'scala',hand:true,solo:false,np:[2,4],...x,
 start(o){const{z,...s}=base(g,o),d=mazzo2(true);return Object.assign(s,{tot:o.tot||z(),hands:fill(s.np,()=>d.splice(0,this.carte)),pozzetti:this.pozzo?[d.splice(0,11),d.splice(0,11)]:[],preso:z(),scarti:[d.pop()],deck:d,giochi:[],passo:'pesca',vieta:null,obbligo:null,nuova:null,ev:null,pts:z(),sum:null,fs:null})},
 fatto:(s,k)=>s.giochi.some(x=>x.k===k&&x.c.length>6),
 // Dopo aver calato: si puo' restare senza carte solo se c'e' ancora il pozzetto da prendere
 resta(s,p,h){const k=side(s,p);if(!this.pozzo)return h.length>0;if(!s.preso[k])return true;return h.length>1||h.length===1&&this.fatto(s,k)&&!matta(h[0])},
 pozzetto(s,p,volo){const k=side(s,p);if(!this.pozzo||s.hands[p].length||s.preso[k])return false;s.hands[p]=s.pozzetti.pop();s.preso[k]=1;s.fs=s.fs||{n:s.n,k:'pozzetto',p,v:volo};return true},
 festa(s,p,prima,g){if(this.pozzo){const t=tipoB(g);if(t&&prima<7)s.fs={n:s.n,k:'burraco',p,v:t}}else if(g.c.length===14&&prima<14)s.fs={n:s.n,k:'pinnacola',p}},
 // Pinnacola: raccogliendo dalla fila la carta piu' in fondo va usata subito
 usabile(s,p,i){const c=s.scarti[i],h=[...s.hands[p],...s.scarti.slice(i)],k=side(s,p);return h.length>1&&s.giochi.some(x=>x.k===k&&attacca(x,[c],this.o))||h.length>3&&possibili(h,this.o).some(x=>x.c.includes(c)&&x.c.length<h.length)},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0),h=s.hands[p],k=side(s,p);s.n++;s.last=null;s.fs=null;
  if(s.passo==='pesca'){if(a.pesca){const c=s.deck.pop();if(c===undefined)return null;h.push(c);s.nuova=[c];s.fermo=0;s.ev={p,t:'pesca'}}
   else if(a.scarti!=null&&s.scarti.length){const i=this.pozzo?0:a.scarti;if(!(i>=0&&i<s.scarti.length)||!this.pozzo&&!this.usabile(s,p,i))return null;const c=s.scarti.splice(i);if(this.pozzo)s.vieta=c.length===1?c[0]:null;else s.obbligo=c[0];h.push(...c);s.nuova=c;s.ev={p,t:'raccoglie',c:c.at(-1),k:c.length}}
   else return null;s.passo='gioca';return s}
  if(a.cala){const c=a.cala[0];if(a.cala.length!==1||c.some(x=>!h.includes(x))||s.obbligo!==null&&!c.includes(s.obbligo))return null;const x=combina(c,this.o);if(!x)return null;s.hands[p]=senza(h,c);s.giochi.push({...x,k,p});if(!this.resta(s,p,s.hands[p]))return null;s.obbligo=null;s.ev={p,t:'cala',k:1};this.festa(s,p,0,x);this.pozzetto(s,p,true);return s}
  if(a.attacca){const{g:i,c}=a.attacca,x=s.giochi[i];if(!x||x.k!==k||!c?.length||c.some(y=>!h.includes(y))||s.obbligo!==null&&!c.includes(s.obbligo))return null;const r=attacca(x,c,this.o);if(!r)return null;s.giochi[i]={...x,...r.g};s.hands[p]=senza(h,c);if(!this.resta(s,p,s.hands[p]))return null;s.obbligo=null;s.ev={p,t:'attacca',k:c.length};this.festa(s,p,x.c.length,s.giochi[i]);this.pozzetto(s,p,true);return s}
  if(a.scarta!=null){const c=a.scarta;if(!h.includes(c)||s.obbligo!==null||h.length>1&&c===s.vieta)return null;s.hands[p]=senza(h,[c]);
   const fine=!s.hands[p].length&&(!this.pozzo||s.preso[k]);if(fine&&this.pozzo&&(matta(c)||!this.fatto(s,k)))return null;
   s.scarti.push(c);s.vieta=null;s.nuova=null;s.ev={p,t:'scarta',c};if(fine)return this.conta(s,p);this.pozzetto(s,p,false);s.fermo=(s.fermo||0)+1;
   if(s.fermo>60||s.deck.length<=(this.pozzo?2:0))return this.conta(s,-1);s.turn=(p+1)%s.np;s.passo='pesca';return s}
  return null},
 conta(s,p){const z=()=>fill(sides(s),()=>0),car=z(),ma=z(),bo=z(),ch=z(),po=z();if(p>=0)ch[side(s,p)]=100;
  for(const x of s.giochi){const v=sum(x.c.map(this.val));if(this.pozzo){car[x.k]+=v;bo[x.k]+=PB[tipoB(x)]||0}else{const pin=x.t==='scala'&&x.c.length===14,puro=x.w<0;car[x.k]+=v*(x.t==='scala'&&puro&&x.c.length>5?2:1);bo[x.k]+=pin?puro?1500:500:0}}
  s.hands.forEach((h,q)=>{ma[side(s,q)]-=sum(h.map(this.val))});if(this.pozzo)s.preso.forEach((v,k)=>{if(!v)po[k]=-100});
  s.sum=[['Carte calate',car],[this.pozzo?'Burrachi':'Pinnacole',bo],['Chiusura',ch],...(this.pozzo?[['Pozzetto non preso',po]]:[]),['Carte in mano',ma]];s.pts=z().map((_,k)=>car[k]+ma[k]+bo[k]+ch[k]+po[k]);
  s.fs=p>=0?{n:s.n,k:'chiude',p,fin:1}:{n:s.n,k:'finito',fin:1};s.ev={p,t:'chiude'};closeHand(s,s.pts,s.to);return s},
 cpu(s,p){const h=s.hands[p],o=this.o,k=side(s,p),mie=s.giochi.map((x,i)=>[x,i]).filter(x=>x[0].k===k),pes=g=>g.w>=0?(g.c.length>4?2:0):g.c.length*(g.t==='scala'?1.3:1),prova=a=>this.play(s,p,a)?a:null;
  if(s.passo==='pesca'){if(!s.scarti.length)return{pesca:1};if(this.pozzo){const t=s.scarti,tutte=[...h,...t],serve=t.some(c=>mie.some(([x])=>attacca(x,[c],o)))||possibili(tutte,o).some(g=>g.w<0&&g.c.some(c=>t.includes(c)));return serve||t.length>5||t.length>1&&t.some(matta)?{scarti:0}:{pesca:1}}
   for(let i=s.scarti.length-1;i>=0&&i>s.scarti.length-6;i--)if(this.usabile(s,p,i)&&prova({scarti:i})){const c=s.scarti[i],u=mie.some(([x])=>attacca(x,[c],o))||possibili([...h,...s.scarti.slice(i)],o).some(g=>g.c.includes(c)&&pes(g)>0);if(u)return{scarti:i}}return{pesca:1}}
  const ob=s.obbligo,val=l=>l.map(prova).find(Boolean);let a;
  if(ob!==null){a=val([...mie.map(([,i])=>({attacca:{g:i,c:[ob]}})),...possibili(h,o).filter(g=>g.c.includes(ob)).sort((x,y)=>pes(y)-pes(x)).map(g=>({cala:[g.c]}))]);if(a)return a}
  a=val(migliori(h.filter(c=>!jol(c)),o,g=>g.w<0?pes(g):0).map(g=>({cala:[g.c]})));if(a)return a;
  for(const c of h)if(!matta(c)&&(a=val(mie.map(([,i])=>({attacca:{g:i,c:[c]}})))))return a;
  // Le matte si usano per arrivare a sette carte, o quando restano poche carte in mano
  for(const c of h)if(matta(c)&&(a=val(mie.filter(([x])=>x.w<0&&(x.c.length===6||h.length<5||h.filter(matta).length>3||fv(c)===2&&!jol(c)&&x.t==='scala'&&attacca(x,[c],o)?.g.w<0)).map(([,i])=>({attacca:{g:i,c:[c]}})))))return a;
  if(h.length<6||!mie.length&&h.length>8){a=val(possibili(h,o).filter(g=>g.w>=0).sort((x,y)=>y.c.length-x.c.length).map(g=>({cala:[g.c]})));if(a)return a}
  const w=c=>utile(h,c,o)*3+this.val(c)*.1+(s.giochi.some(x=>x.k!==k&&attacca(x,[c],o))?5:0)+rnd(10)/9;for(const c of[...h].map(c=>[w(c),c]).sort((x,y)=>x[0]-y[0]))if(prova({scarta:c[1]}))return{scarta:c[1]};return{scarta:h[0]}}});
coppie('burraco',{name:'Burraco',carte:11,pozzo:true,o:{pin:true,max:13},val:BP,to:()=>[1005,505,2005],info:'Servono sette carte per fare burraco. Si prende il pozzetto e si chiude, uno contro uno o a coppie.'});
coppie('pinnacola',{name:'Pinnacola',carte:13,pozzo:false,o:{pin:true,max:14,semi:true},val:PP,to:()=>[1500,1000,3000],info:'Scale e tris con pinelle e jolly. La scala intera dall\'asso all\'asso è la pinnacola, e vale una fortuna.'});

// ---- Machiavelli: il tavolo e' di tutti e si puo' smontare. Si manda il tavolo intero come lo si vuole lasciare
const SM={semi:true,max:14};
GAMES.machiavelli=board({name:'Machiavelli',cat:'scala',hand:true,np:[2,3,4,5,6],games:true,to:()=>[1,3,5],o:SM,info:'Il tavolo è di tutti: smonta e rimonta le combinazioni per far entrare le tue carte. Vince chi finisce per primo.',
 start(o){const{z,...s}=base('machiavelli',o),d=mazzo2(false);return Object.assign(s,{tot:o.tot||z(),hands:fill(s.np,()=>d.splice(0,13)),deck:d,giochi:[],fermi:0,ev:null,fs:null})},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0),h=s.hands[p];s.n++;s.last=null;s.fs=null;
  if(a.pesca){const c=s.deck.pop();s.ev={p,t:c===undefined?'passa':'pesca'};if(c===undefined){if(++s.fermi>=s.np){const m=Math.min(...s.hands.map(x=>x.length)),w=s.hands.filter(x=>x.length===m).length>1?-1:s.hands.findIndex(x=>x.length===m);s.fs={n:s.n,k:'finito',fin:1};closeGame(s,w);s.last=null;return s}}else{h.push(c);s.nuova=[c];s.fermi=0}s.turn=(p+1)%s.np;return s}
  if(a.tavolo){const t=a.tavolo.filter(x=>x.length),tutte=t.flat(),prima=s.giochi.flatMap(x=>x.c),mie=senza(tutte,prima);if(!unici(tutte)||!mie.length||prima.some(c=>!tutte.includes(c))||mie.some(c=>!h.includes(c)))return null;
   const gs=t.map(c=>combina(c,this.o));if(gs.some(x=>!x))return null;s.giochi=gs;s.hands[p]=senza(h,mie);s.fermi=0;s.nuova=null;s.ev={p,t:'mette',k:mie.length,c:mie};
   if(!s.hands[p].length){s.fs={n:s.n,k:'chiude',p,fin:1};closeGame(s,p);s.last=null;return s}
   s.turn=(p+1)%s.np;return s}
  return null},
 // Cala quello che ha, attacca, e prende in prestito le carte che avanzano alle estremita'
 cpu(s,p){let h=[...s.hands[p]],t=s.giochi.map(x=>x.c),messe=0;const v=l=>combina(l,SM);
  for(let giro=0;giro<30;giro++){let ok=false;for(const g of migliori(h,SM,g=>g.c.length)){t.push(g.c);h=senza(h,g.c);messe+=g.c.length;ok=true}
   if(!ok)for(const c of h){const i=t.findIndex(x=>v([...x,c]));if(i>=0){t[i]=v([...t[i],c]).c;h=senza(h,[c]);messe++;ok=true;break}}
   if(!ok)prestito:for(let i=0;i<t.length;i++)if(t[i].length>3)for(const x of v(t[i]).t==='gruppo'?t[i]:[t[i][0],t[i].at(-1)]){const g=possibili([...h,x],SM).filter(y=>y.c.includes(x)).sort((a,b)=>b.c.length-a.c.length)[0];if(g&&v(senza(t[i],[x]))){t[i]=v(senza(t[i],[x])).c;t.push(g.c);messe+=g.c.length-1;h=senza(h,g.c);ok=true;break prestito}}
   if(!ok)break}
  return messe?{tavolo:t}:{pesca:1}}});

// ---- Poker Texas Hold'em, a eliminazione, con fiches finte
const PK=['Carta alta','Coppia','Doppia coppia','Tris','Scala','Colore','Full','Poker','Scala colore'];
// Le migliori 5 su 7: numero confrontabile [combinazione, carte...]
function mano5(cs){const v=cs.map(c=>fv(c)===1?14:fv(c)),n={};v.forEach(x=>n[x]=(n[x]||0)+1);const g=Object.entries(n).map(([a,b])=>[b,+a]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]),
  fila=l=>{const u=new Set(l);if(u.has(14))u.add(1);for(let h=14;h>4;h--)if([0,1,2,3,4].every(i=>u.has(h-i)))return h;return 0},
  se=[0,1,2,3].find(s=>cs.filter(c=>fs(c)===s).length>4),col=se===undefined?null:cs.map((c,i)=>fs(c)===se?v[i]:0).filter(Boolean).sort((a,b)=>b-a),alte=(no,k)=>[...new Set(v)].filter(x=>!no.includes(x)).sort((a,b)=>b-a).slice(0,k);
 if(col&&fila(col))return[8,fila(col)];if(g[0][0]>3)return[7,g[0][1],...alte([g[0][1]],1)];if(g[0][0]===3&&g[1]?.[0]>1)return[6,g[0][1],g[1][1]];if(col)return[5,...col.slice(0,5)];const f=fila(v);if(f)return[4,f];
 if(g[0][0]===3)return[3,g[0][1],...alte([g[0][1]],2)];if(g[0][0]===2&&g[1]?.[0]===2)return[2,g[0][1],g[1][1],...alte([g[0][1],g[1][1]],1)];if(g[0][0]===2)return[1,g[0][1],...alte([g[0][1]],3)];return[0,...alte([],5)]}
const meglio=(a,b)=>{for(let i=0;i<6;i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
const fiches=k=>k.toLocaleString('it-IT');
GAMES.poker=board({name:'Poker',cat:'scala',mostra:['scala','casino'],np:[2,3,4,5,6,7,8],to:()=>[1000,500,2000],toTitle:'Quante fiches a testa?',toLabel:k=>k+' fiches a testa',won:(s,p)=>!!s.win?.[p],info:'Texas Hold\'em con fiches finte: due carte in mano, cinque in tavola. Vince chi resta con tutte le fiches.',
 who:s=>s.phase==='play'&&s.passo!=='scoperte'?[s.turn]:[],
 start(o){const{z,...s}=base('poker',o);Object.assign(s,{pts:fill(s.np,()=>s.to),giro:0,win:null,maz:(s.first+s.np-1)%s.np});this.dai(s);return s},
 segue:(s,p,f)=>{for(let i=1;i<=s.np;i++){const q=(p+i)%s.np;if(f(q))return q}return-1},
 dai(s){const d=mix([...Array(52).keys()]),v=q=>s.pts[q]>0;s.giro++;s.maz=this.segue(s,s.maz,v);s.carte=s.pts.map(x=>x>0?d.splice(0,2):null);s.via=s.pts.map(x=>x<=0);s.messo=s.pts.map(()=>0);s.punt=s.pts.map(()=>0);s.fatto=s.pts.map(()=>false);s.dice=s.pts.map(()=>'');s.tav=[];s.deck=d;s.passo='pre';s.esito=null;s.nuove=0;
  const u=Math.max(10,Math.round(s.to/100))*2**Math.min(6,Math.floor((s.giro-1)/6));s.buio=u;const due=s.pts.filter(x=>x>0).length===2,a=due?s.maz:this.segue(s,s.maz,v),b=this.segue(s,a,v);this.mette(s,a,u/2);this.mette(s,b,u);s.dice[a]='piccolo buio';s.dice[b]='grande buio';s.min=u;s.turn=b;s.ev={t:'dai'};this.avanti(s)},
 mette(s,p,k){k=Math.min(k,s.pts[p]);s.pts[p]-=k;s.punt[p]+=k;s.messo[p]+=k},
 // Prossimo a parlare, o carte nuove in tavola, o fine della mano
 avanti(s){const max=Math.max(...s.punt),in0=s.via.map((x,i)=>x?-1:i).filter(i=>i>=0);if(in0.length===1)return this.fine(s);
  const q=this.segue(s,s.turn,i=>!s.via[i]&&s.pts[i]>0&&(!s.fatto[i]||s.punt[i]<max)),puo=in0.filter(i=>s.pts[i]>0);
  if(q>=0&&(puo.length>1||s.punt[q]<max)){s.turn=q;return}
  s.punt=s.punt.map(()=>0);s.fatto=s.fatto.map(()=>false);s.min=s.buio;
  if(s.tav.length===5)return this.fine(s);
  const k=s.tav.length?1:3;s.tav.push(...s.deck.splice(0,k));s.nuove=k;s.passo=['','','','flop','turn','river'][s.tav.length];s.dice=s.dice.map((x,i)=>s.via[i]?x:s.pts[i]?'':'tutto!');s.turn=s.maz;return this.avanti(s)},
 fine(s){const vivi=s.via.map((x,i)=>x?-1:i).filter(i=>i>=0),vin=s.pts.map(()=>0),m=vivi.length>1?s.carte.map((c,i)=>s.via[i]?null:mano5([...c,...s.tav])):null;let resti=[...s.messo];
  while(resti.some(x=>x>0)){const q=Math.min(...resti.filter(x=>x>0)),chi=resti.map((x,i)=>x>0?i:-1).filter(i=>i>=0),ok=chi.filter(i=>!s.via[i]);const piatto=q*chi.length;resti=resti.map(x=>Math.max(0,x-q));if(!ok.length){vin[vivi[0]]+=piatto;continue}
   const w=m?ok.filter(i=>ok.every(j=>meglio(m[i],m[j])>=0)):ok,parte=Math.floor(piatto/w.length);w.forEach((i,j)=>vin[i]+=parte+(j<piatto-parte*w.length?1:0))}
  // Chi ha messo piu' degli altri riprende la differenza: non e' una vincita
  const top=[...s.messo].sort((a,b)=>b-a)[1]||0;s.esito={m,vin,netto:vin.map((x,i)=>x-Math.max(0,s.messo[i]-top))};vin.forEach((x,i)=>s.pts[i]+=x);s.passo='scoperte';const best=s.esito.netto.indexOf(Math.max(...s.esito.netto));s.ev={t:'vince',p:best};
  if(m&&m[best])s.fs={n:s.n,k:'mano',p:best,v:PK[m[best][0]]+(m[best][0]===8&&m[best][1]===14?' reale':'')}},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.nuove=0;
  if(a.via){if(s.passo!=='scoperte'||a.via!==s.giro)return null;if(s.pts.filter(x=>x>0).length===1){s.win=s.pts.map(x=>x>0);winOne(s,s.pts);return s}this.dai(s);return s}
  if(s.passo==='scoperte'||s.turn!==p)return null;const max=Math.max(...s.punt),da=max-s.punt[p];
  if(a.lascia){s.via[p]=true;s.dice[p]='lascia';s.ev={t:'lascia',p}}
  else if(a.vedi){this.mette(s,p,da);s.dice[p]=s.pts[p]?da?'vede':'passa':'tutto!';s.ev={t:da?'vede':'passa',p,k:da}}
  else if(a.punta!=null){const tot=s.punt[p]+s.pts[p],k=Math.min(Math.floor(a.punta),tot);if(!this.alza(s,p)||!(k>max)||k<max+s.min&&k<tot)return null;s.min=Math.max(s.min,k-max);this.mette(s,p,k-s.punt[p]);s.fatto=s.fatto.map(()=>false);s.dice[p]=s.pts[p]?'punta '+fiches(k):'tutto!';s.ev={t:s.pts[p]?'punta':'tutto',p,k};if(!s.pts[p])s.fs={n:s.n,k:'tutto',p}}
  else return null;s.fatto[p]=true;this.avanti(s);if(s.passo==='scoperte'&&s.fs?.k!=='mano')s.fs=null;return s},
 // Si puo' puntare solo se si hanno abbastanza fiches e qualcuno puo' ancora rispondere
 alza:(s,p)=>s.punt[p]+s.pts[p]>Math.max(...s.punt)&&s.pts.some((x,i)=>i!==p&&x>0&&!s.via[i]),
 cpu(s,p){const max=Math.max(...s.punt),da=Math.min(max-s.punt[p],s.pts[p]),piatto=sum(s.messo),alt=s.via.filter((x,i)=>!x&&i!==p).length,noti=[...s.carte[p],...s.tav],resto=senza([...Array(52).keys()],noti);let v=0;const N=120;
  for(let i=0;i<N;i++){const d=resto.slice(),es=()=>d.splice(rnd(d.length),1)[0],t=[...s.tav];while(t.length<5)t.push(es());const io=mano5([...s.carte[p],...t]);let r=1;for(let j=0;j<alt&&r;j++){const x=meglio(io,mano5([es(),es(),...t]));if(x<0)r=0;else if(!x)r=Math.min(r,.5)}v+=r}
  const e=v/N,giusto=1/(alt+1),k=rnd(100)/100,alza=f=>!this.alza(s,p)?{vedi:1}:({punta:Math.max(max+s.min,Math.round((max+(piatto+da)*f)/s.buio)*s.buio)});
  if(e>giusto*1.7+.05&&k<.75)return alza(e>.8?1:.6);if(!da){return e>giusto*1.3&&k<.45||k<.06?alza(.5):{vedi:1}}
  if(da/(piatto+da)<e*1.05||e>giusto*1.25&&da<s.pts[p]*.35)return{vedi:1};return{lascia:1}}});

// ---- Blackjack: tutti contro il banco, con fiches finte
const val21=h=>{let t=sum(h.map(c=>Math.min(10,fv(c)))),as=h.some(c=>fv(c)===1);const m=as&&t<12;return{t:m?t+10:t,m}},bj=h=>h.length===2&&val21(h).t===21;
GAMES.blackjack=board({name:'Blackjack',cat:'scala',mostra:['scala','casino'],np:[2,3,4,5,6],open:true,to:()=>[10,5,20],toTitle:'Quante mani?',toLabel:k=>k+' mani',won:(s,p)=>!!s.win?.[p],info:'Tutti contro il banco: arriva più vicino possibile a 21 senza sballare. Dopo l\'ultima mano vince chi ha più fiches.',
 who:s=>s.phase!=='play'?[]:s.passo==='punta'?s.pts.map((x,i)=>x>0&&!s.punt[i]?i:-1).filter(i=>i>=0):s.passo==='gioca'?[s.turn]:[],
 start(o){const{z,...s}=base('blackjack',o);Object.assign(s,{pts:fill(s.np,()=>1000),giro:0,win:null});this.nuova(s);return s},
 nuova(s){s.giro++;s.passo='punta';s.punt=s.pts.map(()=>0);s.carte=s.pts.map(()=>[]);s.banco=[];s.res=null;s.sta=s.pts.map(()=>false);s.turn=s.pts.findIndex(x=>x>0);s.ev=null},
 gira(s){const q=s.pts.findIndex((_,i)=>s.punt[i]&&!s.sta[i]&&val21(s.carte[i]).t<21);if(q>=0){s.turn=q;return}
  if(s.punt.some((x,i)=>x&&val21(s.carte[i]).t<22&&!bj(s.carte[i])))while(val21(s.banco).t<17)s.banco.push(s.deck.pop());const b=val21(s.banco).t;s.passo='scoperte';
  s.res=s.punt.map((k,i)=>{if(!k)return null;const h=s.carte[i],t=val21(h).t,x=t>21?-1:bj(h)?bj(s.banco)?0:1.5:bj(s.banco)?-1:b>21||t>b?1:t<b?-1:0;s.pts[i]+=k+Math.floor(k*x);return{x,k:Math.floor(k*x)}});s.ev={t:'banco',k:b}},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(a.via){if(s.passo!=='scoperte'||a.via!==s.giro)return null;if(s.giro>=s.to||s.pts.every(x=>x<=0)){const m=Math.max(...s.pts);s.win=s.pts.map(x=>x===m&&m>0);winOne(s,s.pts);return s}this.nuova(s);return s}
  if(!this.who(s).includes(p))return null;
  if(s.passo==='punta'){const k=Math.min(a.punta,s.pts[p]);if(!(k>0)||k%1)return null;s.punt[p]=k;s.pts[p]-=k;s.ev={t:'punta',p,k};const manca=this.who(s);if(manca.length){s.turn=manca[0];return s}
   const d=s.deck=mazzo2(false);for(let g=0;g<2;g++){s.punt.forEach((x,i)=>{if(x)s.carte[i].push(d.pop())});s.banco.push(d.pop())}s.passo='gioca';const b=s.carte.findIndex(h=>bj(h));if(b>=0)s.fs={n:s.n,k:'blackjack',p:b};s.ev={t:'dai'};if(bj(s.banco))s.sta=s.sta.map(()=>true);this.gira(s);return s}
  const h=s.carte[p];if(a.sto){s.sta[p]=true;s.ev={t:'sta',p}}else if(a.carta||a.doppia){if(a.doppia){if(h.length!==2||s.pts[p]<s.punt[p])return null;s.pts[p]-=s.punt[p];s.punt[p]*=2;s.sta[p]=true}h.push(s.deck.pop());const t=val21(h).t;s.ev={t:t>21?'sballa':a.doppia?'raddoppia':'carta',p,k:t}}else return null;
  this.gira(s);return s},
 cpu(s,p){if(s.passo==='punta')return{punta:Math.min(s.pts[p],[50,50,100,100,150][rnd(5)])};const{t,m}=val21(s.carte[p]),b=Math.min(10,fv(s.banco[0])),d=b===1?11:b;if(s.carte[p].length===2&&s.pts[p]>=s.punt[p]&&!m&&(t===11||t===10&&d<10))return{doppia:1};return(m?t<18||t===18&&d>8:t<12||t<17&&d>6||t===12&&d<4)?{carta:1}:{sto:1}}});

// ---- Uomo nero, con le piacentine: tolti tre assi resta quello di bastoni, che non fa coppia con nessuno
const NERO=30;
GAMES.nero=board({name:'Uomo nero',cat:'carte',hand:true,np:[2,3,4,5,6,7,8],to:()=>[3,1,5],toTitle:'Quante volte si può restare con l\'Uomo nero?',toLabel:k=>k===1?'una volta sola':k+' volte',won:(s,p)=>!!s.win?.[p],info:'Peschi una carta dal vicino e scarti le coppie. Chi resta in mano con l\'asso di bastoni è l\'Uomo nero.',
 who:s=>s.phase==='play'&&s.passo==='gira'?[s.turn]:[],
 start(o){const{z,...s}=base('nero',o);Object.assign(s,{pts:z(),giro:0,win:null});this.dai(s);return s},
 dai(s){const d=mix([...Array(40).keys()].filter(c=>val(c)!==val(NERO)||c===NERO));s.giro++;s.hands=fill(s.np,()=>[]);let p=s.first;while(d.length){s.hands[p].push(d.pop());p=(p+1)%s.np}s.via=[];s.coppie=s.hands.map((h,i)=>{const n=h.length;s.hands[i]=this.scarta(s,h);return(n-s.hands[i].length)/2});s.passo='gira';s.turn=s.first;s.ev={t:'dai'};s.nuova=null;if(!s.hands[s.turn].length)s.turn=this.avanti(s,s.turn);s.da=this.avanti(s,s.turn)},
 scarta(s,h){const r=[];for(const c of h){const i=r.findIndex(x=>val(x)===val(c));if(i>=0){s.via.push(r[i],c);r.splice(i,1)}else r.push(c)}return mix(r)},
 avanti:(s,p)=>{for(let i=1;i<=s.np;i++){const q=(p+i)%s.np;if(s.hands[q].length)return q}return p},
 play(s0,p,a){if(s0.phase!=='play'||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(a.via){if(s.passo!=='scoperte'||a.via!==s.giro)return null;if(Math.max(...s.pts)>=s.to){s.win=s.pts.map(x=>x<s.to);s.phase='end';s.endn=s.n;s.win.forEach((w,i)=>{if(w)s.wins[i]++});return s}s.first=(s.first+1)%s.np;this.dai(s);return s}
  if(s.passo!=='gira'||s.turn!==p||!(a.i>=0&&a.i<s.hands[s.da].length))return null;const q=s.da,c=s.hands[q].splice(a.i,1)[0],k=s.hands[p].findIndex(x=>val(x)===val(c));s.nuova=null;
  if(k>=0){s.via.push(s.hands[p][k],c);s.hands[p].splice(k,1);s.coppie[p]++;s.ev={t:'coppia',p,q,c,i:a.i}}else{s.hands[p].splice(rnd(s.hands[p].length+1),0,c);s.nuova=c;s.ev={t:'prende',p,q,i:a.i}}
  const r=s.hands.map((h,i)=>h.length?i:-1).filter(i=>i>=0);if(r.length===1){s.pts[r[0]]++;s.passo='scoperte';s.chi=r[0];s.fs={n:s.n,k:'nero',p:r[0]};return s}
  s.turn=this.avanti(s,p);s.da=this.avanti(s,s.turn);return s},
 cpu:(s,p)=>({i:rnd(s.hands[s.da].length)})});
