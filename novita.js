// ---- Non t'arrabbiare, Chiudi la scatola, Due verita' e una bugia. I disegni stanno in novita-viste.js
{
// ================= Non t'arrabbiare
// pos[p][k]: -1 in panchina, 0..39 passi sul percorso contati dalla propria partenza, 40.. caselle di casa
const posto=(s,p)=>s.np===2?p*2:p,asso=(s,p,r)=>(r+posto(s,p)*10)%40;
GAMES.ludo=board({name:"Non t'arrabbiare",cat:'tavolo',np:[2,3,4],open:true,to:np=>np>2?[2,3,4]:[4,3,2],toTitle:'Quante pedine a testa?',toLabel:k=>k+' pedine',casaN:'Partenza veloce',casaSi:true,casa:'Una pedina è già in gioco, e le altre escono col 5 o col 6 invece che solo col 6.',info:'Quattro pedine, un dado e tanta cattiveria. Chi ti finisce sopra ti rimanda in panchina.',posto,asso,
 start(o){const{z,...s}=base('ludo',o);s.to=[2,3,4].includes(+o.to)?+o.to:4;return Object.assign(s,{pts:z(),nostre:!!o.nostre,pos:s.names.map(()=>Array.from({length:s.to},(_,k)=>o.nostre&&!k?0:-1)),d:null,prove:0,ev:null,fs:null})},
 // Dove arriva la pedina k col dado d, o null
 arriva(s,p,k,d){const r=s.pos[p][k],mie=s.pos[p];if(r<0)return(d===6||s.nostre&&d===5)&&!mie.includes(0)?0:null;const a=r+d;if(a>=40+s.to||mie.includes(a))return null;if(a>=40)for(let i=Math.max(40,r+1);i<a;i++)if(mie.includes(i))return null;return a},
 // Le pedine in panchina sono tutte uguali: ne basta una. Col numero giusto si esce per forza, se si puo'
 mosse(s,p,d){const l=[];let base=false;s.pos[p].forEach((r,k)=>{if(r<0&&base)return;if(this.arriva(s,p,k,d)!==null){l.push(k);if(r<0)base=true}});const u=l.find(k=>s.pos[p][k]<0);return u!=null?[u]:l},
 muovi(s,p,k,d){const da=s.pos[p][k],a=this.arriva(s,p,k,d),via=da<0?[0]:Array.from({length:a-da},(_,i)=>da+i+1);s.pos[p][k]=a;let pr=null;if(a<40){const c=asso(s,p,a);s.pos.forEach((l,q)=>{if(q!==p)l.forEach((r,j)=>{if(r>=0&&r<40&&asso(s,q,r)===c){l[j]=-1;pr={q,k:j,da:r}}})})}
  s.ev.m={k,da,via,pr};s.pts[p]=s.pos[p].filter(r=>r>=40).length;s.d=null;s.prove=0;if(pr)s.fs={n:s.n,k:'ludoset',p:pr.q,v:p};if(s.pts[p]===s.to){winOne(s,s.pts);s.fs={n:s.n,k:'ludofine',p,fin:1}}else if(d!==6)this.passa(s,p)},
 passa(s,p){s.prove=0;s.d=null;s.turn=(p+1)%s.np},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.d){if(!this.mosse(s,p,s.d).includes(a.k))return null;const d=s.d;s.ev={p,d,lan:false};this.muovi(s,p,a.k,d);return s}
  if(!a.lancia)return null;const d=rnd(6)+1,l=this.mosse(s,p,d);s.ev={p,d,lan:true};if(l.length===1)this.muovi(s,p,l[0],d);else if(l.length)s.d=d;
  else{s.ev.no=1;/* Senza pedine da muovere si hanno tre tentativi */const fermo=s.pos[p].every(r=>r<0||r>=40);if(d!==6&&fermo&&++s.prove<3)s.ev.ancora=3-s.prove;else if(d!==6)this.passa(s,p);else s.prove=0}return s},
 durata:s=>!s.ev?0:(s.ev.lan?800:0)+(s.ev.m?s.ev.m.via.length*150+120+(s.ev.m.pr?650:0):s.ev.no?500:0),ritardo(s){return this.durata(s)+100},pausa(s){return this.durata(s)+(s.fs?2100:450)},
 cpu(s,p){if(!s.d)return{lancia:1};const l=this.mosse(s,p,s.d);if(!DIFF)return{k:pickOne(l)};const peric=(r)=>{if(r<0||r>=40)return 0;const c=asso(s,p,r);let n=0;s.pos.forEach((m,q)=>{if(q!==p)m.forEach(x=>{if(x<0){if(asso(s,q,0)===c)n+=.6}else if(x<40){const g=(c-asso(s,q,x)+40)%40;if(g>0&&g<7&&x+g<40)n+=1}})});return n};
  const v=l.map(k=>{const da=s.pos[p][k],a=this.arriva(s,p,k,s.d);let x=a*.25+rnd(3);if(a<40){const c=asso(s,p,a);s.pos.forEach((m,q)=>{if(q!==p)m.forEach(r=>{if(r>=0&&r<40&&asso(s,q,r)===c)x+=35+r})})}if(a>=40&&da<40)x+=30;if(da>=40)x-=12;if(da===0&&s.pos[p].includes(-1))x+=14;return x+(peric(da)*(8+da*.3)-peric(a)*(8+a*.3))*(DIFF>1?1:.6)});return{k:l[v.indexOf(Math.max(...v))]}}});

// ================= Chiudi la scatola
const som=l=>l.reduce((a,b)=>a+b,0),combina=(su,t)=>{const o=[];for(let m=1;m<1<<su.length;m++){const l=su.filter((_,i)=>m>>i&1);if(som(l)===t)o.push(l)}return o};
GAMES.scatola=board({name:'Chiudi la scatola',cat:'dadi',np:[2,3,4,5,6],open:true,to:()=>[3,1,5],toTitle:'Quante mani?',toLabel:k=>k===1?'Una mano':k+' mani',info:'Tiri i dadi e abbassi i numeri che fanno quella somma. Quelli che restano in piedi sono i tuoi punti: vince chi ne ha meno.',combina,
 start(o){const{z,...s}=base('scatola',o);return Object.assign(s,{pts:z(),mano:1,fatti:0,ult:z().map(()=>null),su:[1,2,3,4,5,6,7,8,9],d:null,win:null,ev:null,fs:null})},
 // Con 7, 8 e 9 gia' giu' si puo' tirare un dado solo
 uno:s=>!s.su.some(x=>x>6),
 fine(s,p){const v=som(s.su);s.pts[p]+=v;s.ult[p]=v;s.ev.fine={v,su:[...s.su]};s.d=null;s.fs={n:s.n,k:v?'scafine':'scachiusa',p,v};s.su=[1,2,3,4,5,6,7,8,9];s.turn=(p+1)%s.np;if(++s.fatti%s.np===0){if(s.mano>=s.to){const m=s.pts.map(x=>-x);winOne(s,m);const w=best(m),min=Math.min(...s.pts);s.win=s.pts.map(x=>w>=0&&x===min);s.fs={n:s.n,k:w<0?'scapari':'scavinta',p:w<0?null:w,v:min,fin:1}}else s.mano++}},
 play(s0,p,a){if(s0.phase!=='play'||s0.turn!==p||!a)return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;
  if(s.d){const l=a.giu;if(!Array.isArray(l)||!l.length||new Set(l).size!==l.length||l.some(x=>!s.su.includes(x))||som(l)!==som(s.d))return null;s.su=s.su.filter(x=>!l.includes(x));s.ev={p,t:'giu',l,d:s.d};s.d=null;if(!s.su.length)this.fine(s,p);return s}
  if(!a.lancia||a.lancia===1&&!this.uno(s))return null;s.d=Array.from({length:a.lancia===1?1:2},()=>rnd(6)+1);s.ev={p,t:'lancia',d:s.d};if(!combina(s.su,som(s.d)).length)this.fine(s,p);return s},
 durata:s=>s.ev?.t==='lancia'?1150+(s.ev.fine?900:0):s.ev?550:0,ritardo(s){return this.durata(s)+100},pausa(s){return this.durata(s)+(s.fs?2300:650)},
 cpu(s){if(!s.d)return{lancia:this.uno(s)&&som(s.su)<7?1:2};const o=combina(s.su,som(s.d));if(!DIFF)return{giu:pickOne(o)};o.sort((a,b)=>a.length-b.length||Math.max(...b)-Math.max(...a));return{giu:o[0]}},
 won:(s,p)=>!!s.win?.[p],foe:(s,p,q)=>s.win[p]!==s.win[q]});

// ================= Due verita' e una bugia
const ROBOT=[['Ho finito tutti i numeri fino a mille','Non ho mai dormito in vita mia','Mi piace la pizza'],['So contare fino a zero','Una volta ho perso a tris','Ho due gatti'],['Vivo dentro un telefono','Non ho mai preso il raffreddore','Ho la patente'],['Ho il cuore di silicio','Conosco tutte le regole di Bazziga','Ieri sono andato al mare'],['Non so fischiare','Mi spengono spesso a metà frase','So nuotare benissimo']];
GAMES.bugie=board({name:'Due verità e una bugia',cat:'amici',np:[8],min:3,online:true,to:()=>[1,2,3],toTitle:'Quanti giri?',toLabel:k=>k===1?'Un giro':k+' giri',info:'Scrivi tre cose su di te: due vere e una inventata. Gli altri devono trovare la bugia. Da 3 a 8 giocatori.',
 start(o){const{z,...s}=base('bugie',o);return this.scrivi(Object.assign(s,{pts:z(),giro:0,turn:-1,ev:null,fs:null}))},
 scrivi(s){s.giro++;s.passo='scrivi';s.capo=-1;s.fr=s.names.map(()=>null);s.ris=s.names.map(()=>null);s.esito=null;return s},
 tocca(s){s.capo++;s.passo='vota';s.ris=s.names.map((_,p)=>p===s.capo?-1:null);s.esito=null;return s},
 who:s=>s.phase!=='play'?[]:s.names.map((_,p)=>p).filter(p=>s.passo==='scrivi'?!s.fr[p]:s.passo==='vota'?p!==s.capo&&s.ris[p]===null:true),
 play(s0,p,a){if(s0.phase!=='play'||!a||a.g!==s0.giro||!this.who(s0).includes(p))return null;const s=clone(s0);s.n++;s.last=null;s.fs=null;s.ev=null;
  if(s.passo==='scrivi'){const f=(Array.isArray(a.f)?a.f:[]).map(x=>String(x).trim().replace(/\s+/g,' ').slice(0,80));if(f.length!==3||f.some(x=>x.length<2)||new Set(f.map(x=>x.toLowerCase())).size<3||![0,1,2].includes(a.b))return null;const o=mix([0,1,2]);s.ris[p]=1;s.fr[p]={f:o.map(i=>f[i]),b:o.indexOf(a.b)};return s.fr.every(Boolean)?this.tocca(s):s}
  if(a.c!==s.capo)return null;
  if(s.passo==='vota'){if(![0,1,2].includes(a.v))return null;s.ris[p]=a.v;if(!this.who(s).length){const b=s.fr[s.capo].b;s.esito=s.names.map((_,q)=>q===s.capo?s.ris.filter((r,i)=>i!==s.capo&&r!==b).length:s.ris[q]===b?1:0);s.esito.forEach((v,q)=>s.pts[q]+=v);s.passo='svela';s.ev={t:'svela'}}return s}
  if(!a.via)return null;if(s.capo<s.np-1)return this.tocca(s);if(s.giro<s.to)return this.scrivi(s);winOne(s,s.pts);const w=best(s.pts);s.fs={n:s.n,k:w<0?'bugpari':'bugvinta',p:w<0?null:w,v:Math.max(...s.pts),fin:1};return s},
 attesa:s=>s.passo==='scrivi'?240000:60000,ritardo:()=>0,pausa:s=>s.passo==='scrivi'?2500:s.passo==='vota'?1800+rnd(2500):s.bots.every(Boolean)?3000:20000,
 cpu(s){if(s.passo==='scrivi')return{g:s.giro,f:pickOne(ROBOT),b:2};if(s.passo==='vota')return{g:s.giro,c:s.capo,v:rnd(3)};return{g:s.giro,c:s.capo,via:1}}});
}
