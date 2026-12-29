// ---- Icone dei giochi di carte e da scala: ogni gioco mostra le carte che contano davvero
{const K='#26130c',Y='#f7c53f',R='#c5281f',S=`stroke="${K}" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"`,P=VIEWS.pezzi,
 // una carta (qualsiasi disegno svg) come gruppo largo w, centrato in x,y e girato di r gradi
 q=(svg,x,y,w,r=0)=>{const m=svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/),W=+m[1],H=+m[2],k=w/W;return`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k.toFixed(4)}) translate(${-W/2} ${-H/2})"><rect x="-3" y="-3" width="${W+6}" height="${H+6}" rx="10" fill="${K}"/>${svg.replace(/^\s*<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'')}</g>`},
 pia=c=>carta0(c),f=c=>P.fcard(c,false),carta0=c=>VIEWS.disegno(c),dorso=()=>`<svg viewBox="0 0 100 170"><rect width="100" height="170" rx="7" fill="#fbf1d9"/><rect x="7" y="7" width="86" height="156" rx="4" fill="#23528f"/><path d="M50 40l26 45-26 45-26-45z" fill="none" stroke="${Y}" stroke-width="6"/><circle cx="50" cy="85" r="9" fill="${Y}"/></svg>`,
 I=(x,w=84)=>`<svg viewBox="0 0 ${w} 72" aria-hidden="true">${x}</svg>`,
 // ventaglio: carte in fila attorno a un perno in basso
 ven=(l,w,passo,cx=42,cy=36,rag=55)=>l.map((s,i)=>{const a=(i-(l.length-1)/2)*passo,t=a*Math.PI/180;return q(s,+(cx+rag*Math.sin(t)).toFixed(1),+(cy+rag-rag*Math.cos(t)).toFixed(1),w,a)}).join(''),
 boll=(t,x,y,r=11,c=Y,k=K,z=12)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${S}/><text x="${x}" y="${y+z*.36}" font-size="${z}" font-weight="900" text-anchor="middle" fill="${k}" style="font-family:inherit">${t}</text>`,
 palla=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k}) translate(-30 -30)"><circle cx="30" cy="30" r="26" fill="#fff6e2" stroke="${K}" stroke-width="3.500"/><path d="M30 19l10.500 7.600-4 12.300h-13l-4-12.300z" fill="${K}"/><path d="M30 19V5M40.500 26.600 54 22M36.500 38.900 45 50M23.500 38.900 15 50M19.500 26.600 6 22" stroke="${K}" stroke-width="3.500" fill="none"/></g>`;
VIEWS.carteIco={
 briscola:()=>I(q(pia(20),42,36,38)),
 tressette:()=>I(ven([22,2,12].map(pia),27,20)),
 scopa:()=>I(q(pia(6),42,29,33),84).replace("84 72","84 86").replace("</svg>",q(dorso(),43.5,71,26,90)+q(dorso(),42.5,68.500,26,90)+q(dorso(),41.5,66,26,90)+"</svg>"),
 bazziga:()=>I(q(pia(31),42,36,38)),
 goal:()=>I(q(pia(4),24,35,28,-12)+q(pia(14),55,36,28,12)+palla(40,50,.72)),
 ultima:()=>I(ven([14,36,66,104].map(c=>P.ucard(c)),29,15)),
 salta:()=>I(q(pia(28),25,38,31,-7)+q(pia(29),53,39,31,7)),
 scalda:()=>I(q(pia(10),30,42,32,-14)+`<g transform="translate(29 1) rotate(12 25 30) scale(.235)">${P.manoSvg(45).replace(/^<svg[^>]*>/,m=>`<g style="${(m.match(/style="([^"]*)"/)||[])[1]||''}">`).replace(/<\/svg>\s*$/,'</g>')}</g>`),
 nero:()=>I(q(pia(30),42,43,33)+`<g transform="rotate(-9 42 18)"><path d="M29 1q13 4 26 0l-2.500 18h-21z" fill="#3a2a30" stroke="${K}" stroke-width="2.500"/><path d="M31 11.500q11 3 22 0l-1 6.500H32z" fill="${R}"/><path d="M21 17q21 7 42 0l1 5q-22 9-44 0z" fill="#3a2a30" stroke="${K}" stroke-width="2.500" stroke-linejoin="round"/></g>`),
 memory:()=>I(q(dorso(),18,40,25,-8)+q(pia(9),41,38,27)+q(pia(9),65,40,27,7)),
 dubito:()=>I(q(pia(7),27,34,32,-12)+q(dorso(),53,34,32,9)+boll('?',64,57,13,Y,K,18)),
 sette:()=>I(q(pia(26),25,36,30,-8)+q(pia(9),52,38,30,8)+boll('7½',39,58,13,R,'#fff',13)),
 ruba:()=>I(q(pia(29),30,40,31,-4)+q(pia(29),27,37,31,-4)+`<g transform="translate(60 45) rotate(-68) scale(.21) translate(-100 -125)">${P.manoSvg(4).replace(/^<svg[^>]*>/,m=>`<g style="${(m.match(/style="([^"]*)"/)||[])[1]||''}">`).replace(/<\/svg>\s*$/,'</g>')}</g>`),
 scopone:()=>I(ven([26,16,36,6].map(pia),26,15)),
 chiamata:()=>I(`<g transform="translate(3 7) scale(.88)"><path d="M8 5h68q5 0 5 5v44q0 5-5 5H36L22 70l2-11H8q-5 0-5-5V10q0-5 5-5z" fill="#fff6e2" ${S}/>`+q(pia(30),24,32,27)+q(dorso(),58,32,27)+`<text x="58" y="43" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" stroke="${K}" stroke-width="5" paint-order="stroke" style="font-family:inherit">?</text></g>`),
 corsa:()=>I(q(pia(38),66,41,28)+q(pia(8),39,34,28)+`<g transform="translate(80 0) scale(-1 1)"><path d="M68 70V6" ${S} stroke-width="4"/><path d="M52 6h16v16H52z" fill="#fff" ${S}/><path d="M52 6h5.300v5.300H52zM62.600 6H68v5.300h-5.400zM57.300 11.300h5.300v5.300h-5.300zM52 16.600h5.300V22H52zM62.600 16.600H68V22h-5.400z" fill="${K}"/></g>`),
 scala40:()=>I(ven([f(10),f(11),f(12)],30,19)+boll('40',66,59,12,Y,K,14)),
 ramino:()=>I(ven([f(44),f(45),f(46),f(47)],28,15)),
 burraco:()=>I([4,5,6,7,8,9,10].map((c,i)=>q(f(c),17+i*8.300,36+Math.abs(i-3)*1.200,31,(i-3)*4)).join('')),
 pinnacola:()=>I(ven([f(40),f(104),f(14)],30,19)),
 machiavelli:()=>I([7,20,33].map((c,i)=>q(f(c),14+i*13,20,21)).join('')+[28,29,30,31].map((c,i)=>q(f(c),31+i*13,53,21)).join('')),
 poker:()=>I(ven([f(0),f(26),f(13),f(39)],28,15)),
 blackjack:()=>I(q(f(39),27,34,36,-9)+q(f(10),54,34,36,9)+boll('21',42,58,13,K,Y,15))};}
