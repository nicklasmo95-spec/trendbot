// Hessdalen lights, Norway - seconds of the voiceover (words.json)
const SCIENTIST = LOCAL(['#f4f4f2', '#f4f4f2']);

function valley(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .08); nightSky(ctx, '#0b1030', '#2a3466', 7, 90);
  applyCam(ctx, cam, .3); snowMountains(ctx, 900, t);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#e8eef8'; ctx.fillRect(-600, 1000, 2300, 1700); line(ctx, -600, 1000, 1700, 1000, 6);
  [[-60, 1010, .9], [90, 1040, 1.1], [950, 1020, 1], [1100, 1050, 1.2], [260, 990, .7], [800, 995, .7]].forEach(([x, y, s]) => pineTree(ctx, x, y, s));
}

const SHOTS = [];
// A - hook: glowing lights over a Norwegian valley, on frame 1
SHOTS.push({ start: 0, end: 3.24, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 880 + hh[1], z: 1.04 + lt * .05 };
  valley(ctx, t, cam);
  applyCam(ctx, cam, .5);
  glowOrb(ctx, 380 + Math.sin(t * .7) * 30, 620 + Math.sin(t * 1.1) * 20, 26, 1);
  glowOrb(ctx, 720 + Math.sin(t * .9 + 1) * 25, 560 + Math.sin(t * 1.3) * 18, 18, .9, '255,200,140');
  glowOrb(ctx, 560, 760 + Math.sin(t) * 10, 12, .7, '200,230,255');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  text(ctx, 'GLOWING LIGHTS', 540, 300, 96, '#fff6c4', INK, 18);
  tag(ctx, 'NORWAY', 540, 440, 62, '#ffd23a', INK, 1);
} });
// B - for over 40 years
SHOTS.push({ start: 3.24, end: 4.91, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: 1.15 - lt * .08 };
  valley(ctx, t, cam);
  applyCam(ctx, cam, .5); glowOrb(ctx, 540, 640 + Math.sin(t * 2) * 15, 30, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = Math.round(40 * easeOut(clamp(lt / .7)));
  bigNumber(ctx, n + '+ YEARS', 540, 320, 150, clamp(lt / .15), '#fff');
} });
// C - Hessdalen: the lights hang in the air, then shoot away
SHOTS.push({ start: 4.91, end: 9.85, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: kf(lt, [[0, 760], [1.3, 900]]), z: kf(lt, [[0, 1.0], [3.9, 1.12], [4.0, 1.0]]) };
  valley(ctx, t, cam);
  applyCam(ctx, cam, .5);
  const go = clamp((lt - 3.92) / .3);
  const ox = 540 + go * 900, oy = 640 - go * 500;
  if (go > 0) { ctx.save(); ctx.globalAlpha = .6; line(ctx, 540, 640, ox, oy, 30 * (1 - go * .5), 'rgba(255,240,180,.5)'); ctx.restore(); }
  glowOrb(ctx, ox, oy + (go ? 0 : Math.sin(t * 1.5) * 12), 30, 1 - go * .3);
  drawStick(ctx, C(LOCAL(['#2a3f8f', '#2a3f8f']), { x: 300, y: 1180, s: 300, face: { eyes: go > 0 ? 'wide' : 'normal', look: go > 0 ? [1, -1] : [.6, -.8], mouth: go > 0 ? 'o' : 'flat' } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'HESSDALEN', 540, 300, 66, '#ffd23a', INK, clamp((lt - 1.15) / .2));
  tag(ctx, 'HOVERS...', 540, 430, 52, '#fff', INK, clamp((lt - 2.75) / .2) * (1 - go));
  if (go > 0) tag(ctx, 'ZOOM', 540, 430, 64, '#ff5a4a', '#fff', go);
} });
// D - 1984: 188 sightings in five weeks
SHOTS.push({ start: 9.85, end: 15.66, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.1], [5.8, 1.0]]) };
  valley(ctx, t, cam);
  // tripod camera + scientist
  line(ctx, 700, 1180, 760, 960, 8); line(ctx, 820, 1180, 760, 960, 8); line(ctx, 760, 1180, 760, 960, 8);
  rrect(ctx, 700, 900, 140, 80, 10); fillStroke(ctx, '#3b4250', 6); circle(ctx, 850, 940, 28); fillStroke(ctx, '#9fd3e6', 6);
  drawStick(ctx, C(SCIENTIST, { x: 420, y: 1200, s: 360, face: { eyes: 'normal', look: [.6, -.7], mouth: 'smile' }, arms: { L: { ik: [-.1, -.42] }, R: { ik: [.15, -.45] } } }));
  rrect(ctx, 390, 980, 130, 100, 8); fillStroke(ctx, '#f1e3c4', 5);
  applyCam(ctx, cam, .5); for (let i = 0; i < 3; i++) glowOrb(ctx, 300 + i * 260 + Math.sin(t + i) * 20, 600 + Math.sin(t * 1.4 + i) * 20, 14, .8);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, '1984', 540, 230, 110, clamp((lt - .3) / .2), '#fff');
  const n = Math.round(188 * ease(clamp((lt - 2.4) / 1.4)));
  if (lt > 2.3) bigNumber(ctx, n + ' SIGHTINGS', 540, 380, 96, 1, '#ffd23a');
  tag(ctx, 'IN 5 WEEKS', 540, 500, 56, '#fff', INK, clamp((lt - 4.6) / .2));
} });
// E - some showed up on radar
SHOTS.push({ start: 15.66, end: 17.95, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1.0 + lt * .04 };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#1a2230'; ctx.fillRect(-600, -600, 2300, 3200);
  radarScreen(ctx, 540, 760, 340, t, lt > .75 ? [[.35, -.3, 1], [-.4, .2, .8], [.1, .45, .6]] : []);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'ON RADAR', 540, 270, 70, '#9be36a', INK, clamp((lt - .8) / .2));
} });
// F - since 1998 a robot station watches around the clock
SHOTS.push({ start: 17.95, end: 22.5, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.0], [4.5, 1.1]]) };
  valley(ctx, t, cam);
  // station hut
  rrect(ctx, 330, 900, 420, 260, 12); fillStroke(ctx, '#c9302c', 7); rrect(ctx, 400, 960, 100, 80, 8); fillStroke(ctx, '#ffd27a', 5);
  ctx.beginPath(); ctx.moveTo(310, 900); ctx.lineTo(540, 800); ctx.lineTo(770, 900); ctx.closePath(); fillStroke(ctx, '#4a3a3a', 6);
  line(ctx, 680, 800, 680, 560, 8); circle(ctx, 680, 545, 20); fillStroke(ctx, '#e0392f', 5);
  const sweep = Math.sin(t * 1.5) * .6; ctx.save(); ctx.translate(600, 860); ctx.rotate(sweep); rrect(ctx, -20, -40, 120, 60, 10); fillStroke(ctx, '#3b4250', 5); circle(ctx, 105, -10, 18); fillStroke(ctx, '#9fd3e6', 4); ctx.restore();
  ctx.save(); ctx.globalAlpha = .25; ctx.translate(705, 850); ctx.rotate(sweep - .4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(600, -200); ctx.lineTo(600, 150); ctx.closePath(); ctx.fillStyle = '#fff6c4'; ctx.fill(); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, 'SINCE 1998', 540, 280, 110, clamp((lt - .6) / .2), '#fff');
  tag(ctx, 'AROUND THE CLOCK', 540, 410, 54, '#ffd23a', INK, clamp((lt - 3.3) / .2));
} });
// G - theories: burning dust, radon, a rock battery
SHOTS.push({ start: 22.5, end: 27.57, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: 1.0 };
  valley(ctx, t, cam);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(10,14,40,.55)'; ctx.fillRect(0, 0, W, H);
  const cards = [[.95, 'BURNING DUST', '#ff8a1f'], [1.95, 'RADON', '#9be36a'], [2.76, 'ROCK BATTERY', '#ffd23a']];
  cards.forEach(([at, s, col], i) => { const k = clamp((lt - at) / .25); if (k <= 0) return;
    ctx.save(); ctx.translate(540, 380 + i * 230); ctx.scale(backOut(k), backOut(k)); ctx.rotate(i % 2 ? .03 : -.03);
    rrect(ctx, -380, -85, 760, 170, 20); fillStroke(ctx, '#fdf6e3', 7); text(ctx, s + '?', 40, 4, 60, INK);
    circle(ctx, -310, 0, 34); fillStroke(ctx, col, 5); ctx.restore(); });
  if (lt > 3.6) { const k = clamp((lt - 3.6) / .3); ctx.save(); ctx.globalAlpha = k; text(ctx, 'NONE PROVEN', 540, 1110, 64, '#ff5a4a', '#fff', 12); ctx.restore(); }
} });
// H - loop line: I'd camp there for a week, nobody can explain why
SHOTS.push({ start: 27.57, end: 31.58, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [4, 1.18]]) };
  valley(ctx, t, cam);
  // tent
  ctx.beginPath(); ctx.moveTo(620, 1180); ctx.lineTo(800, 920); ctx.lineTo(980, 1180); ctx.closePath(); fillStroke(ctx, '#e0a23a', 6); ctx.beginPath(); ctx.moveTo(760, 1180); ctx.lineTo(800, 1000); ctx.lineTo(840, 1180); ctx.closePath(); fillStroke(ctx, '#7a4a2a', 5);
  drawLantern(ctx, 560, 1170, .7, 1, t);
  const orb = clamp((lt - 2.2) / .5), turn = lt > 2.7;
  applyCam(ctx, cam, .5); glowOrb(ctx, 260, 600, 26, orb); applyCam(ctx, cam, 1);
  drawStick(ctx, C(NARRATOR, { x: 400, y: 1200, s: 420, flip: turn ? -1 : 1, face: { eyes: turn ? 'wide' : 'happy', look: turn ? [0, -.6] : [0, 0], mouth: turn ? 'o' : 'smile' }, arms: { L: [.3, -.1], R: turn ? [2.4, .3] : [.9, -2.2] } }));
  darkVignette(ctx, .4);
} });
