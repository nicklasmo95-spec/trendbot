// Great Smog 1952 - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at "prize cows choked".
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const LONDONER = o => LOCAL(['#4a4a5a', '#3e3e4e'], Object.assign({ hat: 'fedora', hatCol: '#2c2a2e' }, o));
function london(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .05); drawSky(ctx, o.sky || '#8a8468', o.sky2 || '#c9bd8a');
  applyCam(ctx, cam, .35); for (let i = 0; i < 9; i++) drawBuilding(ctx, -60 + i * 150, 1080, 130, 240 + (i * 61) % 200, '#5a5048', { lit: o.lit ?? .5 });
  clockTower(ctx, 860, 1080, .9);
  for (let i = 0; i < 5; i++) { const x = 40 + i * 260, top = 760 + (i * 37) % 120; rrect(ctx, x, top, 34, 90, 4); fillStroke(ctx, '#6a4a3a', 4);
    if (o.smoke !== 0) for (let k = 0; k < 4; k++) { const q = ((t * .35 + k / 4 + i * .2) % 1); circle(ctx, x + 17 + q * 40, top - q * 160 * (o.lid ? .5 : 1), 18 + q * 40); ctx.fillStyle = `rgba(60,55,45,${.5 * (1 - q)})`; ctx.fill(); } }
  applyCam(ctx, cam, 1); ctx.fillStyle = '#4a4640'; ctx.fillRect(-800, 1080, 2700, 1200);
}
// A - hook: a fog killed 12,000 people in London (frame 0: number + yellow fog)
S(0.00, 2.74, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.05], [2.7, 1.12]]) };
  london(ctx, cam, t); smog(ctx, .75, t);
  HUD(ctx); drawProfessor(ctx, { x: 230, y: 1250, s: 420, t, mood: 'grave', props: 'candle' });
  bigNumber(ctx, '12,000 DEAD', 540, 260, 130, 1, '#fff'); tag(ctx, 'FROM A FOG', 540, 410, 64, '#ff5a4a', '#fff', clamp((lt - .3) / .15)); tag(ctx, 'LONDON', 540, 1560, 60, QGOLD, INK, clamp((lt - 1.8) / .2));
});
// B - December 1952: cold air trapped the smoke from a million coal fires
S(2.74, 8.94, 'whip', (ctx, lt, t) => {
  const lid = clamp((lt - 1.0) / .6), cam = { x: 540, y: 960, z: kf(lt, [[0, .98], [6.2, 1.06]]) };
  london(ctx, cam, t, { sky: '#7f9ab0', sky2: '#c9d6de', lid: lid > 0 }); HUD(ctx);
  if (lid > 0) { const y = lerp(-200, 620, ease(lid)); ctx.fillStyle = 'rgba(160,200,235,.75)'; ctx.fillRect(0, y - 140, W, 140); line(ctx, 0, y, W, y, 6, '#3a5a7a'); text(ctx, 'COLD, STILL AIR', 540, y - 70, 56, '#fff', INK, 8);
    smog(ctx, clamp((lt - 2.2) / 2.5) * .7, t); }
  bigNumber(ctx, 'DECEMBER 1952', 540, 260, 104, clamp(lt / .15), '#fff');
  tag(ctx, '1,000,000 COAL FIRES', 540, 1560, 60, '#ff5a4a', '#fff', clamp((lt - 4.5) / .2));
});
// C - for 5 days, people could barely see a few metres
S(8.94, 12.49, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 380], [3.5, 700]]), y: 960, z: kf(lt, [[0, 1.0], [3.5, 1.25]]) };
  london(ctx, cam, t, { lit: .8 }); applyCam(ctx, cam, 1); streetLamp(ctx, 760, 1260, 380, 1);
  drawStick(ctx, LONDONER({ x: 330 + lt * 70, y: 1260, s: 320, legs: walkLegs(t * .6), arms: { L: [1.5, .1], R: [1.5, -.1] }, face: { eyes: 'squint', mouth: 'flat' } }));
  smog(ctx, .62, t); HUD(ctx);
  bigNumber(ctx, '5 DAYS', 540, 260, 140, clamp(lt / .15), '#fff');
  if (lt > 2.2) { const k = clamp((lt - 2.2) / .3); line(ctx, 300, 1500, 300 + 480 * k, 1500, 8, '#fff'); tag(ctx, 'A FEW METRES', 540, 1580, 56, QGOLD, INK, k); }
});
// D - buses stopped, ambulances couldn't find their way
S(12.49, 15.59, 'cut', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 420], [3.1, 680]]), y: 960, z: kf(lt, [[0, 1.0], [3.1, 1.15]]) }, amb = clamp((lt - 1.1) / .3);
  london(ctx, cam, t, { lit: .8 }); applyCam(ctx, cam, 1);
  doubleBus(ctx, 380, 1270, .8); ctx.save(); ctx.globalCompositeOperation = 'lighter'; circle(ctx, 560, 1210, 50); ctx.fillStyle = 'rgba(255,230,150,.4)'; ctx.fill(); ctx.restore();
  if (amb > 0) { ctx.save(); ctx.translate(lerp(1300, 860, ease(amb)), 0); oldCar(ctx, 0, 1270, .7, t * amb, '#eef1f4'); rrect(ctx, -20, -1260 + 2380, 0, 0, 0); ctx.restore();
    ctx.save(); ctx.translate(lerp(1300, 860, ease(amb)), 1270); line(ctx, -30, -95, 30, -95, 14, '#e0392f'); line(ctx, 0, -125, 0, -65, 14, '#e0392f'); ctx.restore(); }
  smog(ctx, .5, t); HUD(ctx);
  bigNumber(ctx, 'BUSES STOPPED', 540, 260, 100, clamp(lt / .15), '#fff'); tag(ctx, 'AMBULANCES LOST', 540, 410, 60, '#ff5a4a', '#fff', clamp((lt - 1.3) / .2));
  if (lt > 2.1) text(ctx, '?', 860, 1000 + Math.sin(t * 5) * 8, 120, QGOLD, INK, 10);
});
// E - it crept indoors; shows cancelled because nobody could see the stage
S(15.59, 20.59, 'whip', (ctx, lt, t) => {
  const fog = clamp((lt - .5) / 2.2);
  ctx.fillStyle = '#3a1e22'; ctx.fillRect(0, 0, W, H);
  rrect(ctx, 90, 380, 900, 560, 10); fillStroke(ctx, '#7a2a2a', 8); rrect(ctx, 150, 440, 780, 470, 6); fillStroke(ctx, '#d9b27a', 6);
  for (let i = 0; i < 2; i++) drawStick(ctx, LOCAL(['#5a3a7a', '#5a3a7a'], { x: 420 + i * 260, y: 880, s: 260, hat: 'none', arms: { L: [2.2 + Math.sin(t * 3 + i) * .3, .2], R: [.4, -.2] }, face: { eyes: 'happy', mouth: 'smile' } }));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { circle(ctx, 140 + c * 160 + (r % 2) * 60, 1160 + r * 110, 46); fillStroke(ctx, '#2a1a1e', 5); }
  smog(ctx, fog * .9, t);
  HUD(ctx); tag(ctx, 'INDOORS TOO', 540, 260, 70, '#fff', INK, clamp((lt - .6) / .2));
  if (lt > 2.2) { const k = clamp((lt - 2.2) / .25); ctx.save(); ctx.translate(540, 660); ctx.rotate(-.18); ctx.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); ctx.globalAlpha = k; rrect(ctx, -330, -80, 660, 160, 18); ctx.lineWidth = 14; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'CANCELLED', 0, 6, 104, '#e0392f', null, 0); ctx.restore(); }
  tag(ctx, "CAN'T SEE THE STAGE", 540, 1580, 56, QGOLD, INK, clamp((lt - 3.2) / .2));
});
// F - at a cattle show, prize cows choked to death (Mr. Question cameo)
S(20.59, 23.69, 'whip', (ctx, lt, t) => {
  const down = clamp((lt - 1.9) / .5);
  ctx.fillStyle = '#6a5a48'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#c9b27a'; ctx.fillRect(0, 1080, W, 900);
  for (let i = 0; i < 4; i++) line(ctx, 100 + i * 290, 700, 100 + i * 290, 1100, 14, '#4a3a2c'); line(ctx, 60, 760, 1020, 760, 12, '#4a3a2c');
  drawCow(ctx, 330, 1180, 1.9, 1, 0, t); drawCow(ctx, 780, 1180, 1.9, -1, down, t);
  rrect(ctx, 250, 800, 160, 60, 8); fillStroke(ctx, '#3a6ab0', 5); text(ctx, '1ST', 330, 832, 38, '#fff');
  smog(ctx, .55, t); HUD(ctx);
  bigNumber(ctx, 'PRIZE COWS', 540, 260, 120, clamp(lt / .15), '#fff'); tag(ctx, 'CHOKED', 540, 410, 72, '#ff5a4a', '#fff', clamp((lt - 1.9) / .2));
  qCameo(ctx, t, (lt - 1.2) / .35, 'scared');
});
// G - officials blamed 4,000 deaths; later studies said around 12,000
S(23.69, 29.82, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(0, 0, W, H);
  const n = lt < 4.6 ? Math.floor(clamp((lt - 1.4) / 1) * 40) : 40 + Math.floor(clamp((lt - 4.6) / .9) * 80);
  for (let i = 0; i < n; i++) { const x = 120 + (i % 15) * 60, y = 600 + Math.floor(i / 15) * 66; line(ctx, x, y - 26, x, y + 26, 8, '#9a9aa6'); line(ctx, x - 16, y - 8, x + 16, y - 8, 8, '#9a9aa6'); }
  if (lt < 1.4) newspaper(ctx, 540, 900, 520, 420, 'FOG DEATHS', -.04, 'LONDON, 1952', 'THE NEWS');
  HUD(ctx); bigNumber(ctx, lt < 4.6 ? '4,000?' : '12,000', 540, 300, 150, lt < 4.6 ? clamp((lt - 1.4) / .2) : clamp((lt - 4.6) / .15), lt < 4.6 ? '#fff' : '#ff5a4a');
  tag(ctx, lt < 3.2 ? 'OFFICIAL COUNT' : 'LATER STUDIES', 540, 460, 60, lt < 3.2 ? '#fff' : QGOLD, INK, clamp((lt - .2) / .2));
  if (lt > 4.6) cross(ctx, 540, 1560, 0, 0);
});
// H - four years later, Britain passed its Clean Air Act
S(29.82, 32.80, 'whip', (ctx, lt, t) => {
  const clear = clamp((lt - 1.4) / 1.2), cam = { x: 540, y: 960, z: 1.02 };
  london(ctx, cam, t, { sky: '#7fb0d8', sky2: '#e6f0f4', smoke: 0, lit: .2 }); smog(ctx, .6 * (1 - clear), t); HUD(ctx);
  ctx.save(); ctx.translate(540, 1320); ctx.rotate(.04); rrect(ctx, -260, -180, 520, 360, 10); fillStroke(ctx, '#f1ead8', 7); text(ctx, 'CLEAN AIR ACT', 0, -100, 54, INK, null, 0, 'Lora', 700); text(ctx, '1956', 0, -30, 46, '#555', null, 0, 'Lora', 400);
  for (let i = 0; i < 3; i++) line(ctx, -200, 40 + i * 40, 200, 40 + i * 40, 10, 'rgba(60,60,60,.35)'); ctx.restore();
  bigNumber(ctx, '4 YEARS LATER', 540, 260, 104, clamp(lt / .15), '#fff'); tag(ctx, 'NEW LAW', 540, 410, 60, '#5aa36a', '#fff', clamp((lt - 1.6) / .2));
});
// I - Professor: I'm glad London smells different now, because back then... (loops into "A fog killed 12,000")
S(32.80, 36.50, 'whip', (ctx, lt, t) => {
  const back = clamp((lt - 2.2) / 1.2), cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.6, 1.08]]) };
  london(ctx, cam, t, { sky: '#7fb0d8', sky2: '#e6f0f4', smoke: back > 0 ? 1 : 0, lit: .3 }); smog(ctx, back * .75, t); HUD(ctx);
  drawProfessor(ctx, { x: 420, y: 1250, s: 600, t, mood: back > 0 ? 'grave' : 'warm', props: 'book' });
  tag(ctx, back > 0 ? 'BACK THEN...' : 'LONDON TODAY', 540, 260, 74, back > 0 ? '#ff5a4a' : QGOLD, back > 0 ? '#fff' : INK, clamp((lt - .2) / .2)); darkVignette(ctx, .3);
});
