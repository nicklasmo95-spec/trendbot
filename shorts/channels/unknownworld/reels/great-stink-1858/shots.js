// The Great Stink, London 1858 - seconds of the voiceover (words.json)
const MP = { cols: ['#2b2230', '#2b2230'], hat: 'captain', belt: false };   // lawmaker
const ENGINEER = { cols: ['#5a4630', '#5a4630'], hat: 'captain', belt: true };
const LONDONER = LOCAL(['#3fa35b', '#3fa35b']);
const nose = (side = 1) => ({ L: { ik: [-.02, -.74] }, R: [.3, -.1] });

function thames(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .08); drawSky(ctx, o.top || '#c9b98a', o.bot || '#efe2bc');
  if (o.sun) { applyCam(ctx, cam, .1); drawSun(ctx, 800, 240, 80, t, 1.2); }
  applyCam(ctx, cam, .35);
  clockTower(ctx, 860, 900, .9);
  drawBuilding(ctx, 520, 900, 520, 300, '#d8b97a', { roof: '#4a5a6a' });
  applyCam(ctx, cam, 1);
  // the river, then the stone embankment people stand on
  ctx.fillStyle = '#5f6a2c'; ctx.fillRect(-600, 900, 2300, 200); line(ctx, -600, 900, 1700, 900, 6);
  for (let i = 0; i < 10; i++) { const x = ((i * 230 + t * 40) % 2300) - 600; ellipse(ctx, x, 950 + (i % 3) * 45, 70, 10); ctx.fillStyle = 'rgba(90,70,20,.55)'; ctx.fill(); }
  ctx.fillStyle = '#9a968c'; ctx.fillRect(-600, 1100, 2300, 1600); line(ctx, -600, 1100, 1700, 1100, 6);
  for (let x = -600; x < 1700; x += 140) line(ctx, x, 1100, x, 1160, 4, 'rgba(60,60,60,.35)');
  stinkLines(ctx, 300, 1000, 260, t, o.stink ?? 1); stinkLines(ctx, 780, 1030, 260, t + 1, o.stink ?? 1);
}

const SHOTS = [];
// A - hook: 1858, the river stinks
SHOTS.push({ start: 0, end: 3.64, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 4);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.04 + lt * .04 };
  thames(ctx, t, cam);
  drawStick(ctx, C(LONDONER, { x: 540, y: 1220, s: 380, face: { eyes: 'squint', mouth: 'frown' }, arms: nose(), headTilt: -.1 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const punch = kf(lt, [[.45, 1], [.6, 1.12, backOut], [.85, 1]]);
  ctx.save(); ctx.translate(540, 290); ctx.scale(punch, punch); text(ctx, '1858', 0, 0, 200, '#fff', INK, 30); ctx.restore();
  tag(ctx, "LONDON'S RIVER", 540, 450, 60, '#9be36a', INK, 1);
} });
// B - Parliament nearly fled
SHOTS.push({ start: 3.64, end: 5.53, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: 1.0 };
  thames(ctx, t, cam);
  for (let i = 0; i < 4; i++) { const x = 300 + i * 170 - lt * 260 * (1 + i * .2);
    drawStick(ctx, C(MP, { x, y: 1150 + (i % 2) * 40, s: 300, flip: -1, legs: walkLegs(t + i, 16, .8), arms: i % 2 ? nose() : walkArms(t + i, 16), face: { eyes: 'squint', mouth: 'teeth' }, lean: .15 })); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, 'PARLIAMENT', 540, 300, 120, clamp(lt / .2), '#fff');
  tag(ctx, 'NEARLY FLED', 540, 430, 60, '#ff5a4a', '#fff', clamp((lt - .6) / .2));
} });
// C - toilets emptied straight into the Thames
SHOTS.push({ start: 5.53, end: 9.91, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: kf(lt, [[0, 300], [4.3, 760]]), y: 960, z: 1.05 };
  applyCam(ctx, cam, .08); drawSky(ctx, '#c9b98a', '#efe2bc');
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8a6a4a'; ctx.fillRect(-600, 1000, 2300, 1800);
  drawToilet(ctx, 120, 1000, 1.2);
  const flow = clamp((lt - 1.2) / 1.8);
  rrect(ctx, 150, 1050, 900, 70, 35); fillStroke(ctx, '#7a7f86', 6);
  ctx.save(); rrect(ctx, 150, 1050, 900, 70, 35); ctx.clip(); ctx.fillStyle = '#6a4a20'; ctx.fillRect(150, 1060, 900 * flow, 50); ctx.restore();
  ctx.fillStyle = '#5a6a2a'; ctx.fillRect(1050, 1000, 1000, 1800); line(ctx, 1050, 1000, 1050, 1800, 6);
  if (flow >= 1) { puff(ctx, 1080, 1090, 60, t, '#6a4a20', 3); stinkLines(ctx, 1250, 980, 260, t); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'STRAIGHT INTO THE THAMES', 540, 300, 54, '#fff', INK, clamp((lt - 2.4) / .2));
} });
// D - a heat wave: the sewage cooks in the sun
SHOTS.push({ start: 9.91, end: 13.66, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.0], [3.7, 1.1]]) };
  thames(ctx, t, cam, { sun: true, top: '#f2a05a', bot: '#fbe0a0', stink: 1 });
  bubbles(ctx, 540, 1090, 910, 900, t, 26, clamp((lt - 1.5) / .5));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  rrect(ctx, 120, 420, 60, 380, 30); fillStroke(ctx, '#fff', 6); circle(ctx, 150, 820, 50); fillStroke(ctx, '#e0392f', 6);
  rrect(ctx, 135, 800 - 360 * clamp(lt / 1.2), 30, 360 * clamp(lt / 1.2), 15); ctx.fillStyle = '#e0392f'; ctx.fill();
  tag(ctx, 'HEAT WAVE', 600, 300, 64, '#ff5a4a', '#fff', clamp((lt - .1) / .2));
  tag(ctx, 'COOKING', 600, 430, 56, '#ffd23a', INK, clamp((lt - 2.6) / .2));
} });
// E - newspapers: THE GREAT STINK
SHOTS.push({ start: 13.66, end: 15.97, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1 };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#3a2a2a'; ctx.fillRect(-600, -600, 2300, 3200);
  const k = clamp(lt / .3), sp = kf(lt, [[0, .4], [.3, 1, backOut]]);
  newspaper(ctx, 540, 760, 760 * sp, 980 * sp, lt > .95 ? 'THE GREAT STINK' : 'LONDON NEWS', -.04 + (1 - k) * .4);
} });
// F - curtains soaked in lime (reportedly)
SHOTS.push({ start: 15.97, end: 20.7, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [4.7, 1.1]]) };
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#6a3a2a'; ctx.fillRect(-600, -600, 2300, 3200); ctx.fillStyle = '#4a2a1e'; ctx.fillRect(-600, 1150, 2300, 1600);
  rrect(ctx, 260, 330, 560, 640, 10); fillStroke(ctx, '#c9d6e2', 8); stinkLines(ctx, 540, 900, 400, t, .8);
  const wet = clamp((lt - 2.6) / .8);
  for (const side of [-1, 1]) { ctx.beginPath(); const x0 = 540 + side * 300; ctx.moveTo(x0, 300);
    for (let k = 0; k <= 10; k++) ctx.lineTo(x0 - side * (120 + Math.sin(k + t * 2) * 12), 300 + k * 72); ctx.lineTo(x0, 1020); ctx.closePath(); fillStroke(ctx, mix('#b8312b', '#e8e2c8', wet * .6), 6); }
  drawStick(ctx, C(MP, { x: 300, y: 1260, s: 380, face: { eyes: 'squint', mouth: 'frown' }, arms: { L: { ik: [-.25, -.7] }, R: [.3, -.1] } }));
  // bucket of lime
  ctx.beginPath(); ctx.moveTo(700, 1110); ctx.lineTo(860, 1110); ctx.lineTo(840, 1250); ctx.lineTo(720, 1250); ctx.closePath(); fillStroke(ctx, '#8a8f96', 6); ellipse(ctx, 780, 1110, 80, 16); fillStroke(ctx, '#f4f4f0', 5);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'REPORTEDLY', 540, 230, 52, '#fff', INK, clamp((lt - .55) / .2));
  tag(ctx, 'LIME-SOAKED CURTAINS', 540, 1120, 50, '#ffd23a', INK, clamp((lt - 2.7) / .2));
} });
// G - didn't work: a sewer law in 18 days
SHOTS.push({ start: 20.7, end: 24.63, tr: 'whip', draw(ctx, lt, t) {
  const sh = lt < .6 ? shake(t, 8, 3) : [0, 0];
  const cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1 };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#d8c8a0'; ctx.fillRect(-600, -600, 2300, 3200);
  if (lt < 1.0) { stinkLines(ctx, 540, 1100, 600, t, 1); tag(ctx, "DIDN'T WORK", 540, 380, 70, '#ff5a4a', '#fff', 1); }
  else {
    ctx.save(); ctx.translate(540, 760); ctx.rotate(-.03); rrect(ctx, -300, -380, 600, 760, 10); fillStroke(ctx, '#f4ecd6', 7);
    text(ctx, 'SEWER ACT', 0, -280, 70, INK, null, 0, 'Lora', 700); for (let i = 0; i < 8; i++) line(ctx, -230, -170 + i * 50, 230 - (i % 3) * 60, -170 + i * 50, 8, 'rgba(60,60,60,.35)');
    const st = clamp((lt - 2.55) / .2);
    if (st > 0) { ctx.save(); ctx.translate(120, 230); ctx.rotate(-.25); ctx.scale(2 - st, 2 - st); ctx.globalAlpha = st; rrect(ctx, -170, -70, 340, 140, 14); ctx.lineWidth = 12; ctx.strokeStyle = '#d8312b'; ctx.stroke(); text(ctx, 'PASSED', 0, 4, 64, '#d8312b'); ctx.restore(); }
    ctx.restore();
    const d = Math.min(18, Math.max(1, Math.round(18 * clamp((lt - 1.0) / 1.6))));
    ctx.setTransform(1, 0, 0, 1, 0, 0); bigNumber(ctx, d + ' DAYS', 540, 260, 130, 1, '#fff');
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0); qCameo(ctx, t, (lt - .9) / .35, 'wow');  // Mr. Question reacts to the twist
} });
// H - Bazalgette's sewers, still used today
SHOTS.push({ start: 24.63, end: 29.72, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.25], [1.5, 1.0], [5.1, 1.05]]) };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#7a4a3a'; ctx.fillRect(-600, -600, 2300, 3200);
  for (let y = -600; y < 2600; y += 46) for (let x = -600 + ((y / 46) % 2) * 45; x < 1700; x += 90) { rrect(ctx, x, y, 86, 42, 4); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(40,20,10,.35)'; ctx.stroke(); }
  // tunnel
  ellipse(ctx, 540, 760, 400, 400); fillStroke(ctx, '#2a1a16', 10);
  ctx.save(); ellipse(ctx, 540, 760, 400, 400); ctx.clip(); ctx.fillStyle = '#4a5a2a'; ctx.fillRect(100, 940, 900, 300);
  for (let i = 0; i < 6; i++) { const x = 160 + ((t * 120 + i * 140) % 800); ellipse(ctx, x, 990, 40, 8); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill(); } ctx.restore();
  drawStick(ctx, C(ENGINEER, { x: 540, y: 1180, s: 360, face: { eyes: 'smug', mouth: 'smile' }, arms: { L: [.3, -.1], R: [2.2, .2] } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'JOSEPH BAZALGETTE', 540, 260, 56, '#fff', INK, clamp((lt - .6) / .2));
  tag(ctx, 'STILL IN USE TODAY', 540, 1150, 50, '#3fa35b', '#fff', clamp((lt - 3.5) / .2));
} });
// I - loop line: nothing changed until...
SHOTS.push({ start: 29.72, end: 32.81, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3, 1.18]]) };
  thames(ctx, t, cam, { stink: .7 });
  const up = lt > 1.2;
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 540, y: 1220, s: 440, face: { eyes: up ? 'happy' : 'squint', mouth: up ? 'grin' : 'frown' }, arms: nose(), headTilt: up ? .06 : 0 }));
  darkVignette(ctx, .3);
} });
