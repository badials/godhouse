// ---- Serata Godhouse: tanti giochi brevi di fila con le stesse persone. Lo stato e' quello del gioco in corso piu' il campo ser
var SERATA=(()=>{
const POOL='tris quattro memory ruba vero vicino prima rigori freccette bowling minigolf braccio pong basket arco diecimila salta nero dubito briscola scalda bocce carri hockey corsa sette bugia ultima'.split(' '),
 va=(g,n,cpu)=>{const G=GAMES[g];return G&&!G.coop&&(G.min?n>=G.min&&n<=G.np[0]:G.np.includes(n))&&(!cpu||!G.online||G.cpuNp)},
 pesca=(n,k,cpu)=>{const l=POOL.filter(g=>va(g,n,cpu));for(let i=l.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[l[i],l[j]]=[l[j],l[i]]}
  // mai due giochi della stessa categoria di fila, se si puo'
  const o=[];while(o.length<k&&l.length){const c=o.length?GAMES[o.at(-1)].cat||'carte':'',i=Math.max(0,l.findIndex(g=>(GAMES[g].cat||'carte')!==c));o.push(l.splice(i,1)[0])}return o},
 vince=s=>{const G=GAMES[s.game];return s.names.map((_,p)=>G.won?+!!G.won(s,p):+(best(s.tot||s.goals||s.pts)===side(s,p)))},
 // Tre punti a chi vince; se nessuno vince, uno a testa
 punti=s=>{const v=vince(s),n=v.reduce((a,b)=>a+b,0);return s.ser.pt.map((x,p)=>x+(n?v[p]*3:1))},
 apri=(o,ser)=>{const g=ser.l[ser.i],G=GAMES[g],t=goals(g,o.np);return{...G.start({game:g,np:o.np,names:o.names,ids:o.ids,bots:o.bots,n:o.n,first:(o.first||0)+ser.i,to:t.length?Math.min(...t):undefined,lun:G.lun?G.lun[0]:undefined,nostre:!!G.casaSi}),ser}},
 ultimo=s=>s.ser.i>=s.ser.l.length-1,
 inizia=o=>{const k=+o.ser?.l.length||+o.lun||5;return apri(o,{l:pesca(o.np,k,!o.ids),i:0,pt:o.names.map(()=>0)})},
 avanti=s=>ultimo(s)?inizia({...s,first:(s.first||0)+1}):apri(s,{...s.ser,i:s.ser.i+1,pt:punti(s)});
GAMES.serata=board({name:'Serata Godhouse',cat:'gruppo',np:[8],min:2,online:true,cpuNp:4,lun:[3,5,7],lunDef:5,lunTitle:'Quanti giochi?',lunBtn:k=>k+' giochi',lunLabel:k=>k+' giochi a sorpresa',info:'Giochi brevi a sorpresa, uno dopo l\'altro, sempre con le stesse persone. Tre punti a chi vince: alla fine c\'è il campione della serata.',start:inizia,play:()=>null,cpu:()=>null,
 rules:'<h3>Come funziona</h3><ul><li>Entrano da 2 a 8 persone, ognuna dal suo dispositivo.</li><li>Si pescano a sorte 3, 5 o 7 giochi brevi, adatti a quante persone siete.</li><li>Finito un gioco, quando tutti toccano il tasto parte il successivo.</li></ul><h3>Punti</h3><p>Tre punti a chi vince ogni gioco. Se non vince nessuno, un punto a testa. Chi ne ha di più alla fine è il campione della serata.</p><p>Ogni gioco vale anche per la classifica, come una partita normale.</p>'});
VIEWS.serata={nochips:true,draw:()=>''};
return{POOL,va,punti,ultimo,avanti,vince}})();

// ---- Ritrovo: stanza senza gioco. Chi c'e' entra, ognuno vota e chi ha aperto fa partire il piu' votato
GAMES.ritrovo=board({name:'Un gioco insieme',cat:'ritrovo',np:[8],min:2,online:true,info:'',start:s=>s,play:()=>null,cpu:()=>null,rules:'<p>Chi c\'è entra nella stanza. Ognuno tocca il gioco che vorrebbe e chi ha fatto la richiesta fa partire il più votato.</p>'});
VIEWS.ritrovo={nochips:true,draw:()=>''};
