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
// A - hook: 188 glowing lights, on frame 1
SHOTS.push({ start: 0, end: 3.38, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 880 + hh[1], z: 1.04 + lt * .05 };
  valley(ctx, t, cam);
  applyCam(ctx, cam, .5);
  const R = rng(4);
  for (let i = 0; i < 18; i++) { const x = 120 + R() * 840, y = 520 + R() * 380; glowOrb(ctx, x + Math.sin(t * .8 + i) * 15, y + Math.sin(t * 1.2 + i) * 10, 8 + R() * 14, (i < 6 ? 1 : clamp(lt * 6 - (i - 6) * .25)), i % 3 ? '255,240,180' : '255,200,140'); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const punch = kf(lt, [[0, 1], [.1, 1.1, backOut], [.4, 1]]);
  ctx.save(); ctx.translate(540, 270); ctx.scale(punch, punch); text(ctx, '188', 0, 0, 200, '#fff6c4', INK, 30); ctx.restore();
  tag(ctx, 'SIGHTINGS', 540, 430, 66, '#ffd23a', INK, 1);
} });
// A2 - one Norwegian valley
SHOTS.push({ start: 3.38, end: 4.61, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: 1.2 - lt * .12 };
  valley(ctx, t, cam);
  applyCam(ctx, cam, .5); glowOrb(ctx, 400, 640 + Math.sin(t * 2) * 12, 24, 1); glowOrb(ctx, 700, 590, 18, .9, '255,200,140');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, 'ONE VALLEY', 540, 280, 120, clamp(lt / .15), '#fff');
  tag(ctx, 'NORWAY', 540, 420, 60, '#ffd23a', INK, clamp((lt - .1) / .2));
} });
// B - in just five weeks
SHOTS.push({ start: 4.61, end: 6.01, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1 + lt * .04 };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#1a2240'; ctx.fillRect(-600, -600, 2300, 3200);
  for (let i = 0; i < 5; i++) { const k = clamp((lt - .1 - i * .12) / .15); const x = 180 + i * 180;
    rrect(ctx, x - 70, 640, 140, 160, 14); fillStroke(ctx, '#fdf6e3', 6); text(ctx, 'WK ' + (i + 1), x, 690, 34, INK);
    if (k > 0) glowOrb(ctx, x, 750, 22 * backOut(k), 1); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, '5 WEEKS', 540, 300, 140, clamp(lt / .15), '#ffd23a');
} });
// C - Hessdalen: the lights hang in the air, then shoot away
SHOTS.push({ start: 6.01, end: 10.98, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: kf(lt, [[0, 760], [1.1, 900]]), z: kf(lt, [[0, 1.0], [3.9, 1.12], [4.0, 1.0]]) };
  valley(ctx, t, cam);
  applyCam(ctx, cam, .5);
  const go = clamp((lt - 3.93) / .3);
  const ox = 540 + go * 900, oy = 640 - go * 500;
  if (go > 0) { ctx.save(); ctx.globalAlpha = .6; line(ctx, 540, 640, ox, oy, 30 * (1 - go * .5), 'rgba(255,240,180,.5)'); ctx.restore(); }
  glowOrb(ctx, ox, oy + (go ? 0 : Math.sin(t * 1.5) * 12), 30, 1 - go * .3);
  drawStick(ctx, C(LOCAL(['#2a3f8f', '#2a3f8f']), { x: 300, y: 1180, s: 300, face: { eyes: go > 0 ? 'wide' : 'normal', look: go > 0 ? [1, -1] : [.6, -.8], mouth: go > 0 ? 'o' : 'flat' } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'HESSDALEN', 540, 300, 66, '#ffd23a', INK, clamp((lt - 1.07) / .2));
  tag(ctx, 'HOVERS...', 540, 430, 52, '#fff', INK, clamp((lt - 2.63) / .2) * (1 - go));
  if (go > 0) tag(ctx, 'ZOOM', 540, 430, 64, '#ff5a4a', '#fff', go);
} });
// D - scientists counted them in 1984; some showed up on radar
SHOTS.push({ start: 10.98, end: 15.48, tr: 'cut', draw(ctx, lt, t) {
  if (lt < 1.4) {
    const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.1], [1.4, 1.0]]) };
    valley(ctx, t, cam);
    line(ctx, 700, 1180, 760, 960, 8); line(ctx, 820, 1180, 760, 960, 8); line(ctx, 760, 1180, 760, 960, 8);
    rrect(ctx, 700, 900, 140, 80, 10); fillStroke(ctx, '#3b4250', 6); circle(ctx, 850, 940, 28); fillStroke(ctx, '#9fd3e6', 6);
    drawStick(ctx, C(SCIENTIST, { x: 420, y: 1200, s: 360, face: { eyes: 'normal', look: [.6, -.7], mouth: 'smile' }, arms: { L: { ik: [-.1, -.42] }, R: { ik: [.15, -.45] } } }));
    rrect(ctx, 390, 980, 130, 100, 8); fillStroke(ctx, '#f1e3c4', 5);
    applyCam(ctx, cam, .5); for (let i = 0; i < 3; i++) glowOrb(ctx, 300 + i * 260 + Math.sin(t + i) * 20, 600 + Math.sin(t * 1.4 + i) * 20, 14, .8);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    tag(ctx, 'CAMERAS', 540, 300, 70, '#ffd23a', INK, clamp((lt - .7) / .2));
  } else {
    const cam = { x: 540, y: 960, z: 1.0 + (lt - 1.4) * .04 };
    applyCam(ctx, cam, 1); ctx.fillStyle = '#1a2230'; ctx.fillRect(-600, -600, 2300, 3200);
    radarScreen(ctx, 540, 760, 340, t, lt > 3.45 ? [[.35, -.3, 1], [-.4, .2, .8], [.1, .45, .6]] : []);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    bigNumber(ctx, '1984', 540, 250, 110, clamp((lt - 1.45) / .15), '#fff');
    tag(ctx, lt > 3.45 ? 'CAUGHT SOME' : 'RADAR', 540, 390, 64, '#9be36a', INK, clamp((lt - 1.45) / .2));
  }
} });
// E - locals have reported them for more than 40 years
SHOTS.push({ start: 15.48, end: 18.51, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: 1.12 - lt * .05 };
  valley(ctx, t, cam);
  drawHut(ctx, 800, 1120, .8, 1);
  drawStick(ctx, C(LOCAL(['#8f2a2a', '#8f2a2a']), { x: 330, y: 1200, s: 330, face: { eyes: 'wide', look: [.4, -.9], mouth: 'o' }, arms: { L: [.3, -.1], R: [2.3, .2] } }));
  drawStick(ctx, C(LOCAL(['#2a6f4f', '#2a6f4f']), { x: 560, y: 1210, s: 280, flip: -1, face: { eyes: 'normal', look: [-.3, -.9], mouth: 'flat' } }));
  applyCam(ctx, cam, .5); glowOrb(ctx, 560 + Math.sin(t) * 30, 620, 26, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'LOCALS', 540, 420, 56, '#fff', INK, clamp((lt - .1) / .2));
  const n = Math.round(40 * easeOut(clamp((lt - 1.77) / .5)));
  if (lt > 1.72) bigNumber(ctx, n + '+ YEARS', 540, 280, 130, 1, '#ffd23a');
} });
// F - since 1998 a robot station watches around the clock
SHOTS.push({ start: 18.51, end: 23.24, tr: 'whip', draw(ctx, lt, t) {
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
  tag(ctx, 'AROUND THE CLOCK', 540, 410, 54, '#ffd23a', INK, clamp((lt - 3.56) / .2));
} });
// G - theories: burning dust, radon, a rock battery
SHOTS.push({ start: 23.24, end: 28.63, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: 1.0 };
  valley(ctx, t, cam);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(10,14,40,.55)'; ctx.fillRect(0, 0, W, H);
  const cards = [[.92, 'BURNING DUST', '#ff8a1f'], [1.85, 'RADON', '#9be36a'], [2.68, 'ROCK BATTERY', '#ffd23a']];
  cards.forEach(([at, s, col], i) => { const k = clamp((lt - at) / .25); if (k <= 0) return;
    ctx.save(); ctx.translate(540, 380 + i * 230); ctx.scale(backOut(k), backOut(k)); ctx.rotate(i % 2 ? .03 : -.03);
    rrect(ctx, -380, -85, 760, 170, 20); fillStroke(ctx, '#fdf6e3', 7); text(ctx, s + '?', 40, 4, 60, INK);
    circle(ctx, -310, 0, 34); fillStroke(ctx, col, 5); ctx.restore(); });
  if (lt > 3.8) { const k = clamp((lt - 3.8) / .3); ctx.save(); ctx.globalAlpha = k; text(ctx, 'NONE PROVEN', 540, 1110, 64, '#ff5a4a', '#fff', 12); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); qCameo(ctx, t, (lt - .9) / .35, 'suspicious');  // Mr. Question reacts to the twist
} });
// H - loop line: I'd camp there for a week, nobody can explain why
SHOTS.push({ start: 28.63, end: 32.3, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.67, 1.18]]) };
  valley(ctx, t, cam);
  // tent
  ctx.beginPath(); ctx.moveTo(620, 1180); ctx.lineTo(800, 920); ctx.lineTo(980, 1180); ctx.closePath(); fillStroke(ctx, '#e0a23a', 6); ctx.beginPath(); ctx.moveTo(760, 1180); ctx.lineTo(800, 1000); ctx.lineTo(840, 1180); ctx.closePath(); fillStroke(ctx, '#7a4a2a', 5);
  drawLantern(ctx, 560, 1170, .7, 1, t);
  const orb = clamp((lt - 1.4) / .5), turn = lt > 1.9;
  applyCam(ctx, cam, .5); glowOrb(ctx, 260, 600, 26, orb); applyCam(ctx, cam, 1);
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 400, y: 1200, s: 420, flip: turn ? -1 : 1, face: { eyes: turn ? 'wide' : 'happy', look: turn ? [0, -.6] : [0, 0], mouth: turn ? 'o' : 'smile' }, arms: { L: [.3, -.1], R: turn ? [2.4, .3] : [.9, -2.2] } }));
  darkVignette(ctx, .4);
} });
