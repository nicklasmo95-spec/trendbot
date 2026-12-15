// 1816, the year without a summer - seconds of the voiceover. Narrator: Professor Dust; cameo: Mr. Question at the volcano reveal.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const FARMER = LOCAL(['#7a5a3a', '#4a6a8a'], { hat: 'fedora', hatCol: '#c9a24a' }), MARY = LOCAL(['#4a3a6a', '#4a3a6a']);
function farm(ctx, cam, t, snow = 1) {
  applyCam(ctx, cam, .05); drawSky(ctx, mix('#7fc0ea', '#aab4c0', snow), mix('#e6f4ea', '#e8eef2', snow)); applyCam(ctx, cam, .3); drawHills(ctx, 900, [mix('#5aa36a', '#dfe7ec', snow * .8), mix('#4c955c', '#cfd9e0', snow * .8)], 4, 110);
  applyCam(ctx, cam, 1); ctx.fillStyle = mix('#7fb069', '#eef2f4', snow * .9); ctx.fillRect(-800, 1030, 2700, 1500);
  drawHut(ctx, 820, 1060, 1.1, 0, .2);
}
function corn(ctx, x, y, s, frozen = 0) { line(ctx, x, y, x, y - 260 * s, 10 * s, mix('#5f9a3a', '#8fb4d0', frozen)); for (let i = 0; i < 4; i++) { const sd = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(x, y - (60 + i * 50) * s); ctx.quadraticCurveTo(x + sd * 70 * s, y - (100 + i * 50) * s, x + sd * 110 * s, y - (70 + i * 50) * s); ctx.lineWidth = 9 * s; ctx.strokeStyle = mix('#6faa3a', '#a9cce4', frozen); ctx.stroke(); }
  if (frozen > 0) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + (i - 1) * 30 * s, y - 120 * s - i * 40 * s); ctx.lineTo(x + (i - 1) * 30 * s + 6, y - 80 * s - i * 40 * s); ctx.lineTo(x + (i - 1) * 30 * s + 12, y - 120 * s - i * 40 * s); ctx.fillStyle = `rgba(220,240,255,${frozen})`; ctx.fill(); } }
// A1 - hook: snow in June (frame 0 = full hook)
S(0.00, 1.88, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 940 + hh[1], z: 1.02 + lt * .03 };
  farm(ctx, cam, t, 1); applyCam(ctx, cam, 1); for (let i = 0; i < 6; i++) corn(ctx, 380 + i * 70, 1180, .9, 1);
  drawStick(ctx, C(FARMER, { x: 620, y: 1230, s: 360, face: { eyes: 'wide', mouth: 'o', look: [0, -.8] }, arms: { L: [2.4, .3], R: [2.4, .3] } }));
  HUD(ctx); snowfall(ctx, t, .9, 90); drawProfessor(ctx, { x: 210, y: 1235, s: 380, t, mood: 'wow', props: 'none' });
  bigNumber(ctx, 'SNOW IN JUNE', 540, 260, 120, 1, '#fff'); tag(ctx, '1816', 540, 400, 70, QGOLD, INK, 1);
});
// A2 - ...across New England: the calendar
S(1.88, 3.76, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#9fb4c6'; ctx.fillRect(0, 0, W, H); const k = backOut(clamp(lt / .3));
  ctx.save(); ctx.translate(540, 820); ctx.scale(k, k); ctx.rotate(-.04); rrect(ctx, -280, -320, 560, 640, 20); fillStroke(ctx, '#fbf4e2', 8); rrect(ctx, -280, -320, 560, 150, [20, 20, 0, 0]); fillStroke(ctx, '#c94a3a', 8);
  text(ctx, 'JUNE', 0, -245, 96, '#fff', null); text(ctx, '6', 0, 40, 280, INK, null); text(ctx, '1816', 0, 230, 60, '#777', null); ctx.restore();
  HUD(ctx); snowfall(ctx, t, .9, 70); tag(ctx, 'NEW ENGLAND', 540, 270, 70, '#fff', INK, clamp((lt - .5) / .2));
});
// B - crops froze, America and Europe
S(3.76, 7.41, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 440], [3.5, 640]]), y: 960, z: 1.05 }; farm(ctx, cam, t, .7); applyCam(ctx, cam, 1);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) corn(ctx, -40 + i * 150 + r * 50, 1120 + r * 90, .9 + r * .15, clamp((lt - .3 - i * .05) / .4));
  HUD(ctx); snowfall(ctx, t, .5, 40); bigNumber(ctx, 'CROPS FROZE', 540, 270, 120, clamp(lt / .15), '#fff'); tag(ctx, 'AMERICA + EUROPE', 540, 410, 58, QGOLD, INK, clamp((lt - 1.6) / .2));
});
// C - food prices soared, crowds rioted
S(7.41, 10.73, 'whip', (ctx, lt, t) => {
  const hh = handheld(t, 5), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 };
  applyCam(ctx, cam, .05); drawSky(ctx, '#8a8f9a', '#d8d2c4'); applyCam(ctx, cam, .4); for (let i = 0; i < 7; i++) drawBuilding(ctx, 60 + i * 170, 1080, 150, 300 + (i * 61) % 160, '#9a7a62', { roof: '#5a4a52' });
  applyCam(ctx, cam, 1); ctx.fillStyle = '#8a8070'; ctx.fillRect(-600, 1080, 2300, 900);
  const riot = lt > 1.4; for (let i = 0; i < 7; i++) drawStick(ctx, LOCAL([['#6a4a3a', '#3a4a6a', '#5a5a3a'][i % 3], '#4a3a30'], { x: 120 + i * 140, y: 1230 + (i % 2) * 20, s: 240, face: riot ? { eyes: 'squint', mouth: 'teeth', browAng: .3 } : { eyes: 'wide', mouth: 'frown' }, arms: riot ? { L: [.3, -.2], R: [2.9 + Math.sin(t * 9 + i) * .2, .1] } : { L: [.3, -.2], R: [.3, -.2] } }));
  if (!riot) { rrect(ctx, 400, 720, 280, 150, 14); fillStroke(ctx, '#f1ead8', 6); text(ctx, 'BREAD', 540, 765, 44, INK, null); text(ctx, 'x3', 540, 830, 70, '#e0392f', null); }
  HUD(ctx); bigNumber(ctx, riot ? 'RIOTS' : 'PRICES SOARED', 540, 270, 130, 1, riot ? '#ff5a4a' : '#fff');
});
// D - the year without a summer
S(10.73, 13.11, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#4a4f5a'; ctx.fillRect(0, 0, W, H); const k = backOut(clamp(lt / .25));
  ctx.save(); ctx.translate(540, 820); ctx.scale(k, k); newspaper(ctx, 0, 0, 760, 760, 'NO SUMMER', -.05, '1816', 'THE NEWS'); ctx.restore();
  HUD(ctx); snowfall(ctx, t, .6, 40); tag(ctx, 'THE YEAR WITHOUT A SUMMER', 540, 250, 50, QGOLD, INK, clamp((lt - .3) / .2));
});
// E - the cause: a volcano on the other side of the world (Mr. Question cameo)
S(13.11, 15.96, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#1d2a44'; ctx.fillRect(0, 0, W, H); circle(ctx, 540, 860, 380); fillStroke(ctx, '#2f6aa8', 8);
  ctx.save(); circle(ctx, 540, 860, 380); ctx.clip(); ctx.fillStyle = '#5aa36a'; ellipse(ctx, 380, 700, 160, 130); ctx.fill(); ellipse(ctx, 420, 1000, 90, 150); ctx.fill(); ellipse(ctx, 760, 760, 150, 110); ctx.fill(); ellipse(ctx, 800, 990, 110, 70); ctx.fill(); ctx.restore();
  drawPin(ctx, 380, 680, 1); const k = clamp((lt - .4) / 1.2); ctx.save(); ctx.setLineDash([18, 14]); ctx.beginPath(); ctx.moveTo(380, 680); ctx.quadraticCurveTo(580, 300, 380 + 430 * k, 680 + 300 * k); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  if (k >= 1) { fireball(ctx, 810, 980, 70, t, 1); }
  bigNumber(ctx, 'A VOLCANO', 540, 270, 130, clamp(lt / .15), '#ffd25a'); tag(ctx, 'OTHER SIDE OF THE WORLD', 540, 410, 52, '#fff', INK, clamp((lt - .9) / .2));
  qCameo(ctx, t, (lt - 1.2) / .35, 'wow');
});
// F - a year earlier, Tambora exploded
S(15.96, 19.65, 'whip', (ctx, lt, t) => {
  const hh = handheld(t, lt > .6 ? 10 : 2), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 };
  applyCam(ctx, cam, .05); drawSky(ctx, '#3a3040', '#d08a5a'); applyCam(ctx, cam, .5); drawSea(ctx, 1150, t, 2600, ['#4f6d82', '#2f4f66', '#1b3448']);
  applyCam(ctx, cam, 1); volcano(ctx, 540, 1160, 900, 420, ease(clamp((lt - .4) / .8)), t);
  HUD(ctx); flashFrame(ctx, kf(lt, [[.4, 0], [.5, .7], [1.0, 0]]), '255,200,140'); bigNumber(ctx, 'TAMBORA', 540, 270, 140, clamp(lt / .15), '#fff'); tag(ctx, 'INDONESIA · 1815', 540, 410, 58, QGOLD, INK, clamp((lt - 1.2) / .2));
});
// G - its ash dimmed the sun for a whole year
S(19.65, 22.97, 'whip', (ctx, lt, t) => {
  const dim = clamp(lt / 1.5); drawSky(ctx, mix('#7fc0ea', '#6a6460', dim), mix('#e6f4ea', '#9a948a', dim)); drawSun(ctx, 540, 700, 110, t, 1 - dim * .85);
  for (let i = 0; i < 9; i++) { circle(ctx, ((i * 190 + t * 40) % 1400) - 160, 560 + (i % 3) * 120, 160); ctx.fillStyle = `rgba(90,84,80,${.55 * dim})`; ctx.fill(); }
  ctx.fillStyle = mix('#7fb069', '#8a8a80', dim); ctx.fillRect(0, 1100, W, 900);
  bigNumber(ctx, 'SUN DIMMED', 540, 270, 130, clamp(lt / .15), '#fff'); tag(ctx, 'FOR A WHOLE YEAR', 540, 410, 58, QGOLD, INK, clamp((lt - .8) / .2));
});
// H - stuck indoors, teenager Mary Shelley wrote Frankenstein
S(22.97, 28.04, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [5.2, 1.1]]) }; applyCam(ctx, cam, 1);
  ctx.fillStyle = '#3b3029'; ctx.fillRect(-600, -600, 2300, 3200); rrect(ctx, 620, 420, 330, 420, 12); fillStroke(ctx, '#7a8aa0', 8); line(ctx, 785, 420, 785, 840, 6); line(ctx, 620, 630, 950, 630, 6);
  ctx.save(); rrect(ctx, 620, 420, 330, 420, 12); ctx.clip(); for (let i = 0; i < 30; i++) { circle(ctx, 620 + (i * 71) % 330, 420 + ((i * 53 + t * 80) % 420), 6); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.restore();
  rrect(ctx, 120, 1060, 700, 40, 8); fillStroke(ctx, '#7a4a2a', 6); line(ctx, 170, 1100, 170, 1240, 12, '#5a3a22'); line(ctx, 770, 1100, 770, 1240, 12, '#5a3a22');
  drawStick(ctx, C(MARY, { x: 340, y: 1235, s: 380, face: { eyes: 'normal', mouth: 'flat', look: [.6, .6] }, arms: { L: [.3, -.2], R: { ik: [.4, -.42] } }, headBack: (c, hx, hy, hr) => { circle(c, hx, hy + hr * .2, hr * 1.25); c.fillStyle = '#6a3a22'; c.fill(); } }));
  rrect(ctx, 480, 1000, 200, 60, 6); fillStroke(ctx, '#f1ead8', 4); profCandle(ctx, 720, 1000, 40, t);
  HUD(ctx); tag(ctx, 'MARY SHELLEY, 18', 540, 260, 64, '#fff', INK, clamp(lt / .2)); tag(ctx, 'FRANKENSTEIN', 540, 380, 70, '#5aa36a', INK, clamp((lt - 3.3) / .2));
});
// I - Professor: Frankenstein was born from the snow that fell... (loops into "In June 1816")
S(28.04, 31.96, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.8, 1.08]]) }; farm(ctx, cam, t, 1); applyCam(ctx, cam, 1);
  drawProfessor(ctx, { x: 380, y: 1230, s: 600, t, mood: 'warm', props: 'book' });
  ctx.save(); ctx.translate(800, 1100); ctx.rotate(.06); rrect(ctx, -110, -150, 220, 300, 10); fillStroke(ctx, '#2f5a3c', 6); text(ctx, 'FRANKEN-', 0, -40, 36, '#e8d9b0', null); text(ctx, 'STEIN', 0, 10, 36, '#e8d9b0', null); text(ctx, '1818', 0, 90, 30, '#b8c8a0', null); ctx.restore();
  HUD(ctx); snowfall(ctx, t, .8, 70); tag(ctx, 'BORN FROM SNOW', 540, 260, 74, QGOLD, INK, clamp((lt - .6) / .2));
});
