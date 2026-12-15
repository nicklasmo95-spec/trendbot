// Riverside ER, 1994 ("I read the report" format) - seconds of the voiceover. Narrator: Professor Dust; cameo: Mr. Question at the DMSO theory.
// Gloria Ramirez is shown only as a patient in a bed, never graphically.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const NURSE = c => LOCAL([c, c], { hat: 'none' }), PATIENT = LOCAL(['#9cc7e0', '#9cc7e0']);
function er(ctx, cam, tint = 0) { applyCam(ctx, cam, 1); ctx.fillStyle = mix('#dfe9ec', '#8a9a9c', tint); ctx.fillRect(-600, -600, 2300, 3200); ctx.fillStyle = mix('#b9c9cc', '#6a7a7c', tint); ctx.fillRect(-600, 1100, 2300, 900);
  for (let i = 0; i < 5; i++) { rrect(ctx, -100 + i * 300, 300, 200, 40, 8); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill(); } }
function bedPatient(ctx, x, y, s) { hospitalBed(ctx, x, y, s); circle(ctx, x - 160 * s, y - 210 * s, 38 * s); fillStroke(ctx, '#f6f1e6', 5); }
function monitor(ctx, x, y, s, t, fast = 1) { rrect(ctx, x - 160 * s, y - 120 * s, 320 * s, 240 * s, 14); fillStroke(ctx, '#2a2e34', 6); ctx.save(); rrect(ctx, x - 140 * s, y - 100 * s, 280 * s, 200 * s, 8); ctx.clip(); ctx.fillStyle = '#0a1a14'; ctx.fillRect(x - 140 * s, y - 100 * s, 280 * s, 200 * s);
  ctx.beginPath(); for (let u = 0; u <= 280; u += 4) { const ph = (u / 280 * 3 * fast + t * 2 * fast) % 1; const v = ph < .05 ? -70 : ph < .08 ? 60 : 0; ctx.lineTo(x - 140 * s + u * s, y + v * s); } ctx.lineWidth = 5; ctx.strokeStyle = '#5aff9a'; ctx.stroke(); ctx.restore(); }
function faint(ctx, x, y, s, k, c) { ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2 * ease(clamp(k))); drawStick(ctx, C(NURSE(c), { x: 0, y: 0, s, face: k > .3 ? { eyes: 'x', mouth: 'o' } : { eyes: 'wide', mouth: 'o' } })); ctx.restore(); }
// A1 - hook: 23 hospital workers got sick (frame 0 = full hook)
S(0.00, 1.86, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 940 + hh[1], z: 1.02 + lt * .03 }; er(ctx, cam);
  faint(ctx, 560, 1230, 300, kf(lt, [[0, .5], [1, 1]]), '#4a9a8a'); drawStick(ctx, C(NURSE('#4a7ab0'), { x: 820, y: 1230, s: 320, flip: -1, face: { eyes: 'spiral', mouth: 'o' }, lean: -.15 }));
  HUD(ctx); drawProfessor(ctx, { x: 210, y: 1235, s: 380, t, mood: 'scared', props: 'none' });
  bigNumber(ctx, '23 WORKERS SICK', 540, 260, 112, 1, '#ff5a4a'); tag(ctx, 'HOSPITAL STAFF', 540, 400, 60, QGOLD, INK, 1);
});
// A2 - ...from one patient
S(1.86, 3.54, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.05], [1.7, 1.15]]) }; er(ctx, cam); bedPatient(ctx, 540, 1150, 1.5);
  HUD(ctx); bigNumber(ctx, '1 PATIENT', 540, 270, 150, clamp(lt / .12), '#fff');
});
// B1 - California, 1994
S(3.54, 6.37, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 460], [2.7, 600]]), y: 940, z: 1.05 }; applyCam(ctx, cam, .05); nightSky(ctx, '#141a3a', '#3a3f74', 4, 40); applyCam(ctx, cam, 1);
  drawBuilding(ctx, 560, 1120, 700, 520, '#d8d0c0', { lit: .7 }); rrect(ctx, 330, 560, 460, 90, 10); fillStroke(ctx, '#c94a3a', 6); text(ctx, 'EMERGENCY', 560, 607, 56, '#fff', null);
  ctx.fillStyle = '#3a3a44'; ctx.fillRect(-600, 1120, 2300, 900); for (let i = 0; i < 4; i++) line(ctx, 100 + i * 240, 1260, 160 + i * 240, 1400, 6, '#fff');
  HUD(ctx); bigNumber(ctx, 'CALIFORNIA', 540, 260, 130, clamp(lt / .15), '#fff'); tag(ctx, 'FEB 1994', 540, 400, 64, QGOLD, INK, clamp((lt - .5) / .2));
});
// B2 - Gloria Ramirez came into the ER with a racing heart
S(6.37, 9.78, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; er(ctx, cam); bedPatient(ctx, 420, 1150, 1.3); monitor(ctx, 800, 820, 1.0, t, 2.2);
  HUD(ctx); tag(ctx, 'GLORIA RAMIREZ, 31', 540, 260, 64, '#fff', INK, clamp(lt / .2)); tag(ctx, 'RACING HEART', 540, 380, 60, '#ff5a4a', INK, clamp((lt - 1.4) / .2));
});
// C - nurses saw an oily sheen on her skin
S(9.78, 12.13, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.1 }; er(ctx, cam); bedPatient(ctx, 600, 1150, 1.3);
  for (let i = 0; i < 6; i++) { const a = .5 + .5 * Math.sin(t * 5 + i); ctx.save(); ctx.translate(380 + i * 70, 930 + (i % 2) * 30); ctx.rotate(.78); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.fillRect(-4, -18, 8, 36); ctx.fillRect(-18, -4, 36, 8); ctx.restore(); }
  drawStick(ctx, C(NURSE('#4a9a8a'), { x: 220, y: 1230, s: 320, face: { eyes: 'wide', mouth: 'flat', look: [.8, .2] }, arms: { L: [.3, -.2], R: [1.8, -.2] } }));
  HUD(ctx); bigNumber(ctx, 'OILY SHEEN', 540, 270, 130, clamp(lt / .15), '#fff');
});
// D1 - her blood smelled like ammonia
S(12.13, 14.05, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#dfe9ec'; ctx.fillRect(0, 0, W, H); const k = backOut(clamp(lt / .25)); ctx.save(); ctx.translate(540, 900); ctx.scale(k, k); ctx.rotate(.2);
  rrect(ctx, -60, -260, 120, 480, 50); fillStroke(ctx, 'rgba(255,255,255,.7)', 7); rrect(ctx, -52, -40, 104, 252, 44); ctx.fillStyle = '#8a1a22'; ctx.fill(); rrect(ctx, -70, -300, 140, 60, 10); fillStroke(ctx, '#4a7ab0', 6); ctx.restore();
  stinkLines(ctx, 700, 760, 260, t, 1, '200,200,120'); stinkLines(ctx, 380, 800, 220, t + 1, 1, '200,200,120');
  bigNumber(ctx, 'AMMONIA SMELL', 540, 270, 112, clamp(lt / .15), '#fff');
});
// D2 - then staff started fainting
S(14.05, 15.85, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; er(ctx, cam, .2);
  [[360, '#4a9a8a', 0], [600, '#4a7ab0', .4], [840, '#9a6ab0', .8]].forEach(([x, c, d]) => faint(ctx, x, 1230, 280, (lt - d) / .5, c));
  HUD(ctx); bigNumber(ctx, 'FAINTING', 540, 270, 140, clamp(lt / .15), '#ff5a4a');
});
// E - the ER was evacuated into the parking lot
S(15.85, 17.59, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: 1.05 }; applyCam(ctx, cam, .05); nightSky(ctx, '#141a3a', '#3a3f74', 4, 40); applyCam(ctx, cam, 1);
  drawBuilding(ctx, 540, 900, 900, 400, '#b8b0a0', { lit: .5 }); ctx.fillStyle = '#3a3a44'; ctx.fillRect(-600, 900, 2300, 1100); for (let i = 0; i < 6; i++) line(ctx, 40 + i * 190, 960, 80 + i * 190, 1300, 6, '#ddd');
  [[200, 0], [540, .3], [860, .6]].forEach(([x, d]) => hospitalBed(ctx, x + (1 - clamp((lt - d) / .6)) * 300, 1220, .7));
  HUD(ctx); bigNumber(ctx, 'EVACUATED', 540, 270, 140, clamp(lt / .15), '#fff'); tag(ctx, 'INTO THE PARKING LOT', 540, 410, 56, QGOLD, INK, clamp((lt - .8) / .2));
});
// F1 - Gloria died that night
S(17.59, 19.1, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#1e1a26'; ctx.fillRect(0, 0, W, H); profCandle(ctx, 540, 1120, 80, t);
  tag(ctx, 'GLORIA RAMIREZ', 540, 300, 70, '#fff', INK, clamp(lt / .3)); darkVignette(ctx, .5);
});
// F2 - one doctor spent two weeks in intensive care
S(19.1, 21.98, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.05], [2.3, 1.12]]) }; er(ctx, cam, .15); bedPatient(ctx, 480, 1150, 1.3); monitor(ctx, 820, 820, .9, t, 1);
  HUD(ctx); bigNumber(ctx, '2 WEEKS', 540, 270, 150, clamp(lt / .15), '#fff'); tag(ctx, 'A DOCTOR IN INTENSIVE CARE', 540, 410, 50, QGOLD, INK, clamp((lt - .6) / .2));
});
// G - I read the lab's report
S(21.98, 24.54, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#3b3029'; ctx.fillRect(0, 0, W, H); ctx.save(); ctx.translate(680, 820); ctx.rotate(.05); rrect(ctx, -240, -330, 480, 660, 10); fillStroke(ctx, '#f4f0e6', 7);
  text(ctx, 'NUCLEAR LAB', 0, -260, 44, INK, null); text(ctx, 'REPORT, 1994', 0, -200, 34, '#777', null); for (let i = 0; i < 9; i++) line(ctx, -190, -120 + i * 50, 190 - (i % 3) * 60, -120 + i * 50, 10, 'rgba(60,60,60,.35)'); ctx.restore();
  drawProfessor(ctx, { x: 270, y: 1235, s: 520, t, mood: 'wow', props: 'none', arms: { L: [.3, -.2], R: { ik: [.5, -.6] } } });
  tag(ctx, 'LIVERMORE LAB', 540, 260, 76, QGOLD, INK, clamp(lt / .15));
});
// H1 - best guess: a pain remedy called DMSO...
S(24.54, 27.55, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#e9e2d0'; ctx.fillRect(0, 0, W, H); const k = backOut(clamp(lt / .3)); ctx.save(); ctx.translate(320, 900); ctx.scale(k, k);
  rrect(ctx, -90, -220, 180, 300, 26); fillStroke(ctx, '#cfe0e8', 7); rrect(ctx, -40, -280, 80, 70, 10); fillStroke(ctx, '#4a7ab0', 6); rrect(ctx, -75, -140, 150, 110, 8); fillStroke(ctx, '#fff', 4); text(ctx, 'DMSO', 0, -82, 44, INK, null); ctx.restore();
  const a = clamp((lt - .8) / .4); line(ctx, 460, 860, 460 + 180 * a, 860, 14); if (a >= 1) { ctx.beginPath(); ctx.moveTo(640, 820); ctx.lineTo(700, 860); ctx.lineTo(640, 900); ctx.fill(); text(ctx, '?', 830, 870, 200, '#e0392f', INK, 14); }
  bigNumber(ctx, 'BEST GUESS', 540, 270, 130, clamp(lt / .15), INK, '#e9e2d0'); tag(ctx, 'A PAIN REMEDY', 540, 410, 58, QGOLD, INK, clamp((lt - .4) / .2));
});
// H2 - ...turned into a toxic chemical in the room (Mr. Question cameo)
S(27.55, 30.72, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; er(ctx, cam, .25); hospitalBed(ctx, 620, 1150, 1.3); gasCloud(ctx, 600, 820, 900, 420, t, clamp(lt / .8), '200,220,150');
  HUD(ctx); bigNumber(ctx, 'TOXIC', 540, 270, 160, clamp(lt / .15), '#ff5a4a'); tag(ctx, 'IN HER BLOOD SAMPLE?', 540, 420, 56, '#fff', INK, clamp((lt - .6) / .2));
  qCameo(ctx, t, (lt - .9) / .35, 'suspicious');
});
// I - never proven, so we still don't know how... (loops into "23 hospital workers")
S(30.72, 36.60, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.3, 1.08]]) }; applyCam(ctx, cam, 1); ctx.fillStyle = '#2a2230'; ctx.fillRect(-600, -600, 2300, 3200);
  drawProfessor(ctx, { x: 360, y: 1230, s: 600, t, mood: 'grave', props: 'candle' });
  HUD(ctx); tag(ctx, lt < 3.5 ? 'MASS PANIC?' : 'STILL UNSOLVED', 540, 480, 64, lt < 3.5 ? '#fff' : QGOLD, INK, clamp((lt - .5) / .2)); const k = backOut(clamp((lt - 2.0) / .25)); ctx.save(); ctx.translate(540, 300); ctx.rotate(-.08); ctx.scale(k, k); rrect(ctx, -300, -75, 600, 150, 12); ctx.lineWidth = 14; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'NEVER PROVEN', 0, 6, 76, '#e0392f', null); ctx.restore(); darkVignette(ctx, .35);
});
