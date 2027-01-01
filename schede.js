// ---- Schede punteggi: per segnare dentro l'app le partite giocate dal vivo, con carte e dadi veri
// Una scheda: {id,g:gioco,n:nome,tp:tipo,to:traguardo,lo:vince chi ne ha meno,el:chi supera esce,pl:[{n,m:[nomi]}],r:dati,d:data,up:ultima modifica,fin:chiusa a mano}
// r dipende dal tipo. mani: [[punti di ognuno],...]  vinte: [vittorie]  yatzee: [[15 caselle],...]  bowling: [[turni],...]  zero: [[punti di ogni turno],...]
// Ogni tipo ricava totali e vincitore dai dati, cosi' correggere una riga sistema tutto il resto. Si salvano qui e nella propria scheda utente.
var SCHEDE=(()=>{
const $=i=>document.getElementById(i),esc=s=>GH.esc(s),som=l=>l.reduce((a,b)=>a+(+b||0),0),mila=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.'),num=n=>n<0?'−'+mila(-n):mila(n),copia=x=>JSON.parse(JSON.stringify(x)),
 giorno=d=>new Date(d).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}),
 mani=(to,o={})=>({tp:'mani',to,...o}),vinte=(...to)=>({tp:'vinte',to}),
 MOD={bazziga:mani([21,31]),burraco:mani([1005,505,2005],{max:4}),scala40:mani([101,201],{lo:1,el:1}),tressette:mani([31,41]),scopa:mani([11,16,21,31,41]),briscola:vinte(3,5,1),dadi:{tp:'yatzee',to:[0]},freccette:{tp:'zero',to:[301,501,101]},bowling:{tp:'bowling',to:[10,5,3]},
  ramino:mani([101,201],{lo:1,el:1}),pinnacola:mani([1500,1000,3000]),scopone:mani([21,11]),ultima:mani([500,200,0]),diecimila:mani([10000,5000]),domino:mani([50,100,150]),mago:mani([0]),fortuna:vinte(3,5,0),chiamata:mani([0,11,21]),machiavelli:vinte(3,5,0),scalda:vinte(3,5,0),salta:vinte(3,5,0),goal:vinte(3,5,0),nero:vinte(3,5,0),jungo:vinte(3,5,0),biliardo:vinte(3,5,0),bocce:mani([12,13,15]),pong:vinte(2,3,0),scacchi:vinte(3,5,0),dama:vinte(3,5,0),
  altro:{tp:'mani',to:[0,21,51,101,500]}},
 CAS=[['Uno',1],['Due',2],['Tre',3],['Quattro',4],['Cinque',5],['Sei',6],['Coppia',0,10],['Doppia coppia',0,20],['Tris',0],['Poker',0],['Full',0,25],['Scala piccola',0,30],['Scala grande',0,40],['Yatzee',0,50],['Chance',0]],
 nomeG=g=>g==='altro'?'Altro gioco':GAMES[g].name,
 ICA='<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#26130c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M12 6h34v52H12z" fill="#fff6e2"/><path d="M20 20h18M20 31h18M20 42h10" fill="none"/><path d="M34 46 54 22l7 6-20 24-9 3z" fill="#f7c53f"/></g></svg>',
 ico=g=>g==='altro'?ICA:GH.icona(g),
 chiave=()=>'schede-'+GH.myId;
let L=[],V=null,E=null,T=0,veglia=null,sporco=false;
// ---- Conti
const B=()=>GAMES.bowling,chiusi=(l,N)=>l.filter((a,i)=>B().chiuso(a,i===N-1)).length;
function conto(s){const n=s.pl.length,o={tot:Array(n).fill(0),fuori:Array(n).fill(false),vince:null,turno:null};
 if(s.tp==='mani'){o.tot=s.pl.map((_,p)=>som(s.r.map(r=>r[p])));const m=Math.max(...o.tot),arr=s.to&&s.r.length&&m>=s.to;
  if(s.el){o.fuori=o.tot.map(t=>!!s.to&&t>=s.to);const v=o.fuori.map((f,i)=>f?-1:i).filter(i=>i>=0);if(arr&&v.length<=1){const b=Math.min(...o.tot),k=v.length?v:o.tot.map((t,i)=>t===b?i:-1).filter(i=>i>=0);if(k.length===1)o.vince=k[0]}}
  else if(arr)o.vince=solo(o.tot,s.lo)}
 else if(s.tp==='vinte'){o.tot=[...s.r];const i=s.to?o.tot.findIndex(x=>x>=s.to):-1;if(i>=0)o.vince=i}
 else if(s.tp==='yatzee'){o.su=s.r.map(c=>som(c.slice(0,6)));o.bo=o.su.map(x=>x>=63?35:0);o.tot=s.r.map((c,i)=>som(c)+o.bo[i]);if(s.r.every(c=>c.every(x=>x!=null)))o.vince=solo(o.tot)}
 else if(s.tp==='bowling'){o.tot=s.r.map(l=>B().parziale(l));const c=s.r.map(l=>chiusi(l,s.to)),m=Math.min(...c);if(m<s.to)o.turno=c.indexOf(m);else o.vince=solo(o.tot)}
 else{/* freccette: si scende a zero, chi sballa resta dov'era */o.re=s.r.map(l=>{let q=s.to;return l.map(x=>{if(x<=q)q-=x;return q})});o.tot=o.re.map(l=>l.length?l.at(-1):s.to);const z=o.tot.findIndex(x=>x===0);if(z>=0)o.vince=z;else{const c=s.r.map(l=>l.length);o.turno=c.indexOf(Math.min(...c))}}
 o.pari=o.vince===-1;if(o.pari)o.vince=null;const gioc=s.r.flat(2).some(x=>x!=null&&x!==0);
 if(s.fin&&o.vince==null&&!o.pari){o.vince=solo(o.tot,s.lo||s.tp==='zero');if(o.vince===-1){o.pari=true;o.vince=null}}
 // Se si arriva pari al traguardo si va avanti con un'altra mano
 o.fine=o.vince!=null||o.pari&&(s.fin||s.tp==='yatzee'||s.tp==='bowling');const b=(s.lo||s.tp==='zero'?Math.min:Math.max)(...o.tot);o.testa=o.tot.map(t=>gioc&&t===b);return o}
const solo=(t,lo)=>{const b=(lo?Math.min:Math.max)(...t),k=t.filter(x=>x===b).length;return k===1?t.indexOf(b):-1};
// ---- Salvataggio: subito sul telefono, poco dopo nella scheda utente. Tra due dispositivi vince la modifica piu' recente di ogni scheda
const unisci=(a,b)=>{const m=new Map();for(const x of[...a,...b])if(x?.id&&!(m.get(x.id)?.up>=x.up))m.set(x.id,x);const v=[...m.values()].sort((x,y)=>y.up-x.up),vive=v.filter(x=>!x.del).slice(0,40);return[...vive,...v.filter(x=>x.del&&Date.now()-x.up<6e9).slice(0,40)]},
 leggi=u=>{try{const l=JSON.parse(u?.sp||'[]');return Array.isArray(l)?l:[]}catch{return[]}},
 tieni=()=>GH.store.set(chiave(),L);
async function spedisci(){clearTimeout(T);if(!sporco||!GH.FB?.schede)return;sporco=false;try{const r=await GH.FB.schede(c=>JSON.stringify(unisci(L,leggi({sp:c}))));L=unisci(L,leggi({sp:r}));tieni()}catch(e){sporco=true;console.warn('schede',e)}}
const cambia=(s,f)=>{f(s);s.up=Date.now();L=unisci(L,[]);tieni();sporco=true;clearTimeout(T);T=setTimeout(spedisci,4000)},
 cerca=id=>L.find(x=>x.id===id&&!x.del)||altrui().find(x=>x.id===id),
 altrui=()=>(GH.ranked||[]).filter(u=>u.name!==GH.myName).flatMap(u=>leggi(u).filter(x=>!x.del&&x.pl?.some(p=>p.m?.includes(GH.myName))).map(x=>({...x,di:u.name}))).sort((a,b)=>b.up-a.up),
 avn=(n,c='')=>{const u=(GH.ranked||[]).find(u=>u.name===n);return u?GH.avatar(u.avatar):`<span class="av sxav">${esc(n[0]?.toUpperCase()||'?')}</span>`},
 facce=p=>p.m.map(n=>avn(n)).join('');
// ---- Schermate
function apri(){if(!E){E=document.createElement('main');E.id='schede';document.body.append(E);E.addEventListener('click',tocco);E.addEventListener('input',scrive);E.addEventListener('submit',e=>{e.preventDefault();aggiungi()})}
 L=unisci(GH.store.get(chiave())||[],leggi((GH.ranked||[]).find(u=>u.name===GH.myName)));if(V)return;V={v:'lista'};$('home').hidden=true;E.hidden=false;try{history.pushState({sx:1},'')}catch{}try{navigator.wakeLock?.request('screen').then(w=>{veglia=w;if(!V)w.release()}).catch(()=>{})}catch{}disegna();GH.ranking().then(()=>V?.v==='lista'&&disegna())}
function esci(ind,via){if(!V)return;V=null;E.hidden=true;E.innerHTML='';veglia?.release?.().catch(()=>{});veglia=null;if(!via)$('home').hidden=false;spedisci();if(!ind)try{if(history.state?.sx)history.back()}catch{}}
const indietro=()=>{if(V.k||V.dom){V.k=V.dom=null;return disegna()}if(V.v==='lista')return esci();spedisci();V={v:'lista'};disegna()};
addEventListener('popstate',()=>{if(!V)return;if(V.v==='lista'&&!V.dom)return esci(true);try{history.pushState({sx:1},'')}catch{}indietro()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)spedisci();else if(V)try{navigator.wakeLock?.request('screen').then(w=>veglia=w).catch(()=>{})}catch{}});
const testa=(t,x='')=>`<header class="sxh"><button class="alt" data-z="via">${V.v==='lista'?'Esci':'Indietro'}</button><h1>${t}</h1>${x}</header>`,
 domanda=()=>V.dom?`<div class="sxq"><div role="alertdialog" aria-modal="true"><h2>${V.dom.t}</h2>${V.dom.b.map(([a,t,c])=>`<button data-z="${a}" class="${c||''}">${t}</button>`).join('')}<button class="alt" data-z="no">Annulla</button></div></div>`:'';
function disegna(){const c=E.querySelector('.sxc'),y=c?.scrollTop||0,w0=E.querySelector('.sxw'),x=w0?.scrollLeft||0,yw=w0?.scrollTop||0,stessa=E.dataset.v===V.v;E.dataset.v=V.v;E.className=V.v==='scheda'&&V.k?'tast':'';E.innerHTML=(V.v==='lista'?lista():V.v==='nuova'?nuova():scheda())+domanda();if(stessa){const d=E.querySelector('.sxc');if(d)d.scrollTop=V.giu?1e6:y;const w=E.querySelector('.sxw');if(w){w.scrollLeft=x;w.scrollTop=V.giu?1e6:yw}}V.giu=false;
 const a=E.querySelector('.sxon'),w=a?.closest('.sxw,.sxc');if(a&&w)a.scrollIntoView({block:'nearest',inline:'nearest'})}
const riga=s=>{const c=conto(s),t=s.pl.map((p,i)=>`<span class="${c.vince===i?'sxv':''}"><b>${esc(p.n)}</b> ${num(c.tot[i])}</span>`).join('');return`<button class="sxs" data-z="apri:${s.id}"><span class="sxi">${ico(s.g)}</span><span class="sxt"><strong>${esc(s.n)}</strong><small>${giorno(s.d)}${s.di?', la segna '+esc(s.di):''}</small><span class="sxp">${t}</span></span></button>`};
function lista(){const v=L.filter(x=>!x.del),a=v.filter(x=>!conto(x).fine),f=v.filter(x=>conto(x).fine),o=altrui(),sez=(t,l)=>l.length?`<h2>${t}</h2><div class="sxl">${l.map(riga).join('')}</div>`:'';
 return testa('Schede punteggi')+`<div class="sxc"><button class="sxn" data-z="nuova">${ICA}<span>Nuova scheda<small>Giocate dal vivo? I punti si segnano qui</small></span></button>${sez('In corso',a)}${sez('Finite',f)}${sez('Segnate dagli amici',o)}${v.length||o.length?'':'<p class="sxz">Carte e dadi sul tavolo, punti sul telefono. Scegli il gioco e chi gioca: i totali li fa il sito.</p>'}</div>`}
function nuova(){const N=V.n,G=Object.keys(MOD).sort((a,b)=>(a==='altro')-(b==='altro')),m=MOD[N.g];
 if(!N.g)return testa('Che gioco è?')+`<div class="sxc"><div class="sxg">${G.map(g=>`<button data-z="g:${g}"><span class="sxi">${ico(g)}</span>${nomeG(g)}</button>`).join('')}</div></div>`;
 const am=(GH.ranked||[]).map(u=>u.name).filter(n=>!N.p.includes(n)),cop=m.tp==='yatzee'?[]:tagli(N.p.length),T=m.to.filter(x=>x||m.tp!=='yatzee'),to=N.to;
 const lab=x=>m.tp==='bowling'?x+' turni':m.tp==='vinte'?x?x+(x===1?' vittoria':' vittorie'):'Senza limite':x?mila(x)+' punti':'Senza limite',
  chi=N.p.map((n,i)=>`<button data-z="togli:${i}" aria-label="Togli ${esc(n)}">${avn(n)}<b>${esc(n)}</b><i>✕</i></button>`).join('');
 return testa(nomeG(N.g))+`<div class="sxc sxf">${N.g==='altro'?`<h2>Come si chiama?</h2><input id="sxnome" maxlength="24" placeholder="Nome del gioco" aria-label="Nome del gioco" value="${esc(N.n||'')}">`:''}
  <h2>Chi gioca?</h2><div class="sxch">${chi||'<p>Ancora nessuno</p>'}</div><form class="row"><input id="sxp" maxlength="14" autocomplete="off" placeholder="Nome di un altro" aria-label="Nome di un giocatore senza account"><button>Aggiungi</button></form>${am.length?`<div class="sxam">${am.map(n=>`<button data-z="metti:${esc(n)}">${avn(n)}${esc(n)}</button>`).join('')}</div>`:''}
  ${cop.length?`<h2>Squadre?</h2><div class="sxto">${[0,...cop].map(k=>`<button data-z="coppie:${k}" aria-pressed="${(cop.includes(N.c)?N.c:0)===k}">${k?k===2&&N.p.length>4?N.p.length/2+' coppie':k===2?'A coppie':'2 squadre da '+k:'Ognuno per sé'}</button>`).join('')}</div>${cop.includes(N.c)?`<p class="sxno">${squadre(N).map(p=>`<b>${esc(p.n)}</b>`).join(' contro ')}. Le squadre seguono l'ordine in cui li hai messi.</p>`:''}`:''}
  ${T.length?`<h2>${m.tp==='bowling'?'Quanti turni?':m.tp==='zero'?'Da quanto si parte?':m.el?'A quanto si esce?':'A quanto si vince?'}</h2><div class="sxto">${T.map(x=>`<button data-z="to:${x}" aria-pressed="${to===x&&!N.man}">${lab(x)}</button>`).join('')}</div>${m.tp!=='bowling'?`<label class="sxal">Oppure<input id="sxto" inputmode="numeric" maxlength="6" placeholder="un altro numero" value="${N.man||''}"></label>`:''}`:''}
  ${N.g==='altro'?`<h2>Chi vince?</h2><div class="sxto"><button data-z="lo:0" aria-pressed="${!N.lo}">Chi ha più punti</button><button data-z="lo:1" aria-pressed="${!!N.lo}">Chi ha meno punti</button></div>`:''}</div>
  <footer class="sxb"><button data-z="crea" ${N.p.length>=(['yatzee','bowling'].includes(m.tp)?1:2)?'':'disabled'}>${N.p.length>=(['yatzee','bowling'].includes(m.tp)?1:2)?'Inizia la scheda':'Mancano i giocatori'}</button></footer>`}
// In quanti si puo' stare per squadra: a coppie, oppure meta' e meta'
const tagli=n=>n>=4&&n%2===0?[...new Set([2,n/2])]:[],squadre=N=>tagli(N.p.length).includes(N.c)?Array.from({length:N.p.length/N.c},(_,i)=>{const m=N.p.slice(N.c*i,N.c*i+N.c);return{n:m.slice(0,-1).join(', ')+' e '+m.at(-1),m}}):N.p.map(n=>({n,m:[n]}));
// ---- Scheda aperta
const mia=s=>!s.di,cap=(s,c,p)=>`<span class="sxfa">${facce(s.pl[p])}</span><b>${esc(s.pl[p].n)}</b><strong class="${c.tot[p]<0?'neg':''}">${num(c.tot[p])}</strong>`;
function scheda(){const s=cerca(V.id);if(!s){V={v:'lista'};return lista()}const c=conto(s),io=mia(s),f={mani:tMani,zero:tZero,vinte:tVinte,yatzee:tYat,bowling:tBow}[s.tp],
  sot=s.tp==='mani'?s.to?s.el?`Chi arriva a ${mila(s.to)} è fuori`:`Si arriva a ${mila(s.to)}${s.lo?', vince chi ha meno punti':''}`:s.lo?'Vince chi ha meno punti':'Senza limite di punti':s.tp==='vinte'?s.to?`Vince chi arriva a ${s.to}`:'Partite vinte':s.tp==='zero'?`Da ${s.to} a zero`:s.tp==='bowling'?s.to+' turni':'15 caselle',
  ban=c.fine?`<div class="sxwin">${c.pari?'<b>Pareggio!</b>':`${facce(s.pl[c.vince])}<b>${s.pl[c.vince].m.length>1?'Vincono':'Vince'} ${esc(s.pl[c.vince].n)}!</b>`}</div>`:'';
 const pie=!io||V.k?'':`<footer class="sxb">${c.fine?'<button data-z="rivincita">Rivincita</button>':''}${s.tp==='mani'?`<button data-z="mano" class="${c.fine?'alt':''}">Segna una mano</button>`:''}${!c.fine&&['bowling','zero'].includes(s.tp)?`<button data-z="tira">Segna un tiro</button>`:''}</footer>`;
 return testa(esc(s.n),io?'<button class="alt" data-z="altro" aria-label="Altre scelte">•••</button>':'')+`<div class="sxm"><div class="sxc"><p class="sxo">${sot}. ${giorno(s.d)}${io?'':`. La segna ${esc(s.di)}, tu puoi solo guardarla`}</p>${ban}${f(s,c,io)}</div>${V.k?tastiera(s,c):pie}</div>`}
const tab=(s,c,righe,cl='')=>`<div class="sxw"><table class="sxta ${cl}" style="--n:${s.pl.length}"><thead><tr><th></th>${s.pl.map((_,p)=>`<th class="${c.testa[p]?'sxpr':''}${c.fuori[p]?' sxfu':''}${c.turno===p?' sxtu':''}">${cap(s,c,p)}</th>`).join('')}</tr></thead><tbody>${righe}</tbody></table></div>`;
function tMani(s,c,io){const K=V.k,R=s.r.map((r,i)=>K?.r===i?K.b:r),nuo=K&&K.r===s.r.length;if(nuo)R.push(K.b);
 return tab(s,c,R.map((r,i)=>{const on=K?.r===i;return`<tr class="${on?'sxri':''}"><th>${io&&!K?`<button data-z="riga:${i}:0" aria-label="Correggi la mano ${i+1}">${i+1}</button>`:i+1}</th>${s.pl.map((_,p)=>{const q=on&&K.c===p,v=q&&K.v!==''?K.v:r[p];return`<td class="${q?'sxon':''}">${io&&(!K||on)?`<button data-z="${on?'col:'+p:`riga:${i}:${p}`}">`:''}<span class="${v<0?'neg':''}">${v==null?q?'&nbsp;':'–':typeof v==='string'?v.replace('-','−'):num(v)}</span>${io&&(!K||on)?'</button>':''}</td>`}).join('')}</tr>`}).join('')||`<tr><td class="sxvu" colspan="${s.pl.length+1}">Ancora nessuna mano segnata</td></tr>`)+(s.to&&!s.el&&!s.lo&&!c.fine&&s.r.length&&!K?`<p class="sxo">${s.pl.map((p,i)=>`${esc(p.n)}: ne mancano <b>${mila(Math.max(0,s.to-c.tot[i]))}</b>`).join('. ')}</p>`:'')}
function tZero(s,c,io){const n=Math.max(1,...s.r.map(l=>l.length)),K=V.k;let sb=s.r.map(()=>s.to);return tab(s,c,Array.from({length:n+(K&&K.i===n?1:0)},(_,i)=>`<tr><th>${i+1}</th>${s.r.map((l,p)=>{const q=K&&K.p===p&&K.i===i,x=l[i],r=c.re[p][i],bu=x!=null&&r===sb[p]&&x>0;if(r!=null)sb[p]=r;return`<td class="${q?'sxon':''}">${x==null&&!q?'':`<button ${io?`data-z="lan:${p}:${i}"`:'disabled'}><span>${q&&K.v!==''?K.v:x??'&nbsp;'}</span><small>${x==null?'':bu?'sballato':r}</small></button>`}</td>`}).join('')}</tr>`).join(''))}
function tVinte(s,c,io){return`<div class="sxvi">${s.pl.map((p,i)=>`<div class="${c.testa[i]?'sxpr':''}"><span class="sxfa">${facce(p)}</span><b>${esc(p.n)}</b><strong>${s.r[i]}</strong>${io?`<div><button class="alt" data-z="meno:${i}" ${s.r[i]?'':'disabled'} aria-label="Togli una vittoria a ${esc(p.n)}">−</button><button data-z="piu:${i}" ${c.fine?'disabled':''} aria-label="Una vittoria a ${esc(p.n)}">+1</button></div>`:''}</div>`).join('')}</div>`}
function tYat(s,c,io){const K=V.k,fila=j=>`<tr><th>${CAS[j][0]}</th>${s.r.map((l,p)=>`<td class="${K&&K.p===p&&K.j===j?'sxon':''}"><button ${io?`data-z="cas:${p}:${j}"`:'disabled'} aria-label="${CAS[j][0]}, ${esc(s.pl[p].n)}"><span>${K&&K.p===p&&K.j===j&&K.v?K.v:l[j]??''}</span></button></td>`).join('')}</tr>`,
  sum=(t,l)=>`<tr class="sxsu"><th>${t}</th>${l.map(x=>`<td><span>${x}</span></td>`).join('')}</tr>`;
 return tab(s,c,[0,1,2,3,4,5].map(fila).join('')+sum('Bonus',c.su.map((x,i)=>c.bo[i]?'+35':`${x}/63`))+[6,7,8,9,10,11,12,13,14].map(fila).join(''),'sxya')}
const SEG=(a,u)=>{const o=[];a.forEach((x,i)=>{const f=i>0&&!(u&&(i===1&&a[0]===10||i===2&&(a[1]===10||a[0]+a[1]===10)))&&a[i-1]+x===10;o.push(f?'/':x===10?'X':x||'–')});return o};
function tBow(s,c,io){const K=V.k;return`<div class="sxbo">${s.pl.map((p,q)=>{const l=s.r[q].map((a,i)=>K&&K.p===q&&K.i===i?K.b:a);if(K&&K.p===q&&K.i===l.length)l.push(K.b);const t=B().foglio(s.r[q],s.to);return`<section data-s="${q}" class="${c.testa[q]?'sxpr':''}${c.turno===q?' sxtu':''}"><div>${facce(p)}<b>${esc(p.n)}</b><strong>${c.tot[q]}</strong></div><div class="sxfo" style="--n:${s.to}">${Array.from({length:s.to},(_,i)=>{const u=i===s.to-1,r=l[i]?SEG(l[i],u):[],on=K&&K.p===q&&K.i===i;return`<button ${io&&i<s.r[q].length?`data-z="fra:${q}:${i}"`:'disabled'} class="${on?'sxon':''}${u?' ul':''}"><u>${i+1}</u><small>${!u&&r[0]==='X'?'<i></i><i>X</i>':Array.from({length:u?3:2},(_,j)=>`<i>${r[j]??''}</i>`).join('')}</small><em>${t[i]??''}</em></button>`}).join('')}</div></section>`}).join('')}</div>`}
// ---- Tastiera dei punti
function tastiera(s,c){const K=V.k,t=(z,x,cl='',a='')=>`<button data-z="${z}" class="${cl}" ${a}>${x}</button>`;let h='',b='';
 if(s.tp==='bowling'){const u=K.i===s.to-1,a=K.b,ul=a.at(-1),pi=!a.length||u&&(a.length===1&&a[0]===10||a.length===2&&(a[1]===10&&a[0]===10||a[0]+a[1]===10&&a[0]!==10))?10:10-ul;
  const M=s.pl[K.p].m;h=`${esc(M[(K.i+a.length)%M.length])}, turno ${K.i+1}, ${a.length+1}º tiro`;b=`<div class="sxk k6">${Array.from({length:11},(_,i)=>t('bir:'+i,i===pi?pi===10?'X':'/':i,i===pi?'oro':'',i>pi?'disabled':'')).join('')}${t('bcan','⌫','alt')}</div>`}
 else if(s.tp==='yatzee'){const[n,f,fx]=CAS[K.j];h=`${esc(s.pl[K.p].n)}: ${n}`;
  if(f)b=`<div class="sxk k3">${[0,1,2,3,4,5].map(i=>t('val:'+i*f,`${i*f}<small>${i===1?'un dado':i+' dadi'}</small>`)).join('')}</div>`;else if(fx)b=`<div class="sxk k2">${t('val:'+fx,fx+'<small>Fatta</small>','oro')}${t('val:0','0<small>Non fatta</small>')}</div>`;else b=cifre('Segna');if(s.r[K.p][K.j]!=null)b+=t('val:','Svuota la casella','alt sxla')}
 else{h=s.tp==='zero'?`${esc(s.pl[K.p].n)}: quanto hai fatto in tre frecce?`:`Mano ${K.r+1}: <b>${esc(s.pl[K.c].n)}</b>`;const u=s.tp==='mani'&&ord(s,c,K).at(-1)===K.c;b=cifre(s.tp==='zero'?'Segna':u?'Salva la mano':'Avanti',s.tp==='mani');if(s.tp==='mani'&&K.r<s.r.length)b+=t('canriga','Cancella questa mano','alt sxla');if(s.tp==='zero'&&K.i<s.r[K.p].length&&K.i===s.r[K.p].length-1)b+=t('canlan','Cancella questo turno','alt sxla')}
 return`<div class="sxkb"><div class="sxkh"><span>${h}</span>${t('no','✕','alt','aria-label="Chiudi la tastiera"')}</div>${b}</div>`}
const cifre=(ok,neg)=>`<div class="sxk k4">${[7,8,9,'<',4,5,6,neg?'-':'',1,2,3,'',0].map(x=>x===''?'<span></span>':`<button data-z="cif:${x}" ${x==='<'?'class="alt" aria-label="Cancella"':x==='-'?'class="alt" aria-label="Cambia segno"':''}>${x==='<'?'⌫':x==='-'?'+/−':x}</button>`).join('')}<button class="oro sxok" data-z="ok">${ok}</button></div>`,
 // Chi e' gia' fuori non prende piu' punti nelle mani nuove
 ord=(s,c,K)=>s.pl.map((_,p)=>p).filter(p=>!(K.r===s.r.length&&c.fuori[p])),
 valore=K=>K.v===''||K.v==='-'?null:Math.max(-99999,Math.min(99999,+K.v));
const fila=s=>{const c=conto(s),p=c.turno;if(p==null){V.k=null;return}const i=s.tp==='bowling'?chiusi(s.r[p],s.to):s.r[p].length;V.k=s.tp==='bowling'?{p,i,b:[...(s.r[p][i]||[])],seg:1}:{p,i,v:'',seg:1}};
function festa(s,prima){const c=conto(s);if(c.fine&&!prima){V.k=null;Sound.chime(4)}else Sound.tic()}
function conferma(s){const K=V.k,pri=conto(s).fine;
 if(s.tp==='mani'){const v=valore(K);if(K.v!=='')K.b[K.c]=v??0;const o=ord(s,conto(s),K),i=o.indexOf(K.c);if(i<o.length-1){K.c=o[i+1];K.v='';Sound.tic();return disegna()}for(const p of o)K.b[p]??=0;cambia(s,()=>{s.r[K.r]=K.b});V.k=null;V.giu=K.r===s.r.length-1;festa(s,pri);return disegna()}
 const v=valore(K);if(v==null)return;if(s.tp==='zero'){if(v>180)return avviso('Con tre frecce si fa al massimo 180');cambia(s,()=>{s.r[K.p][K.i]=v});if(K.seg)fila(s);else V.k=null;V.giu=true}else{const j=K.j;if(v&&(v<5||v>30))return avviso('Con cinque dadi si va da 5 a 30');cambia(s,()=>{s.r[K.p][j]=v});V.k=null}festa(s,pri);disegna()}
const avviso=t=>{const h=E.querySelector('.sxkh span');if(h){h.textContent=t;h.classList.add('sxer')}};
function aggiungi(){const i=$('sxp');if(!i)return;const n=i.value.trim().replace(/\s+/g,' ');if(!n)return;metti(n);disegna();if(matchMedia('(hover:hover)').matches)$('sxp')?.focus()}
const metti=n=>{const N=V.n;if(N.p.length<8&&!N.p.some(x=>x.toLowerCase()===n.toLowerCase()))N.p.push(n)};
function scrive(e){const N=V?.n;if(!N)return;if(e.target.id==='sxnome')N.n=e.target.value;if(e.target.id==='sxto'){const v=e.target.value.replace(/\D/g,'');if(v!==e.target.value)e.target.value=v;N.man=+v||0;E.querySelectorAll('.sxto [data-z^="to:"]').forEach(b=>b.setAttribute('aria-pressed',!N.man&&+b.dataset.z.slice(3)===N.to))}}
const crea=(g,n,m,to,lo,pl)=>{const k=pl.length,s={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),g,n,tp:m.tp,to,lo:lo?1:0,el:m.el&&to?1:0,pl,r:m.tp==='mani'?[]:m.tp==='vinte'?Array(k).fill(0):m.tp==='yatzee'?pl.map(()=>Array(15).fill(null)):pl.map(()=>[]),d:Date.now(),up:0,fin:0};L=[s,...L];cambia(s,()=>{});V={v:'scheda',id:s.id};disegna();E.querySelector('.sxc').scrollTop=0};
function tocco(e){const b=e.target.closest('[data-z]');if(!b||b.disabled||!V)return;const[z,a,q]=[b.dataset.z.split(':')[0],b.dataset.z.slice(b.dataset.z.indexOf(':')+1).split(':')[0],b.dataset.z.split(':')[2]];azione(z,a,q)}
function azione(z,a,q){const s=V.v==='scheda'?cerca(V.id):null,K=V.k,N=V.n,pri=s&&conto(s).fine;
 if(z==='via')return indietro();if(z==='no'){if(V.dom)V.dom=null;else V.k=null;return disegna()}
 if(z==='nuova'){V={v:'nuova',n:{g:null,p:GH.myName?[GH.myName]:[],to:0,man:0,c:0,lo:0,n:''}};return disegna()}
 if(z==='apri'){V={v:'scheda',id:a};disegna();E.querySelector('.sxc').scrollTop=0;return}
 if(N){if(z==='g'){N.g=a;N.to=MOD[a].to[0];V={...V};disegna();E.querySelector('.sxc').scrollTop=0;return}if(z==='metti')metti(a);if(z==='togli')N.p.splice(+a,1);if(z==='coppie')N.c=+a;if(z==='to'){N.to=+a;N.man=0}if(z==='lo')N.lo=+a;
  if(z==='crea'){const m=MOD[N.g];return crea(N.g,N.g==='altro'?N.n.trim()||'Partita':nomeG(N.g),m,N.man||N.to,m.lo||N.lo,m.tp==='yatzee'?N.p.map(n=>({n,m:[n]})):squadre(N))}Sound.tic();return disegna()}
 if(!s||!mia(s))return;
 if(z==='altro'){V.k=null;V.dom={t:esc(s.n),b:[...(conto(s).fine?s.fin?[['riapri','Riapri la partita']]:[]:[['chiudi','Chiudi la partita adesso']]),['rivincita','Nuova scheda, stessi giocatori'],['elimina','Elimina la scheda','rosso']]};return disegna()}
 if(z==='chiudi'){V.dom=null;cambia(s,()=>s.fin=1);festa(s,false);return disegna()}if(z==='riapri'){V.dom=null;cambia(s,()=>s.fin=0);return disegna()}
 if(z==='elimina'){V.dom={t:'Elimino questa scheda? Non si recupera.',b:[['eliminasi','Sì, elimina','rosso']]};return disegna()}if(z==='eliminasi'){L=L.map(x=>x.id===s.id?{id:s.id,del:1,up:Date.now()}:x);tieni();sporco=true;spedisci();V={v:'lista'};return disegna()}
 if(z==='rivincita')return crea(s.g,s.n,{tp:s.tp,el:s.el},s.to,s.lo,copia(s.pl));
 if(z==='mano'){const k={r:s.r.length,b:Array(s.pl.length).fill(null),v:''};k.c=ord(s,conto(s),k)[0]??0;if(!ord(s,conto(s),k).length)return;V.k=k;V.giu=true;return disegna()}
 if(z==='riga'){V.k={r:+a,b:[...s.r[+a]],c:+q,v:''};return disegna()}if(z==='col'){if(K.v!=='')K.b[K.c]=valore(K)??0;K.c=+a;K.v='';return disegna()}
 if(z==='canriga'){cambia(s,()=>s.r.splice(K.r,1));V.k=null;return disegna()}if(z==='canlan'){cambia(s,()=>s.r[K.p].splice(K.i,1));V.k=null;return disegna()}
 if(z==='piu'||z==='meno'){cambia(s,()=>s.r[+a]=Math.max(0,s.r[+a]+(z==='piu'?1:-1)));festa(s,pri);return disegna()}
 if(z==='tira'){fila(s);V.giu=s.tp==='zero';return disegna()}if(z==='lan'){V.k={p:+a,i:+q,v:''};return disegna()}if(z==='cas'){V.k={p:+a,j:+q,v:''};return disegna()}if(z==='fra'){V.k={p:+a,i:+q,b:[]};return disegna()}
 if(!K)return;
 if(z==='cif'){if(a==='<')K.v=K.v.slice(0,-1);else if(a==='-')K.v=K.v.startsWith('-')?K.v.slice(1):'-'+(K.v||(s.tp==='mani'&&K.b[K.c]!=null?String(Math.abs(K.b[K.c])):''));else if(K.v.replace('-','').length<5)K.v=(K.v==='0'?'':K.v==='-0'?'-':K.v)+a;Sound.tic();return disegna()}
 if(z==='ok')return conferma(s);if(z==='val'){cambia(s,()=>{s.r[K.p][K.j]=a===''?null:+a});V.k=null;festa(s,pri);return disegna()}
 if(z==='bir'){const u=K.i===s.to-1;K.b.push(+a);const ch=B().chiuso(K.b,u);
  // Correggendo un turno gia' segnato si salva solo quando e' completo
  if(ch||K.seg)cambia(s,()=>{s.r[K.p][K.i]=[...K.b]});if(ch){if(K.seg)fila(s);else V.k=null}festa(s,pri);return disegna()}
 if(z==='bcan'){if(K.b.length){K.b.pop();if(K.seg)cambia(s,()=>{if(K.b.length)s.r[K.p][K.i]=[...K.b];else s.r[K.p].length=K.i})}else if(K.seg){/* indietro di un tiro: l'ultimo che ha finito il turno */const m=Math.max(...s.r.map(l=>l.length)),p=s.r.reduce((t,l,i)=>l.length===m?i:t,-1);if(m){const i=m-1,b2=s.r[p][i].slice(0,-1);cambia(s,()=>{if(b2.length)s.r[p][i]=b2;else s.r[p].length=i});V.k={p,i,b:[...b2],seg:1}}}return disegna()}}
addEventListener('keydown',e=>{if(!V||E.hidden||e.target.matches?.('input')||e.ctrlKey||e.metaKey||!$('sheet').hidden)return;if(e.key==='Escape'){e.preventDefault();return azione(V.dom||V.k?'no':'via')}const s=V.v==='scheda'&&cerca(V.id);if(!V.k||V.dom||!E.querySelector('.k4'))return;const k=/^\d$/.test(e.key)?e.key:e.key==='Backspace'?'<':e.key==='-'&&s.tp==='mani'?'-':null;if(k!=null){e.preventDefault();azione('cif',k)}else if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();azione('ok')}});
return{apri,esci,conto,unisci,MOD}})();
