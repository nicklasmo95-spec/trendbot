// Lake Peigneur 1980 - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at "all 55 miners got out alive".
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const MINER = o => LOCAL(['#4a5a6a', '#3e4e5e'], Object.assign({ hat: 'none' }, o));
function bayou(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .05); drawSky(ctx, o.sky || '#9cc6e0', o.sky2 || '#f2ead2');
  applyCam(ctx, cam, .3); drawHills(ctx, 860, ['#7c9a6a', '#6a8a5a'], 3, 50);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#5f7a45'; ctx.fillRect(-800, 900, 2700, 1500);
  for (let i = 0; i < 6; i++) pineTree(ctx, -120 + i * 260, 905, .7, '#3d6a3a');
}
// cross-section: ground band at y0, lake on top, salt with mine tunnels below
function section(ctx, t, water = 1, hole = 0, o = {}) {
  ctx.fillStyle = '#9cc6e0'; ctx.fillRect(0, 0, W, 520);
  ctx.fillStyle = '#6b5a3e'; ctx.fillRect(0, 520, W, 1400);
  ctx.fillStyle = '#e9e4da'; ctx.fillRect(0, 900, W, 1020); line(ctx, 0, 900, W, 900, 6);
  ctx.save(); ctx.beginPath(); ctx.moveTo(120, 520); ctx.quadraticCurveTo(540, 760, 960, 520); ctx.closePath(); ctx.fillStyle = '#6b5a3e'; ctx.fill(); ctx.restore();
  const wl = 520 + (1 - water) * 180; ctx.save(); ctx.beginPath(); ctx.moveTo(120, 520); ctx.quadraticCurveTo(540, 760, 960, 520); ctx.closePath(); ctx.clip(); ctx.fillStyle = '#2a7fa8'; ctx.fillRect(0, wl, W, 400); ctx.restore();
  line(ctx, 120, 520, 960, 520, 0.01); ctx.beginPath(); ctx.moveTo(120, 520); ctx.quadraticCurveTo(540, 760, 960, 520); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  // tunnels
  for (const [x, y, w, h] of [[80, 1180, 920, 150], [140, 1480, 800, 150], [480, 1180, 120, 450]]) { rrect(ctx, x, y, w, h, 20); fillStroke(ctx, o.flood ? mix('#3a3236', '#2a7fa8', clamp(o.flood)) : '#3a3236', 5); }
  for (let i = 0; i < 5; i++) { rrect(ctx, 130 + i * 180, 1210, 70, 90, 6); fillStroke(ctx, '#e9e4da', 4); }
  if (hole > 0) { ctx.save(); ctx.beginPath(); ctx.moveTo(540 - 18 - hole * 160, 640); ctx.lineTo(540 + 18 + hole * 160, 640); ctx.lineTo(540 + 18 + hole * 60, 1190); ctx.lineTo(540 - 18 - hole * 60, 1190); ctx.closePath(); fillStroke(ctx, '#2a7fa8', 5); ctx.restore(); }
  text(ctx, 'SALT', 900, 1000, 54, 'rgba(60,50,40,.55)', null, 0);
}
// A - hook: 14-inch hole swallowed an entire lake
S(0.00, 4.15, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, lt > 1.9 ? 8 : 2), cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.0], [4, 1.1]]) }, drain = clamp((lt - 1.9) / 2);
  bayou(ctx, cam, t); applyCam(ctx, cam, 1);
  ellipse(ctx, 540, 1120, 520 * (1 - drain * .25), 190 * (1 - drain * .25)); fillStroke(ctx, '#2a7fa8', 6);
  whirlpool(ctx, 540, 1120, 420 * (1 - drain * .25), t, clamp(lt / .3));
  HUD(ctx); drawProfessor(ctx, { x: 190, y: 1300, s: 360, t, mood: lt > 1.9 ? 'wow' : 'grave', props: 'book' });
  bigNumber(ctx, '14-INCH HOLE', 540, 260, 120, 1, '#fff'); tag(ctx, 'ATE A WHOLE LAKE', 540, 410, 60, '#ff5a4a', '#fff', clamp((lt - 2.8) / .2));
});
// B - Lake Peigneur, Louisiana, 1980 + oil rig in the middle
S(4.15, 10.08, 'whip', (ctx, lt, t) => {
  const z = kf(lt, [[0, .95], [3.0, .95], [3.8, 1.45]]), cam = { x: kf(lt, [[0, 540], [3.0, 540], [3.8, 560]]), y: kf(lt, [[0, 960], [3.0, 960], [3.8, 1000]]), z };
  bayou(ctx, cam, t); applyCam(ctx, cam, 1); drawLake(ctx, 540, 1150, 560, 200, t);
  drillRig(ctx, 560, 1160, .55, t); rrect(ctx, 60, 930, 260, 80, 10); fillStroke(ctx, '#7a5236', 5); line(ctx, 190, 1010, 190, 1100, 10, '#5a3a22'); text(ctx, 'PEIGNEUR', 190, 972, 40, '#fff');
  HUD(ctx); bigNumber(ctx, 'LAKE PEIGNEUR', 540, 260, 100, clamp(lt / .15), '#fff'); tag(ctx, 'LOUISIANA, 1980', 540, 400, 56, QGOLD, INK, clamp((lt - 2.0) / .2));
  tag(ctx, 'OIL RIG', 540, 1500, 60, '#fff', INK, clamp((lt - 3.3) / .2));
});
// C - salt mine under the lake, drill punches in
S(10.08, 14.19, 'whip', (ctx, lt, t) => {
  const d = kf(lt, [[0, 0], [3.1, 1]]), hit = clamp((lt - 3.1) / .3);
  section(ctx, t, 1, 0); drillRig(ctx, 540, 520, .45, t);
  line(ctx, 540, 540, 540, 560 + d * 640, 10, '#555'); ctx.beginPath(); ctx.moveTo(530, 560 + d * 640); ctx.lineTo(550, 560 + d * 640); ctx.lineTo(540, 590 + d * 640); ctx.closePath(); fillStroke(ctx, '#9aa3ad', 3);
  [[260, 1330], [760, 1330], [420, 1630]].forEach(([x, y], i) => drawStick(ctx, MINER({ x, y, s: 150, face: hit > 0 ? { eyes: 'wide', mouth: 'o', look: [0, -1] } : { eyes: 'normal', mouth: 'flat' }, hat: 'none' })));
  HUD(ctx); flashFrame(ctx, kf(lt, [[3.05, 0], [3.15, .7], [3.6, 0]]));
  tag(ctx, 'SALT MINE BELOW', 540, 260, 70, QGOLD, INK, clamp((lt - 1.1) / .2)); bigNumber(ctx, 'PUNCHED IN', 540, 400, 100, hit, '#ff5a4a');
});
// D - water rushed in, dissolved the salt, hole kept getting bigger
S(14.19, 18.43, 'cut', (ctx, lt, t) => {
  const hole = kf(lt, [[0, .05], [4.2, 1]]), fl = clamp(lt / 4);
  section(ctx, t, 1 - fl * .4, hole, { flood: fl * .8 });
  for (let i = 0; i < 6; i++) { const k = ((t * 1.4 + i / 6) % 1); line(ctx, 540 - 60 + i * 24, 700 + k * 400, 540 - 60 + i * 24, 760 + k * 400, 8, 'rgba(255,255,255,.7)'); }
  HUD(ctx); tag(ctx, 'WATER RUSHES IN', 540, 260, 66, '#fff', INK, clamp(lt / .15));
  bigNumber(ctx, 'BIGGER', 540, 400, 90 + hole * 40, clamp((lt - 2.5) / .2), '#ff5a4a');
});
// E - whirlpool pulls down the rig and 11 barges
S(18.43, 21.44, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 1000, z: 1.05 + shake(t, .01, 1, 2)[0] * 0, }, sink = clamp((lt - .7) / 2.3);
  bayou(ctx, cam, t, { sky: '#8ba0b0' }); applyCam(ctx, cam, 1); ellipse(ctx, 540, 1150, 600, 230); fillStroke(ctx, '#2a7fa8', 6); whirlpool(ctx, 540, 1150, 540, t * 1.6, 1);
  for (let i = 0; i < 11; i++) { const an = i / 11 * TAU + t * 1.6, r = 470 - sink * 300 * (i % 3 ? 1 : .7); if (lt < 1.9 && i > 5) continue; barge(ctx, 540 + Math.cos(an) * r, 1150 + Math.sin(an) * r * .4, .45, an + Math.PI / 2 * .3); }
  ctx.save(); ctx.translate(540, 1150 + sink * 120); ctx.rotate(sink * .7); drillRig(ctx, 0, 0, .55 * (1 - sink * .5), t); ctx.restore();
  HUD(ctx); tag(ctx, 'WHIRLPOOL', 540, 260, 72, '#fff', INK, clamp(lt / .15)); bigNumber(ctx, '11 BARGES', 540, 400, 110, clamp((lt - 1.9) / .2), '#ffd25a');
});
// F - canal flows backwards, Louisiana's tallest waterfall
S(21.44, 27.00, 'whip', (ctx, lt, t) => {
  const fall = clamp((lt - 2.5) / .6), cam = { x: 540, y: 960, z: kf(lt, [[0, 1], [2.5, 1], [3.3, 1.12]]) };
  applyCam(ctx, cam, .05); drawSky(ctx, '#9cc6e0', '#f2ead2'); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#5f7a45'; ctx.fillRect(-800, 700, 2700, 1500);
  ctx.beginPath(); ctx.moveTo(-600, 900); ctx.lineTo(540, 900); ctx.lineTo(540, 1000); ctx.lineTo(-600, 1000); ctx.closePath(); fillStroke(ctx, '#2a7fa8', 6);
  ctx.beginPath(); ctx.moveTo(540, 880); ctx.lineTo(1700, 880); ctx.lineTo(1700, 1800); ctx.lineTo(540, 1800); ctx.closePath(); fillStroke(ctx, '#4a3a2c', 6);
  for (let i = 0; i < 5; i++) { const x = ((lt * 300 + i * 220) % 1100) - 560; line(ctx, x, 950, x + 90, 950, 8, 'rgba(255,255,255,.8)'); ctx.beginPath(); ctx.moveTo(x + 90, 935); ctx.lineTo(x + 115, 950); ctx.lineTo(x + 90, 965); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); }
  if (fall > 0) { ctx.save(); ctx.globalAlpha = fall; ctx.fillStyle = '#3a90b8'; ctx.fillRect(540, 900, 120, 900 * fall); for (let i = 0; i < 8; i++) { const k = ((t * 2 + i / 8) % 1); line(ctx, 560 + i * 12, 900 + k * 800, 560 + i * 12, 960 + k * 800, 6, 'rgba(255,255,255,.75)'); } ctx.restore(); }
  HUD(ctx); bigNumber(ctx, 'BACKWARDS', 540, 260, 110, clamp((lt - 1.6) / .2), '#fff');
  tag(ctx, 'TEMPORARY WATERFALL', 540, 410, 56, QGOLD, INK, clamp((lt - 3.0) / .2)); tag(ctx, 'GIANT DROP', 700, 1500, 50, '#fff', INK, clamp((lt - 4.0) / .2));
});
// G - days later, 9 barges popped back up like corks
S(27.00, 30.53, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 380], [3.5, 700]]), y: kf(lt, [[0, 900], [3.5, 1060]]), z: kf(lt, [[0, 1.0], [3.5, 1.3]]) };
  bayou(ctx, cam, t, { sky: '#a9c8dc' }); applyCam(ctx, cam, 1); drawLake(ctx, 540, 1180, 600, 240, t, '#3a7a90');
  for (let i = 0; i < 9; i++) { const k = clamp((lt - .9 - i * .18) / .35); if (k <= 0) continue; const x = 140 + (i % 5) * 200 + (i > 4 ? 100 : 0), y = 1110 + (i > 4 ? 120 : 0);
    barge(ctx, x, y - backOut(k) * 40 + 40, .38, Math.sin(t * 2 + i) * .08); if (k < 1) { circle(ctx, x, y + 10, 60 * k); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.stroke(); } }
  HUD(ctx); tag(ctx, 'DAYS LATER', 540, 260, 66, '#fff', INK, clamp(lt / .15)); bigNumber(ctx, '9 POPPED UP', 540, 400, 100, clamp((lt - 1.0) / .2), '#ffd25a');
  tag(ctx, 'LIKE CORKS', 540, 1520, 60, QGOLD, INK, clamp((lt - 2.4) / .2));
});
// H - all 55 miners got out alive (Mr. Question cameo)
S(30.53, 32.48, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#3a3236'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#9cc6e0'; ctx.fillRect(0, 0, W, 700); ctx.fillStyle = '#5f7a45'; ctx.fillRect(0, 640, W, 120); line(ctx, 0, 760, W, 760, 6);
  rrect(ctx, 600, 300, 200, 340, 8); fillStroke(ctx, '#8a8a90', 6); text(ctx, 'MINE', 700, 360, 44, '#fff');
  for (let i = 0; i < 6; i++) { const x = 900 - ((lt * 260 + i * 150) % 900); drawStick(ctx, MINER({ x, y: 640, s: 190, legs: walkLegs(t + i), arms: { L: [2.6, .2], R: [2.6, -.2] }, face: { eyes: 'happy', mouth: 'grin' } })); }
  HUD(ctx); bigNumber(ctx, 'EVERY MINER', 600, 960, 110, clamp((lt - .3) / .2), '#fff'); tag(ctx, 'GOT OUT ALIVE', 600, 1120, 80, '#5aa36a', '#fff', clamp((lt - 1.6) / .2));
  qCameo(ctx, t, (lt - .9) / .35, 'wow');
});
// I - Professor: I wouldn't fish there again. Not after... (loops into "A 14-inch drill hole")
S(32.48, 35.52, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1], [2.5, 1.08]]) };
  bayou(ctx, cam, t, { sky: '#e8a27a', sky2: '#f6dcb0' }); applyCam(ctx, cam, 1); drawLake(ctx, 640, 1180, 520, 190, t, '#3a7a90');
  if (lt > 1.4) whirlpool(ctx, 700, 1180, 300 * clamp((lt - 1.4) / .6), t, clamp((lt - 1.4) / .4));
  drawProfessor(ctx, { x: 260, y: 1320, s: 560, t, mood: lt > 1.4 ? 'grave' : 'warm', props: 'none', arms: { L: [.4, -.2], R: { ik: [.4, -.5] } } });
  line(ctx, 420, 1040, 700, 760, 8, '#6a4a30'); line(ctx, 700, 760, 760, 1150 - Math.sin(t * 2) * 10, 2, '#333');
  HUD(ctx); tag(ctx, lt > 1.4 ? 'NOT AFTER...' : 'GONE FISHING?', 540, 260, 74, lt > 1.4 ? '#ff5a4a' : QGOLD, lt > 1.4 ? '#fff' : INK, clamp((lt - .2) / .2)); darkVignette(ctx, .35);
});
