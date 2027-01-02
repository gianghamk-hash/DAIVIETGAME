// Canvas-native authored motifs. No combat RNG, damage, movement or targeting is changed here.
const TAU = Math.PI * 2;
function line(c, points, close = false, fill = false) {
  c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  if (close) c.closePath(); fill ? c.fill() : c.stroke();
}
function oval(c, x, y, rx, ry = rx, angle = 0, fill = false) {
  c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, TAU); fill ? c.fill() : c.stroke();
}
function arc(c, x, y, r, from, to) { c.beginPath(); c.arc(x, y, r, from, to); c.stroke(); }
function polygon(c, n, radius, rotation = 0, fill = false) {
  line(c, Array.from({ length: n }, (_, i) => [Math.cos(rotation + i * TAU / n) * radius, Math.sin(rotation + i * TAU / n) * radius]), true, fill);
}
function curve(c, a, b, d, e) { c.beginPath(); c.moveTo(...a); c.bezierCurveTo(...b, ...d, ...e); c.stroke(); }
function petals(c, count, radius, size, rotation = 0) {
  for (let i = 0; i < count; i++) {
    const a = rotation + i * TAU / count;
    oval(c, Math.cos(a) * radius, Math.sin(a) * radius, size, size * .36, a);
  }
}
function sword(c, angle = -.6) {
  c.save(); c.rotate(angle);
  line(c, [[-.12, .7], [-.12, -.65], [0, -.95], [.12, -.65], [.12, .7]], true);
  line(c, [[-.35, .42], [.35, .42]]); line(c, [[0, .7], [0, 1]]); c.restore();
}
function cup(c, x = 0, y = 0, size = 1) {
  c.save(); c.translate(x, y); c.scale(size, size);
  line(c, [[-.5, -.2], [-.4, .4], [.35, .4], [.5, -.2]], true);
  oval(c, 0, -.2, .5, .12); arc(c, .5, .08, .22, -1.5, 1.5); c.restore();
}
export function drawSkillMotif(c, motif, x, y, radius, t, primary, secondary) {
  c.save(); c.translate(x, y); c.scale(radius, radius);
  c.strokeStyle = primary; c.fillStyle = primary; c.lineWidth = .055; c.lineCap = 'round'; c.lineJoin = 'round';
  const child = (name, size = 1, rotation = 0) => { c.save(); c.rotate(rotation); drawSkillMotif(c, name, 0, 0, size, t, primary, secondary); c.restore(); };
  switch (motif) {
    case 'courierKnot':line(c,[[-.75,-.4],[.4,-.4],[.4,.35],[-.75,.35]],true);line(c,[[-.75,-.4],[-.2,.05],[.4,-.4]]);for(let i=0;i<3;i++)line(c,[[.5,-.35+i*.3],[1,-.5+i*.3]]);break;
    case 'ferryRope':arc(c,0,-.15,.6,0,Math.PI*2);line(c,[[-.7,-.5],[.6,.7],[1,.7]]);for(let i=0;i<2;i++)arc(c,-.2,.6+i*.25,.7,0,Math.PI);break;
    case 'timberBrace':line(c,[[-.8,.7],[-.8,-.65],[.8,-.65],[.8,.7]],true);line(c,[[-.8,.7],[0,-.5],[.8,.7]]);line(c,[[-1,.9],[1,.9]]);break;
    case 'watchGate':for(const x of [-.65,.65])line(c,[[x,.8],[x,-.7]]);line(c,[[-.9,-.7],[.9,-.7]]);line(c,[[-.4,.7],[.4,-.4],[.65,-.65]]);break;
    case 'medicThread':line(c,[[-1,.1],[-.55,.1],[-.3,-.55],[0,.65],[.3,-.3],[.5,.1],[1,.1]]);arc(c,0,0,.95,-2.7,-.5);break;
    case 'trailMarks':for(let i=0;i<4;i++){const x=(i%2?.3:-.3),y=-.8+i*.45;arc(c,x,y,.12,0,Math.PI*2);line(c,[[x-.1,y+.18],[x+.12,y+.18]]);}break;
    case 'witnessPages':for(let i=0;i<3;i++){const x=-.75+i*.25;line(c,[[x,-.8+i*.15],[x+.8,-.8+i*.15],[x+.8,.7+i*.1],[x,.7+i*.1]],true);}line(c,[[-.35,-.1],[.25,-.1]]);break;
    case 'caravanGuard':line(c,[[-.9,-.5],[.6,-.5],[.8,.3],[-.7,.3]],true);for(const x of [-.5,.6])arc(c,x,.55,.23,0,Math.PI*2);line(c,[[-1,-.85],[1,-.85]]);break;
    case 'swordPause':sword(c,1);arc(c,0,0,.9,-2.8,-.4);line(c,[[-.9,.6],[-.3,.6],[-.3,.2]]);break;
    case 'harborBeacon':line(c,[[-.3,.7],[-.15,-.8],[.15,-.8],[.3,.7]],true);for(const k of [-1,1]){line(c,[[k*.25,-.65],[k*.95,-.9]]);line(c,[[k*.25,-.4],[k,-.25]]);}arc(c,0,.8,.9,Math.PI,Math.PI*2);break;
    case 'staffSweep':
      c.rotate(-1.1 + t * 1.8); line(c, [[-1, -.07], [1, -.07], [1, .07], [-1, .07]], true); arc(c, 0, 0, .8, -.8, 1.5); break;
    case 'yinYang':
      oval(c, 0, 0, .85); c.fillStyle = secondary; oval(c, 0, -.42, .4, .4, 0, true); oval(c, 0, -.42, .09, .09, 0, true); c.fillStyle = primary; oval(c, 0, .42, .4, .4, 0, true); c.fillStyle = '#163740'; oval(c, 0, .42, .09, .09, 0, true); break;
    case 'lotusStream': petals(c, 7, .38, .42, t * .3); line(c, [[0, .05], [0, -.5], [0, .5], [0, 0], [-.4, 0], [.4, 0]]); break;
    case 'dartFan':
      for (const a of [-.65, 0, .65]) { c.save(); c.rotate(a); line(c, [[-.08, .7], [0, -.8], [.08, .7], [0, .4]], true); c.restore(); } break;
    case 'bellShock':
      curve(c, [-.7, .4], [-.6, -.9], [.6, -.9], [.7, .4]); line(c, [[-.8, .4], [.8, .4]]); oval(c, 0, .53, .13); arc(c, 0, 0, 1.1, .1, 3); break;
    case 'poisonFog':
      for (let i = 0; i < 7; i++) { const a = i * 2.4; oval(c, Math.cos(a) * .55, Math.sin(a) * .4, .28 + t * .06, .23); } break;
    case 'brushBeam':
      c.lineWidth = .12; curve(c, [-.9, .5], [-.4, -.6], [.3, .7], [.9, -.6]); line(c, [[-.4, -.6], [.3, -.4], [-.3, .6]]); break;
    case 'shadowDash':
      for (let i = 0; i < 3; i++) { c.globalAlpha *= .8; curve(c, [-1 + i * .2, .4], [-.3, -.8], [.3, -.8], [.8 + i * .1, .3]); } break;
    case 'woodfishPulse': oval(c, 0, 0, .65, .42); line(c, [[-.5, .05], [.45, -.08]]); for (const r of [.85, 1.1]) arc(c, 0, 0, r, -.6, .7); break;
    case 'fireArrow':
      line(c, [[-.9, .5], [.7, -.5], [.3, -.5], [.7, -.5], [.6, -.1]]); c.strokeStyle = secondary; curve(c, [-.7, .3], [-.9, -.2], [-.2, -.4], [-.1, -.9]); break;
    case 'teaSteam': cup(c, 0, .2); for (const n of [-.3, 0, .3]) curve(c, [n, -.2], [n - .2, -.4], [n + .2, -.6], [n, -.9]); break;
    case 'twinSlash':
      for (let i = 0; i < 5; i++) { const y = -.65 + i * .3; line(c, [[-.85, y + .5], [.8, y - .4]]); } break;
    case 'turtleShell': polygon(c, 6, .85, Math.PI / 6); polygon(c, 6, .4, Math.PI / 6); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * TAU / 6; line(c, [[Math.cos(a) * .4, Math.sin(a) * .4], [Math.cos(a) * .85, Math.sin(a) * .85]]); } break;
    case 'toadBurst':
      oval(c, 0, .15, .56, .4); oval(c, -.28, -.28, .17); oval(c, .28, -.28, .17); line(c, [[-.5, .2], [-.85, .65], [-.45, .55]]); line(c, [[.5, .2], [.85, .65], [.45, .55]]); petals(c, 6, .9, .1); break;
    case 'featherVeil':
      for (let i = 0; i < 5; i++) { const a = i * .35 - .7; c.save(); c.rotate(a); oval(c, 0, -.35, .15, .6, a); line(c, [[0, .7], [0, -.8]]); c.restore(); } break;
    case 'silkCharm': curve(c, [-1, .4], [-.5, -1], [.5, 1], [1, -.4]); curve(c, [-1, .6], [-.5, -.8], [.5, 1.2], [1, -.2]); oval(c, 0, 0, .12); break;
    case 'pillOrbit': polygon(c, 6, .3); for (let i = 0; i < 5; i++) { const a = t * 3 + i * TAU / 5; oval(c, Math.cos(a) * .7, Math.sin(a) * .7, .13, .13, 0, true); } break;
    case 'ironCharge': arc(c, 0, 0, .65, Math.PI, TAU); line(c, [[-.65, 0], [-.4, .7], [.4, .7], [.65, 0]]); line(c, [[-.8, .4], [.8, -.1], [.2, .3]]); break;
    case 'executionCross': c.lineWidth = .14; line(c, [[-.8, -.9], [.8, .9]]); c.strokeStyle = secondary; line(c, [[-.8, .9], [.8, -.9]]); polygon(c, 4, .85, 0); break;
    case 'wineSplash': cup(c, 0, .2, .8); petals(c, 9, .7, .12, t); break;
    case 'bridgeArc': arc(c, 0, .5, .9, Math.PI, TAU); for (const x of [-.7, -.35, 0, .35, .7]) line(c, [[x, -.5], [x, .5]]); break;
    case 'herbBud': line(c, [[0, .9], [0, -.6]]); for (const i of [-1, 1]) for (const y of [-.3, .25]) oval(c, i * .25, y, .35, .12, i * -.5); oval(c, 0, -.7, .17, .26); break;
    case 'bambooBroom': line(c, [[-.8, -.8], [.2, .2]]); for (let i = 0; i < 7; i++) line(c, [[.05, .05], [.3 + i * .1, .9 - i * .09]]); petals(c, 3, .7, .12); break;
    case 'woodenBlade': sword(c, -.75); c.strokeStyle = secondary; oval(c, .5, -.2, .35, .1, -.6); break;
    case 'courierWave': line(c, [[-.7, -.4], [.7, -.4], [.7, .45], [-.7, .45]], true); line(c, [[-.7, -.4], [0, .1], [.7, -.4]]); arc(c, 0, 0, 1, -.6, .6); break;
    case 'hollowChime': oval(c, 0, 0, .75, .4); oval(c, .25, 0, .3, .12); line(c, [[-.9, -.8], [.3, -.2]]); arc(c, 0, 0, 1, .15, 1.3); break;
    case 'anchorChain': line(c, [[0, -.65], [0, .8]]); oval(c, 0, -.75, .15); arc(c, 0, .1, .65, .2, 2.95); line(c, [[-.65, .2], [-.65, .55], [-.25, .4]]); line(c, [[.65, .2], [.65, .55], [.25, .4]]); break;
    case 'rollingStones': for (let i = 0; i < 3; i++) { c.save(); c.translate((i - 1) * .6, .25 - i * .25); c.rotate(t * 3 + i); polygon(c, 7, .34); c.restore(); } break;
    case 'gatePillars': line(c, [[-.8, .8], [-.8, -.4], [.8, -.4], [.8, .8]]); line(c, [[-.9, -.4], [0, -.9], [.9, -.4]]); line(c, [[-.45, -.4], [-.45, .8], [.45, .8], [.45, -.4]]); break;
    case 'needleWeave': for (let i = 0; i < 4; i++) { const y = -.6 + i * .4; line(c, [[-.9, y], [.9, -y]]); oval(c, -.75, y * .8, .08, .03); } break;
    case 'bronzePalm': line(c, [[-.5, .75], [-.7, .1], [-.45, -.05], [-.4, -.65], [-.2, -.75], [-.1, -.1], [0, -.9], [.2, -.9], [.25, -.1], [.45, -.7], [.6, -.55], [.7, .2], [.4, .75]], true); break;
    case 'willowBlade': sword(c, .6); for (let i = 0; i < 5; i++) oval(c, -.6 + i * .25, .5 - i * .2, .25, .07, -.8); break;
    case 'bambooPulse': for (const x of [-.4, .1, .5]) { line(c, [[x, .85], [x, -.8]]); for (const y of [-.5, 0, .5]) line(c, [[x - .08, y], [x + .08, y]]); } oval(c, -.6, -.1, .3, .08, -.6); break;
    case 'basketNet': for (let i = 0; i < 5; i++) { const p = -.8 + i * .4; line(c, [[p, -.8], [p, .8]]); line(c, [[-.8, p], [.8, p]]); } oval(c, 0, 0, 1, .85); break;
    case 'sixCups': for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t; cup(c, Math.cos(a) * .7, Math.sin(a) * .7, .32); } break;
    case 'craneGuard': curve(c, [-.7, .5], [-.3, -.4], [.3, -.2], [.15, -.8]); line(c, [[.15, -.8], [.65, -.65], [.2, -.55]]); curve(c, [0, 0], [.4, -.6], [1, -.5], [.85, .3]); line(c, [[-.05, .3], [0, .95], [.3, .95]]); break;
    case 'lotusNeedles': petals(c, 6, .32, .35); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; line(c, [[Math.cos(a) * .55, Math.sin(a) * .55], [Math.cos(a), Math.sin(a)]]); } break;
    case 'gullFlights': for (let i = 0; i < 3; i++) { const x = (i - 1) * .65, y = i % 2 ? -.4 : .2; curve(c, [x - .35, y - .15], [x - .1, y - .5], [x, y + .1], [x, y + .1]); curve(c, [x, y + .1], [x + .1, y - .5], [x + .35, y - .15], [x + .4, y - .15]); } break;
    case 'skyCalligraphy': c.lineWidth = .13; curve(c, [-.8, -.6], [.9, -.7], [-.6, .8], [.8, .7]); line(c, [[-.5, 0], [.7, -.2]]); break;
    case 'mountainGate': line(c, [[-1, .7], [-.6, -.5], [-.1, .2], [.4, -.9], [1, .7]], true); line(c, [[-.2, .7], [-.2, .2], [.25, .2], [.25, .7]]); break;
    case 'peachPetals': petals(c, 5, .4, .38, t * 2); c.strokeStyle = secondary; cup(c, 0, .25, .4); break;
    case 'nightCuckoo': curve(c, [-.6, .5], [-.4, -.9], [.2, -.9], [.5, -.2]); line(c, [[.5, -.2], [.85, -.05], [.4, .1]]); petals(c, 5, .8, .12, -t); break;
    case 'moonStrings': arc(c, 0, 0, .9, .4, TAU - .4); arc(c, .35, 0, .7, .6, TAU - .6); for (const y of [-.4, -.1, .2, .5]) line(c, [[-.8, y], [.55, y]]); break;
    case 'thunderBell': child('bellShock', .72); c.strokeStyle = secondary; for (const x of [-.8, .7]) line(c, [[x, -.9], [x - .2, -.2], [x + .15, -.2], [x - .05, .7]]); break;
    case 'puppetThreads': for (let i = 0; i < 5; i++) { const x = (i - 2) * .38; line(c, [[x, -.9], [Math.sin(i + t) * .4, .2], [x, .8]]); oval(c, x, .8, .08); } break;
    case 'rainSword': sword(c, -.3); c.strokeStyle = secondary; for (let i = 0; i < 6; i++) { const x = (i - 3) * .3; line(c, [[x, -.8], [x - .25, -.35]]); } break;
    case 'lotusLanterns': petals(c, 5, .4, .35); line(c, [[-.35, -.1], [-.25, -.7], [.25, -.7], [.35, -.1]], true); oval(c, 0, -.35, .08, .2); break;
    case 'dragonFist': curve(c, [-1, .5], [-.4, -.6], [.1, .9], [.8, -.4]); line(c, [[.8, -.4], [.4, -.8], [.8, -.7], [1, -.9], [.9, -.3], [.55, -.1]]); oval(c, .8, -.5, .05, .05, 0, true); break;
    case 'phoenixWings': for (const side of [-1, 1]) for (let i = 0; i < 5; i++) curve(c, [0, .45], [side * .5, -.8], [side * (1 - i * .1), -.7 + i * .2], [side * .85, .6 - i * .2]); oval(c, 0, -.2, .1, .45); break;
    case 'infinityCut': curve(c, [0, 0], [-1.4, -1.2], [-1.4, 1.2], [0, 0]); curve(c, [0, 0], [1.4, -1.2], [1.4, 1.2], [0, 0]); sword(c, .75); break;
    case 'goldenPeak': child('mountainGate'); child('bronzePalm', .45); petals(c, 8, 1, .1); break;
    case 'diamondWall': polygon(c, 8, 1); polygon(c, 8, .8, .4); child('turtleShell', .6); break;
    case 'dualTaiji': child('yinYang', .65); sword(c, -.8); sword(c, .8); break;
    case 'voidTaiji': child('yinYang'); for (const r of [1.1, 1.25]) arc(c, 0, 0, r, t, t + 4.8); break;
    case 'dragonStaff': child('dragonFist'); child('staffSweep', .8); break;
    case 'drunkFootsteps': for (let i = 0; i < 5; i++) oval(c, Math.sin(i * 2) * .6, -.8 + i * .35, .12, .23, Math.sin(i)); child('wineSplash', .45); break;
    case 'nineNeedles': for (let i = 0; i < 9; i++) { const a = i * TAU / 9; line(c, [[Math.cos(a) * .3, Math.sin(a) * .3], [Math.cos(a), Math.sin(a)]]); } petals(c, 3, .25, .18); break;
    case 'lotusSanctuary': child('lotusStream', .8); arc(c, 0, .2, 1, Math.PI, TAU); petals(c, 9, 1.1, .2, t); break;
    case 'hundredVenoms': child('dartFan'); for (let i = 0; i < 12; i++) { const a = i * 2.4; oval(c, Math.cos(a), Math.sin(a) * .7, .07, .12, a); } break;
    case 'phantomStep': child('shadowDash'); child('featherVeil', .7, -.5); break;
    case 'commandFlag': line(c, [[-.55, 1], [-.55, -1], [.7, -.8], [.4, -.1], [-.55, -.2]]); polygon(c, 3, .25, t); break;
    case 'cageVines': child('gatePillars'); for (const x of [-.4, 0, .4]) curve(c, [x, .8], [x - .4, 0], [x + .4, 0], [x, -.9]); break;
    case 'duelBlade': sword(c, -.7); sword(c, .7); c.strokeStyle = secondary; arc(c, 0, 0, 1, .1, 2.9); break;
    case 'taxSeal': polygon(c, 4, .9, Math.PI / 4); line(c, [[-.4, -.4], [.4, -.4], [0, -.4], [0, .5], [-.4, .1], [.4, .1]]); break;
    case 'blackFan': for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; line(c, [[0, .55], [Math.cos(a), Math.sin(a) - .2]]); } arc(c, 0, -.2, 1, Math.PI, TAU); child('puppetThreads', .4); break;
    case 'guardSpear': line(c, [[-.8, .8], [.65, -.65], [.35, -.55], [.85, -.95], [.65, -.4]], false); break;
    case 'ladleGuard': line(c, [[-.7, .8], [.35, -.35]]); oval(c, .5, -.55, .28, .38, .6); arc(c, 0, 0, .95, .1, 2.7); break;
    case 'roadGuard':
      arc(c, 0, .3, .95, Math.PI, TAU); line(c, [[-1,.25],[1,.25]]);
      c.strokeStyle=secondary; for(const x of [-.28,.28])line(c,[[x,.8],[x,-.2]]);
      for(const x of [-.8,.8])line(c,[[x,-.3],[x,.55]]); break;
    case 'pulseLotus':
      petals(c,4,.42,.36,Math.PI/4);c.strokeStyle=secondary;
      line(c,[[-1,0],[-.45,0],[-.25,-.4],[0,.5],[.22,-.22],[.4,0],[1,0]]);
      oval(c,0,0,.85,.66);break;
    case 'sharedTaiji':
      for(const x of [-.48,.48]){oval(c,x,0,.42,.65);arc(c,x,-.24,.18,-Math.PI/2,Math.PI/2);arc(c,x,.2,.18,Math.PI/2,Math.PI*1.5);}
      c.strokeStyle=secondary;line(c,[[-.2,-.65],[.2,-.65]]);line(c,[[-.2,.65],[.2,.65]]);break;
    case 'singleMeridian':
      c.lineWidth=.11;line(c,[[-.9,.8],[.72,-.72]]);oval(c,-.65,.55,.17,.07,-.8);
      c.strokeStyle=secondary;for(const [x,y] of [[-.6,-.5],[-.15,-.3],[.2,.2],[.55,.5]]){oval(c,x,y,.08);line(c,[[x-.12,y+.15],[x+.12,y-.15]]);}break;
    case 'returnRibbon':
      curve(c,[.85,-.7],[-1.1,-1],[-1.1,.85],[.45,.55]);curve(c,[.85,-.5],[-.8,-.8],[-.8,.65],[.45,.35]);
      c.strokeStyle=secondary;line(c,[[.65,-.7],[.65,.8]]);line(c,[[.45,.45],[.05,.12],[.05,.75]],true);break;
    case 'compassFrost':
      polygon(c, 8, .92, t * .6); polygon(c, 8, .55, -t * .8);
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * .4; line(c, [[0, 0], [Math.cos(a) * .95, Math.sin(a) * .95]]); }
      c.strokeStyle = secondary; oval(c, 0, 0, .24); line(c, [[0, -.85], [0, .85]]); break;
    case 'moonButterflies':
      arc(c, -.1, 0, .82, .65, TAU - .65); arc(c, .22, 0, .66, .85, TAU - .85);
      c.strokeStyle = secondary;
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * 1.4, r = .52 + (i % 2) * .28; oval(c, Math.cos(a) * r - .08, Math.sin(a) * r, .16, .09, a + .4); oval(c, Math.cos(a) * r + .08, Math.sin(a) * r, .16, .09, a - .4); } break;
    case 'bloodMoonSlash':
      oval(c, 0, 0, .85); c.fillStyle = primary + '33'; oval(c, 0, 0, .72, .72, 0, true);
      c.lineWidth = .11; c.strokeStyle = secondary;
      for (const dy of [-.35, 0, .35]) curve(c, [-.95, dy + .45], [-.2, dy - .55], [.35, dy + .35], [.95, dy - .4]); break;
    case 'ironThunderCleaver':
      c.lineWidth = .1; curve(c, [-.85, .6], [-.25, -.75], [.55, -.85], [.95, .25]);
      c.strokeStyle = secondary;
      for (const ox of [-.45, .35]) line(c, [[ox, -.95], [ox - .22, -.2], [ox + .18, -.15], [ox - .12, .85]]);
      polygon(c, 6, .42, Math.PI / 6); break;
    case 'imperialSealBlade':
      polygon(c, 4, .95, Math.PI / 4); polygon(c, 4, .62, Math.PI / 4);
      sword(c, -.55); sword(c, .55);
      c.strokeStyle = secondary; arc(c, 0, 0, 1.08, t * 2, t * 2 + 4.4); break;
    case 'chariotRam':
      // Heavy spiked bronze battering ram + spinning war chariot wheels + shock arcs
      c.lineWidth = .09;
      line(c, [[-.95, -.28], [.35, -.28], [.95, 0], [.35, .28], [-.95, .28]], true);
      for (const wx of [-.55, .15]) {
        oval(c, wx, .52, .26);
        for (let i = 0; i < 6; i++) { const a = t * 6 + i * TAU / 6; line(c, [[wx, .52], [wx + Math.cos(a) * .25, .52 + Math.sin(a) * .25]]); }
      }
      c.strokeStyle = secondary; c.lineWidth = .07;
      for (const r of [.68, 1.02]) arc(c, .4, 0, r, -.75, .75);
      break;
    case 'ballistaVolley':
      // Repeating bronze siege crossbow + 5 radiating piercing bolts
      c.lineWidth = .08;
      curve(c, [-.65, -.85], [.1, -.2], [.1, .2], [-.65, .85]);
      line(c, [[-.65, -.85], [-.82, 0], [-.65, .85]]);
      c.strokeStyle = secondary; c.lineWidth = .065;
      for (const ang of [-.42, -.21, 0, .21, .42]) {
        c.save(); c.rotate(ang);
        line(c, [[-.45, 0], [1.05, 0]]);
        line(c, [[.82, -.12], [1.08, 0], [.82, .12]]);
        c.restore();
      }
      break;
    case 'automatonSpin':
      // Rotating Bagua octagon mechanical gear + twin whirling iron-wood staves
      c.save(); c.rotate(t * 2.4);
      polygon(c, 8, .88, 0); polygon(c, 8, .48, Math.PI / 8);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; line(c, [[Math.cos(a) * .48, Math.sin(a) * .48], [Math.cos(a) * 1.02, Math.sin(a) * 1.02]]); }
      c.strokeStyle = secondary; c.lineWidth = .1;
      line(c, [[-1.05, 0], [1.05, 0]]); line(c, [[0, -1.05], [0, 1.05]]);
      c.restore();
      break;
    case 'firecartMeteor':
      // Flaming siege mortar barrels + arcing molten meteors + crater blast rings
      c.lineWidth = .085;
      for (const ox of [-.35, 0, .35]) line(c, [[ox - .12, .75], [ox + .22, -.25]]);
      c.strokeStyle = secondary;
      for (let i = 0; i < 5; i++) {
        const a = -2.4 + i * .45 + t * .5, r = .48 + (i % 2) * .35;
        oval(c, Math.cos(a) * r, Math.sin(a) * r - .15, .14, .14, 0, true);
        arc(c, Math.cos(a) * r, Math.sin(a) * r - .15, .26 + t * .15, 0, TAU);
      }
      arc(c, 0, .1, .95 + t * .12, Math.PI * .9, Math.PI * 2.1);
      break;
    case 'banNhuocPhaQuan':
      // Golden palm shockwave shattering armor rings
      c.lineWidth = .09;
      polygon(c, 6, .75 + t * .2, t * 1.1);
      c.strokeStyle = secondary;
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + t * .6;
        line(c, [[Math.cos(a) * .28, Math.sin(a) * .28], [Math.cos(a) * (1.05 + t * .15), Math.sin(a) * (1.05 + t * .15)]]);
      }
      arc(c, 0, 0, .42 + t * .32, 0, TAU);
      break;
    case 'kimCangBatHoai':
      // Vajra golden bell shield + 8 lotus rays
      c.lineWidth = .095;
      arc(c, 0, 0, .86, 0, TAU);
      polygon(c, 8, .64, -t * .8);
      c.strokeStyle = secondary;
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8;
        line(c, [[Math.cos(a) * .64, Math.sin(a) * .64], [Math.cos(a) * .98, Math.sin(a) * .98]]);
      }
      break;
    default:
      c.lineWidth = .085;
      arc(c, 0, 0, .72 + t * .15, 0, TAU);
      c.strokeStyle = secondary;
      polygon(c, 4, .55, t * 1.4);
      break;
  }
  c.restore();
}

const imageCache7=new Map();
function skillBitmap7(profile){if(!profile.image||typeof Image==='undefined')return null;if(!imageCache7.has(profile.image)){const im=new Image();im.src=new URL('../../'+profile.image,import.meta.url).href;imageCache7.set(profile.image,im);}const im=imageCache7.get(profile.image);return im.complete&&im.naturalWidth?im:null;}
export function preloadSkillArt7(profiles){return Promise.all(profiles.filter(Boolean).map(profile=>{skillBitmap7(profile);const im=imageCache7.get(profile.image);return im?im.decode().then(()=>true,()=>false):Promise.resolve(false);}));}
function drawEnergyTrail(ctx, origin, target, progress, p, ultimate, t) {
  const x = origin.x + (target.x - origin.x) * progress;
  const y = origin.y + (target.y - origin.y) * progress - (p.path === 'lob' ? Math.sin(progress * Math.PI) * 68 : 0);
  const dx = target.x - origin.x, dy = target.y - origin.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist, ny = dx / dist;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.shadowColor = p.primary;
  ctx.shadowBlur = ultimate ? 18 : 8;
  const curveLift = p.path === 'lob' ? -68 : p.path === 'ribbon' ? Math.sin(t * 14) * 34 : p.path === 'sweep' ? 24 : 0;
  const mx = (origin.x + x) / 2 + nx * curveLift * 0.5;
  const my = (origin.y + y) / 2 + ny * curveLift * 0.5 + (p.path === 'lob' ? -45 : 0);
  // Outer luminous trail
  ctx.strokeStyle = p.primary;
  ctx.globalAlpha = (ultimate ? 0.72 : 0.48) * Math.min(1, (1 - t) * 3.5);
  ctx.lineWidth = ultimate ? 10 : 4;
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y - 16);
  ctx.quadraticCurveTo(mx, my - 16, x, y - 16);
  ctx.stroke();
  // Inner hot core
  ctx.strokeStyle = p.secondary;
  ctx.globalAlpha = (ultimate ? 0.92 : 0.75) * Math.min(1, (1 - t) * 3.5);
  ctx.lineWidth = ultimate ? 3.5 : 1.6;
  ctx.beginPath();
  ctx.moveTo(origin.x, origin.y - 16);
  ctx.quadraticCurveTo(mx, my - 16, x, y - 16);
  ctx.stroke();
  // Directional slash crescent on basic/sweep/dash hits
  if (['sweep', 'dash', 'projectile'].includes(p.path) && progress > 0.55) {
    const angle = Math.atan2(dy, dx);
    const r = ultimate ? 44 : 24;
    ctx.strokeStyle = p.secondary;
    ctx.lineWidth = ultimate ? 4.5 : 2.5;
    ctx.beginPath();
    ctx.arc(x, y - 16, r, angle - 0.95, angle + 0.95);
    ctx.stroke();
  }
  ctx.restore();
}

function drawImpactBurst(ctx, x, y, impact, p, ultimate, scale = 1) {
  if (impact <= 0) return;
  const fade = Math.max(0, 1 - impact);
  const maxR = (ultimate ? 88 : 34) * scale;
  ctx.save();
  ctx.shadowColor = p.primary;
  ctx.shadowBlur = ultimate ? 22 : 10;
  // Soft radial energy flash
  const grad = ctx.createRadialGradient(x, y, 2, x, y, maxR * (0.35 + impact * 0.65));
  grad.addColorStop(0, p.secondary + (ultimate ? '88' : '55'));
  grad.addColorStop(0.5, p.primary + (ultimate ? '44' : '22'));
  grad.addColorStop(1, p.primary + '00');
  ctx.globalAlpha = fade;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, maxR * (0.35 + impact * 0.65), 0, TAU);
  ctx.fill();
  // Dual expanding shockwave rings
  ctx.strokeStyle = p.primary;
  ctx.lineWidth = (ultimate ? 4 : 2) * fade;
  ctx.beginPath();
  ctx.ellipse(x, y + 6, maxR * (0.28 + impact * 0.85), maxR * (0.16 + impact * 0.45), 0, 0, TAU);
  ctx.stroke();
  if (ultimate) {
    ctx.strokeStyle = p.secondary;
    ctx.lineWidth = 2.2 * fade;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, maxR * (0.15 + impact * 1.1), maxR * (0.09 + impact * 0.6), 0, 0, TAU);
    ctx.stroke();
  }
  // Radiant sparks / petals bursting outward
  const count = ultimate ? 12 : 5;
  for (let i = 0; i < count; i++) {
    const a = i * (TAU / count) + impact * (ultimate ? 1.4 : 0.6);
    const r = maxR * (0.2 + impact * (0.75 + (i % 3) * 0.14));
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r * 0.62;
    ctx.fillStyle = i % 2 ? p.secondary : p.primary;
    ctx.beginPath();
    if (p.path === 'petals' || p.path === 'mist') {
      ctx.ellipse(px, py, (ultimate ? 5 : 3) * fade, (ultimate ? 2.6 : 1.5) * fade, a, 0, TAU);
    } else {
      ctx.arc(px, py, (ultimate ? 3.4 : 2) * fade, 0, TAU);
    }
    ctx.fill();
  }
  ctx.restore();
}

export function paintSkillEffect(ctx, effect, t, project, reducedMotion = false) {
  const p = effect.profile, origin = project(effect.origin);
  const targets = effect.targets.length ? effect.targets.map(target => project(target.position)) : [origin];
  const scale = effect.promotionScale ?? 1;
  const bitmap = skillBitmap7(p);

  if (reducedMotion) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (1 - t) * 3);
    for (const target of targets) {
      if (bitmap) {
        const s = (p.ultimate ? 120 : 52) * scale;
        ctx.drawImage(bitmap, target.x - s / 2, target.y - 18 - s / 2, s, s);
      } else {
        drawSkillMotif(ctx, p.motif, target.x, target.y - 15, (p.ultimate ? 34 : 14) * scale, .5, p.primary, p.secondary);
      }
    }
    ctx.restore();
    return;
  }

  const progress = Math.min(1, t / (p.ultimate ? .32 : .38));
  const impact = Math.max(0, (t - (p.ultimate ? .24 : .28)) / (p.ultimate ? .76 : .72));

  // 1. Caster wind-up aura for Ultimates (gathering qi & rune ring)
  if (p.ultimate && t < .32) {
    const wt = t / .32;
    ctx.save();
    ctx.globalAlpha = Math.sin(wt * Math.PI) * 0.85;
    ctx.shadowColor = p.primary;
    ctx.shadowBlur = 18;
    ctx.strokeStyle = p.primary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(origin.x, origin.y + 12, (28 + wt * 42) * scale, (14 + wt * 20) * scale, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = p.secondary;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(origin.x, origin.y - 16, (52 - wt * 24) * scale, wt * 4, wt * 4 + 4.5);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + wt * 3.2;
      const rr = (58 - wt * 42) * scale;
      ctx.fillStyle = i % 2 ? p.secondary : p.primary;
      ctx.beginPath();
      ctx.arc(origin.x + Math.cos(a) * rr, origin.y - 16 + Math.sin(a) * rr * 0.65, 2.8, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Luminous travel path & impact bursts per target
  for (const target of targets) {
    if (p.path !== 'ward' && t < .55) {
      drawEnergyTrail(ctx, origin, target, progress, p, p.ultimate, t);
    }
    if (impact > 0) {
      drawImpactBurst(ctx, target.x, target.y - 16, impact, p, p.ultimate, scale);
    }
  }

  // 3. Draw skill artwork (bitmap) OR authored canvas motif on top with radiant glow
  if (bitmap) {
    const size = (p.ultimate ? 136 : 58) * (.68 + Math.min(1, t / .28) * .34 + Math.sin(impact * Math.PI) * .22) * scale;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - t) * 4);
    for (const target of targets) {
      const x = p.path === 'ward' ? target.x : origin.x + (target.x - origin.x) * progress;
      const lift = p.path === 'lob' ? Math.sin(progress * Math.PI) * 68 : 0;
      const y = (p.path === 'ward' ? target.y : origin.y + (target.y - origin.y) * progress) - 18 - lift;
      ctx.save();
      ctx.translate(x, y);
      if (progress < 1 && p.path === 'projectile') ctx.rotate(Math.atan2(target.y - origin.y, target.x - origin.x));
      if ((effect.bossTier ?? 0) >= 3 && p.ultimate) {
        ctx.save();
        ctx.strokeStyle = effect.bossTier === 4 ? '#ff5252' : '#ffd166';
        ctx.lineWidth = effect.bossTier === 4 ? 3.5 : 2.5;
        ctx.globalAlpha = Math.sin(Math.min(1, t) * Math.PI) * 0.85;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.46, t * 4, t * 4 + Math.PI * 1.45);
        ctx.stroke();
        ctx.restore();
      }
      ctx.shadowColor = effect.divine ? '#fff2a4' : p.primary;
      ctx.shadowBlur = effect.divine ? 32 : p.ultimate ? 18 : 7;
      ctx.drawImage(bitmap, -size / 2, -size / 2, size, size);
      if (p.ultimate && ((effect.bossTier ?? 0) >= 2 || effect.divine)) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(0.45, Math.sin(Math.min(1, t) * Math.PI) * 0.55);
        ctx.drawImage(bitmap, -size * 0.54, -size * 0.54, size * 1.08, size * 1.08);
      }
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.globalAlpha = Math.min(1, (1 - t) * 3.4);
  ctx.shadowColor = p.primary;
  ctx.shadowBlur = p.ultimate ? 18 : 6;
  const radius = (p.ultimate ? 68 : 22) * scale;
  if (t < .32) drawSkillMotif(ctx, p.motif, origin.x, origin.y - 12, radius * .62, t, p.secondary, p.primary);
  for (const target of targets) {
    if (p.path !== 'ward' && progress < 1) {
      const x = origin.x + (target.x - origin.x) * progress;
      const y = origin.y + (target.y - origin.y) * progress - (p.path === 'lob' ? Math.sin(progress * Math.PI) * 68 : 0);
      drawSkillMotif(ctx, p.motif, x, y - 14, radius * .52, t, p.primary, p.secondary);
    }
    if (t > .12 || p.path === 'ward') {
      const bloom = Math.min(1.12, (t + .12) / .36);
      drawSkillMotif(ctx, p.motif, target.x, target.y - 14, radius * bloom, t, p.primary, p.secondary);
      if (p.ultimate) {
        ctx.strokeStyle = p.secondary; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(target.x, target.y - 10, radius * 1.38, radius * .88, 0, t * 2, t * 2 + 4.8); ctx.stroke();
      }
    }
  }
  ctx.restore();
}
