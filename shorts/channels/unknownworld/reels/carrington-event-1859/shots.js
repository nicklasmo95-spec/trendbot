// Carrington Event 1859, top-3 format - seconds of the voiceover. Narrator: Professor Dust; cameo: Mr. Question at #1.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const MINER = LOCAL(['#8a5a3a', '#3a4a6a'], { hat: 'fedora', hatCol: '#7a5a3a' }), OP = LOCAL(['#eae6da', '#2a2a30'], { vest: '#3a3a44' });
function auroraNight(ctx, cam, t, a = 1, cols) { applyCam(ctx, cam, .05); nightSky(ctx, '#0b1026', '#25305a', 8, 90); applyCam(ctx, cam, .08); aurora(ctx, t, a, cols); }
function rank(ctx, n, a = 1) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); circle(ctx, 150, 280, 95); fillStroke(ctx, QGOLD, 8); text(ctx, '#' + n, 150, 285, 90, INK, null); ctx.restore(); }
function office(ctx, cam) { applyCam(ctx, cam, 1); ctx.fillStyle = '#4a3a30'; ctx.fillRect(-600, -600, 2300, 3200); for (let i = 0; i < 9; i++) line(ctx, -600, 200 + i * 120, 1700, 200 + i * 120, 4, 'rgba(0,0,0,.15)');
  rrect(ctx, 80, 1060, 920, 46, 8); fillStroke(ctx, '#7a4a2a', 6); line(ctx, 130, 1106, 130, 1240, 12, '#5a3a22'); line(ctx, 950, 1106, 950, 1240, 12, '#5a3a22'); }
function battery(ctx, x, y, s, unplugged = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -60, -150, 120, 150, 12); fillStroke(ctx, 'rgba(180,220,230,.8)', 6); ctx.fillStyle = 'rgba(80,140,160,.6)'; ctx.fillRect(-52, -90, 104, 82);
  line(ctx, -25, -150, -25, -185, 10, '#8a6a3a'); line(ctx, 25, -150, 25, -185, 10, '#8a6a3a'); const dx = unplugged * 140; ctx.beginPath(); ctx.moveTo(25 + dx, -185 - unplugged * 60); ctx.quadraticCurveTo(120 + dx, -260, 200, -200); ctx.lineWidth = 7; ctx.strokeStyle = '#c94a3a'; ctx.stroke(); ctx.restore(); }
// A1 - hook: 3 strange things (frame 0 = full hook)
S(0, 1.9, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: 1.02 + lt * .03 }; auroraNight(ctx, cam, t, 1, ['80,255,160', '255,60,90']); applyCam(ctx, cam, .3); drawHills(ctx, 1080, ['#1a2030', '#141a28'], 3, 140);
  HUD(ctx); drawProfessor(ctx, { x: 220, y: 1235, s: 400, t, mood: 'wow', props: 'none', face: { look: [.3, -.8] } });
  bigNumber(ctx, '3 STRANGE THINGS', 540, 260, 104, 1, '#fff'); tag(ctx, 'BIGGEST SOLAR STORM EVER', 540, 400, 52, QGOLD, INK, 1);
});
// A2 - ...the biggest solar storm ever recorded
S(1.9, 3.69, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#07070f'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { const R = rng(i); circle(ctx, R() * W, R() * H, 2); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill(); }
  circle(ctx, 540, 860, 360); ctx.fillStyle = '#ffb02e'; ctx.fill(); circle(ctx, 540, 860, 300); ctx.fillStyle = '#ffd25a'; ctx.fill();
  const k = ease(clamp(lt / 1.2)); ctx.beginPath(); ctx.moveTo(760, 650); ctx.quadraticCurveTo(1000 + k * 200, 420 - k * 200, 860, 420); ctx.lineWidth = 50 * k + 4; ctx.strokeStyle = '#fff3b0'; ctx.stroke(); fireball(ctx, 790, 640, 120 * k, t, k);
  bigNumber(ctx, 'BIGGEST EVER', 540, 260, 130, clamp(lt / .15), '#fff');
});
// B - #3: miners woke at 1 a.m.
S(3.69, 7.83, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 460], [4, 620]]), y: 940, z: 1.05 }; auroraNight(ctx, cam, t, 1.3, ['255,90,120', '80,255,160']); applyCam(ctx, cam, .3); snowMountains(ctx, 1000, t);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(-600, 1080, 2300, 900);
  ctx.beginPath(); ctx.moveTo(180, 1140); ctx.lineTo(330, 900); ctx.lineTo(480, 1140); ctx.closePath(); fillStroke(ctx, '#d8c49a', 6);
  const up = lt > 1.0; drawStick(ctx, C(MINER, { x: 640, y: 1230, s: 340, face: up ? { eyes: 'wide', mouth: 'o', look: [0, -.8] } : { eyes: 'half', mouth: 'flat' }, arms: up ? { L: [.3, -.2], R: [2.6, .2] } : { L: [.3, -.2], R: [.3, -.2] } }));
  HUD(ctx); rank(ctx, 3, clamp(lt / .2)); bigNumber(ctx, '1 A.M.', 600, 270, 140, clamp((lt - .6) / .15), '#fff'); tag(ctx, 'GOLD MINERS WOKE UP', 600, 410, 54, QGOLD, INK, clamp((lt - 1.3) / .2));
});
// C - and made breakfast, thinking it was dawn
S(7.83, 10.43, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: 1.08 }; auroraNight(ctx, cam, t, 1.4, ['255,150,90', '255,90,120']); applyCam(ctx, cam, .3); snowMountains(ctx, 1000, t);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#3a3a3a'; ctx.fillRect(-600, 1080, 2300, 900);
  fireball(ctx, 560, 1150, 70, t, .9); drawPan(ctx, 560, 1100, 1.2, .1);
  drawStick(ctx, C(MINER, { x: 340, y: 1230, s: 330, face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [.3, -.2], R: { ik: [.5, -.36] } } }));
  drawStick(ctx, C(MINER, { x: 800, y: 1230, s: 330, flip: -1, face: { eyes: 'normal', mouth: 'smile', look: [-.5, -.6] }, arms: { L: [.3, -.2], R: [2.0, .2] } }));
  HUD(ctx); bigNumber(ctx, 'BREAKFAST', 540, 270, 130, clamp(lt / .15), '#fff'); tag(ctx, 'THEY THOUGHT IT WAS DAWN', 540, 410, 50, QGOLD, INK, clamp((lt - .9) / .2));
});
// D - #2: telegraph wires sparked and set paper on fire
S(10.43, 14.93, 'whip', (ctx, lt, t) => {
  const hh = handheld(t, lt > 1.6 ? 7 : 2), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 }; office(ctx, cam);
  telegraphKey(ctx, 640, 1050, 1.0, 0); const fire = clamp((lt - 2.0) / .6);
  rrect(ctx, 260, 980, 200, 70, 6); fillStroke(ctx, '#f1ead8', 4); if (fire > 0) { fireball(ctx, 360, 970, 90 * fire, t, 1); }
  telegraphPole(ctx, 880, 960, 520, clamp((lt - .8) / .3), t);
  drawStick(ctx, C(OP, { x: 540, y: 1235, s: 330, face: fire > 0 ? { eyes: 'wide', mouth: 'teeth' } : { eyes: 'wide', mouth: 'o' }, arms: fire > 0 ? { L: [2.6, .3], R: [2.6, .3] } : { L: [.3, -.2], R: { ik: [.3, -.45] } } }));
  HUD(ctx); rank(ctx, 2, clamp(lt / .2)); bigNumber(ctx, 'SPARKS', 600, 270, 140, clamp((lt - .4) / .15), '#ffd25a'); tag(ctx, 'PAPER ON FIRE', 600, 410, 60, '#ff5a4a', INK, clamp((lt - 2.2) / .2));
});
// E1 - #1: operators unplugged their batteries...
S(14.93, 17.8, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.1 }; office(ctx, cam); battery(ctx, 420, 1060, 1.4, ease(clamp((lt - .8) / .5))); telegraphKey(ctx, 760, 1050, .9, 0);
  drawStick(ctx, C(OP, { x: 300, y: 1235, s: 330, face: { eyes: 'normal', mouth: 'flat' }, arms: { L: [.3, -.2], R: { ik: [.5, -.6] } } }));
  if (lt > 1.4) cross(ctx, 420, 900, 150, clamp((lt - 1.4) / .2));
  HUD(ctx); rank(ctx, 1, clamp(lt / .2)); bigNumber(ctx, 'UNPLUGGED', 610, 270, 100, clamp((lt - .5) / .15), '#fff');
});
// E2 - ...and kept sending messages on the storm's power alone (Mr. Question cameo)
S(17.8, 20.78, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.15], [3, 1.25]]) }; office(ctx, cam);
  const press = Math.sin(t * 14) > .3 ? 1 : 0; telegraphKey(ctx, 600, 1050, 1.2, press);
  for (let i = 0; i < 7; i++) { const x = 760 + i * 60 - (lt * 120) % 60; if (i % 3 === 0) line(ctx, x, 880, x + 40, 880, 14, '#ffd25a'); else { circle(ctx, x + 10, 880, 10); ctx.fillStyle = '#ffd25a'; ctx.fill(); } }
  HUD(ctx); aurora(ctx, t, .5, ['80,255,160']); tag(ctx, "STORM'S POWER ONLY", 540, 270, 64, QGOLD, INK, clamp(lt / .2));
  qCameo(ctx, t, (lt - .8) / .35, 'wow');
});
// F1 - September 1859
S(20.78, 23.4, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#f1e6c8'; ctx.fillRect(0, 0, W, H); const k = backOut(clamp(lt / .3));
  ctx.save(); ctx.translate(540, 860); ctx.scale(k, k); circle(ctx, 0, 0, 300); fillStroke(ctx, '#fbf4e2', 8);
  for (const [x, y, r] of [[-90, -40, 30], [-50, -10, 18], [60, 60, 22]]) { circle(ctx, x, y, r); ctx.fillStyle = INK; ctx.fill(); }
  circle(ctx, -70, -30, 70 + Math.sin(t * 8) * 6); ctx.lineWidth = 10; ctx.strokeStyle = '#ffb02e'; ctx.stroke(); ctx.restore();
  text(ctx, 'R. CARRINGTON, SKETCH', 540, 1230 - 60, 36, '#7a6a4a', null);
  bigNumber(ctx, 'SEPT 1859', 540, 270, 130, clamp(lt / .15), INK, '#f1e6c8');
});
// F2 - sky glowed red as far south as Cuba
S(23.4, 26.18, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; auroraNight(ctx, cam, t, 1.6, ['255,50,70', '255,120,90']); applyCam(ctx, cam, .5); drawSea(ctx, 1100, t, 2600, ['#3a2a40', '#2a2038', '#1a1428']);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#d8c49a'; ctx.beginPath(); ctx.ellipse(540, 1300, 900, 180, 0, 0, TAU); ctx.fill();
  for (const [x, s] of [[200, 1], [860, .8]]) { line(ctx, x, 1200, x + 40 * s, 760, 22 * s, '#5a4030'); for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(x + 40 * s, 760); ctx.rotate(-1.4 + i * .7); ctx.beginPath(); ctx.ellipse(110 * s, 0, 120 * s, 28 * s, 0, 0, TAU); fillStroke(ctx, '#2f6b45', 5); ctx.restore(); } }
  HUD(ctx); bigNumber(ctx, 'CUBA', 540, 270, 150, clamp(lt / .15), '#fff'); tag(ctx, 'RED SKY', 540, 420, 64, '#ff5a4a', INK, clamp((lt - .6) / .2));
});
// G - today: power grids out for months
S(26.18, 29.49, 'whip', (ctx, lt, t) => {
  const off = clamp((lt - 1.0) / .8); drawSky(ctx, '#0b1026', '#25305a');
  for (let i = 0; i < 9; i++) drawBuilding(ctx, 60 + i * 120, 1180, 110, 380 + (i * 97) % 340, '#2a3048', { lit: 1 - off });
  ctx.fillStyle = '#1a1e2a'; ctx.fillRect(0, 1180, W, 800); telegraphPole(ctx, 950, 1180, 420, off > 0 && off < 1 ? 1 : 0, t);
  bigNumber(ctx, 'TODAY?', 540, 270, 150, clamp(lt / .15), '#fff'); tag(ctx, 'POWER OUT FOR MONTHS', 540, 420, 54, '#ff5a4a', INK, clamp((lt - 1.4) / .2));
});
// H - Professor: I'd love to see that sky, but I'd settle for just... (loops into "3 strange things")
S(29.49, 33.3, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.8, 1.08]]) }; auroraNight(ctx, cam, t, 1.2, ['80,255,160', '255,60,90']); applyCam(ctx, cam, .3); drawHills(ctx, 1080, ['#1a2030', '#141a28'], 3, 140);
  applyCam(ctx, cam, 1); drawProfessor(ctx, { x: 420, y: 1230, s: 600, t, mood: 'warm', props: 'candle', face: { look: [.3, -.9] } });
  HUD(ctx); tag(ctx, 'THAT SKY', 540, 260, 84, QGOLD, INK, clamp((lt - .4) / .2));
});
