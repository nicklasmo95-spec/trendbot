// Palomares 1966 - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at the ambassador's swim.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function village(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .05); drawSky(ctx, o.sky || '#7fc0ea', o.sky2 || '#f4ead0');
  applyCam(ctx, cam, .3); drawHills(ctx, 900, ['#c9a26a', '#b88f5a'], 4, 110);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#d9b77a'; ctx.fillRect(-800, 1000, 2700, 1300);
  for (let i = 0; i < 6; i++) { const x = 60 + i * 190, h = 120 + (i * 37) % 60; rrect(ctx, x - 70, 1000 - h, 140, h, 4); fillStroke(ctx, '#f4f1ea', 5); rrect(ctx, x - 20, 1000 - h + 30, 34, 40, 4); fillStroke(ctx, '#3a6ab0', 4); }
}
function seaScene(ctx, cam, t, horizon = 900) { applyCam(ctx, cam, .05); drawSky(ctx, '#7fc0ea', '#f4ead0'); applyCam(ctx, cam, .4); drawSea(ctx, horizon, t, 2600, ['#7fd3e0', '#2a8ab0', '#16628a']); applyCam(ctx, cam, 1); }
// A - hook: 4 hydrogen bombs fell on a Spanish village
S(0.00, 3.26, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.0], [2.9, 1.08]]) };
  village(ctx, cam, t); applyCam(ctx, cam, 1);
  [[220, 0], [460, .3], [700, .15], [900, .45]].forEach(([x, d], i) => { const y = 420 + ((lt + d) * 120) % 260; parachute(ctx, x, y - 150, .55, t + i); hBomb(ctx, x, y + 40, .45, Math.PI / 2); });
  HUD(ctx); drawProfessor(ctx, { x: 200, y: 1290, s: 380, t, mood: lt > .8 ? 'scared' : 'grave', props: 'book' });
  bigNumber(ctx, '4 H-BOMBS', 540, 230, 140, 1, '#fff'); tag(ctx, 'ON A SPANISH VILLAGE', 540, 1580, 56, '#ff5a4a', '#fff', clamp((lt - 1.5) / .2));
});
// B - 1966: a US bomber hit its refuelling plane over Spain
S(3.26, 8.37, 'whip', (ctx, lt, t) => {
  const hit = clamp((lt - 2.4) / .3), cam = { x: 540 + shake(t, 16 * hit * (1 - clamp(lt - 3)), 1, 4)[0], y: 960, z: 1 };
  applyCam(ctx, cam, .05); drawSky(ctx, '#4a90d0', '#cfe6f4'); applyCam(ctx, cam, .3); cloudBank(ctx, 1300, t, '#eef3f6', 6, 2); applyCam(ctx, cam, 1);
  const close = hit > 0 ? 0 : clamp(lt / 2.4);
  if (hit <= 0) { plane(ctx, 600, 600, .75, 0, 'bomber', t, '#b9c0c8'); line(ctx, 420, 660, 420 - 40, 760 - close * 20, 10, '#555'); plane(ctx, 520 - 60 * (1 - close), 900 - 60 * close, 1.0, 0, 'bomber', t); }
  fireball(ctx, 480, 760, 320 * ease(hit), t, 1 - clamp((lt - 3.4) / 1.4));
  if (lt > 3.4) for (let i = 0; i < 8; i++) { const R = rng(i + 3), k = lt - 3.4; rrect(ctx, 480 + (R() - .5) * 600 * k, 760 + k * k * 160 + R() * 200, 50 + R() * 40, 18, 4); fillStroke(ctx, '#6a737c', 4); }
  HUD(ctx); bigNumber(ctx, '1966', 540, 240, 140, clamp((lt - .3) / .15), '#fff'); tag(ctx, 'MID-AIR CRASH', 540, 400, 66, '#ff5a4a', '#fff', clamp((lt - 2.5) / .2));
  tag(ctx, 'B-52 + TANKER', 540, 1580, 54, QGOLD, INK, clamp((lt - 1.0) / .2));
});
// C - seven airmen died, and its cargo tumbled out
S(8.37, 11.45, 'whip', (ctx, lt, t) => {
  applyCam(ctx, { x: 540, y: 960, z: 1 }, .05); drawSky(ctx, '#5a7a9a', '#d9d2c0'); HUD(ctx);
  const tum = clamp((lt - 1.9) / 1.1);
  if (tum <= 0) { for (let i = 0; i < 7; i++) { const x = 180 + i * 120; line(ctx, x, 820, x, 940, 12, '#f4f1ea'); line(ctx, x - 30, 860, x + 30, 860, 12, '#f4f1ea'); } }
  else for (let i = 0; i < 4; i++) hBomb(ctx, 200 + i * 230, 600 + tum * 600 + i * 40, .6, t * (2 + i * .4) + i);
  bigNumber(ctx, '7 AIRMEN DIED', 540, 240, 110, clamp(lt / .15), '#fff'); tag(ctx, 'THE BOMBS FALL', 540, 400, 64, '#ff5a4a', '#fff', clamp((lt - 1.9) / .2));
});
// D - one landed intact in a riverbed
S(11.45, 13.79, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [2.4, 1.15]]) };
  village(ctx, cam, t); applyCam(ctx, cam, 1); ellipse(ctx, 540, 1180, 520, 110); fillStroke(ctx, '#b89a6a', 6); for (let i = 0; i < 9; i++) { ellipse(ctx, 150 + i * 95, 1180 + (i % 3 - 1) * 40, 26, 14); fillStroke(ctx, '#9a8a7a', 4); }
  parachute(ctx, 720, 1120, .6, 0, '#e9e4da'); hBomb(ctx, 520, 1160, .8, -.1);
  HUD(ctx); bigNumber(ctx, 'BOMB #1', 540, 240, 130, clamp(lt / .15), '#fff'); tag(ctx, 'INTACT', 540, 400, 72, '#5aa36a', '#fff', clamp((lt - .5) / .2));
});
// E - two blew apart, no nuclear blast, plutonium coated the fields
S(13.79, 18.60, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.02 }; village(ctx, cam, t, { sky: '#9cc6e0' }); applyCam(ctx, cam, 1);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { circle(ctx, 80 + c * 115 + r * 30, 1080 + r * 70, 22); fillStroke(ctx, '#4f8a3a', 4); }
  [[300, .1], [780, .4]].forEach(([x, d]) => { const k = clamp((lt - d) / .25); fireball(ctx, x, 1000, 200 * ease(k), t, 1 - clamp((lt - d - .6) / .8)); });
  const dust = clamp((lt - 2.6) / 1.5); if (dust > 0) { const R = rng(9); for (let i = 0; i < 80; i++) { const x = R() * 1080, y = 900 + R() * 400 * dust; circle(ctx, x, y, 6 + R() * 6); ctx.fillStyle = `rgba(190,255,90,${.8 * dust})`; ctx.fill(); } }
  HUD(ctx); bigNumber(ctx, 'BOMBS #2 + #3', 540, 240, 104, clamp(lt / .15), '#fff');
  tag(ctx, 'NO NUCLEAR BLAST', 540, 400, 60, '#5aa36a', '#fff', clamp((lt - 1.2) / .2)); if (lt > 2.6) tag(ctx, 'PLUTONIUM IN THE FIELDS', 540, 1580, 54, '#ff5a4a', '#fff', clamp((lt - 2.6) / .2));
});
// F - the fourth sank, and nobody could find it
S(18.60, 21.53, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#7fc0ea'; ctx.fillRect(0, 0, W, 560); ctx.fillStyle = '#1f6f9a'; ctx.fillRect(0, 560, W, 1400); line(ctx, 0, 560, W, 560, 6);
  for (let i = 0; i < 3; i++) { const x = ((t * 40 + i * 380) % 1300) - 120; steamer(ctx, x, 560, .45, t + i); }
  const dep = kf(lt, [[0, 0], [2.9, 1]]); const g = ctx.createLinearGradient(0, 560, 0, 1920); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,10,30,.7)'); ctx.fillStyle = g; ctx.fillRect(0, 560, W, 1400);
  hBomb(ctx, 540, 700 + dep * 900, .7, Math.PI / 2 - .2);
  if (lt > 1.4) text(ctx, '?', 300 + Math.sin(t * 4) * 10, 440, 110, QGOLD, INK, 10);
  bigNumber(ctx, 'BOMB #4', 540, 220, 130, clamp(lt / .15), '#fff'); tag(ctx, 'NAVY CAN\'T FIND IT', 540, 380, 58, '#ff5a4a', '#fff', clamp((lt - 1.3) / .2));
});
// G - until a fisherman said he saw a parachute go down
S(21.53, 24.05, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; seaScene(ctx, cam, t, 980);
  const p = clamp((lt - 1.4) / 1.4); parachute(ctx, 820, lerp(380, 940, p), .7, t); hBomb(ctx, 820, lerp(500, 1060, p), .4, Math.PI / 2);
  ctx.beginPath(); ctx.moveTo(150, 1120); ctx.lineTo(560, 1120); ctx.lineTo(500, 1200); ctx.lineTo(200, 1200); ctx.closePath(); fillStroke(ctx, '#c84a3a', 6);
  drawStick(ctx, LOCAL(['#3a5a7a', '#3a5a7a'], { x: 360, y: 1130, s: 280, hat: 'sailor', face: { eyes: 'wide', mouth: 'o', look: [1, -.4] }, arms: { L: [.4, -.2], R: [2.0, .3] } }));
  HUD(ctx); bigNumber(ctx, 'A FISHERMAN', 540, 240, 120, clamp(lt / .15), '#fff'); tag(ctx, 'SAW IT GO DOWN', 540, 400, 62, QGOLD, INK, clamp((lt - 1.5) / .2));
});
// H - 80 days later, a mini-sub found it
S(24.05, 27.55, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#061a2e'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#2a2a24'; ctx.beginPath(); ctx.moveTo(0, 1180); ctx.quadraticCurveTo(540, 1080, 1080, 1200); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 10; i++) { const R = rng(i), y = (R() * 1900 - t * 40 * (1 + R())) % 1900; circle(ctx, R() * 1080, (y + 1900) % 1900, 4); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill(); }
  hBomb(ctx, 760, 1110, .7, .2); parachute(ctx, 900, 1080, .5, 0, '#8a8a7a');
  miniSub(ctx, kf(lt, [[0, 80], [1.8, 360]]), 860, .75, t);
  HUD(ctx); bigNumber(ctx, 'FOUND ~870 M DEEP', 540, 240, 96, clamp((lt - .3) / .15), '#fff'); tag(ctx, 'RAISED ON DAY 80', 540, 400, 62, QGOLD, INK, clamp((lt - 1.6) / .2));
});
// I - to prove the sea was safe, the US ambassador went swimming (Mr. Question cameo)
S(27.55, 31.76, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; seaScene(ctx, cam, t, 900);
  ctx.fillStyle = '#e8d29a'; ctx.beginPath(); ctx.moveTo(-600, 1260); ctx.quadraticCurveTo(540, 1180, 1700, 1300); ctx.lineTo(1700, 2300); ctx.lineTo(-600, 2300); ctx.closePath(); fillStroke(ctx, '#e8d29a', 6);
  const sw = clamp((lt - 3.0) / .4); const x = lerp(700, 760, sw), y = lerp(1240, 1090, sw);
  if (sw < 1) drawStick(ctx, LOCAL(['#2c2a2e', '#2c2a2e'], { x, y, s: 300, hat: 'none', face: { eyes: 'smug', mouth: 'smile' }, arms: { L: [2.5, .1], R: [.4, -.2] } }));
  else { circle(ctx, x, y - 40, 44); fillStroke(ctx, '#f4efe6', 6); line(ctx, x - 110, y - 10 + Math.sin(t * 6) * 10, x - 40, y - 40, 12); ellipse(ctx, x, y, 110, 20); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke(); }
  drawStick(ctx, LOCAL(['#5a6a7a', '#5a6a7a'], { x: 360, y: 1290, s: 270, hat: 'fedora', hatCol: '#3a3a3a', face: { eyes: 'wide', mouth: 'o', look: [1, -.3] } }));
  HUD(ctx); bigNumber(ctx, 'SAFE?', 540, 240, 140, clamp((lt - .9) / .15), '#fff'); tag(ctx, 'THE US AMBASSADOR', 540, 400, 60, QGOLD, INK, clamp((lt - 2.0) / .2));
  qCameo(ctx, t, (lt - 3.1) / .35, 'wow');
});
// J - Professor: I wouldn't have joined that swim, not after... (loops into "4 hydrogen bombs")
S(31.76, 34.98, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.2, 1.08]]) }; seaScene(ctx, cam, t, 900);
  ctx.fillStyle = '#e8d29a'; ctx.fillRect(-600, 1200, 2300, 1100); line(ctx, -600, 1200, 1700, 1200, 6);
  if (lt > 1.6) { const y = 300 + ((lt - 1.6) * 200) % 300; parachute(ctx, 850, y - 150, .5, t); hBomb(ctx, 850, y + 30, .4, Math.PI / 2); }
  drawProfessor(ctx, { x: 400, y: 1300, s: 600, t, mood: lt > 1.6 ? 'grave' : 'smug', props: 'book' });
  HUD(ctx); tag(ctx, lt > 1.6 ? 'NOT AFTER...' : 'NO, THANKS', 540, 260, 74, lt > 1.6 ? '#ff5a4a' : QGOLD, lt > 1.6 ? '#fff' : INK, clamp((lt - .2) / .2)); darkVignette(ctx, .3);
});
