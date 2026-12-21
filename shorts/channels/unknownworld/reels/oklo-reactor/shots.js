// Oklo natural reactor - CASE #26. Seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at the chain-reaction reveal.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function trefoil(ctx, x, y, r, rot = 0, col = '#ffd23a') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); circle(ctx, 0, 0, r * 1.15); fillStroke(ctx, col, 8);
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - Math.PI / 2; ctx.beginPath(); ctx.moveTo(Math.cos(a - .52) * r * .25, Math.sin(a - .52) * r * .25); ctx.arc(0, 0, r, a - .52, a + .52); ctx.arc(0, 0, r * .25, a + .52, a - .52, true); ctx.closePath(); ctx.fillStyle = INK; ctx.fill(); }
  circle(ctx, 0, 0, r * .17); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
function rock(ctx, glow = 0, t = 0, water = 0) {
  ctx.fillStyle = '#5a4a3e'; ctx.fillRect(-600, -400, 2400, 2800); const R = rng(4);
  for (let i = 0; i < 40; i++) { ellipse(ctx, R() * 1500 - 200, R() * 2200 - 200, 40 + R() * 80, 20 + R() * 40, R() * 3); ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fill(); }
  if (water > 0) { ctx.fillStyle = `rgba(80,160,220,${.55 * water})`; for (let i = 0; i < 7; i++) { const x = 80 + i * 150 + Math.sin(t + i) * 10; rrect(ctx, x, 300, 26, 1300 * water, 13); ctx.fill(); } }
  for (let i = 0; i < 9; i++) { const R2 = rng(i + 20), x = 120 + R2() * 840, y = 500 + R2() * 900; ellipse(ctx, x, y, 46, 32, R2()); fillStroke(ctx, glow > 0 ? mix('#c9c24a', '#fff6a0', glow) : '#a8a03a', 5);
    if (glow > 0) { circle(ctx, x, y, 90 + Math.sin(t * 8 + i) * 12); ctx.fillStyle = `rgba(160,230,255,${.25 * glow})`; ctx.fill(); } }
}
// A - hook: nature ran a nuclear reactor 2 billion years ago (glowing rock from frame 0)
S(0.00, 3.56, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.12], [3.5, 1.0]]) }; applyCam(ctx, cam, 1); rock(ctx, .7 + .3 * Math.sin(t * 5), t, .6);
  HUD(ctx); trefoil(ctx, 540, 830, 150, t * .6);
  bigNumber(ctx, '2 BILLION', 540, 240, 150, 1, '#fff'); tag(ctx, 'YEARS AGO', 540, 400, 62, '#fff', INK, 1); tag(ctx, 'A NATURAL NUCLEAR REACTOR', 540, 1580, 54, QGOLD, INK, clamp((lt - 1.0) / .2));
});
// B - 1972: French workers found uranium from Gabon was slightly off
S(3.56, 8.73, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, -60], [5, 60]]), y: 960, z: kf(lt, [[0, 1.0], [5, 1.08]]) };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#dfe6ea'; ctx.fillRect(-600, -400, 2400, 1500); ctx.fillStyle = '#9aa8b0'; ctx.fillRect(-600, 1100, 2400, 1000);
  rrect(ctx, 120, 980, 840, 40, 6); fillStroke(ctx, '#8a6a4a', 6);
  rrect(ctx, 560, 640, 360, 300, 16); fillStroke(ctx, '#3a4a5a', 7); rrect(ctx, 590, 670, 300, 200, 8); fillStroke(ctx, '#0e2a1e', 5);
  const off = lt > 2.6; text(ctx, off ? '0.717%' : '0.720%', 740, 770, 72, off ? '#ff6a5a' : '#7fe08a', null, 0);
  rrect(ctx, 260, 900, 160, 80, 10); fillStroke(ctx, '#e9e4b0', 5); text(ctx, 'U-235', 340, 940, 34, INK, null, 0);
  drawStick(ctx, LOCAL(['#f4f4f4', '#f4f4f4'], { x: 300, y: 1230, s: 300, face: { eyes: off ? 'wide' : 'normal', mouth: off ? 'o' : 'flat', look: [1, -.5] }, arms: { L: [.3, -.2], R: off ? [2.5, .3] : [1.2, .9] } }));
  HUD(ctx); bigNumber(ctx, '1972', 540, 250, 150, clamp((lt - .1) / .12), '#fff'); tag(ctx, 'URANIUM FROM GABON', 540, 410, 58, QGOLD, INK, clamp((lt - .8) / .2));
  if (off) tag(ctx, 'SLIGHTLY OFF', 540, 1580, 62, '#ff5a4a', '#fff', clamp((lt - 2.7) / .2));
});
// C - some of its fuel was missing, as if it had already been used
S(8.73, 12.08, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.3, 1.1]]) }; applyCam(ctx, cam, 1); ctx.fillStyle = '#2a3440'; ctx.fillRect(-600, -400, 2400, 2800);
  const lvl = kf(lt, [[0, 1], [1.4, .72]]); rrect(ctx, 340, 520, 400, 620, 30); fillStroke(ctx, '#3a4450', 8);
  ctx.save(); rrect(ctx, 340, 520, 400, 620, 30); ctx.clip(); ctx.fillStyle = '#c9c24a'; ctx.fillRect(340, 520 + 620 * (1 - lvl), 400, 620 * lvl);
  for (let i = 0; i < 6; i++) { circle(ctx, 380 + i * 60, 520 + 620 * (1 - lvl) - 10 + Math.sin(t * 4 + i) * 6, 14); ctx.fillStyle = '#e8e06a'; ctx.fill(); } ctx.restore();
  rrect(ctx, 340, 520, 400, 620, 30); fillStroke(ctx, null, 8); line(ctx, 340, 520 + 620 * .28, 740, 520 + 620 * .28, 6, '#ff5a4a');
  HUD(ctx); bigNumber(ctx, 'FUEL MISSING', 540, 250, 120, clamp(lt / .12), '#fff'); if (lt > 1.5) tag(ctx, 'ALREADY USED?', 540, 1580, 62, QGOLD, INK, clamp((lt - 1.5) / .2));
  if (lt > 1.5) text(ctx, '?', 870 + Math.sin(t * 4) * 10, 760, 160, QGOLD, INK, 12);
});
// D - scientists found the answer deep in the Oklo mine
S(12.08, 15.35, 'whip', (ctx, lt, t) => {
  if (lt < 1.4) { ctx.fillStyle = '#1e3a5a'; ctx.fillRect(0, 0, W, H); mapCard(ctx, 540, 820, 760, 860, clamp((lt - .3) / .3), t, { rot: -.03 + Math.sin(t) * .01, pin: [.41, .53], hl: [.41, .53] });
    HUD(ctx); bigNumber(ctx, 'GABON', 540, 250, 140, clamp(lt / .12), '#fff'); return; }
  const l2 = lt - 1.4, cam = { x: 540, y: 960 + kf(l2, [[0, -80], [1.9, 60]]), z: kf(l2, [[0, 1.0], [1.9, 1.12]]) };
  applyCam(ctx, cam, 1); rock(ctx, 0, t, 0); rrect(ctx, 200, 640, 680, 420, 200); ctx.fillStyle = '#1a140e'; ctx.fill();
  drawLantern(ctx, 360, 720, .8, 1, t); for (let i = 0; i < 2; i++) drawStick(ctx, LOCAL(['#d9a040', '#d9a040'], { x: 470 + i * 200, y: 1040, s: 200, hat: 'fedora', hatCol: '#e0b030', face: { eyes: 'wide', mouth: 'o', look: [i ? -1 : 1, 0] } }));
  HUD(ctx); bigNumber(ctx, 'OKLO MINE', 540, 250, 140, clamp(l2 / .12), '#fff');
});
// E - groundwater had triggered real chain reactions in the rock (Mr. Question cameo)
S(15.35, 19.06, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, 60], [3.7, -60]]), y: 960, z: kf(lt, [[0, 1.0], [3.7, 1.1]]) }; applyCam(ctx, cam, 1);
  const w = clamp(lt / 1.3), g = clamp((lt - 1.3) / .6); rock(ctx, g * (.8 + .2 * Math.sin(t * 9)), t, w);
  if (g > 0) for (let i = 0; i < 8; i++) { const R = rng(i + 30), x0 = 200 + R() * 700, y0 = 600 + R() * 700, a = R() * TAU, L = 120 * g; line(ctx, x0, y0, x0 + Math.cos(a + t) * L, y0 + Math.sin(a + t) * L, 7, 'rgba(255,255,200,.85)'); }
  HUD(ctx); bigNumber(ctx, 'GROUNDWATER', 540, 250, 120, clamp(lt / .12), '#9fd0ff'); if (lt > 1.4) tag(ctx, 'REAL CHAIN REACTIONS', 540, 410, 58, QGOLD, INK, clamp((lt - 1.4) / .2));
  qCameo(ctx, t, (lt - 1.8) / .35, 'wow');
});
// F - on for 30 minutes, boiled dry, cooled, started again
S(19.06, 23.34, 'whip', (ctx, lt, t) => {
  const ph = Math.floor(lt / 1.07) % 4, lp = (lt % 1.07) / 1.07; const on = ph === 0, boil = ph === 1, cool = ph === 2, again = ph === 3;
  const cam = { x: 540, y: 960 + (on || again ? shake(t, 4, 3, 1)[1] : 0), z: 1.0 + ph * .03 }; applyCam(ctx, cam, 1);
  rock(ctx, on || again ? 1 : boil ? 1 - lp : 0, t, on || again ? 1 : boil ? 1 - lp : cool ? lp * .3 : 0);
  if (boil) for (let i = 0; i < 12; i++) { const R = rng(i), k = (lp + R()) % 1; circle(ctx, 100 + R() * 880, 1400 - k * 1100, 30 + k * 40); ctx.fillStyle = `rgba(240,240,240,${.6 * (1 - k)})`; ctx.fill(); }
  HUD(ctx); const lab = ['ON: ~30 MIN', 'BOILS DRY', 'COOLS DOWN', 'STARTS AGAIN'][ph], col = ['#ffd23a', '#ff8a5a', '#9fd0ff', '#7fe08a'][ph];
  bigNumber(ctx, lab, 540, 250, 116, clamp(lp / .12 + .3), col);
  for (let i = 0; i < 4; i++) { circle(ctx, 390 + i * 100, 420, 22); fillStroke(ctx, i === ph ? col : '#444', 5); }
});
// G - for hundreds of thousands of years
S(23.34, 25.09, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.15], [1.75, 1.0]]) }; applyCam(ctx, cam, 1); rock(ctx, .5 + .5 * Math.sin(t * 14), t, .5 + .5 * Math.sin(t * 14));
  HUD(ctx); const n = Math.round(kf(lt, [[0, 1000], [1.6, 200000]]) / 1000) * 1000;
  bigNumber(ctx, n.toLocaleString('en-US'), 540, 760, 150, clamp(lt / .1 + .4), '#fff'); tag(ctx, 'YEARS OF ON / OFF (EST.)', 540, 950, 60, QGOLD, INK, clamp((lt - .3) / .2));
});
// H - Professor: I love that we weren't first, and that... (loops into "nature ran a nuclear reactor")
S(25.09, 28.20, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.1, 1.08]]) }; applyCam(ctx, cam, 1); rock(ctx, .6 + .3 * Math.sin(t * 5), t, .4);
  HUD(ctx); trefoil(ctx, 820, 760, 90, t * .6); drawProfessor(ctx, { x: 380, y: 1300, s: 600, t, mood: lt > 1.3 ? 'wow' : 'smug', props: 'book' });
  tag(ctx, 'WE WEREN\'T FIRST', 540, 250, 66, QGOLD, INK, clamp((lt - .2) / .2)); darkVignette(ctx, .25);
});
