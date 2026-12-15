// 1904 Olympic marathon - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at the strychnine.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const HICKS = LOCAL(['#f2f2ee', '#3a5a9a']), LORZ = LOCAL(['#f2f2ee', '#c94a3a']), CUBAN = LOCAL(['#f2f2ee', '#2f8f5a'], { hat: 'none' }), TRAINER = LOCAL(['#3a3a44', '#3a3a44'], { hat: 'fedora', hatCol: '#2a2a30' });
function dustyRoad(ctx, cam, t, hot = 1) {
  applyCam(ctx, cam, .05); drawSky(ctx, mix('#7fc0ea', '#f0b060', hot * .5), '#fbe3b0'); applyCam(ctx, cam, .1); drawSun(ctx, 860, 220, 70, t, 1);
  applyCam(ctx, cam, .3); drawHills(ctx, 900, ['#c9a86a', '#b8945a'], 5, 80);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#d8b47a'; ctx.fillRect(-800, 1000, 2700, 1500);
  for (let i = 0; i < 10; i++) { const x = ((i * 260 - t * 120) % 2600) - 600; circle(ctx, x, 1180 + (i % 3) * 40, 60); ctx.fillStyle = 'rgba(240,215,170,.5)'; ctx.fill(); }
}
function poisonBottle(ctx, x, y, s, label = 'RAT POISON') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -60, -200, 120, 200, 22); fillStroke(ctx, '#3f7a4a', 6); rrect(ctx, -22, -250, 44, 55, 8); fillStroke(ctx, '#3f7a4a', 6); rrect(ctx, -28, -275, 56, 28, 6); fillStroke(ctx, '#6a4a30', 5);
  rrect(ctx, -52, -150, 104, 110, 8); fillStroke(ctx, '#f1ead8', 4); circle(ctx, 0, -118, 16); ctx.fillStyle = INK; ctx.fill(); line(ctx, -22, -90, 22, -76, 6); line(ctx, -22, -76, 22, -90, 6);
  text(ctx, label, 0, -55, 15, INK, null); ctx.restore(); }
function medal(ctx, x, y, r) { line(ctx, x - r * .6, y - r * 2.2, x, y - r, r * .3, '#3a5a9a'); line(ctx, x + r * .6, y - r * 2.2, x, y - r, r * .3, '#c94a3a'); circle(ctx, x, y, r); fillStroke(ctx, '#e8c04a', 6); text(ctx, '1', x, y + r * .05, r, '#a8801a', null); }
const runArms = (t, sp = 12) => ({ L: [.6 - Math.sin(t * sp) * .7, -1.2], R: [.6 + Math.sin(t * sp) * .7, -1.2] });
// A - hook: the 1904 Olympic marathon winner ran on rat poison (frame 0 = full hook)
S(0.00, 1.92, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 940 + hh[1], z: 1.02 + lt * .03 };
  dustyRoad(ctx, cam, t); applyCam(ctx, cam, 1);
  drawStick(ctx, C(HICKS, { x: 600, y: 1220, s: 420, lean: .15 + Math.sin(t * 3) * .06, legs: walkLegs(t, 5), arms: runArms(t, 6), face: { eyes: 'spiral', mouth: 'teeth' } }));
  poisonBottle(ctx, 860, 1180, 1.0); HUD(ctx);
  drawProfessor(ctx, { x: 200, y: 1235, s: 360, t, mood: 'wow', props: 'none' });
  bigNumber(ctx, '1904 OLYMPICS', 540, 260, 116, 1, '#fff'); tag(ctx, 'WINNER ON RAT POISON', 540, 400, 56, '#ff5a4a', INK, 1);
});
// B - ... ran on rat poison: medal + bottle
S(1.92, 3.97, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#f4e9cf'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) line(ctx, 0, 140 * i, W, 140 * i, 3, 'rgba(120,90,40,.12)');
  const k = backOut(clamp(lt / .3)); ctx.save(); ctx.translate(540, 900); ctx.scale(k, k); medal(ctx, -200, 40, 120); poisonBottle(ctx, 200, 200, 1.7); ctx.restore();
  text(ctx, '=', 540, 900, 160, INK, null); bigNumber(ctx, 'GOLD MEDAL', 540, 290, 120, clamp((lt - .2) / .15), QGOLD);
});
// C - over 30 degrees, one water stop
S(3.97, 8.08, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 440], [4, 640]]), y: 960, z: 1.05 };
  dustyRoad(ctx, cam, t); applyCam(ctx, cam, 1);
  rrect(ctx, 820, 930, 150, 120, 10); fillStroke(ctx, '#8a8a92', 6); line(ctx, 830, 930, 830, 840, 8); line(ctx, 960, 930, 960, 840, 8); line(ctx, 815, 840, 975, 840, 8);
  [[260, 0], [450, 1], [620, 2]].forEach(([x, i]) => { drawStick(ctx, C([HICKS, LORZ, CUBAN][i], { x: x + lt * 40, y: 1230, s: 280, lean: .12, legs: walkLegs(t + i, 9), arms: runArms(t + i), face: { eyes: 'squint', mouth: 'frown' } })); sweat(ctx, x + lt * 40 + 30, 920, 20, 1); });
  HUD(ctx); bigNumber(ctx, '30°C+', 540, 270, 150, clamp(lt / .15), '#ff5a4a'); tag(ctx, '1 WATER STOP', 540, 420, 62, '#fff', INK, clamp((lt - 2.0) / .2));
});
// D - first man across the line had ridden 11 miles in a car
S(8.08, 11.57, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; dustyRoad(ctx, cam, t); applyCam(ctx, cam, 1);
  const cx = kf(lt, [[0, -250], [2.6, 600]]);
  drawStick(ctx, C(LORZ, { x: cx - 20, y: 1050, s: 220, face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [.3, -.2], R: [2.4, .3] } }));
  oldCar(ctx, cx, 1180, 1.1, t);
  HUD(ctx); bigNumber(ctx, '11 MILES', 540, 270, 140, clamp(lt / .15), '#fff'); tag(ctx, 'IN A CAR', 540, 420, 64, QGOLD, INK, clamp((lt - 1.4) / .2));
});
// E - banned; Thomas Hicks could barely walk
S(11.57, 15.76, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; dustyRoad(ctx, cam, t); applyCam(ctx, cam, 1);
  if (lt < 1.1) { drawStick(ctx, C(LORZ, { x: 540, y: 1230, s: 440, face: { eyes: 'wide', mouth: 'frown' }, arms: { L: [.3, -.2], R: [.3, -.2] } }));
    HUD(ctx); const k = backOut(clamp((lt - .15) / .2)); ctx.save(); ctx.translate(540, 820); ctx.rotate(-.15); ctx.scale(k, k); rrect(ctx, -260, -80, 520, 160, 14); ctx.lineWidth = 14; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'BANNED', 0, 6, 110, '#e0392f', null); ctx.restore();
  } else { drawStick(ctx, C(HICKS, { x: 540, y: 1230, s: 440, lean: .35 + Math.sin(t * 2.5) * .12, legs: walkLegs(t, 3), arms: { L: [.2, -.1], R: [.2, -.1] }, face: { eyes: 'half', mouth: 'teeth' } }));
    HUD(ctx); bigNumber(ctx, 'THOMAS HICKS', 540, 270, 110, clamp((lt - 1.1) / .15), '#fff'); tag(ctx, 'COULD BARELY WALK', 540, 410, 58, '#ff5a4a', INK, clamp((lt - 2.4) / .2)); }
});
// F - trainers feed him strychnine and brandy (Mr. Question cameo)
S(15.76, 19.80, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1], [4, 1.1]]) }; dustyRoad(ctx, cam, t); applyCam(ctx, cam, 1);
  drawStick(ctx, C(TRAINER, { x: 300, y: 1230, s: 380, face: { eyes: 'normal', mouth: 'smile' }, arms: { L: [.3, -.2], R: { ik: [.42, -.62] } } }));
  drawStick(ctx, C(HICKS, { x: 560, y: 1230, s: 400, lean: .25, face: { eyes: 'spiral', mouth: 'o' }, arms: { L: [.2, -.1], R: [.2, -.1] } }));
  drawStick(ctx, C(TRAINER, { x: 820, y: 1230, s: 380, flip: -1, face: { eyes: 'normal', mouth: 'smile' }, arms: { L: [.3, -.2], R: { ik: [.42, -.62] } } }));
  poisonBottle(ctx, 470, 1000, .55, 'STRYCHNINE'); rrect(ctx, 640, 900, 60, 110, 10); fillStroke(ctx, '#8a4a22', 5); text(ctx, 'B', 670, 960, 40, '#f1ead8', null);
  HUD(ctx); tag(ctx, 'STRYCHNINE', 540, 260, 72, '#ff5a4a', INK, clamp(lt / .15)); tag(ctx, '+ BRANDY', 540, 380, 60, QGOLD, INK, clamp((lt - .9) / .15));
  qCameo(ctx, t, (lt - 1.6) / .35, 'scared');
});
// G - Cuban runner ate rotten apples, took a nap, still came fourth
S(19.80, 24.08, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; dustyRoad(ctx, cam, t); applyCam(ctx, cam, 1);
  line(ctx, 780, 1150, 780, 700, 34, '#6a4a30'); circle(ctx, 780, 640, 230); fillStroke(ctx, '#4f9a4a', 7);
  for (let i = 0; i < 7; i++) { circle(ctx, 640 + (i * 53) % 280, 560 + (i * 37) % 180, 24); fillStroke(ctx, i % 2 ? '#8a7a3a' : '#c94a3a', 4); }
  const nap = lt > 1.7, fourth = lt > 3.2;
  if (!nap) { drawStick(ctx, C(CUBAN, { x: 520, y: 1230, s: 380, face: { eyes: 'happy', mouth: 'o' }, arms: { L: [.3, -.2], R: { ik: [.1, -.66] } } })); circle(ctx, 560, 990, 26); fillStroke(ctx, '#8a7a3a', 4); }
  else if (!fourth) { ctx.save(); ctx.translate(560, 1130); ctx.rotate(-Math.PI / 2); drawStick(ctx, C(CUBAN, { x: 0, y: 0, s: 360, face: { eyes: 'x', mouth: 'flat' } })); ctx.restore(); text(ctx, 'Z z z', 520 + Math.sin(t * 2) * 10, 900, 70, '#fff', INK, 10); }
  else drawStick(ctx, C(CUBAN, { x: 520, y: 1230, s: 380, lean: .1, legs: walkLegs(t, 9), arms: runArms(t), face: { eyes: 'happy', mouth: 'grin' } }));
  HUD(ctx); tag(ctx, nap ? (fourth ? 'STILL CAME 4TH' : 'NAP') : 'APPLE BREAK', 540, 270, 76, fourth ? QGOLD : '#fff', INK, 1);
});
// H - only 14 of 32 finished
S(24.08, 26.79, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#e9d6a8'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 32; i++) { const x = 170 + (i % 8) * 105, y = 760 + Math.floor(i / 8) * 150, out = i >= 14 && lt > .6 + (i - 14) * .04;
    drawStick(ctx, C(i % 3 ? HICKS : LORZ, { x, y, s: 120, alpha: out ? .3 : 1, face: out ? { eyes: 'x', mouth: 'frown' } : { eyes: 'happy', mouth: 'smile' } })); }
  const n = Math.round(32 - 18 * ease(clamp((lt - .6) / 1.2))); bigNumber(ctx, `${n} OF 32`, 540, 300, 150, clamp(lt / .12), '#fff'); tag(ctx, 'FINISHED', 540, 450, 60, QGOLD, INK, clamp((lt - .3) / .2));
});
// I - Professor: I'd have quit at the car, which is why I'll never be... (loops into "The 1904 Olympic marathon winner")
S(26.79, 31.28, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.3, 1.08]]) }; dustyRoad(ctx, cam, t, .5); applyCam(ctx, cam, 1);
  oldCar(ctx, 790, 1220, .9, 0, '#4a3a2a');
  drawProfessor(ctx, { x: 360, y: 1230, s: 600, t, mood: 'smug', props: 'none', arms: { L: [.3, -.2], R: [1.4, -.4] } });
  HUD(ctx); tag(ctx, "I'D TAKE THE CAR", 540, 270, 80, QGOLD, INK, clamp(lt / .2));
});
