// Tanganyika laughter epidemic, 1962 - seconds of the voiceover (words.json)
const PUPIL = LOCAL(['#2f8fd6', '#2f8fd6']);
const PUPIL2 = LOCAL(['#3fa35b', '#3fa35b']);
const DOC = LOCAL(['#f4f4f2', '#f4f4f2']);
const laughArms = (t, i = 0) => ({ L: [.9 + Math.sin(t * 14 + i) * .15, -2.0], R: [.9 - Math.sin(t * 14 + i) * .15, -2.0] });
const laughFace = { eyes: 'happy', mouth: 'grin' };

function schoolYard(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .08); drawSky(ctx, '#4aaeea', '#e6f4ea');
  applyCam(ctx, cam, .1); drawSun(ctx, 860, 230, 60, t, .7);
  applyCam(ctx, cam, .3); drawHills(ctx, 820, ['#5aa36a', '#4c955c'], 4, 110);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#c99a5a'; ctx.fillRect(-600, 1050, 2300, 1700); line(ctx, -600, 1050, 1700, 1050, 6);
  pineTree(ctx, 980, 1050, 1.1, '#3f8a4a');
}

const SHOTS = [];
// A - hook: 1962, a laughing fit, on frame 1
SHOTS.push({ start: 0, end: 2.54, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 4);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.05 + lt * .05 };
  schoolYard(ctx, t, cam);
  drawStick(ctx, C(PUPIL, { x: 540, y: 1220, s: 520, arms: laughArms(t), face: laughFace, bob: Math.sin(t * 20) * .01, lean: Math.sin(t * 6) * .05 }));
  laughText(ctx, 250, 640, 70, t, 1, 1); laughText(ctx, 830, 700, 60, t, 1, 2);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const punch = kf(lt, [[.45, 1], [.6, 1.12, backOut], [.85, 1]]);
  ctx.save(); ctx.translate(540, 280); ctx.scale(punch, punch); text(ctx, '1962', 0, 0, 190, '#fff', INK, 30); ctx.restore();
  tag(ctx, 'A LAUGHING FIT', 540, 430, 58, '#ffd23a', INK, 1);
} });
// B - closed 14 schools
SHOTS.push({ start: 2.54, end: 4.54, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1 };
  applyCam(ctx, cam, 1); drawSky(ctx, '#f2c27a', '#fbe9c4', -400, 1900);
  for (let i = 0; i < 14; i++) { const k = clamp((lt - .1 - i * .05) / .2); if (k <= 0) continue;
    const x = 170 + (i % 4) * 250, y = 600 + Math.floor(i / 4) * 200; schoolHouse(ctx, x, y, .4 * backOut(k), '');
    cross(ctx, x, y - 50, 80, clamp((lt - .9 - i * .03) / .2)); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, '14 SCHOOLS', 540, 280, 120, clamp(lt / .15), '#ff5a4a');
} });
// C - three girls at a boarding school in Kashasha, today's Tanzania
SHOTS.push({ start: 4.54, end: 9.79, tr: 'whip', draw(ctx, lt, t) {
  if (lt < 3.7) {
    const cam = { x: 540, y: 920, z: kf(lt, [[0, 1.0], [3.7, 1.1]]) };
    schoolYard(ctx, t, cam);
    schoolHouse(ctx, 540, 1050, 1.2, 'SCHOOL');
    [[360, 0], [540, 1], [720, 2]].forEach(([x, i]) => { const k = clamp((lt - .4 - i * .15) / .2); if (k > 0) drawStick(ctx, C(i % 2 ? PUPIL2 : PUPIL, { x, y: 1240, s: 300 * backOut(k), arms: laughArms(t, i), face: laughFace })); });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    bigNumber(ctx, '3 GIRLS', 540, 280, 120, clamp((lt - .5) / .2), '#fff');
    tag(ctx, 'KASHASHA', 540, 410, 60, '#ffd23a', INK, clamp((lt - 2.6) / .2));
  } else {
    const cam = { x: 540, y: 860, z: kf(lt, [[3.7, 1.0], [5.3, 1.15]]) };
    applyCam(ctx, cam, .2); drawSky(ctx, '#f4d58a', '#e8a95a', -400, 1900);
    applyCam(ctx, cam, 1);
    mapCard(ctx, 540, 780, 760, 860, clamp((lt - 3.75) / .3), t, { rot: .03, pin: [.76, .6], hl: [.76, .6] });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    tag(ctx, 'TANZANIA', 540, 290, 64, '#fff', INK, clamp((lt - 3.9) / .2));
  }
} });
// D - 95 of the 159 pupils, laughing and crying for hours
SHOTS.push({ start: 9.79, end: 14.74, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [4.9, 1.08]]) };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#e8d3a8'; ctx.fillRect(-600, -600, 2300, 3200);
  rrect(ctx, 140, 380, 800, 300, 12); fillStroke(ctx, '#2f5a3c', 8);
  const cry = lt > 3.3;
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const idx = r * 6 + i, on = idx < 11;
    const x = 130 + i * 165 + (r % 2) * 40, y = 870 + r * 120;
    drawStick(ctx, C(idx % 2 ? PUPIL2 : PUPIL, { x, y, s: 190, arms: on ? laughArms(t, idx) : { L: [.3, -.1], R: [.3, -.1] },
      face: on ? (cry && idx % 2 ? { eyes: 'squint', mouth: 'frown' } : laughFace) : { eyes: 'wide', mouth: 'o' } }));
    if (on && cry && idx % 2) sweat(ctx, x + 22, y - 170, 18, 1); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = Math.round(95 * ease(clamp((lt - .25) / 1.0)));
  text(ctx, `${n} OF 159`, 540, 520, 110, '#fff', INK, 0, 'Poppins', 700);
  tag(ctx, cry ? 'LAUGHING + CRYING' : 'LAUGHING', 540, 250, 56, '#ffd23a', INK, clamp((lt - 2.4) / .2));
} });
// E - the school closed; the girls went home and the laughter went with them
SHOTS.push({ start: 14.74, end: 18.82, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: kf(lt, [[0, 440], [4, 700]]), y: 920, z: 1.05 };
  schoolYard(ctx, t, cam);
  schoolHouse(ctx, 260, 1050, 1.0, 'SCHOOL');
  const sign = clamp((lt - .35) / .2);
  if (sign > 0) { ctx.save(); ctx.translate(260, 960); ctx.rotate(-.08); ctx.scale(sign, sign); rrect(ctx, -120, -40, 240, 80, 10); fillStroke(ctx, '#e0392f', 6); text(ctx, 'CLOSED', 0, 3, 46, '#fff'); ctx.restore(); }
  for (let i = 0; i < 3; i++) { const x = 480 + lt * 150 + i * 150; drawStick(ctx, C(i % 2 ? PUPIL2 : PUPIL, { x, y: 1200 + i * 20, s: 260, legs: walkLegs(t + i, 9), arms: walkArms(t + i, 9), face: laughFace }));
    if (lt > 2.5) laughText(ctx, x, 880, 40, t, clamp((lt - 2.5) / .3), i + 3); }
} });
// F - village to village, about 1,000 people
SHOTS.push({ start: 18.82, end: 23.04, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.15], [4.2, .95]]) };
  schoolYard(ctx, t, cam);
  const huts = [[150, 1000], [400, 1060], [660, 1010], [900, 1070], [260, 1180], [560, 1220], [820, 1200]];
  huts.forEach(([x, y], i) => { drawHut(ctx, x, y, .55, 0); laughText(ctx, x, y - 230, 38, t, clamp((lt - .3 - i * .3) / .2), i + 10); });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = Math.round(1000 * ease(clamp((lt - 1.9) / 1.0)));
  if (lt > 1.8) bigNumber(ctx, '~' + n.toLocaleString('en-US'), 540, 300, 150, 1, '#ffd23a');
  tag(ctx, 'PEOPLE', 540, 450, 56, '#fff', INK, clamp((lt - 2.5) / .2));
} });
// G - tests found no virus and no poison
SHOTS.push({ start: 23.04, end: 25.61, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1 + lt * .04 };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#dfe8ee'; ctx.fillRect(-600, -600, 2300, 3200);
  rrect(ctx, -100, 1050, 1300, 60, 8); fillStroke(ctx, '#9a6a4a', 6);
  for (let i = 0; i < 4; i++) { rrect(ctx, 220 + i * 120, 820, 60, 230, 30); fillStroke(ctx, ['#9be36a', '#ffd23a', '#9fd3e6', '#ff8a8a'][i], 6); }
  // microscope
  ctx.save(); ctx.translate(820, 1050); rrect(ctx, -90, -20, 180, 20, 6); fillStroke(ctx, '#3b4250', 5); line(ctx, -40, -20, -40, -220, 22, '#3b4250'); ctx.rotate(-.4); rrect(ctx, -30, -330, 60, 170, 14); fillStroke(ctx, '#5b6b7a', 5); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const a = clamp((lt - .65) / .2), b = clamp((lt - 1.55) / .2);
  if (a > 0) { tag(ctx, 'VIRUS', 330, 360, 64, '#fff', INK, a); cross(ctx, 330, 360, 70, clamp((lt - .85) / .2)); }
  if (b > 0) { tag(ctx, 'POISON', 760, 360, 64, '#fff', INK, b); cross(ctx, 760, 360, 70, clamp((lt - 1.75) / .2)); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); qCameo(ctx, t, (lt - .9) / .35, 'suspicious');  // Mr. Question reacts to the twist
} });
// H - mass hysteria, set off by stress
SHOTS.push({ start: 25.61, end: 29.69, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [4, 1.1]]) };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#dfe8ee'; ctx.fillRect(-600, -600, 2300, 3200);
  drawStick(ctx, C(DOC, { x: 360, y: 1220, s: 420, face: { eyes: 'normal', mouth: 'flat', look: [1, 0] }, arms: { L: [.3, -.1], R: [1.8, .1] } }));
  rrect(ctx, 150, 920, 120, 160, 10); fillStroke(ctx, '#c9a24a', 5);
  // stressed pupil with a storm cloud
  const st = clamp((lt - 2.9) / .3);
  drawStick(ctx, C(PUPIL, { x: 760, y: 1220, s: 380, flip: -1, face: st > 0 ? { eyes: 'squint', mouth: 'teeth' } : laughFace }));
  if (st > 0) { ctx.save(); ctx.globalAlpha = st; puff(ctx, 760, 620, 110, t, '#6a7080', 7); line(ctx, 740, 680, 710, 780, 10, '#ffd23a'); ctx.restore(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'MASS HYSTERIA', 540, 280, 66, '#ff5a4a', '#fff', clamp((lt - 1.1) / .2));
  tag(ctx, 'STRESS', 540, 410, 56, '#ffd23a', INK, clamp((lt - 2.95) / .2));
} });
// I - loop line: I laughed at this story, until I learned that
SHOTS.push({ start: 29.69, end: 32.98, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.3, 1.2]]) };
  schoolYard(ctx, t, cam);
  const serious = lt > 1.45;
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 540, y: 1220, s: 460, arms: serious ? { L: [.3, -.1], R: [.3, -.1] } : laughArms(t), face: serious ? { eyes: 'wide', mouth: 'flat', browAng: .2 } : laughFace }));
  if (!serious) laughText(ctx, 780, 640, 60, t, 1, 21);
  darkVignette(ctx, serious ? .45 : .2);
} });
