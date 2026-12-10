// Mary Celeste, Dec 1872 - seconds of the voiceover (words.json)
const CAPTAIN = { cols: ['#2a3f8f', '#2a3f8f'], hat: 'captain', belt: true };
const WIFE = LOCAL(['#c44b7a', '#c44b7a'], { blush: true });
const SAILOR = { cols: PAL.blue, hat: 'sailor', belt: false };

function seaScene(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .08); drawSky(ctx, o.top || '#5a6f8a', o.bot || '#c9d6e2');
  applyCam(ctx, cam, .15); drawCloud(ctx, 200, 260, 110, 1, .7); drawCloud(ctx, 850, 380, 80, 2, .7);
  applyCam(ctx, cam, .45); drawSea(ctx, o.horizon || 820, t, 2600, ['#7fa9b8', '#3f7f98', '#1f5a78']);
  applyCam(ctx, cam, 1);
}
function fog(ctx, a) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const g = ctx.createLinearGradient(0, 500, 0, 1300); g.addColorStop(0, `rgba(220,228,235,0)`); g.addColorStop(.5, `rgba(220,228,235,${a})`); g.addColorStop(1, `rgba(220,228,235,0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }

const SHOTS = [];
// A - hook: a ship found sailing, 1872, on frame 1
SHOTS.push({ start: 0, end: 2.85, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 860 + hh[1], z: 1.0 + lt * .06 };
  seaScene(ctx, t, cam);
  drawShip(ctx, 560, 1000, 1.05, t, { flag: '#c9302c', hull: '#3b3a3f', stripe: '#e2b04a', sail: '#ece3cc', ph: 1 });
  fog(ctx, .35);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const punch = kf(lt, [[.4, 1], [.55, 1.12, backOut], [.8, 1]]);
  ctx.save(); ctx.translate(540, 300); ctx.scale(punch, punch); text(ctx, '1872', 0, 0, 200, '#fff', INK, 30); ctx.restore();
  tag(ctx, 'FOUND SAILING', 540, 460, 60, '#ffd23a', INK, 1);
  darkVignette(ctx, .4);
} });
// B - 10 people missing
SHOTS.push({ start: 2.85, end: 4.42, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1.05 };
  applyCam(ctx, cam, .08); drawSky(ctx, '#5a6f8a', '#c9d6e2');
  applyCam(ctx, cam, 1);
  drawBulwark(ctx, 900, 150); drawDeckFloor(ctx, 900);
  for (let i = 0; i < 10; i++) { const x = 130 + (i % 5) * 205, y = 1000 + Math.floor(i / 5) * 160, k = clamp((lt - .8 - i * .04) / .4);
    drawStick(ctx, { x, y, s: 210, sil: `rgba(30,30,50,${.9 * (1 - k * .7)})`, shadow: false }); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, '10 MISSING', 540, 380, 130, clamp(lt / .15), '#ff5a4a');
} });
// C - the Mary Celeste, drifting off the Azores, still in good shape
SHOTS.push({ start: 4.42, end: 8.17, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: kf(lt, [[0, 420], [3.7, 640]]), y: 880, z: 1.1 };
  seaScene(ctx, t, cam, { top: '#6f8fae', bot: '#dfe8ee' });
  drawShip(ctx, 560, 1060, .85, t, { flag: '#c9302c', hull: '#3b3a3f', stripe: '#e2b04a', sail: '#ece3cc', ph: 2 });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'MARY CELESTE', 540, 290, 62, '#fff', INK, clamp((lt - .05) / .2));
  tag(ctx, 'OFF THE AZORES', 540, 410, 52, '#ffd23a', INK, clamp((lt - 1.6) / .2));
  const ok = clamp((lt - 2.5) / .25);
  if (ok > 0) { ctx.save(); ctx.translate(540, 560); ctx.scale(backOut(ok), backOut(ok)); circle(ctx, 0, 0, 60); fillStroke(ctx, '#3fa35b', 7);
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(-6, 24); ctx.lineTo(30, -22); ctx.lineWidth = 14; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
} });
// D - 1,701 barrels of alcohol, almost untouched
SHOTS.push({ start: 8.17, end: 13.55, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 1000, z: kf(lt, [[0, 1.2], [1.2, 1.0], [5.3, 1.06]]) };
  applyCam(ctx, cam, 1); drawBelowDeck(ctx, .25, 540, t);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) drawBarrel(ctx, 60 + i * 160 + (r % 2) * 80, 1330 - r * 150 + (r ? 0 : 0), .95 - r * .05, .15 + r * .1);
  drawLantern(ctx, 920, 640, 1.0, 1, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const n = Math.round(1701 * ease(clamp((lt - .6) / 1.6)));
  bigNumber(ctx, n.toLocaleString('en-US'), 540, 260, 170, clamp((lt - .5) / .2), '#ffd23a');
  tag(ctx, 'BARRELS OF ALCOHOL', 540, 410, 54, '#fff', INK, clamp((lt - 2.7) / .2));
  tag(ctx, 'ALMOST UNTOUCHED', 540, 520, 54, '#3fa35b', '#fff', clamp((lt - 4.2) / .2));
} });
// E - six months of food and water
SHOTS.push({ start: 13.55, end: 16.07, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 1000, z: 1.0 + lt * .05 };
  applyCam(ctx, cam, 1); drawBelowDeck(ctx, .15, 540, t);
  drawCrate(ctx, 220, 1330, 260, 200, 0, 'BISCUIT'); drawCrate(ctx, 520, 1330, 240, 180, 0, 'FLOUR'); drawBarrel(ctx, 820, 1330, 1.1); drawCrate(ctx, 360, 1130, 220, 160, 0, 'SALT PORK');
  text(ctx, 'WATER', 820, 1250, 34, '#4a2a14', null, 0, 'Lora', 700);
  drawLantern(ctx, 900, 380, 1, 1, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, '6 MONTHS', 540, 330, 140, clamp((lt - .1) / .2), '#fff');
  text(ctx, 'OF FOOD AND WATER', 540, 460, 58, '#ffd23a', INK, 12);
} });
// F - the captain, his wife, their two-year-old daughter and seven crew: gone
SHOTS.push({ start: 16.07, end: 20.46, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: 1.0 };
  applyCam(ctx, cam, .08); drawSky(ctx, '#5a6f8a', '#c9d6e2');
  applyCam(ctx, cam, 1); drawBulwark(ctx, 900, 150); drawDeckFloor(ctx, 900);
  const gone = clamp((lt - 3.72) / .5);
  const sil = a => a > 0 ? `rgba(30,30,50,${.25 + .6 * (1 - a)})` : undefined;
  const pop = at => clamp((lt - at) / .25);
  const who = [[CAPTAIN, 230, 1100, 420, .05], [WIFE, 520, 1100, 400, .84], [LOCAL(['#f2b52a', '#f2b52a']), 760, 1100, 220, 2.34]];
  who.forEach(([c, x, y, s, at]) => { const k = pop(at); if (k > 0) drawStick(ctx, C(c, { x, y, s: s * backOut(k), face: { eyes: 'normal', mouth: 'smile' }, sil: sil(gone), alpha: gone > 0 ? 1 - gone * .7 : 1 })); });
  const crew = pop(3.02);
  if (crew > 0) for (let i = 0; i < 7; i++) drawStick(ctx, C(SAILOR, { x: 120 + i * 140, y: 760, s: 180 * backOut(crew), face: { eyes: 'normal', mouth: 'flat' }, sil: sil(gone), alpha: gone > 0 ? 1 - gone * .7 : 1 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (crew > 0) tag(ctx, '+ 7 CREW', 540, 380, 54, '#fff', INK, crew);
  bigNumber(ctx, 'GONE', 540, 260, 150, gone, '#ff5a4a');
} });
// G - only the lifeboat was missing: they left in a hurry
SHOTS.push({ start: 20.46, end: 24.08, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.0], [3.6, 1.12]]) };
  seaScene(ctx, t, cam, { horizon: 760 });
  // hull side with empty davits and dangling ropes
  rrect(ctx, -200, 900, 1500, 900, 0); fillStroke(ctx, '#3b3a3f', 7); ctx.fillStyle = '#e2b04a'; ctx.fillRect(-200, 1000, 1500, 24);
  for (const dx of [330, 750]) { ctx.beginPath(); ctx.moveTo(dx, 900); ctx.quadraticCurveTo(dx, 640, dx + 90, 640); ctx.lineWidth = 16; ctx.strokeStyle = '#5b6b7a'; ctx.lineCap = 'round'; ctx.stroke();
    line(ctx, dx + 90, 640, dx + 90 + Math.sin(t * 2) * 20, 900, 5, '#8a6a3a'); }
  ctx.save(); ctx.setLineDash([24, 18]); rrect(ctx, 330, 700, 510, 130, 60); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke(); ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'LIFEBOAT: GONE', 540, 300, 62, '#ff5a4a', '#fff', clamp((lt - .3) / .2));
  tag(ctx, 'IN A HURRY?', 540, 430, 54, '#ffd23a', INK, clamp((lt - 2.0) / .2));
  ctx.setTransform(1, 0, 0, 1, 0, 0); qCameo(ctx, t, (lt - .9) / .35, 'suspicious');  // Mr. Question reacts to the twist
} });
// H - not one of them was ever seen again
SHOTS.push({ start: 24.08, end: 26.3, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 860, z: kf(lt, [[0, 1.3], [2.2, 1.0]]) };
  seaScene(ctx, t, cam, { top: '#3a4a62', bot: '#9aaab8' });
  const fade = clamp((lt - .9) / 1.1);
  ctx.save(); ctx.globalAlpha = 1 - fade; ctx.translate(540, 1000 + Math.sin(t * 2) * 6);
  ctx.beginPath(); ctx.moveTo(-90, 0); ctx.lineTo(90, 0); ctx.lineTo(60, 34); ctx.lineTo(-60, 34); ctx.closePath(); fillStroke(ctx, '#9a5a2a', 5); ctx.restore();
  fog(ctx, .3 + .5 * fade);
  darkVignette(ctx, .5);
} });
// I - loop line: every theory, none explains it
SHOTS.push({ start: 26.3, end: 30.02, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.7, 1.18]]) };
  applyCam(ctx, cam, .1); drawSky(ctx, '#2a2030', '#5a4050', -400, 1900);
  applyCam(ctx, cam, 1);
  // board of theories
  rrect(ctx, 150, 360, 780, 420, 16); fillStroke(ctx, '#c9a26a', 7);
  ['MUTINY?', 'EXPLOSION?', 'PIRATES?', 'FRAUD?'].forEach((s, i) => { const k = clamp((lt - .2 - i * .25) / .2); if (k <= 0) return;
    ctx.save(); ctx.translate(320 + (i % 2) * 440, 480 + Math.floor(i / 2) * 170); ctx.rotate((i % 2 ? .05 : -.05)); ctx.globalAlpha = k;
    rrect(ctx, -170, -55, 340, 110, 8); fillStroke(ctx, '#fff6c4', 5); text(ctx, s, 0, 2, 46, INK); ctx.restore();
    cross(ctx, 320 + (i % 2) * 440, 480 + Math.floor(i / 2) * 170, 50, clamp((lt - 1.5 - i * .2) / .2)); });
  const up = lt > 2.0;
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 540, y: 1220, s: 400, face: { eyes: up ? 'wide' : 'normal', look: up ? [0, 0] : [0, -.8], mouth: up ? 'o' : 'flat', browAng: up ? -.2 : .2 }, arms: { L: [.9, -2.2], R: [.3, -.1] } }));
  darkVignette(ctx, .45);
} });
