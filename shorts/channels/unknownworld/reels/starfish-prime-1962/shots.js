// Starfish Prime 1962 - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at the streetlights going dark.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const GUEST = (c, o) => LOCAL([c, c], Object.assign({ hat: 'none' }, o));
function honolulu(ctx, cam, t, o = {}) {
  applyCam(ctx, cam, .05); nightSky(ctx, '#0b1230', '#2a3a6a', 6, 90);
  if (o.aurora) aurora(ctx, t, o.aurora, ['80,255,160', '255,70,110'], 60, 800);
  applyCam(ctx, cam, .4); drawSea(ctx, 1000, t, 1500, ['#1a2a4a', '#14223e', '#0e1a30']);
  applyCam(ctx, cam, 1); ctx.fillStyle = '#2a2a34'; ctx.fillRect(-800, 1120, 2700, 1200);
  for (let i = 0; i < 3; i++) palmTree(ctx, 80 + i * 420, 1130, .9, t);
}
function lamps(ctx, t, offAt = 99, lt = 0) { for (let i = 0; i < 4; i++) streetLamp(ctx, 140 + i * 260, 1130, 360, lt > offAt + i * .18 ? 0 : 1); }
// A - hook: 1,400 km away, a bomb switched off Hawaii's streetlights
S(0.00, 5.75, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.0], [5.6, 1.1]]) };
  honolulu(ctx, cam, t, { aurora: clamp((lt - 2.6) / 1) * .8 }); applyCam(ctx, cam, 1); lamps(ctx, t, 3.6, lt);
  HUD(ctx); flashFrame(ctx, kf(lt, [[2.45, 0], [2.6, .6], [3.2, 0]]), '255,230,200');
  drawProfessor(ctx, { x: 200, y: 1300, s: 380, t, mood: lt > 3.6 ? 'wow' : 'grave', props: 'candle' });
  bigNumber(ctx, '1,400 KM AWAY', 540, 260, 116, 1, '#fff'); tag(ctx, 'LIGHTS OUT', 540, 410, 66, '#ff5a4a', '#fff', clamp((lt - 3.7) / .2));
});
// B - 1962: a nuclear bomb 400 km up, in space
S(5.75, 11.89, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, W, H); const R = rng(3); ctx.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { circle(ctx, R() * W, R() * H, 2 + R() * 2); ctx.fill(); }
  circle(ctx, 540, 3200, 2000); fillStroke(ctx, '#2a6ab0', 8); ctx.save(); circle(ctx, 540, 3200, 2000); ctx.clip(); ctx.fillStyle = '#3f8a4a'; ellipse(ctx, 520, 1240, 60, 24); ctx.fill(); ctx.restore();
  const up = clamp((lt - .9) / 1.9), boom = clamp((lt - 2.9) / .5);
  if (up > 0 && boom <= 0) { line(ctx, 520, 1220, 520, lerp(1220, 640, up), 8, 'rgba(255,230,170,.8)'); circle(ctx, 520, lerp(1220, 640, up), 12); ctx.fillStyle = '#fff'; ctx.fill(); }
  if (boom > 0) { fireball(ctx, 520, 640, 300 * ease(boom), t, 1 - clamp((lt - 4.6) / 1.4)); for (let k = 0; k < 3; k++) { circle(ctx, 520, 640, 200 + ((lt * 300 + k * 200) % 700)); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,200,140,.35)'; ctx.stroke(); } }
  if (lt > 3.5) { line(ctx, 880, 640, 880, 1220, 6, '#fff'); line(ctx, 850, 640, 910, 640, 6, '#fff'); line(ctx, 850, 1220, 910, 1220, 6, '#fff'); tag(ctx, '400 KM', 880, 930, 52, QGOLD, INK, clamp((lt - 3.5) / .2)); }
  bigNumber(ctx, '1962', 540, 260, 140, clamp(lt / .15), '#fff'); tag(ctx, 'NUKE IN SPACE', 540, 410, 62, '#ff5a4a', '#fff', clamp((lt - 2.9) / .2));
});
// C - Honolulu rooftop parties to watch
S(11.89, 14.51, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 980, z: 1.05 };
  honolulu(ctx, cam, t); applyCam(ctx, cam, 1); rrect(ctx, -100, 1150, 1300, 60, 6); fillStroke(ctx, '#c9b27a', 6); line(ctx, -100, 1050, 1200, 1050, 6, '#c9b27a');
  ['#e0a03a', '#3a8ab0', '#c84a5a', '#5aa36a'].forEach((c, i) => drawStick(ctx, GUEST(c, { x: 180 + i * 240, y: 1150 - Math.abs(Math.sin(t * 4 + i)) * 12, s: 270, arms: { L: [2.3 + Math.sin(t * 3 + i) * .3, .2], R: [.5, -.3] }, face: { eyes: 'happy', mouth: 'grin', look: [0, -1] } })));
  HUD(ctx); tag(ctx, 'HONOLULU', 540, 260, 74, QGOLD, INK, clamp(lt / .15)); bigNumber(ctx, 'ROOFTOP PARTIES', 540, 410, 86, clamp((lt - 1.7) / .2), '#fff');
});
// D - the sky turned red and green for minutes
S(14.51, 17.06, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: kf(lt, [[0, 960], [2.8, 880]]), z: 1.05 };
  honolulu(ctx, cam, t, { aurora: clamp(lt / .5) * 1.2 }); applyCam(ctx, cam, 1);
  for (let i = 0; i < 3; i++) drawStick(ctx, GUEST(['#e0a03a', '#3a8ab0', '#c84a5a'][i], { x: 270 + i * 270, y: 1150, s: 280, face: { eyes: 'wide', mouth: 'o', look: [0, -1] }, arms: { L: [.6, -.3], R: [.6, -.3] } }));
  HUD(ctx); bigNumber(ctx, 'RED + GREEN SKY', 540, 260, 96, clamp((lt - .6) / .2), '#fff'); tag(ctx, 'FOR MINUTES', 540, 410, 64, QGOLD, INK, clamp((lt - 1.8) / .2));
});
// E - about 300 streetlights went dark, burglar alarms went off (Mr. Question cameo)
S(17.06, 22.09, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 };
  honolulu(ctx, cam, t, { aurora: .5 }); applyCam(ctx, cam, 1); lamps(ctx, t, .3, lt);
  drawBuilding(ctx, 800, 1130, 300, 380, '#4a4a5a', { lit: lt > .9 ? 0 : .7 });
  if (lt > 2.7) { const r = Math.sin(t * 40) * 6; circle(ctx, 800 + r, 820, 44); fillStroke(ctx, '#e0392f', 6); for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(800, 820, 70 + k * 30, -.6, .6); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd25a'; ctx.stroke(); ctx.beginPath(); ctx.arc(800, 820, 70 + k * 30, Math.PI - .6, Math.PI + .6); ctx.stroke(); } }
  HUD(ctx); darkVignette(ctx, .4 * clamp(lt / .6)); bigNumber(ctx, '~300 LIGHTS DARK', 540, 260, 92, clamp((lt - .3) / .2), '#fff');
  tag(ctx, 'ALARMS RINGING', 540, 410, 62, '#ff5a4a', '#fff', clamp((lt - 2.7) / .2)); qCameo(ctx, t, (lt - 1.2) / .35, 'scared');
});
// F - an electromagnetic pulse, from across the ocean
S(22.09, 25.51, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#163a5a'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 12; i++) line(ctx, 0, 500 + i * 110, W, 500 + i * 110, 2, 'rgba(255,255,255,.08)');
  const a = [240, 1080], b = [860, 700]; ellipse(ctx, a[0], a[1], 40, 18); fillStroke(ctx, '#c9b27a', 5); [[820, 740, 70], [890, 790, 50], [940, 830, 40]].forEach(([x, y, r]) => { ellipse(ctx, x, y, r, r * .55); fillStroke(ctx, '#5aa36a', 5); });
  text(ctx, 'JOHNSTON ISLAND', a[0], a[1] + 70, 38, '#fff', INK, 6); text(ctx, 'HAWAII', b[0], b[1] - 110, 44, '#fff', INK, 6);
  for (let k = 0; k < 4; k++) { const r = ((lt * 500 + k * 240) % 1000); circle(ctx, a[0], a[1], r); ctx.lineWidth = 10; ctx.strokeStyle = `rgba(255,210,90,${.8 * (1 - r / 1000)})`; ctx.stroke(); }
  const d = clamp((lt - 1.6) / .5); ctx.save(); ctx.setLineDash([24, 18]); line(ctx, a[0], a[1], lerp(a[0], b[0], d), lerp(a[1], b[1], d), 7, '#fff'); ctx.restore();
  bigNumber(ctx, 'EMP', 540, 260, 160, clamp((lt - .1) / .15), '#ffd25a'); tag(ctx, 'ACROSS THE OCEAN', 540, 420, 60, '#fff', INK, clamp((lt - 1.7) / .2));
});
// G - radiation later killed several satellites, incl. the first live-TV satellite
S(25.51, 32.74, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, W, H); const R = rng(5); ctx.fillStyle = '#fff'; for (let i = 0; i < 80; i++) { circle(ctx, R() * W, R() * H, 2 + R() * 2); ctx.fill(); }
  circle(ctx, 540, 1000, 220); fillStroke(ctx, '#2a6ab0', 8); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 3; k++) { ellipse(ctx, 540, 1000, 360 + k * 50, 150 + k * 25); ctx.lineWidth = 26; ctx.strokeStyle = `rgba(255,120,200,${.18 * clamp(lt / .6)})`; ctx.stroke(); } ctx.restore();
  const sats = [[200, 640, 1.1], [880, 700, 1.7], [230, 1480, 2.4], [820, 1470, 3.6]];
  sats.forEach(([x, y, d], i) => { const dr = i === 3 ? clamp((lt - 4.6) / 2.4) : 0; satellite(ctx, x + Math.sin(t + i) * 10 - dr * 500, y - dr * 700, (i === 3 ? .75 : .55) * (1 + dr * .6), Math.sin(t * .5 + i) * .2 + dr * 5, lt > d ? 1 : 0); });
  if (lt > 3.6 && lt < 4.6) { rrect(ctx, 760, 1540, 120, 70, 10); fillStroke(ctx, '#fff', 4); text(ctx, 'TV', 820, 1577, 40, INK); }
  bigNumber(ctx, 'SATELLITES CRIPPLED', 540, 260, 80, clamp((lt - 1.0) / .2), '#fff'); tag(ctx, 'TELSTAR: FIRST TRANSATLANTIC LIVE TV', 540, 410, 44, QGOLD, INK, clamp((lt - 3.7) / .2));
  tag(ctx, 'RADIATION BELT', 540, 1690, 50, '#ff8ac8', INK, clamp((lt - .2) / .2));
});
// H - a year later, tests like it were banned
S(32.74, 34.97, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(540, 1000); ctx.rotate(-.03); rrect(ctx, -300, -360, 600, 720, 10); fillStroke(ctx, '#f1ead8', 7); text(ctx, 'TEST BAN TREATY', 0, -270, 50, INK, null, 0, 'Lora', 700); text(ctx, '1963', 0, -200, 42, '#555', null, 0, 'Lora', 400);
  for (let i = 0; i < 7; i++) line(ctx, -240, -120 + i * 50, 240 * (i % 3 ? .6 : 1), -120 + i * 50, 10, 'rgba(60,60,60,.35)'); ctx.restore();
  if (lt > 1.4) { const k = clamp((lt - 1.4) / .25); ctx.save(); ctx.translate(540, 1080); ctx.rotate(-.2); ctx.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); ctx.globalAlpha = k; rrect(ctx, -260, -80, 520, 160, 18); ctx.lineWidth = 14; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'BANNED', 0, 6, 110, '#e0392f', null, 0); ctx.restore(); }
  bigNumber(ctx, 'A YEAR LATER', 540, 260, 110, clamp(lt / .15), '#fff');
});
// I - Professor: I'd have been on that rooftop too, the night... (loops into "1,400 km away")
S(34.97, 37.82, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1], [2.6, 1.08]]) };
  honolulu(ctx, cam, t, { aurora: clamp((lt - 1.2) / .8) * .9 }); applyCam(ctx, cam, 1); rrect(ctx, -100, 1150, 1300, 60, 6); fillStroke(ctx, '#c9b27a', 6);
  drawProfessor(ctx, { x: 420, y: 1250, s: 600, t, mood: lt > 1.2 ? 'wow' : 'warm', props: 'none', face: { look: [.4, -.8] }, arms: { L: [.4, -.2], R: [2.3, .2] } });
  HUD(ctx); tag(ctx, lt > 1.2 ? 'THE NIGHT...' : 'ME TOO', 540, 260, 74, lt > 1.2 ? '#ff5a4a' : QGOLD, lt > 1.2 ? '#fff' : INK, clamp((lt - .2) / .2)); darkVignette(ctx, .3);
});
