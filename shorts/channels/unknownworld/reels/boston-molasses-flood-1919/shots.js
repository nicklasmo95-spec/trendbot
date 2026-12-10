// Boston Molasses Flood, 15 Jan 1919 - seconds of the voiceover (words.json)
const WORKER = LOCAL(['#2f63c9', '#f6f1e8']);
const WORKER2 = LOCAL(['#7a4bc4', '#7a4bc4']);

function bostonStreet(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .08); drawSky(ctx, o.top || '#8fb8d8', o.bot || '#e8eef2');
  if (o.sun) { applyCam(ctx, cam, .1); drawSun(ctx, 820, 260, 70, t, .7); }
  applyCam(ctx, cam, .15); drawCloud(ctx, 200, 300, 90, 2, .8); drawCloud(ctx, 850, 420, 70, 3, .7);
  applyCam(ctx, cam, .4);
  [[80, 300, '#9a6a5a'], [300, 380, '#a87058'], [560, 300, '#8a5a4a'], [820, 420, '#b07a5e'], [1040, 340, '#9a6a5a']].forEach(([x, h, c]) => drawBuilding(ctx, x, 1000, 200, h, c));
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8c8c88'; ctx.fillRect(-600, 1000, 2300, 1700); line(ctx, -600, 1000, 1700, 1000, 6);
  for (let x = -600; x < 1700; x += 120) line(ctx, x, 1180, x + 60, 1180, 8, '#e8e2c8');
}

const SHOTS = [];
// A - hook: the wave over the street, "21" on frame 1
SHOTS.push({ start: 0, end: 3.71, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 4);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.05 + lt * .05 };
  bostonStreet(ctx, t, cam);
  syrupWave(ctx, 330 + lt * 40, 1000, 520, t);
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 700, y: 1180, s: 380, flip: -1, face: { eyes: 'wide', mouth: 'o', browUp: 1, look: [-1, -.3] }, arms: { L: [2.5, .3], R: [2.5, .3] }, lean: .08 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const punch = kf(lt, [[2.75, 1], [2.9, 1.15, backOut], [3.2, 1]]);
  ctx.save(); ctx.translate(540, 330); ctx.scale(punch, punch); text(ctx, '21 DEAD', 0, 0, 150, '#ff5a4a', INK, 26); ctx.restore();
  text(ctx, 'A WAVE OF MOLASSES', 540, 470, 60, '#fff', INK, 13);
} });
// B - Boston, 1919
SHOTS.push({ start: 3.71, end: 4.63, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 820, z: 1.15 - lt * .1 };
  bostonStreet(ctx, t, cam);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, 'BOSTON', 540, 420, 150, clamp(lt / .2), '#fff');
  tag(ctx, '1919', 540, 580, 70, '#ffd23a', INK, clamp((lt - .1) / .2));
} });
// C - the tank: 2.3 million gallons, bursts on a mild January day
SHOTS.push({ start: 4.63, end: 10.54, tr: 'whip', draw(ctx, lt, t) {
  const burst = clamp((lt - 3.66) / .25);
  const sh = burst > 0 && lt < 4.6 ? shake(t, 18 * (1 - (lt - 3.66) / .94), 3) : [0, 0];
  const cam = { x: 540 + sh[0], y: 860 + sh[1], z: kf(lt, [[0, 1.2], [1.6, 1.0], [3.6, 1.05], [4.0, .95]]) };
  applyCam(ctx, cam, .08); drawSky(ctx, '#8fc4e8', '#eef4f6');
  applyCam(ctx, cam, .1); drawSun(ctx, 860, 250, 60, t, clamp((lt - 4.5) / .4) * .9);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8c8c88'; ctx.fillRect(-600, 1050, 2300, 1700); line(ctx, -600, 1050, 1700, 1050, 6);
  drawTank(ctx, 540, 1050, 260, 560, burst);
  if (burst > 0) syrupWave(ctx, 540 + 1200 * easeOut(clamp((lt - 3.7) / 1.4)), 1050, 300 * burst, t);
  drawStick(ctx, C(WORKER, { x: 150, y: 1150, s: 260, face: { eyes: burst > 0 ? 'wide' : 'normal', mouth: burst > 0 ? 'o' : 'smile', look: [1, 0] } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = clamp((lt - 1.4) / .3);
  if (g > 0 && lt < 3.6) { bigNumber(ctx, '2.3 MILLION', 540, 300, 120, g, '#fff'); text(ctx, 'GALLONS', 540, 420, 64, '#ffd23a', INK, 13); }
  if (lt > 4.6) tag(ctx, 'MILD JANUARY DAY', 540, 340, 56, '#fff', INK, clamp((lt - 4.65) / .2));
  flashFrame(ctx, burst > 0 ? .6 * (1 - clamp((lt - 3.66) / .3)) : 0);
} });
// D - 25 feet tall, 35 mph
SHOTS.push({ start: 10.54, end: 14.96, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: 1 };
  bostonStreet(ctx, t, cam);
  const fx = kf(lt, [[0, 150], [4.4, 520]]);
  syrupWave(ctx, fx, 1000, 560, t);
  // height ruler next to a house
  const rk = clamp((lt - .7) / .4);
  if (rk > 0) { line(ctx, 880, 1000, 880, 1000 - 560 * rk, 12, '#ffd23a'); line(ctx, 850, 1000 - 560 * rk, 910, 1000 - 560 * rk, 12, '#ffd23a'); }
  drawStick(ctx, C(WORKER2, { x: 800, y: 1000, s: 170, face: { eyes: 'wide', mouth: 'o' }, legs: walkLegs(t, 14), arms: walkArms(t, 14) }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (rk > 0) bigNumber(ctx, '25 FT', 540, 300, 140, rk, '#fff');
  const sp = clamp((lt - 2.6) / .25);
  if (sp > 0) { tag(ctx, '35 MPH', 540, 470, 70, '#ff5a4a', '#fff', sp); for (let i = 0; i < 5; i++) line(ctx, 60, 620 + i * 60, 60 + 200 * sp, 620 + i * 60, 10, 'rgba(255,255,255,.7)'); }
} });
// E - buildings flattened, elevated railway bent
SHOTS.push({ start: 14.96, end: 19.12, tr: 'cut', draw(ctx, lt, t) {
  const fall = clamp((lt - .55) / .45), bend = clamp((lt - 1.5) / .9);
  const sh = (lt > .55 && lt < 1.3) || (lt > 1.5 && lt < 2.4) ? shake(t, 12, 3) : [0, 0];
  const cam = { x: 540 + sh[0], y: 900 + sh[1], z: kf(lt, [[0, 1.0], [4.1, 1.1]]) };
  applyCam(ctx, cam, .08); drawSky(ctx, '#8fb8d8', '#e8eef2');
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8c8c88'; ctx.fillRect(-600, 1100, 2300, 1700);
  ctx.save(); ctx.beginPath(); ctx.rect(-800, -2000, 3000, 3100); ctx.clip(); ctx.translate(250, 1100); ctx.rotate(-1.35 * easeIn(fall)); drawBuilding(ctx, 0, 0, 220, 420, '#a87058', { roof: '#6a4a3a' }); ctx.restore();
  drawEl(ctx, -100, 1200, 520, bend);
  syrupWave(ctx, 1400, 1100, 260, t);
  if (bend > .3) burst(ctx, 540, 640, 90 * bend, 11, '#ffd23a', 3);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'STEEL BENT', 540, 300, 60, '#fff', INK, clamp((lt - 1.7) / .2));
} });
// F - people and horses stuck like flies on flypaper
SHOTS.push({ start: 19.12, end: 22.34, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 + lt * .04 };
  bostonStreet(ctx, t, cam);
  const lvl = 1080;
  drawHorse(ctx, 700, 1120, 1.3, -1, t, 1);
  drawStick(ctx, C(WORKER, { x: 330, y: 1120, s: 360, face: { eyes: 'wide', mouth: 'teeth', browAng: -.2 }, arms: { L: [2.6 + Math.sin(t * 9) * .2, .3], R: [2.4 - Math.sin(t * 9) * .2, .3] }, lean: Math.sin(t * 7) * .06 }));
  ctx.fillStyle = '#5a2a12'; ctx.beginPath(); ctx.moveTo(-600, lvl); for (let x = -600; x <= 1700; x += 40) ctx.lineTo(x, lvl + Math.sin(x * .03 + t * 2) * 6); ctx.lineTo(1700, 2600); ctx.lineTo(-600, 2600); ctx.closePath(); fillStroke(ctx, '#5a2a12', 6);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const k = clamp((lt - 1.4) / .25);
  if (k > 0) { // a fly on flypaper, top inset
    ctx.save(); ctx.translate(540, 360); ctx.scale(backOut(k), backOut(k)); rrect(ctx, -180, -110, 360, 220, 20); fillStroke(ctx, '#f2d36b', 7);
    ellipse(ctx, 0, 0, 34, 22); fillStroke(ctx, INK, 4); ellipse(ctx, -30, -24, 30, 14, -.5); fillStroke(ctx, 'rgba(220,240,255,.9)', 4); ellipse(ctx, 30, -24, 30, 14, .5); fillStroke(ctx, 'rgba(220,240,255,.9)', 4); ctx.restore(); }
} });
// G - rescuers wade through hardening syrup
SHOTS.push({ start: 22.34, end: 26.01, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: kf(lt, [[0, 440], [3.6, 640]]), y: 960, z: 1.12 };
  bostonStreet(ctx, t, cam, { top: '#9aa8b8', bot: '#dde2e6' });
  const hard = clamp((lt - 2.3) / 1.0);
  [[300, 1250, 0], [600, 1290, 1], [880, 1240, 2]].forEach(([x, y, i]) => drawStick(ctx, C(i % 2 ? WORKER2 : WORKER, { x, y, s: 380, lean: .1, face: { eyes: 'squint', mouth: 'frown' }, arms: { L: [1.4 + Math.sin(t * 3 + i) * .2, -.6], R: [1.6, -.4] }, bob: Math.sin(t * 3 + i) * .01 })));
  ctx.fillStyle = mix('#5a2a12', '#2e170c', hard); ctx.beginPath(); ctx.moveTo(-600, 1130); for (let x = -600; x <= 1700; x += 40) ctx.lineTo(x, 1130 + Math.sin(x * .02 + t * (2 - 1.8 * hard)) * 8); ctx.lineTo(1700, 2600); ctx.lineTo(-600, 2600); ctx.closePath(); fillStroke(ctx, mix('#5a2a12', '#2e170c', hard), 6);
  if (hard > 0) for (let i = 0; i < 8; i++) line(ctx, 100 + i * 130, 1160 + (i % 3) * 30, 150 + i * 130, 1190 + (i % 2) * 30, 5 * hard, 'rgba(255,220,160,.45)');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'HARDENING', 540, 320, 60, '#fff', INK, clamp((lt - 2.35) / .2));
} });
// H - decades later: the street smells sweet on hot days
SHOTS.push({ start: 26.01, end: 30.12, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.0], [4, 1.08]]) };
  bostonStreet(ctx, t, cam, { sun: true, top: '#4aaeea', bot: '#fbe9c4' });
  stinkLines(ctx, 540, 1000, 380, t, clamp((lt - 2.0) / .4), '230,150,60');
  drawStick(ctx, C(WORKER2, { x: 330, y: 1180, s: 340, face: { eyes: lt > 2.2 ? 'happy' : 'normal', mouth: lt > 2.2 ? 'o' : 'smile', look: [1, -.4] }, headTilt: .1 }));
  drawStick(ctx, C(WORKER, { x: 760, y: 1200, s: 340, flip: -1, face: { eyes: lt > 2.4 ? 'happy' : 'normal', mouth: 'smile', look: [-1, -.4] } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'DECADES LATER', 540, 300, 58, '#fff', INK, clamp(lt / .2));
  if (lt > 2.1) text(ctx, 'sweet...', 540, 440, 70, '#ffd23a', INK, 12);
  ctx.setTransform(1, 0, 0, 1, 0, 0); qCameo(ctx, t, (lt - .9) / .35, 'suspicious');  // Mr. Question reacts to the twist
} });
// I - loop line: the narrator and a jar of molasses
SHOTS.push({ start: 30.12, end: 33.82, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1.0], [3.6, 1.2]]) };
  applyCam(ctx, cam, .1); drawSky(ctx, '#3a2a3a', '#7a5a5a', -400, 1900);
  applyCam(ctx, cam, 1);
  rrect(ctx, -400, 1150, 1900, 60, 8); fillStroke(ctx, '#7a4a2a', 6);
  const up = lt > 1.7;
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 540, y: 1150, s: 480, face: { eyes: up ? 'wide' : 'normal', look: up ? [0, 0] : [.7, .4], mouth: up ? 'flat' : 'frown', browAng: .2 }, arms: { L: [.3, -.1], R: { ik: [.2, -.45] } } }));
  // jar
  rrect(ctx, 600, 880, 110, 140, 18); fillStroke(ctx, '#6a3416', 6); rrect(ctx, 595, 860, 120, 30, 8); fillStroke(ctx, '#c9a24a', 5);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'MOLASSES', 540, 330, 60, '#ffd23a', INK, clamp((lt - .5) / .2));
  darkVignette(ctx, .4);
} });
