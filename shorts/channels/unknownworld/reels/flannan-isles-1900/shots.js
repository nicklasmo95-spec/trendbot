// Flannan Isles lighthouse keepers, Dec 1900 - seconds of the voiceover (words.json)
// Narrator: Professor Dust. Cameo: Mr. Question at the twist.
const SAILOR = LOCAL(['#23262e', '#23262e'], { hat: 'captain', hatCol: '#1b1d24' });
function nightIsland(ctx, t, cam, lit = 0, o = {}) {
  applyCam(ctx, cam, .05); nightSky(ctx, '#0d1224', '#2b3352', 6, 60);
  applyCam(ctx, cam, .12); cloudBank(ctx, 240, t, '#262c40', 6, 2);
  applyCam(ctx, cam, .5); drawSea(ctx, 960, t, 2600, ['#2f4a66', '#1b3048', '#0e1a2c']);
  applyCam(ctx, cam, .7); islandRock(ctx, 640, 990, 820, 300, '#4a4842'); lighthouse(ctx, 640, 700, 1.0, lit, t);
  if (o.keepers) o.keepers.forEach(([x, k], i) => { if (k > 0) drawStick(ctx, C(KEEPER, { x, y: 712, s: 120 * k, alpha: k, arms: { L: [.3, -.2], R: [.3, -.2] }, face: { eyes: 'normal', mouth: 'flat' } })); });
}
const SHOTS = [];
// A - hook: 1900, three lighthouse keepers (frame 0 = full hook)
SHOTS.push({ start: 0, end: 2.70, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 4), cam = { x: 600 + hh[0], y: 880 + hh[1], z: 1.0 + lt * .04 };
  nightIsland(ctx, t, cam, 1, { keepers: [[470, 1], [530, 1], [770, 1]] });
  ctx.setTransform(1, 0, 0, 1, 0, 0); rain(ctx, t, .35);
  drawProfessor(ctx, { x: 250, y: 1230, s: 430, t, mood: 'grave', props: 'candle' });
  const punch = kf(lt, [[0, 1.08], [.2, 1, backOut]]);
  ctx.save(); ctx.translate(540, 270); ctx.scale(punch, punch); text(ctx, '1900', 0, 0, 200, '#fff', INK, 30); ctx.restore();
  tag(ctx, '3 KEEPERS', 540, 430, 62, QGOLD, INK, 1);
} });
// B - vanished from a tiny Scottish island
SHOTS.push({ start: 2.70, end: 4.96, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 640, y: 760, z: kf(lt, [[0, 1.25], [2.2, 1.4]]) };
  const gone = i => 1 - clamp((lt - .1 - i * .2) / .2);
  nightIsland(ctx, t, cam, 0, { keepers: [[470, gone(0)], [530, gone(1)], [770, gone(2)]] });
  [470, 530, 770].forEach((x, i) => { const k = clamp((lt - .2 - i * .2) / .3); if (k > 0 && k < 1) { circle(ctx, x, 640, 60 * k); ctx.fillStyle = `rgba(230,235,245,${.6 * (1 - k)})`; ctx.fill(); } });
  ctx.setTransform(1, 0, 0, 1, 0, 0); rain(ctx, t, .35);
  bigNumber(ctx, 'VANISHED', 540, 280, 140, clamp(lt / .12), '#ff5a4a');
  tag(ctx, 'SCOTLAND', 540, 440, 58, '#fff', INK, clamp((lt - 1.0) / .2));
} });
// C1 - 26 December, a relief boat
SHOTS.push({ start: 4.96, end: 8.10, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: 1.05 };
  applyCam(ctx, cam, .05); stormSky(ctx); applyCam(ctx, cam, .15); cloudBank(ctx, 260, t, '#4a5266', 7, 4);
  applyCam(ctx, cam, .5); drawSea(ctx, 900, t, 2600, ['#4f6d82', '#2f4f66', '#1b3448']);
  applyCam(ctx, cam, .55); islandRock(ctx, 860, 930, 360, 140, '#4a4842'); lighthouse(ctx, 860, 800, .45, 0, t);
  applyCam(ctx, cam, 1); steamer(ctx, kf(lt, [[0, 200], [3.1, 460]]), 1110, 1.15, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, '26 DEC 1900', 540, 280, 110, clamp(lt / .15), '#fff');
  tag(ctx, 'RELIEF BOAT', 540, 420, 58, QGOLD, INK, clamp((lt - 1.8) / .2));
} });
// C2 - Eilean Mor in the Flannan Isles
SHOTS.push({ start: 8.10, end: 10.41, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 640, y: 800, z: kf(lt, [[0, 1.1], [2.3, 1.25]]) };
  applyCam(ctx, cam, .05); stormSky(ctx); applyCam(ctx, cam, .15); cloudBank(ctx, 260, t, '#4a5266', 7, 4);
  applyCam(ctx, cam, .5); drawSea(ctx, 960, t, 2600, ['#4f6d82', '#2f4f66', '#1b3448']);
  applyCam(ctx, cam, .7); islandRock(ctx, 640, 990, 820, 300, '#4a4842'); lighthouse(ctx, 640, 700, 1.0, 0, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'EILEAN MOR', 540, 280, 76, '#fff', INK, clamp(lt / .2));
  tag(ctx, 'FLANNAN ISLES', 540, 400, 56, QGOLD, INK, clamp((lt - .9) / .2));
} });
// D - nobody came down to meet it
SHOTS.push({ start: 10.41, end: 11.93, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1 + lt * .05 };
  applyCam(ctx, cam, .05); stormSky(ctx); applyCam(ctx, cam, .5); drawSea(ctx, 1000, t, 2600, ['#4f6d82', '#2f4f66', '#1b3448']);
  applyCam(ctx, cam, 1);
  ctx.beginPath(); ctx.moveTo(-200, 1240); ctx.lineTo(560, 1240); ctx.lineTo(980, 420); ctx.lineTo(1400, 420); ctx.lineTo(1400, 1500); ctx.lineTo(-200, 1500); ctx.closePath(); fillStroke(ctx, '#5d5a52', 6);
  for (let i = 0; i < 8; i++) { const x = 560 + i * 52, y = 1240 - i * 102; line(ctx, x, y, x + 52, y, 6); }
  drawStick(ctx, C(SAILOR, { x: 260, y: 1230, s: 300, face: { eyes: 'wide', mouth: 'o', look: [.6, -.4] }, arms: { L: [.3, -.2], R: [1.9, -2.6] } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, 'NOBODY', 540, 280, 150, clamp(lt / .12), '#fff');
} });
// E1 - the gate and the door were shut
SHOTS.push({ start: 11.93, end: 13.80, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1], [1.9, 1.08]]) };
  applyCam(ctx, cam, 1); stormSky(ctx); ctx.fillStyle = '#5f8a4c'; ctx.fillRect(-600, 1100, 2300, 900);
  rrect(ctx, 200, 520, 680, 600, 10); fillStroke(ctx, '#ece6d6', 7);
  ctx.beginPath(); ctx.moveTo(170, 540); ctx.lineTo(540, 330); ctx.lineTo(910, 540); ctx.closePath(); fillStroke(ctx, '#3d4048', 7);
  rrect(ctx, 450, 760, 180, 340, 8); fillStroke(ctx, '#5a3a22', 7); circle(ctx, 600, 940, 12); ctx.fillStyle = '#d4a03a'; ctx.fill();
  for (let i = 0; i < 9; i++) line(ctx, 60 + i * 30, 900, 60 + i * 30, 1110, 6, '#2c2a2e'); line(ctx, 50, 930, 330, 930, 6); line(ctx, 50, 1060, 330, 1060, 6);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'GATE: SHUT', 540, 250, 64, '#fff', INK, clamp(lt / .15)); tag(ctx, 'DOOR: SHUT', 540, 360, 64, '#fff', INK, clamp((lt - .65) / .15));
} });
// E2 - the clock had stopped
SHOTS.push({ start: 13.80, end: 15.07, tr: 'cut', draw(ctx, lt, t) {
  ctx.fillStyle = '#3b3029'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(255,255,255,.04)'; for (let i = 0; i < 9; i++) ctx.fillRect(i * 130, 0, 8, H);
  const z = kf(lt, [[0, 1], [1.2, 1.1]]); ctx.save(); ctx.translate(540, 760); ctx.scale(z, z);
  wallClock(ctx, 0, -80, 240, kf(lt, [[0, .25], [.5, -.1], [.9, 0]])); ctx.restore();
  tag(ctx, 'STOPPED', 540, 250, 90, '#ff5a4a', INK, clamp((lt - .3) / .15));
} });
// F - two oilskin coats gone, the third still on its hook
SHOTS.push({ start: 15.07, end: 18.27, tr: 'whip', draw(ctx, lt, t) {
  ctx.fillStyle = '#ece6d6'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(0, 1180, W, 760); line(ctx, 0, 1180, W, 1180, 7);
  rrect(ctx, 120, 580, 840, 40, 8); fillStroke(ctx, '#7a4a2a', 6);
  const gone = lt > .4; const third = lt > 1.6;
  [270, 540, 810].forEach((x, i) => { const has = i === 2 || !gone; coatPeg(ctx, x, 610, has, Math.sin(t * 1.5 + i) * .02);
    if (!has) { const k = clamp((lt - .4) / .25); cross(ctx, x, 800, 120, k); } });
  if (third) { ctx.save(); ctx.strokeStyle = QGOLD; ctx.lineWidth = 10; ctx.setLineDash([24, 16]); rrect(ctx, 690, 560, 240, 440, 30); ctx.stroke(); ctx.restore(); }
  bigNumber(ctx, '2 GONE', 540, 280, 130, clamp((lt - .3) / .15), '#ff5a4a');
  tag(ctx, '1 LEFT BEHIND', 540, 420, 60, QGOLD, INK, clamp((lt - 1.6) / .2));
} });
// G - 33 metres up the cliff, a box of ropes torn away
SHOTS.push({ start: 18.27, end: 22.23, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: kf(lt, [[0, 1100], [1.8, 860]]), z: 1 };
  applyCam(ctx, cam, .1); stormSky(ctx); applyCam(ctx, cam, .2); cloudBank(ctx, 200, t, '#3d4558', 6, 9);
  applyCam(ctx, cam, 1);
  drawSea(ctx, 1450, t * 2, 2600, ['#3f6378', '#244459', '#122a3c']);
  ctx.beginPath(); ctx.moveTo(1300, 500); ctx.lineTo(560, 500); ctx.lineTo(520, 640); ctx.lineTo(480, 900); ctx.lineTo(520, 1150); ctx.lineTo(450, 1460); ctx.lineTo(1300, 1460); ctx.closePath(); fillStroke(ctx, '#5d5a52', 7);
  ctx.fillStyle = '#5f8a4c'; ctx.fillRect(560, 470, 740, 34);
  const fly = clamp((lt - 2.0) / 1.2), bx = 640 - fly * 380, by = 470 - Math.sin(fly * Math.PI) * 160 + fly * 500;
  ropeBox(ctx, bx, by, 1.0, -fly * 2.2);
  if (lt > 1.8) { const k = clamp((lt - 1.8) / .5); ctx.save(); ctx.globalAlpha = .8 * k; for (let i = 0; i < 12; i++) { circle(ctx, 500 + Math.sin(i * 3.1) * 140, 520 + (i % 4) * 25 - k * 60, 24 + (i % 3) * 10); ctx.fillStyle = '#eaf6f8'; ctx.fill(); } ctx.restore(); }
  const ah = kf(lt, [[.1, 0], [1.2, 1]]); line(ctx, 330, 1450, 330, 1450 - 950 * ah, 8, '#fff'); if (ah > .9) { ctx.beginPath(); ctx.moveTo(300, 540); ctx.lineTo(330, 500); ctx.lineTo(360, 540); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, '33 M UP', 540, 270, 130, clamp((lt - .1) / .15), '#fff');
  tag(ctx, 'ROPES: TORN AWAY', 540, 410, 56, '#ff5a4a', INK, clamp((lt - 2.0) / .2));
} });
// H - the official report blamed one giant wave (Mr. Question doubts it)
SHOTS.push({ start: 22.23, end: 25.18, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 7), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1 };
  applyCam(ctx, cam, .1); stormSky(ctx, .8); applyCam(ctx, cam, .5); drawSea(ctx, 1150, t * 2, 2600, ['#3f6378', '#244459', '#122a3c']);
  applyCam(ctx, cam, .8); islandRock(ctx, 860, 1160, 520, 260, '#4a4842'); lighthouse(ctx, 860, 900, .6, 0, t);
  applyCam(ctx, cam, 1); bigWave(ctx, kf(lt, [[0, 200], [2.2, 520]]), 1250, kf(lt, [[0, 200], [1.8, 720]]), t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); rain(ctx, t, .45);
  rrect(ctx, 250, 170, 580, 150, 12); fillStroke(ctx, '#f4ecd8', 6); text(ctx, 'OFFICIAL REPORT', 540, 215, 40, '#7a2a2a', null); text(ctx, 'ONE GIANT WAVE', 540, 280, 58, INK, null);
  qCameo(ctx, t, (lt - 1.3) / .35, 'suspicious');
} });
// I - Professor Dust: why did the third man run out without his coat... (loops into "1900")
SHOTS.push({ start: 25.18, end: 29.9, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1], [4.7, 1.12]]) };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#2a2230'; ctx.fillRect(-600, -600, 2300, 3200);
  const g = ctx.createRadialGradient(560, 900, 40, 560, 900, 800); g.addColorStop(0, 'rgba(255,200,120,.35)'); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.fillRect(-600, -600, 2300, 3200);
  rrect(ctx, 640, 380, 360, 40, 8); fillStroke(ctx, '#5a3a22', 6); coatPeg(ctx, 820, 400, true, Math.sin(t * 1.2) * .03);
  drawProfessor(ctx, { x: 380, y: 1230, s: 620, t, mood: lt > 2.6 ? 'scared' : 'grave', props: 'candle', bob: Math.sin(t * 2.2) * .005 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'NO COAT?', 540, 250, 76, QGOLD, INK, clamp((lt - 2.2) / .2));
  darkVignette(ctx, .5);
} });
