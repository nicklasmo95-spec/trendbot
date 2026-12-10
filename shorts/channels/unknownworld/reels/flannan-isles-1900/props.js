// Flannan Isles 1900 - reel-only props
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
function wallClock(ctx, x, y, r, swing = 0) {
  rrect(ctx, x - r * .7, y - r * 1.2, r * 1.4, r * 3.4, r * .15); fillStroke(ctx, '#7a4a2a', 6);
  circle(ctx, x, y, r * .62); fillStroke(ctx, '#fbf4e2', 6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, x + Math.sin(a) * r * .5, y - Math.cos(a) * r * .5, x + Math.sin(a) * r * .56, y - Math.cos(a) * r * .56, 4); }
  line(ctx, x, y, x + r * .2, y - r * .35, 7); line(ctx, x, y, x - r * .42, y + r * .05, 5);
  rrect(ctx, x - r * .45, y + r * .8, r * .9, r * 1.2, r * .1); fillStroke(ctx, '#3a2a20', 5);
  ctx.save(); ctx.translate(x, y + r * .85); ctx.rotate(swing); line(ctx, 0, 0, 0, r * .85, 5, '#c9962e'); circle(ctx, 0, r * .9, r * .16); fillStroke(ctx, '#d4a03a', 4); ctx.restore();
}
function coatPeg(ctx, x, y, coat, sway = 0) {
  circle(ctx, x, y, 14); fillStroke(ctx, '#5a3a22', 4);
  if (!coat) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
  ctx.beginPath(); ctx.moveTo(-30, 10); ctx.quadraticCurveTo(0, -5, 30, 10); ctx.lineTo(95, 360); ctx.quadraticCurveTo(0, 385, -95, 360); ctx.closePath(); fillStroke(ctx, '#d6a72c', 6);
  line(ctx, 0, 20, 0, 360, 4, '#9c7414'); for (let i = 0; i < 4; i++) { circle(ctx, 12, 80 + i * 65, 8); ctx.fillStyle = INK; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-30, 10); ctx.lineTo(-75, 200); ctx.lineTo(-55, 205); ctx.closePath(); fillStroke(ctx, '#c4961f', 5);
  ctx.beginPath(); ctx.moveTo(30, 10); ctx.lineTo(75, 200); ctx.lineTo(55, 205); ctx.closePath(); fillStroke(ctx, '#c4961f', 5);
  ctx.restore();
}
function ropeBox(ctx, x, y, s, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -70, -45, 140, 90, 8); fillStroke(ctx, '#8a5a32', 5); line(ctx, -70, -10, 70, -10, 4);
  ctx.strokeStyle = '#d9c28a'; ctx.lineWidth = 9; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-30 + i * 30, -48, 28, 12, 0, Math.PI, TAU); ctx.stroke(); }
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
const KEEPER = LOCAL(['#2c3a55', '#2c3a55'], { hat: 'sailor', hatCol: '#1d2436' });
