// Kola Superdeep Borehole - CASE #25. Seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at the "screams from hell" myth.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function strata(ctx, top, depth, heat = 1) {
  const cols = ['#8a6a4a', '#7a5a42', '#6a4a3a', '#5a3a32', '#6a2a22', '#8a2a1a'];
  for (let i = 0; i < 6; i++) { const y = top + i * depth / 6; ctx.fillStyle = cols[i]; ctx.fillRect(-600, y, 2400, depth / 6 + 2); line(ctx, -600, y, 1800, y, 4, 'rgba(0,0,0,.25)'); }
  const g = ctx.createLinearGradient(0, top + depth * .5, 0, top + depth); g.addColorStop(0, 'rgba(255,80,20,0)'); g.addColorStop(1, `rgba(255,110,30,${.7 * heat})`); ctx.fillStyle = g; ctx.fillRect(-600, top + depth * .5, 2400, depth * .5);
}
function thermo(ctx, x, y, h, k, col, label) {
  rrect(ctx, x - 34, y - h, 68, h, 34); fillStroke(ctx, '#f4f1ea', 7); circle(ctx, x, y + 10, 62); fillStroke(ctx, col, 7);
  rrect(ctx, x - 16, y - h * k, 32, h * k + 10, 16); ctx.fillStyle = col; ctx.fill();
  for (let i = 1; i < 6; i++) line(ctx, x + 34, y - h * i / 6, x + 60, y - h * i / 6, 5); text(ctx, label, x, y + 140, 54, '#fff', INK, 10);
}
function snowGround(ctx, cam, t) { applyCam(ctx, cam, .05); drawSky(ctx, '#9ab4cc', '#e8eef2'); applyCam(ctx, cam, .3); drawHills(ctx, 900, ['#dfe8ee', '#c9d6de'], 3, 90); applyCam(ctx, cam, 1); ctx.fillStyle = '#eef3f6'; ctx.fillRect(-600, 1000, 2400, 1000); }
// A - hook: 12 km down, the rock got too hot (cross-section from frame 0)
S(0.00, 2.77, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [2.7, 1.12]]) };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#9ab4cc'; ctx.fillRect(-600, -400, 2400, 800); ctx.fillStyle = '#8a2a1a'; ctx.fillRect(-600, 1300, 2400, 1200); strata(ctx, 400, 900, .6 + .4 * Math.sin(t * 4));
  drillRig(ctx, 540, 400, .55, t); line(ctx, 540, 400, 540, 1180, 10, '#ddd');
  fireball(ctx, 540, 1190, 150 + Math.sin(t * 6) * 15, t, .95);
  HUD(ctx); bigNumber(ctx, '12 KM DOWN', 540, 250, 140, 1, '#fff'); tag(ctx, 'TOO HOT TO GO ON', 540, 1580, 60, '#ff5a4a', '#fff', clamp((lt - 1.2) / .2));
});
// B - 1970: Soviet scientists started drilling the deepest hole ever
S(2.77, 7.64, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, -80], [4.8, 80]]), y: 960, z: kf(lt, [[0, 1.0], [4.8, 1.1]]) };
  snowGround(ctx, cam, t); drillRig(ctx, 540, 1040, 1.5, t);
  line(ctx, 760, 1000, 760, 640, 8); rrect(ctx, 760, 640, 150, 95, 4); ctx.fillStyle = '#c8322b'; ctx.fill(); star5(ctx, 795, 670, 18, 0, '#ffd23a');
  for (let i = 0; i < 2; i++) drawStick(ctx, LOCAL(['#5a4a3a', '#5a4a3a'], { x: 250 + i * 560, y: 1200, s: 200, hat: 'fedora', hatCol: '#5a3a2a', face: { eyes: 'normal', mouth: 'smile', look: [i ? -1 : 1, -.4] } }));
  snowfall(ctx, t, .7);
  HUD(ctx); bigNumber(ctx, '1970', 540, 250, 150, clamp((lt - .1) / .15), '#fff'); tag(ctx, 'SOVIET UNION', 540, 410, 60, '#c8322b', '#fff', clamp((lt - .7) / .2));
  if (lt > 2.2) tag(ctx, 'THE DEEPEST HOLE EVER', 540, 1580, 58, QGOLD, INK, clamp((lt - 2.2) / .2));
});
// C - just 23 cm wide, took almost 20 years
S(7.64, 12.33, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.15], [4.6, 1.0]]) };
  snowGround(ctx, cam, t); ellipse(ctx, 540, 1110, 70, 22); fillStroke(ctx, '#111', 6);
  rrect(ctx, 460, 1040, 160, 30, 4); fillStroke(ctx, '#ffd23a', 4); for (let i = 0; i < 9; i++) line(ctx, 470 + i * 18, 1040, 470 + i * 18, 1055, 3);
  drawStick(ctx, LOCAL(['#5a4a3a', '#5a4a3a'], { x: 790, y: 1200, s: 300, hat: 'fedora', hatCol: '#5a3a2a', face: { eyes: 'wide', mouth: 'o', look: [-1, .6] } }));
  const yr = Math.round(lerp(1970, 1989, clamp((lt - 2.2) / 2.2)));
  HUD(ctx); bigNumber(ctx, '23 CM WIDE', 540, 250, 140, clamp(lt / .12), '#fff');
  if (lt > 2.1) { bigNumber(ctx, String(yr), 540, 470, 110, clamp((lt - 2.1) / .12), QGOLD); tag(ctx, 'ALMOST 20 YEARS', 540, 1580, 58, QGOLD, INK, clamp((lt - 2.3) / .2)); }
});
// D - expected 100 degrees, found 180
S(12.33, 16.45, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960 + kf(lt, [[0, 0], [4.6, 60]]), z: 1.0 }; applyCam(ctx, cam, 1); strata(ctx, -400, 2600, 1);
  HUD(ctx); thermo(ctx, 320, 1000, 560, kf(lt, [[0, 0], [1.2, .5]]), '#4a8ad0', 'EXPECTED');
  if (lt > 2.4) thermo(ctx, 760, 1000, 560, kf(lt - 2.4, [[0, 0], [1.4, .92]]), '#e0392f', 'FOUND');
  bigNumber(ctx, '100°C', 320, 300, 100, clamp((lt - .5) / .12), '#9fd0ff'); if (lt > 2.6) bigNumber(ctx, '180°C', 760, 300, 110, clamp((lt - 3.2) / .12), '#ff8a5a');
});
// E - the rock flowed like plastic, so they stopped
S(16.45, 19.90, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [2.9, 1.15]]) }; applyCam(ctx, cam, 1); ctx.fillStyle = '#7a2a1a'; ctx.fillRect(-600, -400, 2400, 2800);
  const w = clamp(lt / 1.6);
  ctx.beginPath(); ctx.moveTo(-600, 900); for (let x = -600; x <= 1700; x += 40) ctx.lineTo(x, 900 + Math.sin(x * .01 + t * 2) * 60 * w); ctx.lineTo(1700, 2400); ctx.lineTo(-600, 2400); ctx.closePath(); fillStroke(ctx, '#b8482a', 7);
  rrect(ctx, 520, 200, 40, 600 + w * 60, 10); fillStroke(ctx, '#ccc', 6);
  ctx.save(); ctx.translate(540, 860 + w * 60); ctx.rotate(Math.sin(t * 3) * .3 * w); rrect(ctx, -50, -20, 100, 80, 14); fillStroke(ctx, '#9aa3ad', 6); ctx.restore();
  HUD(ctx); bigNumber(ctx, 'LIKE PLASTIC', 540, 250, 130, clamp(lt / .12), '#fff'); if (lt > 1.8) tag(ctx, 'DRILLING STOPPED', 540, 1580, 62, '#ff5a4a', '#fff', clamp((lt - 1.8) / .2));
});
// F - "screams from hell" (Mr. Question cameo, suspicious)
S(19.90, 22.84, 'whip', (ctx, lt, t) => {
  const sh = shake(t, 5, 3, 1), cam = { x: 540 + sh[0], y: 960 + sh[1], z: kf(lt, [[0, 1.0], [2.9, 1.1]]) }; applyCam(ctx, cam, 1);
  ctx.fillStyle = '#1a0606'; ctx.fillRect(-600, -400, 2400, 2800); fireball(ctx, 540, 1150, 420 + Math.sin(t * 5) * 30, t, .8);
  for (let i = 0; i < 4; i++) { const r = ((t * 220 + i * 120) % 480) + 60; ctx.beginPath(); ctx.arc(540, 820, r, Math.PI * 1.15, Math.PI * 1.85); ctx.lineWidth = 10; ctx.strokeStyle = `rgba(255,200,160,${1 - r / 540})`; ctx.stroke(); }
  rrect(ctx, 400, 780, 280, 160, 16); fillStroke(ctx, '#3a3a3a', 6); circle(ctx, 470, 860, 40); fillStroke(ctx, '#888', 5); circle(ctx, 610, 860, 40); fillStroke(ctx, '#888', 5);
  HUD(ctx); bigNumber(ctx, 'SCREAMS', 540, 250, 140, clamp(lt / .12), '#ff8a5a'); tag(ctx, 'FROM HELL?', 540, 410, 66, '#ff5a4a', '#fff', clamp((lt - .9) / .2));
  qCameo(ctx, t, (lt - 1.2) / .35, 'suspicious');
});
// G - that story is a hoax; today the hole is welded shut
S(22.84, 26.36, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, 60], [3.5, -60]]), y: 960, z: kf(lt, [[0, 1.05], [3.5, 1.15]]) };
  snowGround(ctx, cam, t); const cap = lt > 1.4;
  if (cap) { circle(ctx, 540, 1080, 170); fillStroke(ctx, '#7a8088', 8); circle(ctx, 540, 1080, 120); fillStroke(ctx, '#8a9098', 6); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2; circle(ctx, 540 + Math.cos(a) * 145, 1080 + Math.sin(a) * 145, 12); fillStroke(ctx, '#5a6068', 4); } const sp = clamp((lt - 1.4) / 1.2); if (sp < 1) for (let i = 0; i < 8; i++) { const R = rng(i + Math.floor(t * 20)); line(ctx, 680, 1000, 680 + (R() - .5) * 120, 1000 - R() * 100, 5, '#ffd23a'); } }
  else { ellipse(ctx, 540, 1080, 80, 26); fillStroke(ctx, '#111', 6); }
  HUD(ctx); if (!cap) { ctx.save(); ctx.translate(540, 700); ctx.rotate(-.15); const k = backOut(clamp(lt / .25)); ctx.scale(k, k); rrect(ctx, -300, -110, 600, 220, 20); ctx.lineWidth = 18; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'HOAX', 0, 0, 170, '#e0392f', null, 0); ctx.restore(); }
  else { bigNumber(ctx, 'WELDED SHUT', 540, 250, 130, clamp((lt - 1.4) / .12), '#fff'); tag(ctx, 'NO RECORDING EXISTS', 540, 410, 56, '#5aa36a', '#fff', clamp((lt - 1.8) / .2)); }
});
// H - Professor: I find the real reason scarier, because... (loops into "12 km down, the rock got too hot")
S(26.36, 29.67, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960 + kf(lt, [[0, 0], [3.3, 90]]), z: 1.0 }; applyCam(ctx, cam, 1);
  ctx.fillStyle = '#9ab4cc'; ctx.fillRect(-600, -400, 2400, 1000); strata(ctx, 600, 1800, .8); line(ctx, 820, 600, 820, 2400, 10, '#ddd'); fireball(ctx, 820, 1900, 120, t, .8);
  HUD(ctx); drawProfessor(ctx, { x: 380, y: 1300, s: 600, t, mood: lt > 1.5 ? 'grave' : 'smug', props: 'book' });
  tag(ctx, 'THE REAL REASON:', 540, 250, 64, QGOLD, INK, clamp((lt - .2) / .2)); darkVignette(ctx, .25);
});
