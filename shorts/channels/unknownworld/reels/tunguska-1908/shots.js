// Tunguska 1908 - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at "trees still stood".
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const HUNTER = LOCAL(['#7a5a3a', '#6a4a30'], { hat: 'bandana', hatCol: '#5a2a22' });
function taiga(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .05); drawSky(ctx, o.sky || '#8fb6d8', o.sky2 || '#e7eef2');
  applyCam(ctx, cam, .3); drawHills(ctx, 900, ['#7f9a8a', '#6d887a'], 3, 90);
  applyCam(ctx, cam, 1); ctx.fillStyle = o.ground || '#5d6e4c'; ctx.fillRect(-800, 1000, 2700, 1500);
}
// fallen forest seen from above-ish: trees lie radially away from (cx, cy); k = how far they have fallen
function forest(ctx, cx, cy, k, burnt = 0, seed = 7, n = 70, rad = [140, 900], standCore = 0) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const an = R() * TAU, d = rad[0] + R() * (rad[1] - rad[0]), x = cx + Math.cos(an) * d, y = cy + Math.sin(an) * d * .45;
    if (k <= 0) { pineTree(ctx, x, y, .55, '#2f5a3c'); continue; }
    fallenTree(ctx, x, y, 110, Math.atan2(Math.sin(an) * .45, Math.cos(an)) * clamp(k) + (1 - clamp(k)) * -Math.PI / 2, burnt); }
  if (standCore) { const R2 = rng(seed + 1); for (let i = 0; i < 9; i++) barePole(ctx, cx - 150 + R2() * 300, cy + 10 + R2() * 60, 170 + R2() * 60); }
}
// A - hook: 80 million trees fell (frame 0: number + forest)
S(0.00, 1.87, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, lt > .35 ? 9 : 2), cam = { x: 540 + hh[0], y: 940 + hh[1], z: 1.02 };
  taiga(ctx, cam, t); forest(ctx, 600, 1060, kf(lt, [[.3, 0], [.9, 1]]), 0, 7, 70, [60, 800]);
  HUD(ctx); flashFrame(ctx, kf(lt, [[.25, 0], [.35, .9], [.8, 0]]), '255,240,200');
  drawProfessor(ctx, { x: 230, y: 1235, s: 400, t, mood: lt > .4 ? 'scared' : 'grave', props: 'book' });
  bigNumber(ctx, '80 MILLION', 540, 260, 140, 1, '#fff'); tag(ctx, 'TREES DOWN', 540, 410, 62, QGOLD, INK, 1);
});
// B - and nobody found a crater
S(1.87, 3.42, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 980, z: kf(lt, [[0, 1.0], [1.6, 1.12]]) };
  taiga(ctx, cam, t); forest(ctx, 540, 1060, 1, 1, 9, 80, [160, 900]);
  ctx.save(); ctx.setLineDash([22, 16]); ellipse(ctx, 540, 1070, 150, 70); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.restore();
  HUD(ctx); bigNumber(ctx, 'CRATER: 0', 540, 280, 130, clamp(lt / .12), '#ff5a4a');
});
// C - Tunguska, Siberia, 1908
S(3.42, 7.20, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 460], [3.7, 640]]), y: 900, z: 1.05 };
  taiga(ctx, cam, t, { ground: '#e8eef2', sky: '#a9c4dc' }); applyCam(ctx, cam, 1);
  for (let i = 0; i < 12; i++) pineTree(ctx, -200 + i * 150, 1000 + (i % 3) * 40, .9, '#2f5a3c');
  rrect(ctx, 470, 760, 300, 110, 10); fillStroke(ctx, '#7a5236', 6); line(ctx, 620, 870, 620, 1060, 12, '#5a3a22'); text(ctx, 'TUNGUSKA', 620, 818, 48, '#fff', INK, 0);
  HUD(ctx); snowfall(ctx, t, .7, 50);
  bigNumber(ctx, 'SIBERIA', 540, 270, 130, clamp(lt / .15), '#fff'); tag(ctx, '30 JUNE 1908', 540, 410, 60, QGOLD, INK, clamp((lt - 1.8) / .2));
});
// D - 65 km away, a man thrown off his porch by the heat
S(7.20, 11.98, 'whip', (ctx, lt, t) => {
  const hit = clamp((lt - 1.6) / .5), cam = { x: 540 + shake(t, 14 * hit * (1 - clamp((lt - 2.6))), 1, 3)[0], y: 960, z: 1.05 };
  taiga(ctx, cam, t, { sky: mix('#8fb6d8', '#ffb46a', hit), sky2: mix('#e7eef2', '#ffe2b0', hit) }); applyCam(ctx, cam, 1);
  drawHut(ctx, 360, 1150, 1.6, 0); rrect(ctx, 150, 1130, 560, 26, 6); fillStroke(ctx, '#7a5236', 5);
  const fly = ease(hit); drawStick(ctx, C(HUNTER, { x: 560 - fly * 120, y: 1130 - Math.sin(fly * Math.PI) * 220 + fly * 60, s: 300, lean: -fly * .8,
    face: hit > 0 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'happy', mouth: 'smile' }, arms: hit > 0 ? { L: [2.6, .3], R: [2.6, .3] } : { L: [.3, -.2], R: [.3, -.2] } }));
  for (let i = 0; i < 6; i++) { const y = 700 + i * 80, x = 1100 - ((lt * 900 + i * 140) % 900); if (hit > 0) line(ctx, x, y, x + 160, y, 8, `rgba(255,150,60,${.6 * hit})`); }
  HUD(ctx); bigNumber(ctx, '65 KM AWAY', 540, 270, 120, clamp(lt / .15), '#fff'); tag(ctx, 'THROWN OFF HIS PORCH', 540, 410, 54, '#ff5a4a', INK, clamp((lt - 1.9) / .2));
});
// E - skies over Europe glowed: reading at midnight
S(11.98, 16.57, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [4.6, 1.08]]) };
  applyCam(ctx, cam, .05); drawSky(ctx, '#2a2050', '#ff9a6a', -400, 1150); applyCam(ctx, cam, .4);
  for (let i = 0; i < 8; i++) drawBuilding(ctx, 40 + i * 150, 1120, 130, 260 + (i * 73) % 220, '#3a3350', { lit: .3 });
  clockTower(ctx, 880, 1120, .95); applyCam(ctx, cam, 1); ctx.fillStyle = '#4a4258'; ctx.fillRect(-600, 1120, 2300, 900);
  drawStick(ctx, LOCAL(['#5a6a8a', '#5a6a8a'], { x: 420, y: 1240, s: 330, face: { eyes: 'normal', mouth: 'o', look: [0, .6] }, arms: { L: { ik: [-.2, -.5] }, R: { ik: [.2, -.5] } } }));
  newspaper(ctx, 420, 1050, 200, 150, 'NEWS', 0, '');
  HUD(ctx); bigNumber(ctx, 'MIDNIGHT', 540, 270, 130, clamp(lt / .15), '#fff'); tag(ctx, 'BRIGHT ENOUGH TO READ', 540, 410, 52, QGOLD, INK, clamp((lt - 2.2) / .2));
});
// F - scientists reached the spot 19 years later
S(16.57, 20.06, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 420], [3.4, 660]]), y: 960, z: 1.05 };
  taiga(ctx, cam, t, { ground: '#6b6a52' }); applyCam(ctx, cam, 1); forest(ctx, 900, 1150, 1, 1, 4, 40, [40, 700]);
  [[380, 0], [540, 1]].forEach(([x, i]) => drawStick(ctx, LOCAL(['#6a5a3a', '#6a5a3a'], { x: x + lt * 60, y: 1235, s: 300, hat: 'fedora', hatCol: '#4a3a2a', legs: walkLegs(t + i), arms: walkArms(t + i), face: { eyes: 'wide', mouth: 'o' } })));
  HUD(ctx); bigNumber(ctx, '19 YEARS LATER', 540, 270, 110, clamp(lt / .15), '#fff'); tag(ctx, '1927 EXPEDITION', 540, 400, 56, QGOLD, INK, clamp((lt - 1) / .2));
});
// G - at the centre, trees still stood, burned bare (Mr. Question cameo)
S(20.06, 24.64, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 980, z: kf(lt, [[0, 1.25], [4.7, 1.0]]) };
  taiga(ctx, cam, t, { ground: '#5a5446', sky: '#b9b2a6', sky2: '#e8e0d0' }); applyCam(ctx, cam, 1);
  forest(ctx, 540, 1020, 1, 1, 12, 60, [260, 900], 1);
  HUD(ctx); tag(ctx, 'STILL STANDING', 540, 270, 70, '#fff', INK, clamp((lt - .3) / .15)); tag(ctx, 'BURNED BARE', 540, 390, 56, '#ff5a4a', INK, clamp((lt - 1.4) / .15));
  qCameo(ctx, t, (lt - 1.9) / .35, 'wow');
});
// H - a space rock exploded in the air
S(24.64, 29.94, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1 }, k = clamp(lt / 2.2), boom = clamp((lt - 2.2) / .8);
  taiga(ctx, cam, t, { sky: '#2d3a5a', sky2: '#8fa3c0' }); applyCam(ctx, cam, 1);
  forest(ctx, 540, 1250, ease(clamp((lt - 2.4) / .6)), 0, 3, 45, [60, 520]);
  if (boom <= 0) { const x = 1100 - k * 560, y = -100 + k * 680; line(ctx, x + 260, y - 300, x, y, 22, 'rgba(255,200,120,.6)'); circle(ctx, x, y, 34); fillStroke(ctx, '#6a5a4a', 6); }
  fireball(ctx, 540, 580, 380 * ease(boom), t, 1 - clamp((lt - 3.6) / 1.2));
  line(ctx, 950, 600, 950, 1050, 6, '#fff'); text(ctx, 'KM UP', 950, 560, 42, '#fff', INK, 8);
  HUD(ctx); flashFrame(ctx, kf(lt, [[2.15, 0], [2.3, .8], [2.9, 0]])); bigNumber(ctx, 'AIRBURST', 540, 270, 130, clamp((lt - .2) / .15), '#ffd25a');
});
// I - Professor: I doubt we'd see it coming. Next time... (loops into "80 million trees")
S(29.94, 34.64, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 920, z: kf(lt, [[0, 1], [3.6, 1.1]]) };
  applyCam(ctx, cam, .05); nightSky(ctx, '#0d1224', '#2b3352', 6, 80); applyCam(ctx, cam, .3); drawHills(ctx, 1000, ['#1f2a3a', '#18222f'], 3, 90);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#1a2230'; ctx.fillRect(-600, 1080, 2300, 900);
  const sx = 900 - lt * 300, sy = 250 + lt * 120; line(ctx, sx + 220, sy - 90, sx, sy, 8, 'rgba(255,230,170,.7)'); circle(ctx, sx, sy, 10); ctx.fillStyle = '#fff'; ctx.fill();
  drawProfessor(ctx, { x: 420, y: 1230, s: 600, t, mood: lt > 1.4 ? 'grave' : 'warm', props: 'candle', face: { look: [.6, -.7] } });
  if (lt > 2.6) { const k = clamp((lt - 2.6) / .6); line(ctx, 1080 - k * 60, 80 + k * 160, 900 - k * 60, 340 + k * 160, 22, 'rgba(255,200,120,.75)'); fireball(ctx, 900 - k * 60, 340 + k * 160, 50 + k * 30, t, 1); }
  HUD(ctx); tag(ctx, lt > 2.6 ? 'A CITY NEXT TIME?' : 'NEXT TIME?', 540, 260, lt > 2.6 ? 70 : 80, lt > 2.6 ? '#ff5a4a' : QGOLD, INK, clamp((lt - 1.2) / .2)); darkVignette(ctx, .4);
});
