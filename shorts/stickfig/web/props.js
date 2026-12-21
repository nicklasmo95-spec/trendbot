// ---------- mystery props (The Unknown & Unsolved World) ----------
// Same look as env.js: bright fills, ink outlines (INK), soft cel shading. All drawn in code.
// Needs lib.js + env.js (applyCam, drawSky, mix) loaded first.

const NARRATOR = { cols: ['#b08d57', '#b08d57'], hat: 'fedora', hatCol: '#5a4630', belt: true };  // channel mascot
const LOCAL = (c, extra) => Object.assign({ cols: c, hat: 'none', belt: false }, extra || {});
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const walkLegs = (t, sp = 9, amp = .55) => ({ L: [Math.sin(t * sp) * amp + .05, -Math.max(0, Math.sin(t * sp + 1)) * .7], R: [-Math.sin(t * sp) * amp + .05, -Math.max(0, -Math.sin(t * sp + 1)) * .7] });
const walkArms = (t, sp = 9, amp = .6) => ({ L: [.3 - Math.sin(t * sp) * amp, -.3], R: [.3 + Math.sin(t * sp) * amp, -.3] });

function nightSky(ctx, top = '#141a3a', bot = '#3a3f74', seed = 4, stars = 70) {
  drawSky(ctx, top, bot, -500, 1300);
  const R = rng(seed);
  for (let i = 0; i < stars; i++) { const x = R() * 1500 - 200, y = R() * 1100 - 450, r = 1.5 + R() * 3.5; circle(ctx, x, y, r); ctx.fillStyle = `rgba(255,250,220,${.5 + R() * .5})`; ctx.fill(); }
}
function drawMoon(ctx, x, y, r) {
  ctx.save(); const g = ctx.createRadialGradient(x, y, r * .5, x, y, r * 3); g.addColorStop(0, 'rgba(255,245,200,.35)'); g.addColorStop(1, 'rgba(255,245,200,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  circle(ctx, x, y, r); fillStroke(ctx, '#fbf1c8', r * .06);
  ctx.save(); circle(ctx, x, y, r); ctx.clip(); circle(ctx, x + r * .45, y - r * .3, r); ctx.fillStyle = 'rgba(160,140,90,.18)'; ctx.fill();
  circle(ctx, x - r * .3, y + r * .2, r * .16); ctx.fill(); circle(ctx, x + r * .1, y - r * .35, r * .1); ctx.fill(); ctx.restore(); ctx.restore();
}
// rolling hills: base y, colours back -> front
function drawHills(ctx, base, cols = ['#3c6b4a', '#2f5a3c'], seed = 2, amp = 120) {
  cols.forEach((col, k) => {
    const R = rng(seed + k * 7); const y0 = base + k * 70; const pts = [[-700, 2600], [-700, y0]];
    for (let x = -700; x <= 1800; x += 120) pts.push([x, y0 - Math.sin(x * .004 + R() * 6) * amp * (1 - k * .25) - R() * 40]);
    pts.push([1800, 2600]); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) { const [x0, y0_] = pts[i], [x1, y1] = pts[i + 1]; ctx.quadraticCurveTo(x0, y0_, (x0 + x1) / 2, (y0_ + y1) / 2); }
    ctx.lineTo(1800, 2600); ctx.closePath(); fillStroke(ctx, col, 6);
  });
}
// crater lake seen from the side (flat ellipse) with ripples
function drawLake(ctx, cx, cy, rx, ry, t, col = '#2a7fa8', o = {}) {
  ellipse(ctx, cx, cy, rx + 26, ry + 12); fillStroke(ctx, o.rim || '#6b5a3e', 6);
  ellipse(ctx, cx, cy, rx, ry); fillStroke(ctx, col, 6);
  ctx.save(); ellipse(ctx, cx, cy, rx, ry); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.18)'; ellipse(ctx, cx - rx * .3, cy - ry * .35, rx * .45, ry * .18); ctx.fill();
  for (let i = 0; i < 4; i++) { const k = ((t * .4 + i / 4) % 1); ellipse(ctx, cx + (i - 1.5) * rx * .35, cy + ry * .2, rx * .12 * (1 + k), ry * .08 * (1 + k)); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,255,255,${.35 * (1 - k)})`; ctx.stroke(); }
  if (o.red) { ctx.fillStyle = `rgba(150,60,30,${o.red})`; ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); }
  ctx.restore();
}
// round hut with a cone roof; lit = window glow 0..1
function drawHut(ctx, x, y, s, lit = 0, tint = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 0, 120, 22); ctx.fillStyle = 'rgba(30,20,30,.25)'; ctx.fill();
  rrect(ctx, -95, -150, 190, 150, 16); fillStroke(ctx, mix('#d9a066', '#5a4a52', tint), 6);
  ctx.save(); rrect(ctx, -95, -150, 190, 150, 16); ctx.clip(); ctx.fillStyle = 'rgba(40,10,20,.18)'; ctx.fillRect(30, -160, 90, 170); ctx.restore();
  rrect(ctx, -28, -88, 56, 88, [26, 26, 0, 0]); fillStroke(ctx, lit > 0 ? `rgba(255,${190 + 40 * lit},90,1)` : '#3a2a22', 5);
  ctx.beginPath(); ctx.moveTo(-135, -135); ctx.lineTo(0, -290); ctx.lineTo(135, -135); ctx.quadraticCurveTo(0, -110, -135, -135); fillStroke(ctx, mix('#c9a24a', '#4e4650', tint), 6);
  for (let i = -3; i <= 3; i++) line(ctx, i * 30, -128 - Math.abs(i) * 2, i * 9, -270, 3, 'rgba(90,60,20,.45)');
  ctx.restore();
}
function drawCow(ctx, x, y, s, flip = 1, down = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s); ctx.rotate(down * .0);
  const lie = down; // 0 standing, 1 lying on its side
  ctx.translate(0, lie * 40); ctx.rotate(lie * -1.45 * 0);
  if (!lie) for (const lx of [-70, -40, 40, 70]) line(ctx, lx, -40, lx + Math.sin(t * 6 + lx) * 2, 30, 14);
  ellipse(ctx, 0, -70 + lie * 30, 110, 55 - lie * 8); fillStroke(ctx, '#f4efe6', 6);
  ctx.save(); ellipse(ctx, 0, -70 + lie * 30, 110, 55 - lie * 8); ctx.clip(); ctx.fillStyle = '#2b2328';
  ellipse(ctx, -30, -95 + lie * 30, 38, 26); ctx.fill(); ellipse(ctx, 55, -55 + lie * 30, 30, 22); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(115, -95 + lie * 55); ctx.rotate(lie * .6);
  rrect(ctx, -10, -32, 70, 60, 24); fillStroke(ctx, '#f4efe6', 6);
  rrect(ctx, 28, -8, 40, 34, 14); fillStroke(ctx, '#f2a7a0', 5);
  line(ctx, 0, -32, -14, -54, 7, '#e8d9b0'); line(ctx, 30, -32, 40, -56, 7, '#e8d9b0');
  if (lie) { line(ctx, 14, -14, 26, -2, 5); line(ctx, 26, -14, 14, -2, 5); } else { circle(ctx, 20, -10, 6); ctx.fillStyle = INK; ctx.fill(); }
  ctx.restore();
  if (lie) for (const lx of [-70, -30, 30, 70]) line(ctx, lx, -40 + 40, lx + 60, -20 + 40, 14);
  ctx.restore();
}
// low creeping gas cloud: invisible in real life, drawn as a pale ghostly sheet so the viewer can follow it
function gasCloud(ctx, x, y, w, h, t, a = 1, col = '210,230,215') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const R = rng(9);
  for (let i = 0; i < 14; i++) {
    const bx = x + (R() - .5) * w, by = y + (R() - .3) * h * .5 + Math.sin(t * 1.3 + i) * 8, br = h * (.35 + R() * .45);
    const g = ctx.createRadialGradient(bx, by, br * .1, bx, by, br); g.addColorStop(0, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(bx - br, by - br, br * 2, br * 2);
  }
  ctx.restore();
}
function bubbles(ctx, cx, bottom, top, w, t, n = 14, a = 1) {
  const R = rng(13); ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < n; i++) { const sp = .25 + R() * .35, ph = R(); const k = (t * sp + ph) % 1; const y = lerp(bottom, top, k), x = cx + (R() - .5) * w + Math.sin(t * 3 + i) * 10, r = 8 + R() * 18;
    circle(ctx, x, y, r * (0.6 + k * .6)); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke(); }
  ctx.restore();
}
// vertical degassing pipe with a fountain at the top
function drawPipe(ctx, x, top, bottom, t, spray = 1) {
  rrect(ctx, x - 16, top, 32, bottom - top, 8); fillStroke(ctx, '#c9ced6', 5);
  ctx.save(); rrect(ctx, x - 16, top, 32, bottom - top, 8); ctx.clip(); ctx.fillStyle = 'rgba(30,30,60,.2)'; ctx.fillRect(x + 2, top, 20, bottom - top); ctx.restore();
  if (spray > 0) for (let i = 0; i < 18; i++) { const k = ((t * 1.4 + i / 18) % 1); const side = (i % 2 ? 1 : -1) * (.3 + (i % 5) * .2);
    const px = x + side * 160 * k, py = top - 260 * k + 330 * k * k; circle(ctx, px, py, 10 * (1 - k * .5)); ctx.fillStyle = `rgba(220,240,255,${spray * (1 - k)})`; ctx.fill(); }
}
// simple Africa silhouette (normalised 0..1, north up) for a map card
const AFRICA = [[.30, .02], [.48, .0], [.62, .05], [.70, .12], [.77, .26], [.93, .30], [1, .33], [.88, .52], [.80, .62], [.78, .74], [.70, .86], [.60, .98], [.52, 1], [.47, .88], [.42, .70], [.44, .56], [.36, .48], [.22, .46], [.08, .40], [0, .30], [.04, .16], [.16, .06]];
function mapCard(ctx, x, y, w, h, pin = 1, t = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  rrect(ctx, -w / 2, -h / 2, w, h, 26); fillStroke(ctx, '#f3e6c4', 7);
  ctx.save(); rrect(ctx, -w / 2, -h / 2, w, h, 26); ctx.clip(); ctx.fillStyle = '#9fd3e6'; ctx.fillRect(-w / 2, -h / 2, w, h);
  const s = Math.min(w, h) * .82, ox = -s * .5, oy = -s * .5;
  path(ctx, AFRICA.map(([u, v]) => [ox + u * s, oy + v * s])); fillStroke(ctx, '#e9c46a', 6);
  if (o.hl) { const [u, v] = o.hl; circle(ctx, ox + u * s, oy + v * s, s * .06); ctx.fillStyle = 'rgba(224,57,47,.35)'; ctx.fill(); }
  ctx.restore(); rrect(ctx, -w / 2, -h / 2, w, h, 26); fillStroke(ctx, null, 7);
  if (pin > 0 && o.pin) drawPin(ctx, ox + o.pin[0] * s, oy + o.pin[1] * s, 1.1 * backOut(clamp(pin)));
  ctx.restore();
}
function drawPin(ctx, x, y, s = 1) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-46, -60, -46, -110, 0, -112); ctx.bezierCurveTo(46, -110, 46, -60, 0, 0); fillStroke(ctx, '#e0392f', 6);
  circle(ctx, 0, -74, 16); fillStroke(ctx, '#fff', 5); ctx.restore();
}
// rounded label tag ("LAKE NYOS")
function tag(ctx, str, x, y, size = 46, fill = '#ffd23a', fg = INK, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px Poppins`; const tw = ctx.measureText(str).width;
  rrect(ctx, x - tw / 2 - size * .45, y - size * .75, tw + size * .9, size * 1.5, size * .4); fillStroke(ctx, fill, size * .12);
  text(ctx, str, x, y + 2, size, fg); ctx.restore();
}
// big number that pops in (k: 0..1)
function bigNumber(ctx, str, x, y, size, k, fill = '#ffd23a', stroke = INK) {
  if (k <= 0) return; const sc = backOut(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  text(ctx, str, 0, 0, size, fill, stroke, size * .16, 'Poppins', 700); ctx.restore();
}
function cross(ctx, x, y, s, k = 1) {
  if (k <= 0) return; const e = clamp(k * 2), f = clamp(k * 2 - 1);
  line(ctx, x - s, y - s, lerp(x - s, x + s, e), lerp(y - s, y + s, e), s * .28, '#e0392f');
  if (f > 0) line(ctx, x + s, y - s, lerp(x + s, x - s, f), lerp(y - s, y + s, f), s * .28, '#e0392f');
}
function darkVignette(ctx, a, col = '8,6,20') {
  if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 900, 250, 540, 960, 1300); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
function flashFrame(ctx, a, col = '255,255,255') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${col},${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }

// ---------- city, buildings, crowds (added week 2026-12-14) ----------
// brick/stone building, feet at y. win: lit windows 0..1
function drawBuilding(ctx, x, y, w, h, col = '#b5654a', o = {}) {
  rrect(ctx, x - w / 2, y - h, w, h, 6); fillStroke(ctx, col, 6);
  ctx.save(); rrect(ctx, x - w / 2, y - h, w, h, 6); ctx.clip(); ctx.fillStyle = 'rgba(30,10,30,.16)'; ctx.fillRect(x + w * .2, y - h, w, h); ctx.restore();
  if (o.roof) { ctx.beginPath(); ctx.moveTo(x - w / 2 - 14, y - h); ctx.lineTo(x, y - h - w * .45); ctx.lineTo(x + w / 2 + 14, y - h); ctx.closePath(); fillStroke(ctx, o.roof, 6); }
  const cols = Math.max(1, Math.floor(w / 70)), rows = Math.max(1, Math.floor((h - 40) / 90));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x - w / 2 + (c + .5) * w / cols, wy = y - h + 40 + r * 90;
    rrect(ctx, wx - 18, wy, 36, 50, 5); fillStroke(ctx, (o.lit || 0) > ((r * 7 + c * 3) % 10) / 10 ? '#ffd27a' : '#3a3e5c', 4);
  }
}
function drawTank(ctx, x, y, r, h, burst = 0) {
  // cylinder storage tank; burst 0..1 opens a crack
  rrect(ctx, x - r, y - h, r * 2, h, 10); fillStroke(ctx, '#9aa3ad', 7);
  ctx.save(); rrect(ctx, x - r, y - h, r * 2, h, 10); ctx.clip(); ctx.fillStyle = 'rgba(20,20,40,.18)'; ctx.fillRect(x + r * .3, y - h, r, h);
  for (let i = 1; i < 6; i++) line(ctx, x - r, y - h + i * h / 6, x + r, y - h + i * h / 6, 3, 'rgba(40,40,60,.35)');
  for (let i = 0; i < 8; i++) for (let j = 1; j < 6; j++) { circle(ctx, x - r + 12 + i * (r * 2 - 24) / 7, y - h + j * h / 6 - 8, 3.5); ctx.fillStyle = 'rgba(40,40,60,.5)'; ctx.fill(); }
  ctx.restore();
  ellipse(ctx, x, y - h, r, r * .18); fillStroke(ctx, '#b8c0c8', 6);
  if (burst > 0) { ctx.beginPath(); ctx.moveTo(x - 10, y - h * .85); for (let i = 1; i <= 8; i++) ctx.lineTo(x + (i % 2 ? 22 : -18) * burst, y - h * .85 + i * h * .1 * burst); ctx.lineWidth = 9; ctx.strokeStyle = '#3a1d0e'; ctx.stroke(); }
}
// molasses wave (dark syrup), front edge at x, height hgt, flowing right
function syrupWave(ctx, x, base, hgt, t, col = '#5a2a12') {
  ctx.beginPath(); ctx.moveTo(-800, base); ctx.lineTo(-800, base - hgt * .7);
  for (let u = -800; u <= x; u += 40) ctx.lineTo(u, base - hgt * (.7 + .1 * Math.sin(u * .02 + t * 5)));
  ctx.quadraticCurveTo(x + hgt * .5, base - hgt * 1.05, x + hgt * .35, base - hgt * .45);
  ctx.quadraticCurveTo(x + hgt * .2, base - hgt * .2, x + hgt * .45, base); ctx.closePath(); fillStroke(ctx, col, 7);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,200,120,.22)'; for (let u = -800; u < x; u += 160) { ellipse(ctx, u + (t * 120) % 160, base - hgt * .55, 50, 10, -.2); ctx.fill(); } ctx.restore();
}
function drawHorse(ctx, x, y, s, flip = 1, t = 0, stuck = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  for (const lx of [-70, -45, 45, 70]) line(ctx, lx, -60, lx + Math.sin(t * 8 + lx) * 6 * (1 - stuck), 20, 14, '#4a2c1c');
  ellipse(ctx, 0, -95, 105, 48); fillStroke(ctx, '#9a5a32', 6);
  ctx.beginPath(); ctx.moveTo(70, -120); ctx.lineTo(120, -210); ctx.lineTo(160, -200); ctx.lineTo(115, -100); ctx.closePath(); fillStroke(ctx, '#9a5a32', 6);
  rrect(ctx, 110, -235, 80, 46, 18); fillStroke(ctx, '#9a5a32', 6);
  circle(ctx, 140, -220, 6); ctx.fillStyle = INK; ctx.fill(); line(ctx, 118, -238, 112, -262, 8, '#9a5a32');
  ctx.beginPath(); ctx.moveTo(78, -128); ctx.quadraticCurveTo(95, -190, 118, -230); ctx.lineWidth = 14; ctx.strokeStyle = '#3a2216'; ctx.stroke();
  line(ctx, -100, -100, -140, -40 + Math.sin(t * 4) * 8, 12, '#3a2216');
  ctx.restore();
}
function drawEl(ctx, x0, x1, y, bend = 0) {
  // elevated railway: deck + steel legs; bend 0..1 buckles the middle
  const mid = (x0 + x1) / 2;
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(mid, y + 160 * bend, x1, y); ctx.lineTo(x1, y + 40); ctx.quadraticCurveTo(mid, y + 40 + 160 * bend, x0, y + 40); ctx.closePath(); fillStroke(ctx, '#5b6b7a', 6);
  for (let x = x0 + 40; x < x1; x += 160) { const k = 1 - Math.pow((x - mid) / ((x1 - x0) / 2), 2); const dy = 160 * bend * k;
    line(ctx, x, y + 40 + dy, x + 30 * bend * k, y + 420, 16, '#4a5866'); }
}
function newspaper(ctx, x, y, w, h, headline, rot = 0, sub = 'LONDON, 1858', mast = 'THE DAILY NEWS') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -w / 2, -h / 2, w, h, 8); fillStroke(ctx, '#f1ead8', 7);
  text(ctx, mast, 0, -h / 2 + 50, w * .07, INK, null, 0, 'Lora', 700); line(ctx, -w / 2 + 30, -h / 2 + 85, w / 2 - 30, -h / 2 + 85, 4);
  text(ctx, headline, 0, -h / 2 + 170, Math.min(w * (headline.length > 12 ? .1 : .13), (w - 70) / (headline.length * .66)), INK, null, 0, 'Poppins', 700); text(ctx, sub, 0, -h / 2 + 250, w * .05, '#555', null, 0, 'Lora', 400);
  for (let i = 0; i < 7; i++) { line(ctx, -w / 2 + 40, -h / 2 + 310 + i * 34, -w / 2 + 40 + (w - 80) * (i % 3 ? .45 : .95), -h / 2 + 310 + i * 34, 10, 'rgba(60,60,60,.35)');
    if (i % 3) line(ctx, w * .05, -h / 2 + 310 + i * 34, w / 2 - 40, -h / 2 + 310 + i * 34, 10, 'rgba(60,60,60,.35)'); }
  ctx.restore();
}
function clockTower(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -60, -700, 120, 700, 4); fillStroke(ctx, '#d8b97a', 6);
  ctx.save(); rrect(ctx, -60, -700, 120, 700, 4); ctx.clip(); for (let i = 0; i < 12; i++) line(ctx, -60, -660 + i * 55, 60, -660 + i * 55, 3, 'rgba(120,90,40,.4)'); ctx.fillStyle = 'rgba(60,30,10,.15)'; ctx.fillRect(15, -700, 50, 700); ctx.restore();
  circle(ctx, 0, -560, 46); fillStroke(ctx, '#fff7dc', 6); line(ctx, 0, -560, 0, -592, 6); line(ctx, 0, -560, 22, -560, 6);
  ctx.beginPath(); ctx.moveTo(-70, -700); ctx.lineTo(0, -880); ctx.lineTo(70, -700); ctx.closePath(); fillStroke(ctx, '#4a5a6a', 6);
  ctx.restore();
}
function drawToilet(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -60, -260, 120, 110, 12); fillStroke(ctx, '#f4f4f2', 6);
  ctx.beginPath(); ctx.moveTo(-90, -150); ctx.lineTo(90, -150); ctx.quadraticCurveTo(80, -40, 30, -30); ctx.lineTo(40, 0); ctx.lineTo(-40, 0); ctx.lineTo(-30, -30); ctx.quadraticCurveTo(-80, -40, -90, -150); ctx.closePath(); fillStroke(ctx, '#f4f4f2', 6);
  ellipse(ctx, 0, -150, 90, 20); fillStroke(ctx, '#e2e2de', 6); ctx.restore();
}
function stinkLines(ctx, x, y, h, t, a = 1, col = '120,170,60') {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); for (let k = 0; k <= 20; k++) { const yy = y - k * h / 20, xx = x + i * 60 + Math.sin(k * .6 - t * 5 + i) * 18; k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.lineWidth = 12; ctx.strokeStyle = `rgba(${col},.9)`; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}
function glowOrb(ctx, x, y, r, a = 1, col = '255,240,170') {
  if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.25, `rgba(${col},${.45 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ctx.restore();
  circle(ctx, x, y, r); ctx.fillStyle = `rgba(255,255,240,${a})`; ctx.fill();
}
function snowMountains(ctx, base, t) {
  const peaks = [[-200, 330], [150, 470], [520, 380], [880, 500], [1250, 360]];
  ctx.beginPath(); ctx.moveTo(-500, 2600); ctx.lineTo(-500, base);
  peaks.forEach(([px, ph]) => { ctx.lineTo(px - 180, base); ctx.lineTo(px, base - ph); ctx.lineTo(px + 180, base); });
  ctx.lineTo(1600, base); ctx.lineTo(1600, 2600); ctx.closePath(); fillStroke(ctx, '#2a3554', 6);
  peaks.forEach(([px, ph]) => { ctx.beginPath(); ctx.moveTo(px, base - ph); ctx.lineTo(px - 70, base - ph + 110); ctx.lineTo(px - 20, base - ph + 90); ctx.lineTo(px + 20, base - ph + 120); ctx.lineTo(px + 70, base - ph + 110); ctx.closePath(); fillStroke(ctx, '#e8eef8', 5); });
}
function pineTree(ctx, x, y, s, col = '#1f4a3a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line(ctx, 0, 0, 0, -40, 14, '#4a2c1c');
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-70 + i * 12, -30 - i * 55); ctx.lineTo(0, -120 - i * 55); ctx.lineTo(70 - i * 12, -30 - i * 55); ctx.closePath(); fillStroke(ctx, col, 5); }
  ctx.restore();
}
function radarScreen(ctx, x, y, r, t, blips = []) {
  circle(ctx, x, y, r + 16); fillStroke(ctx, '#3b4250', 7); circle(ctx, x, y, r); fillStroke(ctx, '#0d2a1a', 4);
  for (let k = 1; k <= 3; k++) { circle(ctx, x, y, r * k / 3); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(80,255,140,.35)'; ctx.stroke(); }
  const a = t * 2.4; ctx.save(); circle(ctx, x, y, r); ctx.clip(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, a - .6, a); ctx.closePath(); ctx.fillStyle = 'rgba(80,255,140,.3)'; ctx.fill(); ctx.restore();
  line(ctx, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 4, 'rgba(120,255,170,.9)');
  blips.forEach(([u, v, al]) => { circle(ctx, x + u * r, y + v * r, 12); ctx.fillStyle = `rgba(200,255,200,${al})`; ctx.fill(); });
}
function schoolHouse(ctx, x, y, s, label = 'SCHOOL') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -220, -240, 440, 240, 8); fillStroke(ctx, '#e8d3a8', 6);
  ctx.beginPath(); ctx.moveTo(-250, -240); ctx.lineTo(0, -380); ctx.lineTo(250, -240); ctx.closePath(); fillStroke(ctx, '#b5523b', 6);
  rrect(ctx, -40, -130, 80, 130, 6); fillStroke(ctx, '#7a4a2a', 5);
  for (const wx of [-150, 110]) { rrect(ctx, wx, -170, 60, 60, 5); fillStroke(ctx, '#9fd3e6', 5); }
  text(ctx, label, 0, -200, 34, INK, null, 0, 'Poppins', 700); ctx.restore();
}
function laughText(ctx, x, y, size, t, a = 1, seed = 1) {
  if (a <= 0) return; const R = rng(seed); ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate((R() - .5) * .5 + Math.sin(t * 6 + seed) * .08);
  text(ctx, 'HA HA', 0, 0, size, '#ffd23a', INK, size * .14); ctx.restore();
}
function musicNote(ctx, x, y, s, col = '#fff') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(ctx, 0, 0, 22, 16, -.4); fillStroke(ctx, col, 5); line(ctx, 18, -6, 18, -80, 6); line(ctx, 18, -80, 50, -60, 6); ctx.restore();
}

// ================= weather / sea (moved from Flannan Isles reel) =================
function stormSky(ctx, a = 1) { drawSky(ctx, '#2b3344', '#6c7688', -400, 1100); if (a < 1) { ctx.fillStyle = `rgba(10,12,24,${1 - a})`; ctx.fillRect(-1000, -600, 3080, 2000); } }
function cloudBank(ctx, y, t, col = '#3d4558', n = 7, seed = 3) {
  const R = rng(seed); ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  for (let i = 0; i < n; i++) { const x = ((R() * 1800 + t * 14) % 1800) - 360, r = 70 + R() * 60;
    for (const [dx, dy, k] of [[0, 0, 1], [r * .8, 10, .8], [-r * .8, 12, .75]]) { circle(ctx, x + dx, y + dy + R() * 40, r * k); ctx.fill(); } }
}
function islandRock(ctx, x, y, w, h, col = '#5d5a52') {
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w * .42, y - h * .55); ctx.quadraticCurveTo(x - w * .3, y - h * .95, x - w * .05, y - h);
  ctx.quadraticCurveTo(x + w * .3, y - h * 1.02, x + w * .4, y - h * .6); ctx.lineTo(x + w / 2, y); ctx.closePath(); fillStroke(ctx, col, 6);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#5f8a4c'; ctx.beginPath(); ctx.ellipse(x - w * .02, y - h * 1.0, w * .4, h * .18, 0, 0, TAU); ctx.fill(); ctx.restore();
}
function lighthouse(ctx, x, y, s, lit = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = Math.sin(t * 1.6);
    ctx.fillStyle = `rgba(255,230,150,${.25 * lit})`; ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(900 * a, -420); ctx.lineTo(900 * a, -180); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-55, 0); ctx.lineTo(-38, -260); ctx.lineTo(38, -260); ctx.lineTo(55, 0); ctx.closePath(); fillStroke(ctx, '#f1ede2', 5);
  ctx.save(); ctx.clip(); ctx.fillStyle = '#c9c3b2'; ctx.fillRect(10, -270, 60, 280); ctx.restore();
  rrect(ctx, -12, -60, 24, 50, 8); fillStroke(ctx, '#3a2c24', 4);
  rrect(ctx, -52, -275, 104, 18, 4); fillStroke(ctx, '#2c2a2e', 4);
  rrect(ctx, -32, -330, 64, 55, 6); fillStroke(ctx, lit > 0 ? '#ffe28a' : '#55606e', 5);
  line(ctx, 0, -330, 0, -275, 3);
  ctx.beginPath(); ctx.moveTo(-42, -330); ctx.lineTo(0, -372); ctx.lineTo(42, -330); ctx.closePath(); fillStroke(ctx, '#2c2a2e', 5);
  ctx.restore();
}
function steamer(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y + Math.sin(t * 1.8) * 5 * s); ctx.rotate(Math.sin(t * 1.3) * .025); ctx.scale(s, s);
  for (let i = 0; i < 4; i++) { const k = ((t * .5 + i / 4) % 1); circle(ctx, 30 + k * 60, -210 - k * 170, 24 + k * 40); ctx.fillStyle = `rgba(70,70,80,${.5 * (1 - k)})`; ctx.fill(); }
  rrect(ctx, 10, -220, 44, 100, 6); fillStroke(ctx, '#c23b2f', 5); ctx.fillStyle = INK; ctx.fillRect(10, -220, 44, 18);
  rrect(ctx, -110, -135, 150, 60, 8); fillStroke(ctx, '#efe6d0', 5);
  ctx.fillStyle = '#3a4c63'; for (let i = 0; i < 3; i++) { circle(ctx, -80 + i * 45, -105, 11); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-240, -80); ctx.lineTo(230, -80); ctx.quadraticCurveTo(250, -40, 200, 10); ctx.lineTo(-200, 10); ctx.quadraticCurveTo(-245, -30, -240, -80); ctx.closePath(); fillStroke(ctx, '#23262e', 5);
  ctx.fillStyle = '#f1ede2'; ctx.fillRect(-235, -62, 460, 10);
  ctx.fillStyle = 'rgba(255,255,255,.8)'; ellipse(ctx, 0, 12, 250, 10); ctx.fill();
  ctx.restore();
}

function bigWave(ctx, x, base, h, t, col = '#1d6c8a') {
  ctx.beginPath(); ctx.moveTo(x - 900, base + 400); ctx.lineTo(x - 900, base);
  ctx.quadraticCurveTo(x - 300, base - h * .2, x - 60, base - h * .85); ctx.quadraticCurveTo(x + 80, base - h * 1.1, x + 230, base - h * .85);
  ctx.quadraticCurveTo(x + 150, base - h * .8, x + 120, base - h * .62); ctx.quadraticCurveTo(x + 280, base - h * .3, x + 900, base); ctx.lineTo(x + 900, base + 400); ctx.closePath(); fillStroke(ctx, col, 7);
  const R = rng(8); ctx.fillStyle = '#eaf6f8'; for (let i = 0; i < 16; i++) { const a = R(); circle(ctx, x - 80 + a * 320 + Math.sin(t * 5 + i) * 8, base - h * (.85 + R() * .2), 14 + R() * 22); ctx.fill(); }
}
function rain(ctx, t, a = .5) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = `rgba(200,215,235,${a})`; ctx.lineWidth = 3; const R = rng(11);
  for (let i = 0; i < 90; i++) { const x = (R() * 1300 + t * 260) % 1300 - 100, y = (R() * 2100 + t * 1500) % 2100 - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 18, y + 55); ctx.stroke(); } ctx.restore(); }

// ================= batch 2 helpers (dec 2026) =================
function fireball(ctx, x, y, r, t, a = 1) { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, '#fffbe0'); g.addColorStop(.35, '#ffd25a'); g.addColorStop(.7, '#ff7a2a'); g.addColorStop(1, 'rgba(200,40,20,0)');
  ctx.fillStyle = g; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const an = i / 40 * TAU, rr = r * (.85 + .15 * Math.sin(an * 7 + t * 9)); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } ctx.fill(); ctx.restore(); }
function aurora(ctx, t, a = 1, cols = ['80,255,160', '255,70,110'], y0 = 120, h = 700) { if (a <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter';
  cols.forEach((c, k) => { for (let i = 0; i < 26; i++) { const x = i * 48 - 60 + Math.sin(t * .7 + i * .5 + k) * 40, hh = h * (.5 + .5 * Math.sin(i * .9 + t * .8 + k * 2));
    const g = ctx.createLinearGradient(0, y0 + k * 120, 0, y0 + k * 120 + hh); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.6, `rgba(${c},${.22 * a})`); g.addColorStop(1, `rgba(${c},0)`);
    ctx.fillStyle = g; ctx.fillRect(x, y0 + k * 120, 52, hh); } }); ctx.restore(); }
function oldCar(ctx, x, y, s, t, col = '#2b2f3a') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -170, -120, 340, 80, 18); fillStroke(ctx, col, 6); rrect(ctx, -90, -190, 150, 75, 12); fillStroke(ctx, col, 6); rrect(ctx, -75, -178, 55, 50, 6); fillStroke(ctx, '#bfe0f0', 4); rrect(ctx, -10, -178, 55, 50, 6); fillStroke(ctx, '#bfe0f0', 4);
  for (const wx of [-105, 110]) { ctx.save(); ctx.translate(wx, -35); ctx.rotate(t * 8); circle(ctx, 0, 0, 46); fillStroke(ctx, '#1b1b1f', 6); circle(ctx, 0, 0, 20); fillStroke(ctx, '#c9c3b2', 4); line(ctx, -20, 0, 20, 0, 4); ctx.restore(); }
  circle(ctx, 170, -95, 14); fillStroke(ctx, '#ffe28a', 4); ctx.restore(); }
function hospitalBed(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, -230, 0, -230, -230, 8, '#9aa3ad'); line(ctx, 230, 0, 230, -170, 8, '#9aa3ad'); rrect(ctx, -240, -150, 480, 60, 10); fillStroke(ctx, '#eef3f6', 6);
  rrect(ctx, -220, -190, 120, 45, 16); fillStroke(ctx, '#ffffff', 5); rrect(ctx, -90, -175, 310, 40, 14); fillStroke(ctx, '#9cc7e0', 5); ctx.restore(); }
function volcano(ctx, x, base, w, h, erupt = 0, t = 0) {
  if (erupt > 0) { for (let i = 0; i < 9; i++) { const k = ((t * .4 + i / 9) % 1); circle(ctx, x + Math.sin(i * 2.3) * 60 * k, base - h - 80 - k * 700 * erupt, (60 + k * 160) * erupt); ctx.fillStyle = `rgba(70,62,60,${.7 * (1 - k * .6)})`; ctx.fill(); }
    fireball(ctx, x, base - h - 20, 120 * erupt, t, erupt); }
  ctx.beginPath(); ctx.moveTo(x - w / 2, base); ctx.lineTo(x - 70, base - h); ctx.lineTo(x + 70, base - h); ctx.lineTo(x + w / 2, base); ctx.closePath(); fillStroke(ctx, '#5a4a42', 7);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x, base - h - 10, w, h + 20); ctx.restore(); }
function snowfall(ctx, t, a = .8, n = 80) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,255,${a})`; const R = rng(21);
  for (let i = 0; i < n; i++) { const sp = 60 + R() * 120, x = (R() * 1200 + Math.sin(t + i) * 30) % 1200 - 60, y = (R() * 2100 + t * sp) % 2100 - 60; circle(ctx, x, y, 4 + R() * 7); ctx.fill(); } ctx.restore(); }
function fallenTree(ctx, x, y, len, ang, burnt = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rrect(ctx, 0, -9, len, 18, 8); fillStroke(ctx, burnt ? '#3a2c26' : '#7a5236', 5);
  if (!burnt) { ctx.beginPath(); ctx.moveTo(len * .55, 0); ctx.lineTo(len * 1.05, -34); ctx.lineTo(len * 1.05, 34); ctx.closePath(); fillStroke(ctx, '#2f6b45', 5); } ctx.restore(); }
function barePole(ctx, x, y, h) { rrect(ctx, x - 9, y - h, 18, h, 6); fillStroke(ctx, '#2e2420', 5); line(ctx, x, y - h * .7, x - 22, y - h * .78, 5, '#2e2420'); line(ctx, x, y - h * .55, x + 20, y - h * .62, 5, '#2e2420'); }
function telegraphPole(ctx, x, y, h, spark = 0, t = 0) { rrect(ctx, x - 10, y - h, 20, h, 5); fillStroke(ctx, '#6a4a30', 5); rrect(ctx, x - 70, y - h + 30, 140, 16, 5); fillStroke(ctx, '#6a4a30', 4);
  if (spark > 0) for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + t * 6, r = 30 + 25 * Math.sin(t * 30 + i); line(ctx, x - 60, y - h + 28, x - 60 + Math.cos(an) * r, y - h + 28 + Math.sin(an) * r, 5, `rgba(255,240,120,${spark})`); } }
function telegraphKey(ctx, x, y, s, press = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -150, -30, 300, 40, 8); fillStroke(ctx, '#6a4a30', 6);
  ctx.save(); ctx.translate(-90, -40); ctx.rotate(.12 * press); rrect(ctx, 0, -10, 190, 20, 6); fillStroke(ctx, '#c9a24a', 5); circle(ctx, 190, -16, 22); fillStroke(ctx, '#1b1b1f', 5); ctx.restore(); ctx.restore(); }
function glassShards(ctx, x, y, k, n = 14, seed = 5) { if (k <= 0) return; const R = rng(seed); ctx.save(); ctx.fillStyle = 'rgba(210,240,255,.85)'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  for (let i = 0; i < n; i++) { const an = R() * TAU, d = k * (120 + R() * 380), sx = x + Math.cos(an) * d, sy = y + Math.sin(an) * d + k * k * 120, r = 14 + R() * 22;
    ctx.beginPath(); ctx.moveTo(sx, sy - r); ctx.lineTo(sx + r * .7, sy + r * .4); ctx.lineTo(sx - r * .6, sy + r * .5); ctx.closePath(); ctx.fill(); ctx.stroke(); } ctx.restore(); }
// ================= batch 3 helpers (dec 2026) =================
// side-view plane facing right. kind: 'jet' (airliner) | 'bomber' (B-52 style) | 'prop' (WWII single-engine) | 'boat' (flying boat)
function plane(ctx, x, y, s, rot = 0, kind = 'jet', t = 0, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const c = col || ({ jet: '#eef1f4', bomber: '#8a939c', prop: '#5f7389', boat: '#6f7f8c' })[kind];
  const L = kind === 'prop' ? 240 : 360;
  // tail fin
  ctx.beginPath(); ctx.moveTo(-L + 30, -20); ctx.lineTo(-L + 10, -120); ctx.lineTo(-L + 80, -120); ctx.lineTo(-L + 140, -20); ctx.closePath(); fillStroke(ctx, kind === 'jet' ? '#c8322b' : c, 6);
  // body
  rrect(ctx, -L, -40, L * 2, kind === 'boat' ? 95 : 80, 40); fillStroke(ctx, c, 6);
  ctx.beginPath(); ctx.moveTo(L - 40, -40); ctx.quadraticCurveTo(L + 50, -20, L - 10, 40); ctx.lineTo(L - 40, 40); ctx.closePath(); fillStroke(ctx, c, 6);
  if (kind === 'jet') { for (let i = 0; i < 9; i++) { circle(ctx, -L + 150 + i * 55, -8, 11); ctx.fillStyle = '#3a4c63'; ctx.fill(); } ctx.fillStyle = '#c8322b'; ctx.fillRect(-L + 10, 18, L * 2 - 30, 10); }
  rrect(ctx, L - 90, -30, 50, 24, 8); fillStroke(ctx, '#bfe0f0', 4);
  // wing (front)
  ctx.beginPath(); ctx.moveTo(-40, 10); ctx.lineTo(-150, 120); ctx.lineTo(-60, 120); ctx.lineTo(90, 10); ctx.closePath(); fillStroke(ctx, kind === 'jet' ? '#d9dde2' : c, 6);
  if (kind === 'jet' || kind === 'bomber') { rrect(ctx, -120, 60, 90, 36, 16); fillStroke(ctx, '#9aa3ad', 5); }
  if (kind === 'prop' || kind === 'boat') { circle(ctx, L + 12, 0, 12); fillStroke(ctx, INK, 3); const b = Math.sin(t * 40) * 70; line(ctx, L + 14, -b, L + 14, b, 10, 'rgba(40,40,40,.7)'); }
  if (kind === 'prop') { ctx.fillStyle = '#fff'; circle(ctx, -60, 0, 22); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke(); star5(ctx, -60, 0, 16, 0, '#2a4a8a'); }
  ctx.restore();
}
// H-bomb casing, nose pointing along +x of rot
function hBomb(ctx, x, y, s, rot = 0, col = '#9aa3ad') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(-175, -45); ctx.lineTo(-175, 45); ctx.closePath(); fillStroke(ctx, '#6a737c', 5);
  rrect(ctx, -140, -36, 250, 72, 34); fillStroke(ctx, col, 6); ctx.fillStyle = '#e0c23a'; ctx.fillRect(-60, -34, 14, 68); ctx.fillRect(-36, -34, 14, 68); ctx.restore(); }
function parachute(ctx, x, y, s, t = 0, col = '#f1ede2') { ctx.save(); ctx.translate(x, y + Math.sin(t * 2) * 6 * s); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-130, 0); ctx.quadraticCurveTo(0, -170, 130, 0); ctx.quadraticCurveTo(65, -25, 0, 0); ctx.quadraticCurveTo(-65, -25, -130, 0); fillStroke(ctx, col, 6);
  for (const dx of [-130, -45, 45, 130]) line(ctx, dx, 0, 0, 150, 3); ctx.restore(); }
// offshore drilling rig on a barge; feet at y (water line)
function drillRig(ctx, x, y, s, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -170, -40, 340, 60, 10); fillStroke(ctx, '#7a6a5a', 6);
  ctx.beginPath(); ctx.moveTo(-70, -40); ctx.lineTo(-18, -360); ctx.lineTo(18, -360); ctx.lineTo(70, -40); ctx.closePath(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 6; i++) { const yy = -60 - i * 50, w = 70 - i * 9; line(ctx, -w, yy, w - 10, yy - 50, 5); line(ctx, w, yy, -w + 10, yy - 50, 5); }
  rrect(ctx, -30, -390, 60, 34, 6); fillStroke(ctx, '#c8322b', 5); rrect(ctx, 80, -110, 90, 70, 8); fillStroke(ctx, '#e8d8b0', 5); line(ctx, 0, 20, 0, 400, 7, '#555'); ctx.restore(); }
function barge(ctx, x, y, s, rot = 0, col = '#8a5a3a') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-150, -40); ctx.lineTo(150, -40); ctx.lineTo(125, 20); ctx.lineTo(-125, 20); ctx.closePath(); fillStroke(ctx, col, 6); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(-140, -20, 280, 8); ctx.restore(); }
function whirlpool(ctx, cx, cy, r, t, a = 1, col = '30,90,120') { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  for (let k = 0; k < 7; k++) { const rr = r * (1 - k / 7); ctx.beginPath(); for (let i = 0; i <= 60; i++) { const an = i / 60 * TAU * .8 + t * (2 + k * .6) + k; ctx.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * .45); }
    ctx.lineWidth = 7; ctx.strokeStyle = k % 2 ? 'rgba(255,255,255,.55)' : `rgba(${col},.9)`; ctx.stroke(); }
  ellipse(ctx, cx, cy, r * .14, r * .06); ctx.fillStyle = '#0a1a22'; ctx.fill(); ctx.restore(); }
function streetLamp(ctx, x, y, h, on = 1) { line(ctx, x, y, x, y - h, 12, '#2c2a2e'); line(ctx, x, y - h, x + 50, y - h, 10, '#2c2a2e');
  if (on > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x + 55, y - h + 20, 5, x + 55, y - h + 20, 160); g.addColorStop(0, `rgba(255,220,140,${.6 * on})`); g.addColorStop(1, 'rgba(255,220,140,0)'); ctx.fillStyle = g; ctx.fillRect(x - 120, y - h - 140, 350, 320); ctx.restore(); }
  rrect(ctx, x + 35, y - h, 40, 34, 8); fillStroke(ctx, on > .5 ? '#ffe28a' : '#55606e', 5); }
function satellite(ctx, x, y, s, rot = 0, dead = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const d of [-1, 1]) { rrect(ctx, d * 70 - (d < 0 ? 140 : 0), -30, 140, 60, 6); fillStroke(ctx, dead ? '#4a4a52' : '#2a4a8a', 5); line(ctx, d * 70 + (d < 0 ? -70 : 70), -30, d * 70 + (d < 0 ? -70 : 70), 30, 3, 'rgba(255,255,255,.4)'); }
  circle(ctx, 0, 0, 62); fillStroke(ctx, dead ? '#6a6a6a' : '#d9d2c0', 6); for (let i = 0; i < 6; i++) { circle(ctx, Math.cos(i) * 34, Math.sin(i) * 34, 7); ctx.fillStyle = '#3a4c63'; ctx.fill(); }
  if (dead) { line(ctx, -30, -30, 30, 30, 8, '#e0392f'); line(ctx, 30, -30, -30, 30, 8, '#e0392f'); } ctx.restore(); }
// radio telescope dish facing up-left; feet at y
function radioDish(ctx, x, y, s, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, -60, 0, 0, -200, 12); line(ctx, 60, 0, 0, -200, 12); rrect(ctx, -90, -14, 180, 28, 8); fillStroke(ctx, '#7a7a80', 5);
  ctx.save(); ctx.translate(0, -220); ctx.rotate(-.5); ctx.beginPath(); ctx.ellipse(0, 0, 230, 90, 0, Math.PI, TAU); ctx.closePath(); fillStroke(ctx, '#e9e6de', 7);
  line(ctx, 0, 0, 0, -170, 6); circle(ctx, 0, -175, 14); fillStroke(ctx, '#c8322b', 4); ctx.restore(); ctx.restore(); }
// computer printout strip; k reveals the circle around 6EQUJ5
function printout(ctx, x, y, w, h, k = 0, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -w / 2, -h / 2, w, h, 6); fillStroke(ctx, '#f4f1e6', 6); ctx.fillStyle = 'rgba(120,170,120,.18)'; for (let i = 0; i < 9; i++) ctx.fillRect(-w / 2 + 6, -h / 2 + i * h / 9, w - 12, h / 18);
  const R = rng(4), col = ['1', '1', ' ', '2', '1', '1', '3', ' ', '1'];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 7; c++) { const mid = c === 3 && r >= 2 && r <= 7; const ch = mid ? '6EQUJ5'[r - 2] : col[Math.floor(R() * col.length)]; text(ctx, ch, -w / 2 + 40 + c * (w - 80) / 6, -h / 2 + 30 + r * (h - 40) / 9, h * .07, mid ? '#c8322b' : '#333', null, 0, 'Poppins', mid ? 700 : 400); }
  if (k > 0) { ctx.save(); ctx.beginPath(); const cxp = -w / 2 + 40 + 3 * (w - 80) / 6, cyp = -h / 2 + 30 + 4.5 * (h - 40) / 9; ctx.ellipse(cxp, cyp, w * .1, h * .36, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k)); ctx.lineWidth = 9; ctx.strokeStyle = '#c8322b'; ctx.stroke(); ctx.restore();
    if (k > 1) text(ctx, 'Wow!', -w / 2 + 40 + 3 * (w - 80) / 6 + w * .26, -h / 2 + 60, h * .13, '#c8322b', null, 0, 'Lora', 700); }
  ctx.restore(); }
function compass(ctx, x, y, r, ang, t = 0) { circle(ctx, x, y, r + 14); fillStroke(ctx, '#c9a24a', 7); circle(ctx, x, y, r); fillStroke(ctx, '#f4f1e6', 5);
  ['N', 'E', 'S', 'W'].forEach((d, i) => text(ctx, d, x + Math.sin(i * Math.PI / 2) * r * .75, y - Math.cos(i * Math.PI / 2) * r * .75, r * .22, INK));
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(0, -r * .62); ctx.lineTo(r * .1, 0); ctx.lineTo(-r * .1, 0); ctx.closePath(); fillStroke(ctx, '#e0392f', 4);
  ctx.beginPath(); ctx.moveTo(0, r * .62); ctx.lineTo(r * .1, 0); ctx.lineTo(-r * .1, 0); ctx.closePath(); fillStroke(ctx, '#e9e6de', 4); ctx.restore(); circle(ctx, x, y, 9); ctx.fillStyle = INK; ctx.fill(); }
function miniSub(ctx, x, y, s, t = 0) { ctx.save(); ctx.translate(x, y + Math.sin(t * 1.5) * 6); ctx.scale(s, s);
  rrect(ctx, -150, -70, 300, 140, 70); fillStroke(ctx, '#f1ede2', 6); rrect(ctx, -40, -110, 90, 50, 14); fillStroke(ctx, '#e0392f', 5);
  circle(ctx, 95, 0, 26); fillStroke(ctx, '#bfe0f0', 5); line(ctx, -150, 0, -200, 0, 8); line(ctx, -200, -30, -200, 30, 8);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,240,180,.25)'; ctx.beginPath(); ctx.moveTo(120, 0); ctx.lineTo(500, -150); ctx.lineTo(500, 150); ctx.closePath(); ctx.fill(); ctx.restore(); ctx.restore(); }
function doubleBus(ctx, x, y, s, col = '#c8322b') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -220, -330, 440, 290, 26); fillStroke(ctx, col, 6); ctx.fillStyle = '#f1ede2'; ctx.fillRect(-214, -195, 428, 14);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { rrect(ctx, -195 + c * 80, -310 + r * 140, 62, 70, 8); fillStroke(ctx, '#3a4c63', 4); }
  for (const wx of [-130, 140]) { circle(ctx, wx, -40, 44); fillStroke(ctx, '#1b1b1f', 6); circle(ctx, wx, -40, 16); fillStroke(ctx, '#9aa3ad', 4); } ctx.restore(); }
// full-screen smog haze (screen space)
function smog(ctx, a, t = 0, col = '176,160,110') { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(${col},${.75 * a})`; ctx.fillRect(0, 0, W, H);
  const R = rng(13); for (let i = 0; i < 14; i++) { const x = (R() * 1400 + t * 30 * (R() + .3)) % 1400 - 160, y = R() * 1920; circle(ctx, x, y, 160 + R() * 160); ctx.fillStyle = `rgba(${col},${.25 * a})`; ctx.fill(); } ctx.restore(); }
function palmTree(ctx, x, y, s, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(20, -150, 10, -300); ctx.lineTo(30, -300); ctx.quadraticCurveTo(40, -150, 14, 0); ctx.closePath(); fillStroke(ctx, '#8a6a42', 5);
  for (let i = 0; i < 6; i++) { const an = -Math.PI / 2 + (i - 2.5) * .55 + Math.sin(t * 1.5 + i) * .05; ctx.beginPath(); ctx.moveTo(20, -300); ctx.quadraticCurveTo(20 + Math.cos(an) * 90, -300 + Math.sin(an) * 90 - 40, 20 + Math.cos(an) * 170, -300 + Math.sin(an) * 170 + 30); ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = '#3f8a4a'; ctx.stroke(); } ctx.restore(); }
// ================= channel mascots (unknownworld): Professor Dust (narrator) + Mr. Question (logo / corner cameo) =================
function profHair(ctx, hx, hy, hr) {
  ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = hr * .07;
  const puffs = [[.95, -.15, .28], [1.08, .12, .24], [.8, -.45, .24], [.98, .38, .18]];
  for (const sd of [-1, 1]) for (const [dx, dy, r] of puffs) { circle(ctx, hx + sd * hr * dx, hy + hr * dy, hr * r); ctx.fillStyle = '#ecebe4'; ctx.fill(); ctx.stroke(); }
  for (const sd of [-1, 1]) for (const [dx, dy, r] of puffs) { circle(ctx, hx + sd * hr * dx, hy + hr * dy, hr * r - hr * .035); ctx.fillStyle = '#ecebe4'; ctx.fill(); }
  ctx.restore();
}
function profFront(ctx, hx, hy, hr, grave) {
  ctx.save(); ctx.lineWidth = hr * .07; ctx.strokeStyle = INK;
  for (const sd of [-1, 1]) { circle(ctx, hx + sd * hr * .38, hy - hr * .03, hr * .26); ctx.fillStyle = grave ? 'rgba(160,190,220,.28)' : 'rgba(200,230,255,.3)'; ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(hx - hr * .12, hy - hr * .05); ctx.quadraticCurveTo(hx, hy - hr * .14, hx + hr * .12, hy - hr * .05); ctx.stroke();
  // moustache: droops when grave
  const d = grave ? .1 : 0; ctx.fillStyle = '#ecebe4'; ctx.lineWidth = hr * .06; ctx.beginPath();
  ctx.moveTo(hx, hy + hr * .28); ctx.quadraticCurveTo(hx - hr * .3, hy + hr * (.18 + d), hx - hr * .55, hy + hr * (.36 + d * 2)); ctx.quadraticCurveTo(hx - hr * .3, hy + hr * (.42 + d), hx, hy + hr * .34);
  ctx.quadraticCurveTo(hx + hr * .3, hy + hr * (.42 + d), hx + hr * .55, hy + hr * (.36 + d * 2)); ctx.quadraticCurveTo(hx + hr * .3, hy + hr * (.18 + d), hx, hy + hr * .28); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function profCandle(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = INK; ctx.lineWidth = s * .08;
  ctx.beginPath(); ctx.ellipse(0, 0, s * .55, s * .16, 0, 0, TAU); ctx.fillStyle = '#b8892e'; ctx.fill(); ctx.stroke();
  rrect(ctx, -s * .18, -s * .9, s * .36, s * .9, s * .05); fillStroke(ctx, '#f1e8d2', s * .08);
  const fl = 1 + Math.sin(t * 17) * .08;
  const g = ctx.createRadialGradient(0, -s * 1.15, 0, 0, -s * 1.15, s * 1.6); g.addColorStop(0, 'rgba(255,215,120,.5)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.fillRect(-s * 1.7, -s * 2.8, s * 3.4, s * 3.4);
  ctx.beginPath(); ctx.moveTo(0, -s * .9); ctx.quadraticCurveTo(s * .2, -s * 1.1, 0, -s * (1.35 * fl)); ctx.quadraticCurveTo(-s * .2, -s * 1.1, 0, -s * .9); ctx.fillStyle = '#ffb02e'; ctx.fill(); ctx.lineWidth = s * .05; ctx.stroke();
  ctx.restore();
}
function profBook(ctx, x, y, s, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); rrect(ctx, -s * .5, -s * .35, s, s * .7, s * .05); fillStroke(ctx, '#6e2a2a', s * .06);
  ctx.fillStyle = '#e8d9b0'; ctx.fillRect(s * .38, -s * .3, s * .08, s * .6); text(ctx, '?', -s * .05, s * .02, s * .5, '#d4a03a', null); ctx.restore();
}
// Professor Dust, the channel narrator. o: drawStick options + mood 'warm'|'grave'|'wow'|'smug'|'scared', props 'book'|'candle'|'both'|'none'
const PROF_FACE = { warm: { eyes: 'normal', mouth: 'smile' }, grave: { eyes: 'half', mouth: 'flat', browAng: .22 }, wow: { eyes: 'wide', mouth: 'o', browUp: 1 },
  smug: { eyes: 'smug', mouth: 'smirk', browOne: 1 }, scared: { eyes: 'wide', mouth: 'teeth', browAng: -.3 } };
const PROFESSOR = { cols: ['#6a5a4a', '#5e4f40'], hat: 'none', belt: false, vest: '#7a2a2a' };
function drawProfessor(ctx, o) {
  const mood = o.mood || 'warm', grave = mood === 'grave', s = o.s || 400, t = o.t || 0, pr = o.props || 'none';
  const f = Object.assign({}, PROF_FACE[mood] || PROF_FACE.warm, o.face || {});
  const arms = o.arms || (pr === 'none' ? { L: [.35, -.15], R: [.35, -.15] } : { L: { ik: [-.26, -.42] }, R: { ik: [.24, -.5] } });
  drawStick(ctx, Object.assign({}, PROFESSOR, o, { face: f, arms, headBack: profHair, headFront: (c, hx, hy, hr) => profFront(c, hx, hy, hr, grave) }));
  const fl = o.flip || 1;
  if (pr === 'book' || pr === 'both') profBook(ctx, o.x - fl * s * .26, o.y - s * .45, s * .16, -.2 * fl);
  if (pr === 'candle' || pr === 'both') profCandle(ctx, o.x + fl * s * .25, o.y - s * .48, s * .07, t);
}
// Mr. Question: antique-gold living "?" with a pocket watch. Logo, avatar and corner cameo. mood 'calm'|'wow'|'suspicious'|'scared'
const QGOLD = '#d4a03a', QGOLD_SH = '#a87a24';
function drawQMark(ctx, x, y, s, t = 0, mood = 'calm', o = {}) {
  const bob = o.still ? 0 : Math.abs(Math.sin(t * 3)) * s * .012, lw = s * .028;
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1);
  if (o.shadow !== false) { ellipse(ctx, 0, 0, s * .17, s * .03); ctx.fillStyle = 'rgba(20,10,20,.25)'; ctx.fill(); }
  if (!o.noLegs) { line(ctx, -s * .05, -s * .2, -s * .09, -s * .01, lw); line(ctx, s * .05, -s * .2, s * .09, -s * .01, lw);
    for (const sd of [-1, 1]) { ellipse(ctx, sd * s * .11, -s * .005, s * .045, s * .022); ctx.fillStyle = INK; ctx.fill(); } }
  ctx.translate(0, -bob);
  const path = () => { ctx.beginPath(); ctx.arc(0, -s * .72, s * .2, Math.PI * 1.05, Math.PI * 2.45); ctx.quadraticCurveTo(-s * .02, -s * .5, 0, -s * .4); };
  ctx.lineCap = 'round'; path(); ctx.lineWidth = s * .25; ctx.strokeStyle = INK; ctx.stroke(); path(); ctx.lineWidth = s * .21; ctx.strokeStyle = QGOLD; ctx.stroke();
  ctx.save(); path(); ctx.lineWidth = s * .21; ctx.strokeStyle = QGOLD_SH; ctx.globalAlpha = .55; ctx.setLineDash([s * .02, s * 2]); ctx.restore();
  // inner shade on the right side of the hook
  ctx.save(); ctx.beginPath(); ctx.arc(0, -s * .72, s * .2, -.6, .9); ctx.lineWidth = s * .07; ctx.strokeStyle = QGOLD_SH; ctx.globalAlpha = .6; ctx.stroke(); ctx.restore();
  circle(ctx, 0, -s * .2, s * .11); fillStroke(ctx, QGOLD, s * .02);
  ctx.save(); circle(ctx, 0, -s * .2, s * .11); ctx.clip(); circle(ctx, s * .05, -s * .16, s * .1); ctx.fillStyle = QGOLD_SH; ctx.globalAlpha = .5; ctx.fill(); ctx.restore();
  if (!o.noArms) {
    // left arm on hip, right arm holds a swinging pocket watch
    line(ctx, -s * .07, -s * .3, -s * .17, -s * .25, lw); line(ctx, -s * .17, -s * .25, -s * .1, -s * .19, lw);
    const sw = Math.sin(t * 2.2) * .35, hxr = s * .2, hyr = -s * .36;
    line(ctx, s * .07, -s * .3, hxr, hyr, lw); circle(ctx, hxr, hyr, s * .022); ctx.fillStyle = INK; ctx.fill();
    const wx = hxr + Math.sin(sw) * s * .12, wy = hyr + Math.cos(sw) * s * .12;
    ctx.save(); ctx.setLineDash([s * .012, s * .008]); line(ctx, hxr, hyr, wx, wy, s * .008, '#8a6a2a'); ctx.restore();
    circle(ctx, wx, wy + s * .035, s * .042); fillStroke(ctx, '#e9c46a', s * .012); circle(ctx, wx, wy + s * .035, s * .03); fillStroke(ctx, '#fbf4e2', s * .006);
    line(ctx, wx, wy + s * .035, wx, wy + s * .015, s * .006); line(ctx, wx, wy + s * .035, wx + s * .015, wy + s * .04, s * .006);
  }
  // face on the top of the hook: narrow, knowing eyes by default
  const ex = -s * .01, ey = -s * .925, er = s * .036, blink = !o.noBlink && ((t * 1.3 + 2) % 3.1) < .12;
  for (const sd of [-1, 1]) { const cx = ex + sd * s * .065;
    if (blink) { line(ctx, cx - er, ey, cx + er, ey, er * .45); continue; }
    const big = mood === 'wow' || mood === 'scared' ? 1.25 : 1;
    circle(ctx, cx, ey, er * big); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = er * .3; ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, cx + er * .1, ey + er * .12, er * (mood === 'scared' ? .3 : .48)); ctx.fillStyle = INK; ctx.fill();
    if (mood === 'calm' || mood === 'suspicious') { // heavy upper lid
      const lid = mood === 'suspicious' && sd > 0 ? .25 : .55; ctx.save(); circle(ctx, cx, ey, er * 1.05); ctx.clip(); ctx.fillStyle = QGOLD_SH; ctx.fillRect(cx - er * 1.2, ey - er * 1.2, er * 2.4, er * (1.2 * lid + .45)); ctx.restore();
      line(ctx, cx - er * 1.05, ey - er * (1.2 - 1.2 * lid - .45) - er * 0.0, cx + er * 1.05, ey - er * (1.2 - 1.2 * lid - .45), er * .32); }
    // brows
    const ba = mood === 'scared' ? -.35 : mood === 'suspicious' ? (sd > 0 ? -.1 : .35) : mood === 'wow' ? 0 : .12, byy = ey - er * (mood === 'wow' ? 2.1 : 1.6);
    ctx.save(); ctx.translate(cx, byy); ctx.rotate(sd * ba); line(ctx, -er * .9, 0, er * .9, 0, er * .38); ctx.restore(); }
  const mx = -s * .01, my = -s * .862, mw = s * .045; ctx.save(); ctx.lineWidth = mw * .2; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (mood === 'wow') { ellipse(ctx, mx, my + mw * .1, mw * .26, mw * .34); ctx.fillStyle = '#5a1f2a'; ctx.fill(); ctx.stroke(); }
  else if (mood === 'scared') { rrect(ctx, mx - mw * .55, my - mw * .1, mw * 1.1, mw * .45, mw * .15); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(mx - mw * .45, my + mw * .05); ctx.quadraticCurveTo(mx + mw * .1, my + mw * .22, mx + mw * .55, my - mw * .12); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}
// corner cameo: Mr. Question peeks in from the bottom-LEFT corner by default (the right edge holds YouTube's buttons; feet sit on the caption band y 1250)
function qCameo(ctx, t, k, mood = 'calm', side = -1) {
  if (k <= 0) return; const e = backOut(clamp(k)), x = side > 0 ? 1080 - 190 : 170;
  ctx.save(); ctx.translate(0, (1 - e) * 400); drawQMark(ctx, x, 1250, 300, t, mood, { shadow: false }); ctx.restore();
}
