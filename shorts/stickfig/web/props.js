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
