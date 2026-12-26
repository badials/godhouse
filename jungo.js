// ---- Jungo. 64 carte da 1 a 8 e 8 doppie. La mano non si riordina: si giocano solo carte uguali e vicine
{
const JV=c=>c<64?[(c>>3)+1]:(k=>[2*k+1,2*k+2])(c-64>>1),
 batte=(t,k,v)=>!t||k>t.c.length||k===t.c.length&&v>t.v,
 // Tutti i gruppi giocabili: a = posto della prima carta, k = quante, v = numero
 gruppi=(h,t)=>{const l=[];h.forEach((c,a)=>{for(const v of JV(c))for(let k=1;a+k<=h.length&&JV(h[a+k-1]).includes(v);k++)if(batte(t,k,v))l.push({a,k,v})});return l},
 // Quanto manca a finire: ogni gruppo costa una giocata, di piu' se e' debole
 costo=h=>{const d=[0];for(let i=1;i<=h.length;i++)d[i]=1e9;h.forEach((c,a)=>{for(const v of JV(c))for(let k=1;a+k<=h.length&&JV(h[a+k-1]).includes(v);k++)d[a+k]=Math.min(d[a+k],d[a]+1+Math.max(0,1-(k-1)*.55-v*.05))});return d[h.length]},
 via=(h,a,k)=>[...h.slice(0,a),...h.slice(a+k)],metti=(h,i,l)=>[...h.slice(0,i),...l,...h.slice(i)],
 dove=(h,l)=>{let b=[1e9,0];for(let i=0;i<=h.length;i++){const x=costo(metti(h,i,l));if(x<b[0])b=[x,i]}return b};
GAMES.jungo=board({name:'Jungo',cat:'carte',np:[2,3,4,5],games:true,to:()=>[2,1,3],JV,batte,gruppi,info:'Resta senza carte per primo. Giochi solo carte uguali e vicine, e la mano non si può riordinare. Se non superi il tavolo, peschi dalla giungla.',
 start(o){const{z,...s}=base('jungo',o),d=mix([...Array(72).keys()]),n=o.np<4?10:8;return Object.assign(s,{tot:o.tot||z(),hands:fill(o.np,()=>d.splice(0,n)),mazzo:d,sca:[],tav:null,passo:'gioca',car:null,prese:[],tolte:0,ev:null,fs:null})},
 mosse:(s,p)=>s.passo==='gioca'?gruppi(s.hands[p],s.tav):[],
 // Con la carta pescata: da sola o insieme a un gruppo uguale della mano
 rilanci:(s,p)=>s.car===null?[]:JV(s.car).flatMap(v=>[...(batte(s.tav,1,v)?[{a:0,k:0,v}]:[]),...gruppi(s.hands[p],null).filter(m=>m.v===v&&batte(s.tav,m.k+1,v))]),
 gira(s){s.passo='gioca';s.tolte=0;s.turn=(s.turn+1)%s.np;if(s.tav?.p===s.turn){s.sca.push(...s.tav.c);s.tav=null;s.ev.libero=1}},
 cala(s,p,c,v){const t=s.tav;s.tav={p,c,v};if(!s.hands[p].length){if(t)s.sca.push(...t.c);closeGame(s,p);s.last=null;s.fs={n:s.n,k:'jufine',p,fin:1};return s}if(t){s.prese=t.c;s.tolte=0;s.passo='prendi'}else this.gira(s);return s},
 play(s0,p,a){if(s0.phase!=='play'||!a||s0.turn!==p||a.n!==s0.n)return null;const s=clone(s0),h=s.hands[p],sua=(l,m)=>l.some(x=>x.a===m.a&&x.k===m.k&&x.v===m.v),posto=i=>Number.isInteger(i)&&i>=0&&i<=h.length;s.n++;s.last=null;s.fs=null;
  if(s.passo==='gioca'){
   if(a.pesca){if(!s.tav)return null;if(!s.mazzo.length){s.mazzo=mix(s.sca);s.sca=[]}s.ev={p,t:'pesca'};if(!s.mazzo.length){s.ev.t='passa';this.gira(s);return s}s.car=s.mazzo.pop();s.passo='pescata';return s}
   if(!a.m||!sua(this.mosse(s,p),a.m))return null;const c=h.slice(a.m.a,a.m.a+a.m.k);s.hands[p]=via(h,a.m.a,a.m.k);s.ev={p,t:'gioca',k:c.length,v:a.m.v};return this.cala(s,p,c,a.m.v)}
  if(s.passo==='pescata'){const x=s.car;
   if(a.m){if(!sua(this.rilanci(s,p),a.m))return null;const c=[x,...h.slice(a.m.a,a.m.a+a.m.k)];s.car=null;s.hands[p]=via(h,a.m.a,a.m.k);s.ev={p,t:'jungo',k:c.length,v:a.m.v};s.fs={n:s.n,k:'jungo',p,v:c.length+' × '+a.m.v};return this.cala(s,p,c,a.m.v)}
   if(a.butta){s.sca.push(x);s.car=null;s.ev={p,t:'scarta',c:[x]};this.gira(s);return s}
   if(!posto(a.i))return null;s.hands[p]=metti(h,a.i,[x]);s.car=null;s.ev={p,t:'tiene',c:[x]};this.gira(s);return s}
  // Carte superate: tutte nello scarto, oppure tutte in mano, insieme o una alla volta
  if(a.butta){if(s.tolte)return null;s.sca.push(...s.prese);s.ev={p,t:'scarta',c:s.prese};s.prese=[];this.gira(s);return s}
  if(!posto(a.i))return null;const l=a.una?s.prese.slice(0,1):s.prese;s.hands[p]=metti(h,a.i,l);s.prese=s.prese.slice(l.length);s.tolte+=l.length;s.ev={p,t:'prende',c:l};if(!s.prese.length)this.gira(s);return s},
 ritardo:s=>s.fs?.k==='jungo'?650:s.fs?.fin?700:0,pausa:s=>s.passo==='gioca'?1500:1150,
 cpu(s,p){const h=s.hands[p],n=s.n,r=()=>Math.random()*.25,poche=Math.min(...s.hands.filter((_,q)=>q!==p).map(x=>x.length))<4;
  if(s.passo==='gioca'){let b=[s.tav?costo(h)-.5+r()+(poche?.4:0):1e9,{n,pesca:1}];for(const m of this.mosse(s,p)){const y=via(h,m.a,m.k),x=y.length?costo(y)+m.k*(s.tav?.04:0)+r():-9;if(x<b[0])b=[x,{n,m}]}return b[1]}
  if(s.passo==='pescata'){const[c,i]=dove(h,[s.car]);let b=[costo(h)+.1,{n,butta:1}];if(c+.15<b[0])b=[c+.15,{n,i}];for(const m of this.rilanci(s,p)){const y=via(h,m.a,m.k),x=y.length?costo(y)-.35+r():-9;if(x<b[0])b=[x,{n,m}]}return b[1]}
  const[c,i]=dove(h,s.prese);return s.tolte||c+.2<costo(h)?{n,i}:{n,butta:1}}});
}
