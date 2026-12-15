// London Beer Flood 1814, myth-vs-source format - seconds of the voiceover. Narrator: Professor Dust; cameo: Mr. Question at the myth.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const BEER = '#b8741a', LONDONER = c => LOCAL([c, '#3a3030'], { hat: 'fedora', hatCol: '#2a2420' }), JUDGE = LOCAL(['#1b1b22', '#1b1b22']);
function street(ctx, cam, t, o = {}) { applyCam(ctx, cam, .05); drawSky(ctx, '#9aa6b4', '#dcd6c8'); applyCam(ctx, cam, .4);
  for (let i = 0; i < 8; i++) drawBuilding(ctx, -40 + i * 170, 1080, 160, 300 + (i * 83) % 200, ['#8a5a4a', '#7a6a5a', '#9a6a52'][i % 3], { roof: '#4a4048' });
  applyCam(ctx, cam, 1); ctx.fillStyle = '#7a7266'; ctx.fillRect(-800, 1080, 2700, 900); }
function foam(ctx, x, y, w, t) { ctx.fillStyle = '#fbf1d8'; for (let i = 0; i < 9; i++) { circle(ctx, x + i * w / 9 + Math.sin(t * 4 + i) * 6, y + Math.sin(i * 2.1) * 10, 26 + (i % 3) * 8); ctx.fill(); } }
function vat(ctx, x, y, s, burst = 0, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -230, -560, 460, 560, 30); fillStroke(ctx, '#8a5a32', 8); for (let i = 1; i < 5; i++) line(ctx, -230, -560 + i * 112, 230, -560 + i * 112, 14, '#4a4a52');
  if (burst > 0) { ctx.beginPath(); ctx.moveTo(-20, -420); for (let i = 1; i <= 8; i++) ctx.lineTo((i % 2 ? 40 : -30) * burst, -420 + i * 50 * burst); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = 0; i < 6; i++) { const an = -.6 + i * .25, d = 120 + burst * 300; line(ctx, 0, -260, Math.cos(an) * d, -260 + Math.sin(an) * d * .4 + burst * 80, 30, BEER); } }
  ctx.restore(); }
// A - hook: a beer wave killed 8 people in London (frame 0 = full hook)
S(0.00, 2.55, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 4), cam = { x: 540 + hh[0], y: 940 + hh[1], z: 1.02 + lt * .03 }; street(ctx, cam, t); applyCam(ctx, cam, 1);
  vat(ctx, 640, 1180, .95, 1, t); ctx.fillStyle = BEER; ctx.fillRect(-600, 1150, 2400, 900); foam(ctx, -100, 1150, 1400, t);
  HUD(ctx); drawProfessor(ctx, { x: 210, y: 1235, s: 380, t, mood: 'scared', props: 'book' });
  bigNumber(ctx, '8 DEAD', 540, 260, 150, 1, '#ff5a4a'); tag(ctx, 'LONDON BEER FLOOD', 540, 410, 60, QGOLD, INK, 1);
});
// B1 - 1814, a brewery on Tottenham Court Road
S(2.55, 4.87, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 460], [2.4, 600]]), y: 960, z: 1.05 }; street(ctx, cam, t); applyCam(ctx, cam, 1);
  drawBuilding(ctx, 560, 1080, 520, 620, '#7a4a3a', { roof: '#3a3038' }); rrect(ctx, 330, 470, 460, 90, 10); fillStroke(ctx, '#2a2420', 6); text(ctx, 'HORSE SHOE BREWERY', 560, 518, 34, '#e8c04a', null);
  rrect(ctx, 560, 1110, 300, 70, 8); fillStroke(ctx, '#f1ead8', 5); text(ctx, 'TOTTENHAM CT RD', 710, 1146, 28, '#7a2a2a', null);
  HUD(ctx); bigNumber(ctx, '1814', 540, 270, 160, clamp(lt / .15), '#fff');
});
// B2 - a giant vat burst
S(4.87, 7.29, 'cut', (ctx, lt, t) => {
  const b = clamp((lt - .3) / .8), hh = shake(t, 12 * b, 1, 4), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 };
  applyCam(ctx, cam, 1); ctx.fillStyle = '#4a3a30'; ctx.fillRect(-600, -600, 2300, 3200); vat(ctx, 540, 1200, 1.25, b, t);
  HUD(ctx); bigNumber(ctx, 'VAT BURST', 540, 270, 140, clamp(lt / .15), '#ffd25a');
});
// C - almost 1.5 million litres poured into the streets
S(7.29, 11.27, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; street(ctx, cam, t); applyCam(ctx, cam, 1);
  drawStick(ctx, C(LONDONER('#5a6a8a'), { x: 820, y: 1230, s: 320, flip: -1, face: { eyes: 'wide', mouth: 'teeth' }, arms: { L: [2.6, .3], R: [2.6, .3] }, lean: -.1 }));
  syrupWave(ctx, kf(lt, [[0, -100], [3.0, 720]]), 1300, 620, t, BEER); foam(ctx, -300, 1300 - 440, kf(lt, [[0, 200], [3.0, 1000]]), t);
  HUD(ctx); bigNumber(ctx, '1.5 MILLION', 540, 270, 130, clamp(lt / .15), '#fff'); tag(ctx, 'LITRES OF BEER', 540, 410, 62, QGOLD, INK, clamp((lt - .8) / .2));
});
// D - it flooded the slum next door
S(11.27, 13.10, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 + lt * .04 }; applyCam(ctx, cam, .05); drawSky(ctx, '#8a8f9a', '#d8d2c4'); applyCam(ctx, cam, 1);
  for (let i = 0; i < 6; i++) drawBuilding(ctx, 80 + i * 180, 1150, 160, 260 + (i * 41) % 90, '#6a5a4a', { roof: '#3a3038' });
  ctx.fillStyle = BEER; ctx.fillRect(-600, 1020 - lt * 40, 2300, 1100); foam(ctx, -100, 1020 - lt * 40, 1400, t);
  HUD(ctx); bigNumber(ctx, 'SLUM FLOODED', 540, 270, 120, clamp(lt / .12), '#fff'); tag(ctx, 'ST GILES', 540, 410, 62, QGOLD, INK, clamp((lt - .5) / .2));
});
// E - the myth: crowds drank it, a man died of alcohol poisoning (Mr. Question cameo)
S(13.10, 17.23, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; street(ctx, cam, t); applyCam(ctx, cam, 1); ctx.fillStyle = BEER; ctx.fillRect(-600, 1180, 2400, 900);
  [[320, '#5a6a8a'], [560, '#8a5a4a'], [800, '#4a6a4a']].forEach(([x, c], i) => { drawStick(ctx, C(LONDONER(c), { x, y: 1230, s: 300, face: { eyes: 'happy', mouth: 'grin' }, arms: { L: [.3, -.2], R: { ik: [.2, -.55] } }, lean: Math.sin(t * 3 + i) * .08 }));
    rrect(ctx, x + 20, 880, 60, 80, 8); fillStroke(ctx, '#e8c04a', 5); });
  HUD(ctx); ctx.fillStyle = 'rgba(200,40,40,.12)'; ctx.fillRect(0, 0, W, H); tag(ctx, 'THE MYTH', 540, 260, 90, '#ff5a4a', INK, clamp(lt / .15)); tag(ctx, 'THEY DRANK IT', 540, 390, 56, '#fff', INK, clamp((lt - .8) / .2));
  qCameo(ctx, t, (lt - 1.8) / .35, 'suspicious');
});
// F - I checked the old reports. That never happened.
S(17.23, 20.04, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#3b3029'; ctx.fillRect(0, 0, W, H); newspaper(ctx, 620, 820, 540, 640, 'BREWERY ACCIDENT', .06, 'LONDON, OCT 1814', 'THE NEWS');
  drawProfessor(ctx, { x: 270, y: 1235, s: 520, t, mood: 'smug', props: 'none', arms: { L: [.3, -.2], R: { ik: [.5, -.6] } } });
  const k = backOut(clamp((lt - 1.2) / .25)); ctx.save(); ctx.translate(620, 860); ctx.rotate(-.2); ctx.scale(k, k); rrect(ctx, -270, -70, 540, 140, 12); ctx.lineWidth = 14; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'NOT MENTIONED', 0, 6, 64, '#e0392f', null); ctx.restore();
  tag(ctx, '1814 PAPERS', 540, 260, 84, QGOLD, INK, clamp(lt / .15));
});
// G - the source: crowds went quiet, listening for the trapped
S(20.04, 23.47, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.8, 1.1]]) }; street(ctx, cam, t); applyCam(ctx, cam, 1);
  for (let i = 0; i < 6; i++) rrect(ctx, 560 + (i * 67) % 300, 1060 + (i * 29) % 90, 120, 50, 6), fillStroke(ctx, '#8a5a4a', 5);
  [[180, '#5a6a8a'], [340, '#8a5a4a'], [480, '#4a6a4a']].forEach(([x, c]) => drawStick(ctx, C(LONDONER(c), { x, y: 1230, s: 280, face: { eyes: 'normal', mouth: 'flat', look: [.8, .3] }, arms: { L: [.3, -.2], R: { ik: [.02, -.68] } }, headTilt: .12 })));
  HUD(ctx); tag(ctx, 'THE REPORTS', 540, 260, 84, '#5aa36a', INK, clamp(lt / .15)); tag(ctx, 'CALLS FOR SILENCE', 540, 390, 56, '#fff', INK, clamp((lt - .9) / .2));
});
// H1 - a court called it an act of God
S(23.47, 26.10, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#5a3a2a'; ctx.fillRect(0, 0, W, H); rrect(ctx, 140, 980, 800, 260, 14); fillStroke(ctx, '#7a4a2a', 8);
  drawStick(ctx, C(JUDGE, { x: 540, y: 1000, s: 360, face: { eyes: 'half', mouth: 'flat' }, arms: { L: [.3, -.2], R: [2.4 - (Math.sin(t * 8) > 0 ? .5 : 0), .2] }, headBack: (c, hx, hy, hr) => { circle(c, hx, hy, hr * 1.25); c.fillStyle = '#f2f2ee'; c.fill(); c.lineWidth = hr * .06; c.strokeStyle = INK; c.stroke(); } }));
  bigNumber(ctx, 'BY MISFORTUNE', 540, 270, 110, clamp(lt / .15), '#fff');
});
// H2 - the brewery even got its beer tax back
S(26.10, 28.65, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#f1e6c8'; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) { const k = clamp((lt - i * .08) / .3); circle(ctx, 300 + (i % 4) * 160, 760 + Math.floor(i / 4) * 170 - (1 - k) * 300, 70); fillStroke(ctx, '#e8c04a', 6); text(ctx, '£', 300 + (i % 4) * 160, 760 + Math.floor(i / 4) * 170 - (1 - k) * 300, 70, '#a8801a', null); }
  bigNumber(ctx, 'TAX REFUND', 540, 270, 130, clamp(lt / .15), INK, '#f1e6c8'); tag(ctx, 'FOR THE BREWERY', 540, 410, 56, '#5aa36a', INK, clamp((lt - .4) / .2));
});
// I - Professor: and nobody was ever punished for... (loops into "a beer wave killed 8 people")
S(28.65, 31.85, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [2.9, 1.08]]) }; applyCam(ctx, cam, 1); ctx.fillStyle = '#2a2230'; ctx.fillRect(-600, -600, 2300, 3200);
  rrect(ctx, 560, 900, 300, 300, 10); fillStroke(ctx, '#5a3a22', 7); text(ctx, 'DOCK', 710, 980, 44, '#e8d9b0', null); text(ctx, 'EMPTY', 710, 1060, 44, '#e8d9b0', null);
  drawProfessor(ctx, { x: 300, y: 1230, s: 560, t, mood: 'grave', props: 'candle' });
  HUD(ctx); tag(ctx, 'NOBODY PUNISHED', 540, 260, 76, '#ff5a4a', INK, clamp((lt - .3) / .2)); darkVignette(ctx, .4);
});
