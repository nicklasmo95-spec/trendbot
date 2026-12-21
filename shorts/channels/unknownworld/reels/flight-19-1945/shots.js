// Flight 19 1945 - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at "no wreck has ever been found".
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function ocean(ctx, cam, t, o = {}) { applyCam(ctx, cam, .05); if (o.night) nightSky(ctx, '#0b1230', '#2a3a5a', 5, 60); else drawSky(ctx, o.sky || '#6a9ac0', o.sky2 || '#dfe8ec');
  applyCam(ctx, cam, .4); drawSea(ctx, o.horizon || 1050, t, 2600, o.night ? ['#1a2a4a', '#14223e', '#0e1a30'] : ['#6ab0c8', '#2a7aa0', '#16587a']); applyCam(ctx, cam, 1); }
function formation(ctx, cx, cy, s, t, a = 1, n = 5) { ctx.save(); ctx.globalAlpha = clamp(a); for (let i = 0; i < n; i++) { const dx = (i - 2) * 190 * s, dy = Math.abs(i - 2) * 70 * s; plane(ctx, cx + dx, cy + dy + Math.sin(t * 2 + i) * 6, .42 * s, 0, 'prop', t); } ctx.restore(); }
// A - hook: 5 bombers vanished, then their rescue plane vanished too
S(0.00, 3.99, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.02 }; ocean(ctx, cam, t);
  formation(ctx, 560, 640, 1, t, 1 - clamp((lt - .9) / .5));
  if (lt > 1.7) { ctx.save(); ctx.globalAlpha = clamp((lt - 1.7) / .3) * (1 - clamp((lt - 2.8) / .5)); plane(ctx, 600, 900, .7, 0, 'boat', t); ctx.restore(); }
  HUD(ctx); drawProfessor(ctx, { x: 200, y: 1320, s: 380, t, mood: lt > .9 ? 'scared' : 'grave', props: 'candle' });
  bigNumber(ctx, '5 BOMBERS GONE', 540, 260, 110, 1, '#fff'); tag(ctx, '+ THE RESCUE PLANE', 540, 410, 60, '#ff5a4a', '#fff', clamp((lt - 2.8) / .2));
});
// B - Florida, 1945: 5 Navy bombers left on a training flight
S(3.99, 9.10, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.0 }; applyCam(ctx, cam, .05); drawSky(ctx, '#7fc0ea', '#f4ead0'); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c9b27a'; ctx.fillRect(-800, 1100, 2700, 1200); ctx.fillStyle = '#6a6a70'; ctx.fillRect(-800, 1140, 2700, 120);
  for (let i = 0; i < 4; i++) palmTree(ctx, -40 + i * 360, 1110, .9, t);
  const up = clamp((lt - 2.2) / 2.4); for (let i = 0; i < 5; i++) { const k = clamp(up * 1.6 - i * .15); plane(ctx, lerp(150 + i * 40, 1300, k) - i * 120 * (1 - k), lerp(1150, 500 - i * 40, k * k), .42, -.25 * k, 'prop', t); }
  HUD(ctx); bigNumber(ctx, 'FLORIDA, 1945', 540, 260, 110, clamp(lt / .15), '#fff'); tag(ctx, '5 NAVY BOMBERS', 540, 410, 62, QGOLD, INK, clamp((lt - 2.2) / .2));
  tag(ctx, 'TRAINING FLIGHT', 540, 1580, 58, '#fff', INK, clamp((lt - 3.9) / .2));
});
// C - leader believed his compasses were broken, and they were over the Keys
S(9.10, 13.05, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#2a3a4a'; ctx.fillRect(0, 0, W, H);
  if (lt < 2.4) { compass(ctx, 540, 900, 300, t * 7 + Math.sin(t * 13) * 2, t); bigNumber(ctx, 'COMPASS BROKEN?', 540, 300, 96, clamp((lt - .5) / .15), '#ff5a4a'); return; }
  ctx.fillStyle = '#4a8ab0'; ctx.fillRect(0, 500, W, 1100); ctx.fillStyle = '#c9b27a'; ctx.beginPath(); ctx.moveTo(120, 500); ctx.lineTo(420, 500); ctx.lineTo(360, 1000); ctx.lineTo(260, 1050); ctx.closePath(); fillStroke(ctx, '#c9b27a', 6);
  for (let i = 0; i < 6; i++) { ellipse(ctx, 300 - i * 40, 1040 + i * 14, 24, 10); fillStroke(ctx, '#c9b27a', 4); } text(ctx, 'FLORIDA', 270, 700, 40, INK, null, 0);
  drawPin(ctx, 220, 1060, clamp((lt - 2.5) / .2)); tag(ctx, 'THE KEYS?', 330, 1165, 50, QGOLD, INK, clamp((lt - 2.7) / .2));
  formation(ctx, 760, 900, .6, t, 1);
  bigNumber(ctx, 'LOST', 540, 300, 140, 1, '#fff');
});
// D - they flew back and forth until the fuel ran out
S(13.05, 16.09, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#4a8ab0'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) line(ctx, 0, 420 + i * 110, W, 420 + i * 110, 2, 'rgba(255,255,255,.08)');
  const p = clamp(lt / 2.3); ctx.save(); ctx.setLineDash([22, 14]); ctx.beginPath(); const pts = [[900, 1300], [200, 1150], [880, 1000], [220, 860], [860, 720]]; const n = p * (pts.length - 1);
  ctx.moveTo(...pts[0]); for (let i = 1; i <= Math.floor(n); i++) ctx.lineTo(...pts[i]); const f = n - Math.floor(n), a = pts[Math.floor(n)], b = pts[Math.min(pts.length - 1, Math.floor(n) + 1)]; ctx.lineTo(lerp(a[0], b[0], f), lerp(a[1], b[1], f)); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  rrect(ctx, 240, 1520, 600, 80, 20); fillStroke(ctx, '#2c2a2e', 6); const fuel = 1 - clamp(lt / 2.3); rrect(ctx, 256, 1534, 568 * fuel + .1, 52, 14); fillStroke(ctx, fuel < .25 ? '#e0392f' : '#ffb43a', 0.01); text(ctx, 'FUEL', 540, 1660, 44, '#fff', INK, 6);
  bigNumber(ctx, 'BACK AND FORTH', 540, 300, 100, clamp(lt / .15), '#fff'); tag(ctx, 'FUEL: EMPTY', 540, 450, 62, '#ff5a4a', '#fff', clamp((lt - 2.3) / .2));
});
// E - 14 men were never seen again
S(16.09, 18.01, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#1a2230'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const x = 170 + (i % 7) * 125, y = 820 + Math.floor(i / 7) * 330, a = 1 - clamp((lt - .9 - i * .05) / .5); drawStick(ctx, LOCAL(['#3a5a7a', '#3a5a7a'], { x, y, s: 190, hat: 'sailor', alpha: a, face: { eyes: 'half', mouth: 'flat' } })); }
  bigNumber(ctx, '14 MEN', 540, 300, 150, clamp(lt / .15), '#fff'); tag(ctx, 'NEVER SEEN AGAIN', 540, 460, 64, '#ff5a4a', '#fff', clamp((lt - .9) / .2));
});
// F - a rescue plane with 13 men took off to search
S(18.01, 21.29, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.02 }; ocean(ctx, cam, t, { sky: '#4a6a8a', sky2: '#a9b8c4' });
  const up = clamp((lt - .6) / 2.4); plane(ctx, lerp(200, 900, up), lerp(1080, 620, up * up), .8, -.15 * up, 'boat', t);
  if (up < .3) for (let i = 0; i < 6; i++) { circle(ctx, lerp(200, 900, up) - 200 - i * 40, 1110, 20 + i * 4); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); }
  HUD(ctx); bigNumber(ctx, 'RESCUE PLANE', 540, 260, 116, clamp(lt / .15), '#fff'); tag(ctx, '13 MEN ON BOARD', 540, 410, 62, QGOLD, INK, clamp((lt - .8) / .2));
});
// G - a passing ship saw flames, then an oil slick
S(21.29, 24.78, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.02 }; ocean(ctx, cam, t, { night: 1, horizon: 1000 });
  steamer(ctx, 260, 1080, .8, t); const f = clamp((lt - 1.1) / .3); fireball(ctx, 760, 760, 160 * ease(f), t, 1 - clamp((lt - 1.9) / .6));
  if (lt > 2.2) { const k = clamp((lt - 2.2) / .6); ctx.save(); ctx.globalAlpha = k; ellipse(ctx, 760, 1140, 300, 50); const g = ctx.createLinearGradient(460, 0, 1060, 0); ['#2a1a3a', '#5a3a8a', '#2a6a6a', '#6a6a2a', '#1a1a1a'].forEach((c, i) => g.addColorStop(i / 4, c)); ctx.fillStyle = g; ctx.fill(); ctx.restore(); }
  HUD(ctx); bigNumber(ctx, 'FLAMES', 540, 260, 140, f, '#ffb43a'); tag(ctx, 'THEN AN OIL SLICK', 540, 420, 62, '#fff', INK, clamp((lt - 2.3) / .2));
});
// H - no wreck from any of the 6 planes has ever been found (Mr. Question cameo)
S(24.78, 27.90, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#061a2e'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#2a2a24'; ctx.fillRect(0, 1350, W, 600);
  for (let i = 0; i < 6; i++) { const x = 200 + (i % 3) * 340, y = 760 + Math.floor(i / 3) * 280, a = clamp((lt - .3 - i * .12) / .2); ctx.save(); ctx.globalAlpha = a * .4; plane(ctx, x, y, .32, 0, i < 5 ? 'prop' : 'boat', 0, '#9aa3ad'); ctx.restore(); text(ctx, '?', x, y + 10, 90, QGOLD, INK, 8 * a); }
  bigNumber(ctx, '6 PLANES', 540, 260, 140, clamp(lt / .15), '#fff'); tag(ctx, 'NO WRECKS FOUND', 540, 420, 64, '#ff5a4a', '#fff', clamp((lt - 1.4) / .2));
  qCameo(ctx, t, (lt - 1.8) / .35, 'suspicious');
});
// I - Professor: I don't believe in curses. But I can't explain how... (loops into "5 bombers vanished")
S(27.90, 31.50, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.6, 1.15]]) }; ocean(ctx, cam, t, { sky: lt > 1.6 ? '#2a3a5a' : '#4a6a8a', sky2: lt > 1.6 ? '#6a7a8a' : '#a9b8c4' });
  formation(ctx, lerp(1500, -400, clamp(lt / 3.4)), 480, .8, t, 1 - clamp((lt - 2.9) / .5));
  HUD(ctx); drawProfessor(ctx, { x: 420, y: 1260, s: 600, t, mood: lt > 1.6 ? 'grave' : 'smug', props: 'book' });
  tag(ctx, lt > 1.6 ? 'BUT HOW...' : 'CURSES? NO.', 540, 260, 74, lt > 1.6 ? '#ff5a4a' : QGOLD, lt > 1.6 ? '#fff' : INK, clamp((lt - .2) / .2)); darkVignette(ctx, .3);
});
