// Mount Pelee 1902 - CASE #24. Seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question when the prisoner is found alive.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function town(ctx, base, ruin = 0, t = 0) {
  const cols = ['#e9c99a', '#d98a6a', '#f1e0b8', '#c9a27a'];
  for (let i = 0; i < 8; i++) { const x = -60 + i * 160, h = 150 + (i * 53) % 90;
    if (ruin < .5) drawBuilding(ctx, x, base, 130, h, mix(cols[i % 4], '#5a5050', ruin * 2), { roof: mix('#b8483a', '#4a4040', ruin * 2) });
    else { ctx.beginPath(); ctx.moveTo(x - 65, base); ctx.lineTo(x - 65, base - h * .8); ctx.lineTo(x - 20, base - h * .5); ctx.lineTo(x + 10, base - h * .9); ctx.lineTo(x + 65, base - h * .4); ctx.lineTo(x + 65, base); ctx.closePath(); fillStroke(ctx, '#9a8a80', 6); } }
}
function mountain(ctx, x, base, smoke, t) { volcano(ctx, x, base, 1500, 620, smoke, t); }
function cell(ctx, t, glow = 1) {
  ctx.fillStyle = '#3a3438'; ctx.fillRect(0, 0, W, H);
  for (let r = 0; r < 24; r++) for (let c = 0; c < 6; c++) { rrect(ctx, (c - (r % 2) * .5) * 200, r * 90, 196, 86, 6); ctx.fillStyle = r % 3 ? '#4a4248' : '#433c42'; ctx.fill(); }
  ctx.fillStyle = '#29242a'; ctx.fillRect(0, 1180, W, 800);
  rrect(ctx, 650, 330, 230, 150, 8); ctx.fillStyle = `rgb(${255 * glow | 0},${120 * glow | 0},40)`; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  for (let i = 1; i < 5; i++) line(ctx, 650 + i * 46, 330, 650 + i * 46, 480, 10);
}
// A - hook: 28,000 died; one survivor was locked in jail (cell visible from frame 0)
S(0.00, 3.84, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.15], [3.8, 1.0]]) };
  applyCam(ctx, cam, 1); cell(ctx, t, .8 + .2 * Math.sin(t * 6));
  const R = rng(2); ctx.fillStyle = 'rgba(255,170,90,.6)'; for (let i = 0; i < 26; i++) { circle(ctx, 700 + R() * 160, 400 + ((R() * 200 + lt * 160) % 500), 5); ctx.fill(); }
  drawStick(ctx, LOCAL(['#d9cfb8', '#d9cfb8'], { x: 420, y: 1180, s: 500, face: { eyes: 'wide', mouth: 'o', look: [1, -.6] }, arms: { L: [2.4, 1.5], R: [2.4, 1.5] } }));
  HUD(ctx); bigNumber(ctx, '28,000 DIED', 540, 230, 130, 1, '#fff'); tag(ctx, 'ONE SURVIVOR: IN JAIL', 540, 1580, 60, QGOLD, INK, clamp((lt - 1.4) / .2));
});
// B - 1902: Mount Pelee on Martinique had been rumbling for weeks
S(3.84, 8.22, 'whip', (ctx, lt, t) => {
  const sh = shake(t, 6 * (lt > 2 ? 1 : 0), 3, 2), cam = { x: 540 + kf(lt, [[0, -60], [4.4, 60]]) + sh[0], y: 960 + sh[1], z: 1.0 };
  applyCam(ctx, cam, .05); drawSky(ctx, '#7fb8de', '#f2e6c6'); applyCam(ctx, cam, .3); mountain(ctx, 540, 1000, clamp(lt / 3) * .5, t);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#6a9a4a'; ctx.fillRect(-600, 1000, 2400, 200); drawSea(ctx, 1180, t, 2600);
  town(ctx, 1110, 0, t);
  HUD(ctx); bigNumber(ctx, '1902', 540, 240, 150, clamp((lt - .1) / .15), '#fff'); tag(ctx, 'MOUNT PELÉE, MARTINIQUE', 540, 400, 54, QGOLD, INK, clamp((lt - .7) / .2));
  if (lt > 2.3) tag(ctx, 'RUMBLING FOR WEEKS', 540, 1580, 58, '#ff5a4a', '#fff', clamp((lt - 2.3) / .2));
});
// C - officials said the town of Saint-Pierre was safe
S(8.22, 11.00, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [2.8, 1.1]]) };
  applyCam(ctx, cam, .05); drawSky(ctx, '#9ab8cc', '#efe2c4'); applyCam(ctx, cam, .3); mountain(ctx, 820, 1000, .45, t); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#c9b08a'; ctx.fillRect(-600, 1000, 2400, 1000);
  rrect(ctx, 300, 900, 260, 200, 8); fillStroke(ctx, '#8a5a3a', 6);
  drawStick(ctx, LOCAL(['#2c2a2e', '#2c2a2e'], { x: 430, y: 900, s: 260, hat: 'fedora', hatCol: '#222', face: { eyes: 'smug', mouth: 'smile' }, arms: { L: [.3, -.2], R: [2.6 + Math.sin(t * 5) * .2, .2] } }));
  for (let i = 0; i < 4; i++) drawStick(ctx, LOCAL(['#5a6a8a', '#7a5a4a'][i % 2] ? ['#5a6a8a', '#5a6a8a'] : ['#7a5a4a', '#7a5a4a'], { x: 650 + i * 110, y: 1190, s: 150, face: { eyes: 'normal', mouth: 'flat', look: [-1, -.3] } }));
  HUD(ctx); bigNumber(ctx, '"IT\'S SAFE."', 540, 240, 130, clamp((lt - .2) / .15), '#7fe08a'); tag(ctx, 'SAINT-PIERRE', 540, 400, 60, QGOLD, INK, clamp((lt - 1.0) / .2));
});
// D - then a cloud of superhot gas raced down the mountain
S(11.00, 14.07, 'whip', (ctx, lt, t) => {
  const k = clamp(lt / 3), sh = shake(t, 10, 2, 4), cam = { x: 540 + sh[0], y: 960 + sh[1], z: 1.0 };
  applyCam(ctx, cam, .05); drawSky(ctx, '#6a6a72', '#c9a88a'); applyCam(ctx, cam, .3); mountain(ctx, 820, 1000, 1, t); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#6a8a4a'; ctx.fillRect(-600, 1000, 2400, 200); drawSea(ctx, 1180, t, 2600); town(ctx, 1110, 0, t);
  const fx = lerp(820, -200, k), fy = lerp(420, 1060, k);
  for (let i = 0; i < 16; i++) { const R = rng(i + 1), r = 90 + R() * 120; circle(ctx, fx + (R() - .2) * 500 * (.4 + k), fy - R() * 320 + Math.sin(t * 3 + i) * 12, r); ctx.fillStyle = `rgba(${90 + R() * 40 | 0},${80 + R() * 30 | 0},80,.92)`; ctx.fill(); }
  fireball(ctx, fx, fy, 160, t, .55);
  HUD(ctx); bigNumber(ctx, 'SUPERHOT GAS', 540, 240, 120, clamp(lt / .12), '#fff'); tag(ctx, 'RACING DOWNHILL', 540, 400, 60, '#ff5a4a', '#fff', clamp((lt - .8) / .2));
});
// E - in minutes, the town was gone
S(14.07, 15.89, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, 80], [1.8, -40]]), y: 960, z: kf(lt, [[0, 1.12], [1.8, 1.0]]) };
  applyCam(ctx, cam, .05); drawSky(ctx, '#4a4448', '#8a7a70'); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#5a5050'; ctx.fillRect(-600, 1000, 2400, 1000); town(ctx, 1110, 1, t);
  for (let i = 0; i < 6; i++) gasCloud(ctx, 100 + i * 180, 900 - ((t * 30 + i * 70) % 200), 160, 90, t, .5, '120,110,110');
  HUD(ctx); bigNumber(ctx, 'IN MINUTES', 540, 240, 140, clamp(lt / .12), '#fff'); tag(ctx, 'TOWN GONE', 540, 400, 66, '#ff5a4a', '#fff', clamp((lt - .5) / .2));
});
// F - but a prisoner, deep in a stone cell, was still alive (Mr. Question cameo)
S(15.89, 19.39, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, 120], [3.5, 0]]), y: 960, z: kf(lt, [[0, 1.0], [3.5, 1.12]]) };
  applyCam(ctx, cam, 1); cell(ctx, t, .5 + .2 * Math.sin(t * 4));
  const up = clamp((lt - 1.6) / .5);
  drawStick(ctx, LOCAL(['#d9cfb8', '#d9cfb8'], { x: 540, y: 1180, s: 500, face: { eyes: up > 0 ? 'wide' : 'closed', mouth: up > 0 ? 'o' : 'flat', look: [0, -1] }, arms: up > 0 ? { L: [2.6, .4], R: [2.6, .4] } : { L: [2.4, 1.5], R: [2.4, 1.5] } }));
  HUD(ctx); bigNumber(ctx, 'A PRISONER', 540, 230, 130, clamp(lt / .12), '#fff'); tag(ctx, 'STILL ALIVE', 540, 1580, 66, '#5aa36a', '#fff', clamp((lt - 1.6) / .2));
  qCameo(ctx, t, (lt - 1.9) / .35, 'wow');
});
// G - badly burned, dug out days later, then toured with a circus
S(19.39, 24.02, 'whip', (ctx, lt, t) => {
  const circ = lt > 2.2, cam = { x: 540 + kf(lt, [[0, -60], [2.2, 60], [4.6, -40]]), y: 960, z: 1.02 };
  if (!circ) { applyCam(ctx, cam, .05); drawSky(ctx, '#6a6468', '#b9a89a'); applyCam(ctx, cam, 1); ctx.fillStyle = '#5a5050'; ctx.fillRect(-600, 1000, 2400, 1000); town(ctx, 1110, 1, t);
    for (let i = 0; i < 2; i++) drawStick(ctx, LOCAL(['#3a4a5a', '#3a4a5a'], { x: 380 + i * 360, y: 1200, s: 200, hat: 'fedora', face: { eyes: 'wide', mouth: 'o', look: [i ? -1 : 1, 0] }, arms: { L: [2.2, .4], R: [2.2, .4] } }));
    drawStick(ctx, LOCAL(['#d9cfb8', '#d9cfb8'], { x: 560, y: 1200, s: 220, face: { eyes: 'tired', mouth: 'flat' }, arms: { L: [2.6, .6], R: [2.6, .6] } }));
    HUD(ctx); bigNumber(ctx, 'DAYS LATER', 540, 240, 130, clamp(lt / .12), '#fff'); tag(ctx, 'DUG OUT, BADLY BURNED', 540, 400, 54, '#ff5a4a', '#fff', clamp((lt - .6) / .2)); }
  else { const l2 = lt - 2.2; applyCam(ctx, cam, 1); ctx.fillStyle = '#2a1a3a'; ctx.fillRect(-600, 0, 2400, 2000);
    for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.moveTo(540, 120); ctx.lineTo(-200 + i * 160, 1200); ctx.lineTo(-120 + i * 160, 1200); ctx.closePath(); ctx.fillStyle = i % 2 ? '#c8322b' : '#f1ead8'; ctx.fill(); }
    ctx.fillStyle = '#8a5a3a'; ctx.fillRect(-600, 1120, 2400, 900); circle(ctx, 540, 720, 160 + Math.sin(t * 3) * 8); ctx.fillStyle = 'rgba(255,240,170,.35)'; ctx.fill();
    drawStick(ctx, LOCAL(['#d9cfb8', '#d9cfb8'], { x: 540, y: 1130, s: 260, face: { eyes: 'normal', mouth: 'smile' }, arms: { L: [2.6 + Math.sin(t * 4) * .2, .2], R: [2.6 - Math.sin(t * 4) * .2, .2] } }));
    HUD(ctx); bigNumber(ctx, 'THE CIRCUS', 540, 240, 140, clamp(l2 / .12), QGOLD); tag(ctx, 'HIS NEW JOB', 540, 400, 62, '#fff', INK, clamp((l2 - .5) / .2)); }
});
// H - Professor: I can't imagine being saved by a cell, when... (loops into "28,000 died")
S(24.02, 27.92, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.9, 1.1]]) };
  applyCam(ctx, cam, 1); cell(ctx, t, .6 + .3 * Math.sin(t * 5));
  drawProfessor(ctx, { x: 380, y: 1300, s: 600, t, mood: lt > 2 ? 'grave' : 'wow', props: 'candle' });
  HUD(ctx); tag(ctx, 'SAVED BY A JAIL CELL', 540, 240, 62, QGOLD, INK, clamp((lt - .2) / .2)); darkVignette(ctx, .3);
});
