// D. B. Cooper 1971 - CASE #29. Seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question when the boy finds the cash.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const SUIT = ['#2c2a30', '#2c2a30'];
function cooper(ctx, x, y, s, o = {}) { drawStick(ctx, LOCAL(SUIT, Object.assign({ x, y, s, face: { eyes: 'smug', mouth: 'flat' } }, o))); ctx.save(); ctx.translate(x, y); ctx.scale(s / 300, s / 300);
  ctx.fillStyle = '#111'; rrect(ctx, -46, -258, 92, 26, 10); ctx.fill(); ctx.restore(); }
function cashBag(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ellipse(ctx, 0, 0, 70, 60); fillStroke(ctx, '#c9b07a', 6); line(ctx, -25, -55, 25, -55, 10); text(ctx, '$', 0, 8, 64, '#3a7a3a', null, 0); ctx.restore(); }
function bill(ctx, x, y, rot, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rrect(ctx, -44, -20, 88, 40, 4); fillStroke(ctx, '#9ac48a', 4); circle(ctx, 0, 0, 11); fillStroke(ctx, '#6a9a5a', 3); ctx.restore(); }
function forest(ctx, cam, t, top = '#0e1428', bot = '#2a3450') { applyCam(ctx, cam, .05); nightSky(ctx, top, bot, 7, 40); applyCam(ctx, cam, .4); for (let i = 0; i < 14; i++) pineTree(ctx, -300 + i * 130, 1250 + (i % 3) * 30, 1.4, '#14302a'); applyCam(ctx, cam, 1); ctx.fillStyle = '#0e2420'; ctx.fillRect(-600, 1260, 2400, 900); }
// A - hook: a hijacker jumped with $200,000 and vanished (jump visible from frame 0)
S(0.00, 3.71, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960 + kf(lt, [[0, -60], [3.7, 80]]), z: kf(lt, [[0, 1.1], [3.7, 1.0]]) }; forest(ctx, cam, t); rain(ctx, t, .35);
  applyCam(ctx, cam, 1); plane(ctx, 900 - lt * 160, 420, .7, 0, 'jet', t);
  const fy = 620 + lt * 120; parachute(ctx, 520, fy - 170, .8, t, '#e9e4da'); cooper(ctx, 520, fy + 120, 200, { arms: { L: [2.5, .3], R: [2.5, .3] } }); cashBag(ctx, 620, fy + 40, .7);
  for (let i = 0; i < 6; i++) { const R = rng(i + 4); bill(ctx, 300 + R() * 500, (fy - 100 + R() * 400 + lt * 200) % 1200, t * (1 + R()) + i, .8); }
  HUD(ctx); bigNumber(ctx, '$200,000', 540, 250, 150, 1, '#9fe08a'); tag(ctx, 'HE JUMPED. HE VANISHED.', 540, 1580, 56, QGOLD, INK, 1);
});
// B - 1971: a calm man in a suit said he had a bomb
S(3.71, 7.58, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, -60], [3.9, 40]]), y: 960, z: kf(lt, [[0, 1.0], [3.9, 1.12]]) }; applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d9d2c0'; ctx.fillRect(-600, -400, 2400, 2800); for (let i = 0; i < 4; i++) { rrect(ctx, 60 + i * 260, 420, 120, 150, 50); fillStroke(ctx, '#2a3a5a', 6); }
  for (let i = 0; i < 3; i++) { rrect(ctx, 80 + i * 340, 760, 220, 380, 30); fillStroke(ctx, '#3a6a9a', 6); }
  cooper(ctx, 480, 1200, 300, { arms: { L: [.3, -.2], R: lt > 2 ? [1.4, .8] : [.3, -.2] } });
  if (lt > 2) { ctx.save(); ctx.translate(700, 900); ctx.rotate(-.08); const k = backOut(clamp((lt - 2) / .25)); ctx.scale(k, k); rrect(ctx, -170, -90, 340, 180, 8); fillStroke(ctx, '#f4f1ea', 6); text(ctx, 'I HAVE', 0, -35, 52, INK, null, 0); text(ctx, 'A BOMB', 0, 35, 52, '#c8322b', null, 0); ctx.restore(); }
  HUD(ctx); bigNumber(ctx, '1971', 540, 250, 150, clamp((lt - .1) / .12), '#fff'); tag(ctx, 'FLIGHT 305', 540, 410, 62, QGOLD, INK, clamp((lt - .7) / .2));
});
// C - he traded the passengers for cash and 4 parachutes
S(7.58, 10.94, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.3, 1.08]]) }; applyCam(ctx, cam, .05); drawSky(ctx, '#3a4a6a', '#8a9ab0'); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#4a4e56'; ctx.fillRect(-600, 1100, 2400, 900); plane(ctx, 560, 900, 1.1, 0, 'jet', t);
  for (let i = 0; i < 4; i++) { const k = clamp((lt - i * .25) / 1.4); drawStick(ctx, LOCAL(['#7a5a4a', '#7a5a4a'], { x: lerp(700, 1150, k), y: 1200, s: 140, face: { eyes: 'normal', mouth: 'smile' }, legs: walkLegs(t + i), arms: walkArms(t + i) })); }
  const d = clamp((lt - 1.2) / .8); cashBag(ctx, lerp(-100, 260, d), 1180, 1.0); for (let i = 0; i < 4; i++) { rrect(ctx, lerp(-200, 120, d) + i * 0, 1050 - i * 60, 110, 56, 16); fillStroke(ctx, '#c9a24a', 5); }
  HUD(ctx); bigNumber(ctx, 'CASH + 4', 540, 250, 140, clamp(lt / .12), '#9fe08a'); tag(ctx, 'PARACHUTES', 540, 410, 62, QGOLD, INK, clamp((lt - .5) / .2));
  if (lt > 1.6) tag(ctx, 'PASSENGERS FREED', 540, 1580, 58, '#5aa36a', '#fff', clamp((lt - 1.6) / .2));
});
// D - over the forests of Washington, he jumped into the night
S(10.94, 14.57, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960 + kf(lt, [[0, -80], [3.6, 100]]), z: 1.0 }; forest(ctx, cam, t); rain(ctx, t, .45); applyCam(ctx, cam, 1);
  const px = 620 + lt * 30; plane(ctx, px, 580, .9, 0, 'jet', t); line(ctx, px - 300, 600, px - 390, 700, 14, '#9aa3ad');
  const j = clamp((lt - 1.8) / 1.6); if (j <= 0) cooper(ctx, px - 380, 700, 150, { arms: { L: [1.5, .2], R: [1.5, .2] } }); else { cooper(ctx, px - 390 - j * 200, 740 + j * j * 500, 150, { arms: { L: [2.6, .6], R: [2.6, .6] } }); }
  HUD(ctx); bigNumber(ctx, 'WASHINGTON', 540, 250, 136, clamp(lt / .12), '#fff'); if (lt > 1.8) tag(ctx, 'HE JUMPED', 540, 410, 66, '#ff5a4a', '#fff', clamp((lt - 1.8) / .2));
});
// E - no body, no parachute, no name
S(14.57, 17.32, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, -60], [2.7, 60]]), y: 960, z: 1.04 }; forest(ctx, cam, t, '#1a2440', '#3a4a6a'); applyCam(ctx, cam, 1);
  for (let i = 0; i < 2; i++) { const x = 280 + i * 520, a = Math.sin(t * 1.5 + i * 2) * .4; ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.moveTo(x, 1180); ctx.lineTo(x + Math.sin(a) * 600 - 160, 1180 - Math.cos(a) * 600); ctx.lineTo(x + Math.sin(a) * 600 + 160, 1180 - Math.cos(a) * 600); ctx.closePath(); ctx.fill(); ctx.restore();
    drawStick(ctx, LOCAL(['#3a4a3a', '#3a4a3a'], { x, y: 1240, s: 190, hat: 'fedora', hatCol: '#2a2a2a', face: { eyes: 'normal', mouth: 'flat', look: [Math.sin(a), -.5] }, arms: { L: [.3, -.2], R: [2.2, .2] } })); }
  HUD(ctx); ['NO BODY', 'NO PARACHUTE', 'NO NAME'].forEach((s, i) => tag(ctx, s, 540, 300 + i * 150, 70, i === 2 ? '#ff5a4a' : '#fff', i === 2 ? '#fff' : INK, clamp((lt - i * .8) / .2)));
});
// F - 9 years later, an 8-year-old found $5,800 of the cash by a river (Mr. Question cameo)
S(17.32, 22.88, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, 80], [5.5, -40]]), y: 960, z: kf(lt, [[0, 1.0], [5.5, 1.12]]) }; applyCam(ctx, cam, .05); drawSky(ctx, '#8ab8dc', '#eef0e0');
  applyCam(ctx, cam, .4); drawSea(ctx, 900, t, 2600, ['#7fb0c8', '#4a8aa8', '#2a6a88']); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d9c08a'; ctx.beginPath(); ctx.moveTo(-600, 1050); ctx.quadraticCurveTo(540, 980, 1700, 1080); ctx.lineTo(1700, 2300); ctx.lineTo(-600, 2300); ctx.closePath(); fillStroke(ctx, '#d9c08a', 6);
  const dig = clamp((lt - 1.4) / 1.2); for (let i = 0; i < 3; i++) bill(ctx, 640 + i * 70, 1150 - dig * (60 + i * 30), -.3 + i * .25 + Math.sin(t * 3 + i) * .1 * dig, 1.1);
  drawStick(ctx, LOCAL(['#c8322b', '#3a5a8a'], { x: 470, y: 1220, s: 190, face: { eyes: dig > .5 ? 'wide' : 'normal', mouth: dig > .5 ? 'o' : 'smile', look: [1, .6] }, arms: { L: [1.2 + Math.sin(t * 8) * .4 * (1 - dig), .9], R: dig > .5 ? [2.5, .3] : [1.2, .9] } }));
  HUD(ctx); bigNumber(ctx, '1980', 540, 250, 150, clamp(lt / .12), '#fff'); tag(ctx, 'AN 8-YEAR-OLD DIGS...', 540, 410, 56, QGOLD, INK, clamp((lt - .6) / .2));
  if (lt > 2.6) { bigNumber(ctx, '$5,800', 540, 1580, 120, clamp((lt - 2.6) / .12), '#9fe08a'); tag(ctx, 'COLUMBIA RIVER', 540, 1730, 50, '#fff', INK, clamp((lt - 3.0) / .2)); }
  qCameo(ctx, t, (lt - 2.8) / .35, 'wow');
});
// G - the FBI still doesn't know who he was
S(22.88, 25.11, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [2.2, 1.12]]) }; applyCam(ctx, cam, 1); ctx.fillStyle = '#2a2622'; ctx.fillRect(-600, -400, 2400, 2800);
  ctx.save(); ctx.translate(540, 840); ctx.rotate(-.03); rrect(ctx, -300, -380, 600, 760, 8); fillStroke(ctx, '#efe6cc', 7); text(ctx, 'WANTED', 0, -310, 80, INK, null, 0, 'Lora', 700);
  rrect(ctx, -180, -240, 360, 380, 8); fillStroke(ctx, '#d9cfb0', 5); cooper(ctx, 0, 230, 300, {}); text(ctx, 'NAME: ?', 0, 270, 64, '#c8322b', null, 0); ctx.restore();
  HUD(ctx); bigNumber(ctx, 'FBI: UNSOLVED', 540, 250, 120, clamp(lt / .12), '#fff');
});
// H - Professor: I don't think he made it. But nobody has explained how... (loops into "a hijacker jumped with $200,000 and vanished")
S(25.11, 28.64, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.5, 1.08]]) }; forest(ctx, cam, t); applyCam(ctx, cam, 1);
  rain(ctx, t, .4); { const y = 250 + lt * 170; parachute(ctx, 820 - lt * 40, y - 150, .5, t); cashBag(ctx, 820 - lt * 40, y + 20, .4); }
  HUD(ctx); drawProfessor(ctx, { x: 360, y: 1300, s: 600, t, mood: lt > 1.6 ? 'wow' : 'grave', props: 'candle' });
  tag(ctx, lt > 1.6 ? 'BUT HOW...?' : 'HE DIDN\'T MAKE IT?', 540, 250, 64, QGOLD, INK, clamp((lt - .2) / .2)); darkVignette(ctx, .25);
});
