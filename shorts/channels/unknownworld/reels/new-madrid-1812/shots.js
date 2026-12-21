// New Madrid 1811-12 - CASE #27. Seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question when the river flows upstream.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
// river seen from above, running top->bottom; dir: +1 normal (down), -1 backwards (up)
function river(ctx, t, dir = 1, w = 420, sp = 260) {
  ctx.fillStyle = '#5f9a4a'; ctx.fillRect(-600, -400, 2400, 2800); const R = rng(6);
  for (let i = 0; i < 30; i++) { circle(ctx, R() * 1500 - 200, R() * 2400 - 200, 30 + R() * 40); ctx.fillStyle = '#4f8a3a'; ctx.fill(); }
  ctx.beginPath(); for (let y = -400; y <= 2400; y += 40) ctx.lineTo(540 + Math.sin(y * .004) * 120 - w / 2, y); for (let y = 2400; y >= -400; y -= 40) ctx.lineTo(540 + Math.sin(y * .004) * 120 + w / 2, y); ctx.closePath(); fillStroke(ctx, '#3a7ab0', 8);
  for (let i = 0; i < 16; i++) { const R2 = rng(i + 9), y = ((R2() * 2800 + t * sp * dir) % 2800 + 2800) % 2800 - 400, x = 540 + Math.sin(y * .004) * 120 + (R2() - .5) * w * .7;
    line(ctx, x, y, x, y + 60 * dir, 8, 'rgba(220,240,255,.8)'); line(ctx, x, y + 60 * dir, x - 16, y + 40 * dir, 6, 'rgba(220,240,255,.8)'); line(ctx, x, y + 60 * dir, x + 16, y + 40 * dir, 6, 'rgba(220,240,255,.8)'); }
}
function flatboat(ctx, x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3) * .06); ctx.scale(s, s); rrect(ctx, -70, -130, 140, 260, 20); fillStroke(ctx, '#8a5a3a', 6); rrect(ctx, -50, -60, 100, 110, 8); fillStroke(ctx, '#b88a5a', 5); ctx.restore(); }
function cabin(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rrect(ctx, -160, -200, 320, 200, 6); fillStroke(ctx, '#8a5a3a', 6); for (let i = 0; i < 5; i++) line(ctx, -160, -170 + i * 38, 160, -170 + i * 38, 4, 'rgba(0,0,0,.3)');
  ctx.beginPath(); ctx.moveTo(-190, -200); ctx.lineTo(0, -330); ctx.lineTo(190, -200); ctx.closePath(); fillStroke(ctx, '#5a3a2a', 6); rrect(ctx, 50, -150, 70, 70, 4); fillStroke(ctx, '#ffd27a', 5); ctx.restore(); }
// A - hook: 3 earthquakes made the Mississippi run backwards (backwards arrows from frame 0)
S(0.00, 3.56, 'whip', (ctx, lt, t) => {
  const sh = shake(t, 10, 2, 3), cam = { x: 540 + sh[0], y: 960 + sh[1], z: kf(lt, [[0, 1.1], [3.5, 1.0]]) }; applyCam(ctx, cam, 1);
  river(ctx, t, -1, 440, 320); flatboat(ctx, 560, 1000 - lt * 90, 1.0, t);
  HUD(ctx); bigNumber(ctx, '3 QUAKES', 540, 250, 150, 1, '#fff'); tag(ctx, 'THE RIVER RAN BACKWARDS', 540, 1580, 56, '#ff5a4a', '#fff', clamp((lt - 1.2) / .2));
});
// B - winter 1811, Missouri: the first quake hit in the middle of the night
S(3.56, 8.09, 'whip', (ctx, lt, t) => {
  const q = clamp((lt - 2.0) / .2), sh = shake(t, 20 * q, 2, 1), cam = { x: 540 + sh[0], y: 960 + sh[1], z: kf(lt, [[0, 1.0], [4, 1.1]]) };
  applyCam(ctx, cam, .05); nightSky(ctx); drawMoon(ctx, 820, 320, 60); applyCam(ctx, cam, .3); drawHills(ctx, 1000, ['#1e2a3a', '#16202e'], 3, 100); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#e8eef2'; ctx.fillRect(-600, 1080, 2400, 1000); pineTree(ctx, 150, 1100, 1.1); pineTree(ctx, 930, 1100, 1.2);
  cabin(ctx, 540, 1100, 1.2); snowfall(ctx, t, .5);
  if (q > 0) drawStick(ctx, LOCAL(['#e8e2d0', '#e8e2d0'], { x: 300, y: 1230, s: 200, face: { eyes: 'wide', mouth: 'o' }, arms: { L: [2.6, .5], R: [2.6, .5] } }));
  HUD(ctx); bigNumber(ctx, 'WINTER 1811', 540, 250, 130, clamp((lt - .1) / .12), '#fff'); tag(ctx, 'NEW MADRID', 540, 410, 62, QGOLD, INK, clamp((lt - .8) / .2));
  if (q > 0) tag(ctx, 'QUAKE #1', 540, 1580, 66, '#ff5a4a', '#fff', q);
});
// C - two more followed over the next two months
S(8.09, 10.28, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#efe6d0'; ctx.fillRect(0, 0, W, H); const sp = lt * 600;
  ctx.beginPath(); for (let x = 0; x <= W; x += 6) { const gx = x + sp, a = (Math.abs(((gx % 1400) - 700)) < 120 ? 200 : 14) * Math.sin(gx * .3); ctx.lineTo(x, 820 + a); } ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 0; i < 3; i++) { const on = lt > i * .7; rrect(ctx, 150 + i * 280, 1050, 220, 160, 14); fillStroke(ctx, on ? (i ? '#ff5a4a' : '#d9a066') : '#ddd', 6); text(ctx, ['DEC', 'JAN', 'FEB'][i], 260 + i * 280, 1130, 64, on ? '#fff' : '#999', INK, on ? 8 : 0); }
  bigNumber(ctx, 'TWO MORE', 540, 250, 150, clamp(lt / .12), '#ff5a4a'); tag(ctx, 'QUAKES #2 + #3', 540, 410, 60, QGOLD, INK, clamp((lt - .6) / .2));
});
// D - in the last one, the riverbed rose up
S(10.28, 12.96, 'whip', (ctx, lt, t) => {
  const up = clamp((lt - .6) / 1.2), sh = shake(t, 12 * up, 2, 2), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1.0 }; applyCam(ctx, cam, 1);
  drawSky(ctx, '#9ab8cc', '#e6e0cc'); ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-600, 900, 2400, 1500);
  ctx.beginPath(); ctx.moveTo(-600, 900); ctx.lineTo(100, 900); ctx.quadraticCurveTo(540, 1200 - up * 380, 980, 900); ctx.lineTo(1700, 900); ctx.lineTo(1700, 2400); ctx.lineTo(-600, 2400); ctx.closePath(); fillStroke(ctx, '#8a6a42', 7);
  ctx.save(); ctx.beginPath(); ctx.moveTo(100, 900); ctx.quadraticCurveTo(540, 1200 - up * 380, 980, 900); ctx.closePath(); ctx.fillStyle = '#3a7ab0'; ctx.fill(); ctx.restore();
  if (up > .2) for (let i = 0; i < 3; i++) line(ctx, 440 + i * 100, 1180, 440 + i * 100, 1180 - 140 * up, 12, '#ffd23a');
  HUD(ctx); bigNumber(ctx, 'QUAKE #3', 540, 250, 140, clamp(lt / .12), '#fff'); tag(ctx, 'THE RIVERBED ROSE', 540, 410, 60, '#ff5a4a', '#fff', clamp((lt - .7) / .2));
});
// E - boatmen saw the river flow upstream for hours (Mr. Question cameo)
S(12.96, 17.16, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960 + kf(lt, [[0, 100], [4, -100]]), z: kf(lt, [[0, 1.0], [4, 1.1]]) }; applyCam(ctx, cam, 1);
  river(ctx, t, -1, 460, 300); const by = 1150 - lt * 120; flatboat(ctx, 560, by, 1.2, t);
  for (let i = 0; i < 2; i++) drawStick(ctx, LOCAL(['#5a4a3a', '#5a4a3a'], { x: 520 + i * 80, y: by + 40, s: 120, hat: 'fedora', hatCol: '#3a2a1a', face: { eyes: 'wide', mouth: 'o' }, arms: { L: [2.5, .4], R: [2.5, .4] } }));
  HUD(ctx); bigNumber(ctx, 'UPSTREAM', 540, 250, 150, clamp(lt / .12), '#fff'); tag(ctx, 'FOR HOURS', 540, 410, 64, QGOLD, INK, clamp((lt - 2.0) / .2));
  qCameo(ctx, t, (lt - 1.0) / .35, 'wow');
});
// F - whole islands vanished, and a brand new lake appeared in Tennessee
S(17.16, 21.44, 'whip', (ctx, lt, t) => {
  const lake = lt > 2.0, cam = { x: 540 + kf(lt, [[0, -60], [4.1, 60]]), y: 960, z: 1.02 }; applyCam(ctx, cam, 1);
  if (!lake) { river(ctx, t, 1, 600, 120); const k = 1 - clamp((lt - .4) / 1.4); [[480, 700], [600, 1100]].forEach(([x, y]) => { ellipse(ctx, x + Math.sin(y * .004) * 120 - 40, y, 140 * k, 90 * k); fillStroke(ctx, '#6aa04a', 6); });
    HUD(ctx); bigNumber(ctx, 'ISLANDS', 540, 250, 150, clamp(lt / .12), '#fff'); tag(ctx, 'GONE', 540, 410, 66, '#ff5a4a', '#fff', clamp((lt - 1.2) / .2)); }
  else { const l2 = lt - 2.0; ctx.fillStyle = '#5f9a4a'; ctx.fillRect(-600, -400, 2400, 2800); drawLake(ctx, 540, 900, 380 * backOut(clamp(l2 / .6)), 240 * backOut(clamp(l2 / .6)), t);
    for (let i = 0; i < 6; i++) { const R = rng(i + 2); line(ctx, 300 + R() * 480, 760 + R() * 280, 300 + R() * 480, 700 + R() * 280, 10, '#5a4a3a'); }
    HUD(ctx); bigNumber(ctx, 'A NEW LAKE', 540, 250, 140, clamp(l2 / .12), '#9fd0ff'); tag(ctx, 'REELFOOT LAKE, TENNESSEE', 540, 410, 54, QGOLD, INK, clamp((l2 - .4) / .2)); }
});
// G - and the fault is still active today
S(21.44, 23.37, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [2, 1.15]]) }; applyCam(ctx, cam, 1); ctx.fillStyle = '#1e3a5a'; ctx.fillRect(-600, -400, 2400, 2800);
  rrect(ctx, 160, 520, 760, 760, 30); fillStroke(ctx, '#e8dcc0', 8); line(ctx, 470, 520, 600, 1280, 30, '#3a7ab0');
  const p = .5 + .5 * Math.sin(t * 8); line(ctx, 380, 700, 640, 1080, 22 + p * 14, `rgba(224,57,47,${.6 + .4 * p})`); for (let i = 0; i < 3; i++) { const r = ((t * 200 + i * 100) % 300); circle(ctx, 510, 890, r); ctx.lineWidth = 8; ctx.strokeStyle = `rgba(224,57,47,${1 - r / 300})`; ctx.stroke(); }
  HUD(ctx); bigNumber(ctx, 'STILL ACTIVE', 540, 250, 130, clamp(lt / .12), '#ff6a5a'); tag(ctx, 'NEW MADRID SEISMIC ZONE', 540, 410, 52, QGOLD, INK, clamp((lt - .5) / .2));
});
// H - Professor: I'd still live near that river; just glad nobody filmed how... (loops into "3 earthquakes made the Mississippi run backwards")
S(23.37, 27.13, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960 + kf(lt, [[0, 0], [4.3, -80]]), z: 1.0 }; applyCam(ctx, cam, 1); river(ctx, t, lt > 2.6 ? -1 : 1, 380, 200);
  HUD(ctx); drawProfessor(ctx, { x: 360, y: 1300, s: 600, t, mood: lt > 2.6 ? 'scared' : 'warm', props: 'book' });
  tag(ctx, lt > 2.6 ? 'NEVER FORGET IT' : 'I\'D STILL LIVE HERE', 540, 250, 64, QGOLD, INK, clamp((lt - .2) / .2)); darkVignette(ctx, .25);
});
