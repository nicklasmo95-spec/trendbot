// Six mascot candidates for The Unknown & Unsolved World, in the stick-figure house style (ink outline, flat colour, soft shade).
// drawMascot(ctx, id, x, y(feet), s(height px), t(sec), expr) ; expr: 'idle' | 'wow' | 'smug' | 'scared'
const LW = .017;
const FACES = {
  idle: { eyes: 'normal', mouth: 'smile' }, wow: { eyes: 'wide', mouth: 'o', browUp: 1 },
  smug: { eyes: 'smug', mouth: 'smirk', browOne: 1 }, scared: { eyes: 'wide', mouth: 'teeth', browAng: -.3 },
};
const blinkAt = (t, seed = 0) => ((t * 1.3 + seed) % 3.1) < .12 ? 1 : 0;
const headPos = (x, y, s, bob = 0) => [x, y + (-.765 + bob) * s];

// ---- accessories drawn on top of drawStick (head at hx,hy, radius hr in px) ----
function roundGlasses(ctx, hx, hy, hr) {
  ctx.save(); ctx.lineWidth = hr * .07; ctx.strokeStyle = INK;
  for (const sd of [-1, 1]) { circle(ctx, hx + sd * hr * .38, hy - hr * .03, hr * .26); ctx.fillStyle = 'rgba(200,230,255,.35)'; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(hx - hr * .12, hy - hr * .05); ctx.quadraticCurveTo(hx, hy - hr * .14, hx + hr * .12, hy - hr * .05); ctx.stroke(); ctx.restore();
}
function wildHair(ctx, hx, hy, hr) {
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = hr * .07;
  for (const sd of [-1, 1]) for (const [dx, dy, r] of [[.95, -.15, .28], [1.08, .12, .24], [.8, -.45, .24], [.98, .38, .18]]) {
    circle(ctx, hx + sd * hr * dx, hy + hr * dy, hr * r); ctx.fillStyle = '#f4f4f0'; ctx.fill(); ctx.stroke(); }
  for (const sd of [-1, 1]) for (const [dx, dy, r] of [[.95, -.15, .28], [1.08, .12, .24], [.8, -.45, .24], [.98, .38, .18]]) { circle(ctx, hx + sd * hr * dx, hy + hr * dy, hr * r - hr * .035); ctx.fillStyle = '#f4f4f0'; ctx.fill(); }
  ctx.restore();
}
function moustache(ctx, hx, hy, hr, col) {
  ctx.save(); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = hr * .06; ctx.beginPath();
  ctx.moveTo(hx, hy + hr * .28); ctx.quadraticCurveTo(hx - hr * .3, hy + hr * .18, hx - hr * .55, hy + hr * .36); ctx.quadraticCurveTo(hx - hr * .3, hy + hr * .42, hx, hy + hr * .34);
  ctx.quadraticCurveTo(hx + hr * .3, hy + hr * .42, hx + hr * .55, hy + hr * .36); ctx.quadraticCurveTo(hx + hr * .3, hy + hr * .18, hx, hy + hr * .28); ctx.fill(); ctx.stroke(); ctx.restore();
}
function pithHelmet(ctx, hx, hy, hr) {
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = hr * .08; const top = hy - hr * .45;
  ctx.beginPath(); ctx.ellipse(hx, top, hr * 1.35, hr * .24, 0, 0, TAU); ctx.fillStyle = '#d9c08a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx - hr * .95, top); ctx.bezierCurveTo(hx - hr * .95, top - hr * 1.15, hx + hr * .95, top - hr * 1.15, hx + hr * .95, top); ctx.closePath(); ctx.fillStyle = '#e6cf98'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7a5a34'; ctx.fillRect(hx - hr * .94, top - hr * .26, hr * 1.88, hr * .18); ctx.strokeRect(hx - hr * .94, top - hr * .26, hr * 1.88, hr * .18);
  circle(ctx, hx, top - hr * .82, hr * .08); ctx.fillStyle = '#7a5a34'; ctx.fill(); ctx.stroke(); ctx.restore();
}
function magnifier(ctx, x, y, r, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
  line(ctx, 0, 0, 0, r * 1.5, r * .32, '#6a4628'); line(ctx, 0, 0, 0, r * 1.5, r * .12, '#8a6238');
  circle(ctx, 0, -r, r); ctx.fillStyle = 'rgba(190,225,255,.55)'; ctx.fill(); ctx.lineWidth = r * .22; ctx.strokeStyle = '#c9a34a'; ctx.stroke();
  ctx.lineWidth = r * .06; ctx.strokeStyle = INK; circle(ctx, 0, -r, r * 1.1); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -r, r * .65, 3.6, 4.4); ctx.lineWidth = r * .12; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke(); ctx.restore();
}
function candle(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = s * .08;
  ctx.beginPath(); ctx.ellipse(0, 0, s * .55, s * .16, 0, 0, TAU); ctx.fillStyle = '#c9a34a'; ctx.fill(); ctx.stroke();
  rrect(ctx, -s * .18, -s * .9, s * .36, s * .9, s * .05); fillStroke(ctx, '#f4ecd8', s * .08);
  const fl = 1 + Math.sin(t * 17) * .08;
  const g = ctx.createRadialGradient(0, -s * 1.15, 0, 0, -s * 1.15, s * 1.4); g.addColorStop(0, 'rgba(255,220,120,.55)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(-s * 1.5, -s * 2.6, s * 3, s * 3);
  ctx.beginPath(); ctx.moveTo(0, -s * .9); ctx.quadraticCurveTo(s * .2, -s * 1.1, 0, -s * (1.35 * fl)); ctx.quadraticCurveTo(-s * .2, -s * 1.1, 0, -s * .9); ctx.fillStyle = '#ffb02e'; ctx.fill(); ctx.lineWidth = s * .05; ctx.stroke();
  ctx.restore();
}
function bookProp(ctx, x, y, s, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rrect(ctx, -s * .5, -s * .35, s, s * .7, s * .05); fillStroke(ctx, '#7a2e2e', s * .06);
  ctx.fillStyle = '#e8d9b0'; ctx.fillRect(s * .38, -s * .3, s * .08, s * .6); text(ctx, '?', -s * .05, s * .02, s * .5, '#e8c04a', null); ctx.restore();
}
function mapProp(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.12 + Math.sin(t * 1.5) * .03); rrect(ctx, -s * .55, -s * .4, s * 1.1, s * .8, s * .04); fillStroke(ctx, '#efe0b4', s * .05);
  ctx.setLineDash([s * .06, s * .05]); ctx.beginPath(); ctx.moveTo(-s * .4, s * .25); ctx.quadraticCurveTo(-s * .1, -s * .2, s * .25, s * .05); ctx.lineWidth = s * .035; ctx.strokeStyle = '#c0392b'; ctx.stroke(); ctx.setLineDash([]);
  text(ctx, 'X', s * .3, s * .02, s * .28, '#c0392b', null); ctx.restore();
}

// ---- custom characters ----
function eyesPair(ctx, x, y, gap, r, f, t, seed) {
  const bl = blinkAt(t, seed);
  for (const sd of [-1, 1]) { const ex = x + sd * gap;
    if (bl) { line(ctx, ex - r, y, ex + r, y, r * .45); continue; }
    if (f.eyes === 'smug') { circle(ctx, ex, y, r); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = r * .3; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = INK; ctx.fillRect(ex - r * 1.1, y - r * 1.1, r * 2.2, r * .95); circle(ctx, ex + r * .2, y + r * .35, r * .4); ctx.fill(); continue; }
    const big = f.eyes === 'wide' ? 1.3 : 1; circle(ctx, ex, y, r * big); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = r * .3; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, ex + r * .15, y + r * .1, r * (f.eyes === 'wide' ? .35 : .5)); ctx.fillStyle = INK; ctx.fill(); circle(ctx, ex + r * .3, y - r * .15, r * .15); ctx.fillStyle = '#fff'; ctx.fill(); }
}
function mouthShape(ctx, x, y, w, f) {
  ctx.save(); ctx.lineWidth = w * .18; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (f.mouth === 'o') { ellipse(ctx, x, y + w * .1, w * .28, w * .38); ctx.fillStyle = '#5a1f2a'; ctx.fill(); ctx.stroke(); }
  else if (f.mouth === 'teeth') { rrect(ctx, x - w * .6, y - w * .1, w * 1.2, w * .5, w * .15); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); line(ctx, x - w * .6, y + w * .15, x + w * .6, y + w * .15, w * .1); }
  else if (f.mouth === 'smirk') { ctx.beginPath(); ctx.moveTo(x - w * .5, y + w * .1); ctx.quadraticCurveTo(x + w * .1, y + w * .25, x + w * .6, y - w * .15); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(x - w * .5, y); ctx.quadraticCurveTo(x, y + w * .5, x + w * .5, y); ctx.stroke(); }
  ctx.restore();
}
function drawGhost(ctx, x, y, s, t, f) {
  const fl = Math.sin(t * 2.2) * s * .03, w = s * .5;
  ctx.save(); ctx.translate(x, y - s * .12 + fl);
  ellipse(ctx, 0, s * .12 - fl, w * .45, s * .03); ctx.fillStyle = 'rgba(40,20,30,.18)'; ctx.fill();
  const body = () => { ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(-w / 2, -s * .5); ctx.bezierCurveTo(-w / 2, -s * .98, w / 2, -s * .98, w / 2, -s * .5); ctx.lineTo(w / 2, 0);
    for (let i = 0; i < 4; i++) { const x0 = w / 2 - i * w / 4; ctx.quadraticCurveTo(x0 - w / 8, s * (.06 + .03 * Math.sin(t * 5 + i)), x0 - w / 4, 0); } ctx.closePath(); };
  // arms
  line(ctx, -w / 2, -s * .45, -w * .85, -s * .32 + Math.sin(t * 3) * s * .03, s * .028); line(ctx, w / 2, -s * .45, w * .8, -s * .58, s * .028);
  drawLantern(ctx, w * .82, -s * .44, s / 1150, 1, t);
  body(); ctx.fillStyle = '#f7f5ff'; ctx.fill(); ctx.save(); body(); ctx.clip(); ctx.fillStyle = 'rgba(120,110,180,.18)'; ctx.fillRect(w * .1, -s, w, s * 1.2); ctx.restore(); body(); ctx.lineWidth = s * .017; ctx.strokeStyle = INK; ctx.stroke();
  eyesPair(ctx, 0, -s * .58, w * .2, s * .045, f, t, 1); mouthShape(ctx, 0, -s * .45, s * .07, f);
  ellipse(ctx, -w * .32, -s * .5, s * .03, s * .018); ellipse(ctx, w * .32, -s * .5, s * .03, s * .018); ctx.fillStyle = 'rgba(240,120,150,.35)'; ctx.fill();
  ctx.restore();
}
function drawQuestion(ctx, x, y, s, t, f) {
  const bob = Math.abs(Math.sin(t * 3)) * s * .015;
  ctx.save(); ctx.translate(x, y);
  ellipse(ctx, 0, 0, s * .17, s * .03); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill();
  // legs + arms
  const lw = s * .028;
  line(ctx, -s * .05, -s * .2, -s * .09, -s * .01, lw); line(ctx, s * .05, -s * .2, s * .09, -s * .01, lw);
  for (const sd of [-1, 1]) { ellipse(ctx, sd * s * .11, -s * .005, s * .045, s * .022); ctx.fillStyle = INK; ctx.fill(); }
  ctx.translate(0, -bob);
  // the ? body (dot = belly, hook = head)
  const path = () => { ctx.beginPath(); ctx.arc(0, -s * .72, s * .2, Math.PI * 1.05, Math.PI * 2.45); ctx.quadraticCurveTo(-s * .02, -s * .5, 0, -s * .4); };
  ctx.lineCap = 'round'; path(); ctx.lineWidth = s * .25; ctx.strokeStyle = INK; ctx.stroke(); path(); ctx.lineWidth = s * .21; ctx.strokeStyle = '#ffd23a'; ctx.stroke();
  circle(ctx, 0, -s * .2, s * .11); fillStroke(ctx, '#ffd23a', s * .02);
  line(ctx, -s * .07, -s * .3, -s * .2, -s * .24 + Math.sin(t * 4) * s * .02, lw); line(ctx, s * .07, -s * .3, s * .21, -s * .38, lw);
  circle(ctx, -s * .21, -s * .23, s * .025); ctx.fillStyle = INK; ctx.fill();
  magnifier(ctx, s * .23, -s * .43, s * .055, .35);
  // tiny fedora on the hook
  ctx.save(); ctx.translate(-s * .02, -s * 1.0); ctx.rotate(-.12); drawFedora(ctx, 0, s * .1, s * .15, s * .017, '#3a3046'); ctx.restore();
  eyesPair(ctx, -s * .01, -s * .925, s * .065, s * .036, f, t, 2); mouthShape(ctx, -s * .01, -s * .865, s * .045, f);
  ctx.restore();
}
function drawOwl(ctx, x, y, s, t, f) {
  const sway = Math.sin(t * 1.6) * .03;
  ctx.save(); ctx.translate(x, y); ellipse(ctx, 0, 0, s * .2, s * .035); ctx.fillStyle = 'rgba(40,20,30,.22)'; ctx.fill(); ctx.rotate(sway);
  const lw = s * .017;
  // feet
  for (const sd of [-1, 1]) for (let i = -1; i <= 1; i++) line(ctx, sd * s * .08, -s * .03, sd * s * .08 + i * s * .03, 0, s * .022, '#e09a2a');
  // body
  const body = () => { ellipse(ctx, 0, -s * .38, s * .27, s * .36); };
  body(); fillStroke(ctx, '#7a5a8c', lw);
  ellipse(ctx, 0, -s * .3, s * .17, s * .24); fillStroke(ctx, '#d8c8a8', lw * .7);
  for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(i * s * .07, -s * (.42 - r * .07), s * .025, .3, Math.PI - .3); ctx.lineWidth = lw * .6; ctx.strokeStyle = '#9a8a6a'; ctx.stroke(); }
  // wings
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * s * .25, -s * .4); ctx.rotate(sd * (.25 + (sd > 0 ? Math.sin(t * 3) * .1 : 0))); ellipse(ctx, 0, s * .08, s * .07, s * .17); fillStroke(ctx, '#5f4570', lw); ctx.restore(); }
  // face disc
  for (const sd of [-1, 1]) { circle(ctx, sd * s * .1, -s * .58, s * .11); fillStroke(ctx, '#efe4cc', lw * .8); }
  ctx.beginPath(); ctx.moveTo(-s * .03, -s * .54); ctx.lineTo(s * .03, -s * .54); ctx.lineTo(0, -s * .48); ctx.closePath(); fillStroke(ctx, '#e09a2a', lw * .7);
  eyesPair(ctx, 0, -s * .59, s * .1, s * .06, f, t, 3);
  // ear tufts + deerstalker
  ctx.save(); ctx.translate(0, -s * .7);
  ctx.beginPath(); ctx.ellipse(0, 0, s * .24, s * .045, 0, 0, TAU); fillStroke(ctx, '#8a6a3a', lw);
  ctx.beginPath(); ctx.moveTo(-s * .19, 0); ctx.bezierCurveTo(-s * .19, -s * .2, s * .19, -s * .2, s * .19, 0); ctx.closePath(); fillStroke(ctx, '#a88350', lw);
  ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(80,50,20,.45)'; ctx.lineWidth = lw * .5; for (let i = -6; i < 6; i++) { line(ctx, i * s * .04, 0, i * s * .04 + s * .12, -s * .2, lw * .5, 'rgba(80,50,20,.45)'); } ctx.restore();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * s * .17, -s * .02); ctx.lineTo(sd * s * .27, -s * .1); ctx.lineTo(sd * s * .22, s * .03); ctx.closePath(); fillStroke(ctx, '#5f4570', lw * .8); }
  ctx.restore();
  // pipe
  ctx.save(); ctx.translate(s * .05, -s * .48); line(ctx, 0, 0, s * .12, s * .03, s * .02, '#4a2c1c'); rrect(ctx, s * .1, -s * .02, s * .05, s * .06, s * .01); fillStroke(ctx, '#6a4628', lw * .6);
  for (let i = 0; i < 3; i++) { const k = ((t * .6 + i / 3) % 1); circle(ctx, s * (.13 + k * .05), -s * (.05 + k * .2), s * (.012 + k * .02)); ctx.fillStyle = `rgba(230,230,240,${.6 * (1 - k)})`; ctx.fill(); }
  ctx.restore();
  ctx.restore();
}

// ---- stick-figure based ----
function stickMascot(ctx, id, x, y, s, t, f) {
  const bob = Math.sin(t * 2.4) * .006, face = { ...f, blink: blinkAt(t, id.length) };
  if (id === 'inspector') {
    drawStick(ctx, { x, y, s, cols: ['#b08d57', '#9c7a48'], hat: 'fedora', hatCol: '#3a3046', belt: true, bob, face,
      arms: { L: [.5, -.25], R: { ik: [.3, -.62 + Math.sin(t * 1.5) * .02] } } });
    const [hx, hy] = headPos(x, y, s, bob); magnifier(ctx, x + s * .3, y - s * .6 + Math.sin(t * 1.5) * s * .02, s * .07, .3);
    // trench collar
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = s * .012; ctx.fillStyle = '#c6a46a';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y + (-.56 + bob) * s); ctx.lineTo(x + sd * s * .11, y + (-.63 + bob) * s); ctx.lineTo(x + sd * s * .07, y + (-.5 + bob) * s); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore();
  } else if (id === 'professor') {
    drawStick(ctx, { x, y, s, cols: ['#6a5a4a', '#5e4f40'], hat: 'none', belt: false, vest: '#8a2e2e', bob, face, headTilt: Math.sin(t * .9) * .05,
      arms: { L: { ik: [-.26, -.42] }, R: { ik: [.24, -.5] } } });
    const [hx, hy] = headPos(x, y, s, bob), hr = .19 * s; wildHair(ctx, hx, hy, hr); roundGlasses(ctx, hx, hy, hr); moustache(ctx, hx, hy, hr, '#f2f2ee');
    bookProp(ctx, x - s * .26, y - s * .45, s * .16, -.2); candle(ctx, x + s * .25, y - s * .48, s * .07, t);
  } else if (id === 'captain') {
    drawStick(ctx, { x, y, s, cols: ['#6f7d3c', '#63702f'], hat: 'none', belt: true, bob, face, lean: Math.sin(t * 1.2) * .02,
      arms: { L: { ik: [-.3, -.45] }, R: [.9, -2.1 + Math.sin(t * 2) * .1] } });
    const [hx, hy] = headPos(x, y, s, bob), hr = .19 * s; pithHelmet(ctx, hx, hy, hr); moustache(ctx, hx, hy, hr, '#7a4a2a');
    mapProp(ctx, x - s * .3, y - s * .45, s * .2, t); drawLantern(ctx, x + s * .27, y - s * .9, s / 1300, 1, t);
  }
}

const MASCOTS = [
  { id: 'inspector', name: 'INSPECTOR ODD', role: 'Detektiven', line: 'Fedora, trenchcoat og lup. Han undersøger sagerne.', bg: ['#1d2340', '#3c3f6e'] },
  { id: 'question', name: 'MR. QUESTION', role: 'Det levende spørgsmålstegn', line: 'Kanalens logo med ben. Kan også bruges som avatar.', bg: ['#2a1d3a', '#5a3f6e'] },
  { id: 'ghost', name: 'BOO', role: 'Det venlige spøgelse', line: 'Lanterne i hånden. Det uforklarlige, bare sødt.', bg: ['#141a3a', '#33406e'] },
  { id: 'owl', name: 'HOOT', role: 'Natugle-detektiv', line: 'Deerstalker og pibe. Klog, tør humor.', bg: ['#1a2a2a', '#36564e'] },
  { id: 'professor', name: 'PROFESSOR DUST', role: 'Arkivaren', line: 'Gammel bog og et stearinlys. Han har læst kilderne.', bg: ['#2a1f18', '#5a4030'] },
  { id: 'captain', name: 'CAPTAIN NOWHERE', role: 'Opdagelsesrejsende', line: 'Tropehjelm, kort og lanterne. Han tager derud.', bg: ['#1e2a1a', '#46603a'] },
];
function drawMascot(ctx, id, x, y, s, t, expr = 'idle') {
  const f = FACES[expr] || FACES.idle;
  if (id === 'ghost') return drawGhost(ctx, x, y, s, t, f);
  if (id === 'question') return drawQuestion(ctx, x, y, s, t, f);
  if (id === 'owl') return drawOwl(ctx, x, y, s, t, f);
  return stickMascot(ctx, id, x, y, s, t, f);
}
