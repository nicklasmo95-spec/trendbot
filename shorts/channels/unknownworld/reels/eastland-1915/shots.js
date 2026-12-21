// Eastland 1915 - CASE #28. Seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at the lifeboat twist.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
// side view of the steamer, pivot at the keel centre (x,y); roll in radians (positive = away from the dock, to the right)
function eastland(ctx, x, y, s, roll = 0, boats = 4, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(roll); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-420, -150); ctx.lineTo(430, -150); ctx.quadraticCurveTo(470, -60, 380, 0); ctx.lineTo(-360, 0); ctx.quadraticCurveTo(-440, -60, -420, -150); ctx.closePath(); fillStroke(ctx, '#2c2a30', 7);
  ctx.fillStyle = '#c8322b'; ctx.fillRect(-380, -40, 760, 22);
  rrect(ctx, -360, -260, 700, 110, 6); fillStroke(ctx, '#f1ede2', 6); rrect(ctx, -300, -350, 560, 90, 6); fillStroke(ctx, '#f1ede2', 6);
  for (let i = 0; i < 10; i++) { circle(ctx, -320 + i * 68, -205, 14); ctx.fillStyle = '#3a4c63'; ctx.fill(); } for (let i = 0; i < 8; i++) { rrect(ctx, -270 + i * 66, -330, 34, 40, 4); ctx.fillStyle = '#3a4c63'; ctx.fill(); }
  rrect(ctx, -40, -470, 70, 120, 6); fillStroke(ctx, '#2c2a30', 6);
  for (let i = 0; i < boats; i++) { const bx = -270 + i * 150; rrect(ctx, bx, -400, 110, 40, 18); fillStroke(ctx, '#f4f1ea', 5); line(ctx, bx + 10, -360, bx + 10, -350, 5); line(ctx, bx + 100, -360, bx + 100, -350, 5); }
  ctx.restore();
}
// end-on view (looking at the bow), pivot at the keel; used for the roll
function eastlandEnd(ctx, x, y, s, roll = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(roll); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-170, -190); ctx.lineTo(170, -190); ctx.lineTo(135, -35); ctx.quadraticCurveTo(0, 15, -135, -35); ctx.closePath(); fillStroke(ctx, '#2c2a30', 7);
  ctx.fillStyle = '#c8322b'; ctx.fillRect(-150, -80, 300, 18);
  rrect(ctx, -160, -300, 320, 110, 6); fillStroke(ctx, '#f1ede2', 6); rrect(ctx, -125, -390, 250, 90, 6); fillStroke(ctx, '#f1ede2', 6);
  for (let i = 0; i < 5; i++) { circle(ctx, -120 + i * 60, -245, 13); ctx.fillStyle = '#3a4c63'; ctx.fill(); } for (let i = 0; i < 4; i++) { rrect(ctx, -95 + i * 55, -370, 30, 38, 4); ctx.fillStyle = '#3a4c63'; ctx.fill(); }
  rrect(ctx, -30, -500, 60, 110, 6); fillStroke(ctx, '#2c2a30', 6);
  for (const sx of [-1, 1]) { ellipse(ctx, sx * 150, -420, 40, 24); fillStroke(ctx, '#f4f1ea', 5); }
  ctx.restore();
}
function dockScene(ctx, cam, t, water = 1030) { applyCam(ctx, cam, .05); drawSky(ctx, '#8ab0cc', '#e8e2d0'); applyCam(ctx, cam, .4);
  for (let i = 0; i < 8; i++) drawBuilding(ctx, -300 + i * 230, 1000, 180, 260 + (i * 83) % 200, ['#9a6a5a', '#7a6a6a', '#b08a6a'][i % 3]); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#2e5a6a'; ctx.fillRect(-600, water, 2400, 1400); for (let i = 0; i < 8; i++) line(ctx, -200 + ((i * 220 + t * 30) % 1600), water + 60 + i * 40, -120 + ((i * 220 + t * 30) % 1600), water + 60 + i * 40, 5, 'rgba(255,255,255,.3)');
  rrect(ctx, -600, water - 60, 760, 70, 4); fillStroke(ctx, '#8a6a4a', 6); for (let i = 0; i < 5; i++) { rrect(ctx, -500 + i * 140, water, 26, 300, 4); fillStroke(ctx, '#6a4a3a', 5); } }
// A - hook: 844 drowned on a ship still tied up (capsized ship from frame 0)
S(0.00, 3.38, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.12], [3.3, 1.0]]) }; dockScene(ctx, cam, t);
  eastlandEnd(ctx, 560, 1090, 1.0, Math.PI / 2 - .05, t); ctx.fillStyle = 'rgba(46,90,106,.8)'; ctx.fillRect(160, 1040, 1600, 1400); line(ctx, 140, 980, 470, 940, 8, '#d9c9a0');
  for (let i = 0; i < 5; i++) drawStick(ctx, LOCAL(['#3a3a4a', '#3a3a4a'], { x: 620 + i * 80, y: 932 + Math.sin(t * 3 + i) * 6, s: 100, hat: i % 2 ? 'fedora' : 'none', face: { eyes: 'wide', mouth: 'o' }, arms: { L: [2.6, .3], R: [2.6, .3] } }));
  HUD(ctx); bigNumber(ctx, '844 DROWNED', 540, 250, 112, 1, '#fff'); tag(ctx, 'SHIP STILL TIED TO THE DOCK', 540, 1580, 52, '#ff5a4a', '#fff', clamp((lt - 1.2) / .2));
});
// B - Chicago, 1915: about 2,500 people boarded for a company picnic
S(3.38, 8.96, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, -80], [5.5, 80]]), y: 960, z: kf(lt, [[0, 1.0], [5.5, 1.08]]) }; dockScene(ctx, cam, t);
  eastland(ctx, 640, 1060, .95, 0, 4, t); line(ctx, 100, 970, 300, 860, 14, '#8a6a4a');
  for (let i = 0; i < 6; i++) { const k = ((lt * .5 + i / 6) % 1); drawStick(ctx, LOCAL([['#5a6a8a', '#8a4a4a', '#4a7a5a'][i % 3], ['#5a6a8a', '#8a4a4a', '#4a7a5a'][i % 3]], { x: lerp(-80, 300, k), y: lerp(980, 860, k), s: 120, hat: i % 2 ? 'fedora' : 'none', face: { eyes: 'normal', mouth: 'smile' }, legs: walkLegs(t + i), arms: walkArms(t + i) })); }
  const n = Math.round(kf(lt, [[1.4, 1500], [2.2, 2500]]) / 10) * 10;
  HUD(ctx); bigNumber(ctx, 'CHICAGO, 1915', 540, 250, 120, clamp((lt - .1) / .12), '#fff');
  if (lt > 1.4) { bigNumber(ctx, '~' + n.toLocaleString('en-US') + ' ABOARD', 540, 420, 80, clamp((lt - 1.4) / .12), QGOLD); }
  if (lt > 3.0) tag(ctx, 'COMPANY PICNIC', 540, 1580, 60, QGOLD, INK, clamp((lt - 3.0) / .2));
});
// C - the ship never left the dock
S(8.96, 10.57, 'whip', (ctx, lt, t) => {
  const cam = { x: 300, y: 980, z: kf(lt, [[0, 1.3], [1.6, 1.5]]) }; dockScene(ctx, cam, t); eastland(ctx, 640, 1060, .95, 0, 4, t);
  applyCam(ctx, cam, 1); line(ctx, 60, 990, 320, 1010, 12, '#d9c9a0'); rrect(ctx, 40, 950, 50, 60, 8); fillStroke(ctx, '#3a3a3a', 6);
  HUD(ctx); bigNumber(ctx, 'NEVER LEFT', 540, 250, 140, clamp(lt / .12), '#fff'); tag(ctx, 'THE DOCK', 540, 410, 66, QGOLD, INK, clamp((lt - .4) / .2));
});
// D - it slowly leaned, then rolled onto its side
S(10.57, 13.46, 'whip', (ctx, lt, t) => {
  const r = kf(lt, [[0, 0], [1.4, .25], [2.4, Math.PI / 2 - .05]]), sp = clamp((lt - 2.2) / .3), sh = shake(t, 14 * sp * (1 - clamp(lt - 2.6)), 1, 2), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1.0 };
  dockScene(ctx, cam, t); eastlandEnd(ctx, 560, 1090, 1.0, r, t); ctx.fillStyle = 'rgba(46,90,106,.8)'; ctx.fillRect(160, 1040, 1600, 1400); if (sp > 0) { for (let i = 0; i < 10; i++) { const R = rng(i), k = clamp(lt - 2.3); circle(ctx, 500 + R() * 500, 1030 - k * 200 * R() + k * k * 200, 16 + R() * 12); ctx.fillStyle = 'rgba(220,240,255,.8)'; ctx.fill(); } }
  HUD(ctx); bigNumber(ctx, lt < 1.6 ? 'LEANING...' : 'ROLLED OVER', 540, 250, 130, clamp(lt / .12), lt < 1.6 ? '#fff' : '#ff6a5a');
});
// E - hundreds trapped below deck, in water just 6 metres deep
S(13.46, 17.70, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960 + kf(lt, [[0, -100], [4.2, 80]]), z: 1.0 }; applyCam(ctx, cam, 1);
  ctx.fillStyle = '#8ab0cc'; ctx.fillRect(-600, -400, 2400, 900); ctx.fillStyle = '#1f4a5a'; ctx.fillRect(-600, 500, 2400, 1500); ctx.fillStyle = '#4a3a2a'; ctx.fillRect(-600, 1380, 2400, 700);
  eastlandEnd(ctx, 420, 1380, 1.6, Math.PI / 2 - .05, t);
  for (let i = 0; i < 4; i++) { circle(ctx, 420 + i * 70, 820 + i * 110, 26); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); }
  line(ctx, 960, 500, 960, 1380, 8, '#ffd23a'); line(ctx, 930, 500, 990, 500, 8, '#ffd23a'); line(ctx, 930, 1380, 990, 1380, 8, '#ffd23a');
  HUD(ctx); bigNumber(ctx, 'TRAPPED BELOW', 540, 250, 116, clamp(lt / .12), '#fff'); if (lt > 1.8) tag(ctx, 'WATER ONLY ~6 M DEEP', 540, 1580, 58, '#ff5a4a', '#fff', clamp((lt - 1.8) / .2));
});
// F - the twist: extra lifeboats added after the Titanic may have made it top-heavy (Mr. Question cameo)
S(17.70, 23.02, 'whip', (ctx, lt, t) => {
  const nb = 4 + Math.min(4, Math.floor(clamp((lt - 1.8) / 2) * 5)), r = Math.sin(t * 1.6) * .03 * (1 + (nb - 4) * .8);
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [5.3, 1.1]]) }; dockScene(ctx, cam, t);
  eastland(ctx, 600, 1060, .82, r, nb, t);
  if (lt > 1.8) { const k = clamp((lt - 1.8) / 2) * 5 % 1; rrect(ctx, 300 + (nb - 4) * 120, 500 - 200 * (1 - k), 90, 34, 16); fillStroke(ctx, '#f4f1ea', 5); }
  HUD(ctx); bigNumber(ctx, 'AFTER THE TITANIC', 540, 250, 96, clamp((lt - .6) / .12), '#fff'); if (lt > 1.6) tag(ctx, 'EXTRA LIFEBOATS', 540, 410, 62, QGOLD, INK, clamp((lt - 1.6) / .2));
  if (lt > 3.8) tag(ctx, 'TOP-HEAVY?', 540, 1580, 66, '#ff5a4a', '#fff', clamp((lt - 3.8) / .2));
  qCameo(ctx, t, (lt - 3.9) / .35, 'suspicious');
});
// G - the safety rule may have helped sink it
S(23.02, 25.41, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, 60], [2.4, -60]]), y: 960, z: kf(lt, [[0, 1.0], [2.4, 1.1]]) }; applyCam(ctx, cam, 1); ctx.fillStyle = '#26303c'; ctx.fillRect(-600, -400, 2400, 2800);
  newspaper(ctx, 540, 860, 620, 700, 'MORE LIFEBOATS', -.04 + Math.sin(t) * .01, 'NEW SAFETY RULE, 1915', 'SAFETY NOTICE');
  if (lt > 1.0) { ctx.save(); ctx.translate(540, 900); ctx.rotate(-.18); const k = backOut(clamp((lt - 1.0) / .25)); ctx.scale(k, k); rrect(ctx, -290, -80, 580, 160, 18); ctx.lineWidth = 16; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'BACKFIRED?', 0, 0, 100, '#e0392f', null, 0); ctx.restore(); }
  HUD(ctx); bigNumber(ctx, 'THE SAFETY RULE', 540, 250, 110, clamp(lt / .12), '#fff');
});
// H - Professor: I think about that every time I board a boat, because... (loops into "844 drowned on a ship still tied up")
S(25.41, 28.85, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.4, 1.08]]) }; dockScene(ctx, cam, t); eastland(ctx, 760, 1060, .55, Math.sin(t * 1.4) * .05 + (lt > 2 ? clamp(lt - 2) * .4 : 0), 6, t);
  HUD(ctx); drawProfessor(ctx, { x: 340, y: 1300, s: 600, t, mood: lt > 2 ? 'scared' : 'grave', props: 'book' });
  tag(ctx, 'EVERY TIME I BOARD A BOAT', 540, 250, 58, QGOLD, INK, clamp((lt - .2) / .2)); darkVignette(ctx, .25);
});
