// Halifax Explosion 1917 - seconds of the voiceover. Narrator: Professor Dust; cameo: Mr. Question at the flying glass.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const COLEMAN = LOCAL(['#eae6da', '#2a2a30'], { vest: '#3a3a44', hat: 'captain', hatCol: '#1b1d24' });
function harbour(ctx, cam, t, o = {}) { applyCam(ctx, cam, .05); drawSky(ctx, o.sky || '#9fb8cc', o.sky2 || '#e8eef0'); applyCam(ctx, cam, .2); drawHills(ctx, 820, ['#6a8a7a', '#5a7a6a'], 6, 70);
  applyCam(ctx, cam, .5); drawSea(ctx, 900, t, 2600, ['#5a7d92', '#3b5f78', '#25445c']); }
function smoke(ctx, x, y, t, a = 1, h = 600) { for (let i = 0; i < 10; i++) { const k = ((t * .3 + i / 10) % 1); circle(ctx, x + Math.sin(i * 1.7 + t) * 40 + k * 120, y - k * h, 40 + k * 110); ctx.fillStyle = `rgba(40,36,40,${a * .7 * (1 - k * .7)})`; ctx.fill(); } }
function windowFace(ctx, x, y, s, t, look = 1) { rrect(ctx, x - 50 * s, y - 60 * s, 100 * s, 120 * s, 6); fillStroke(ctx, '#ffd27a', 5); circle(ctx, x, y + 6 * s, 30 * s); fillStroke(ctx, '#f6f1e6', 4);
  for (const sd of [-1, 1]) { circle(ctx, x + sd * 11 * s + look * 4 * s, y + 2 * s, 5 * s); ctx.fillStyle = INK; ctx.fill(); } ellipse(ctx, x + look * 3 * s, y + 20 * s, 6 * s, 8 * s); ctx.fillStyle = INK; ctx.fill(); }
function townRow(ctx, t, base = 1120, lit = 1, look = 1) { for (let i = 0; i < 4; i++) { const x = 120 + i * 270; drawBuilding(ctx, x, base, 230, 420, ['#b5654a', '#8a6a5a', '#9a7a52', '#7a5a6a'][i], { roof: '#4a4048' }); windowFace(ctx, x - 50, base - 300, .9, t, look); windowFace(ctx, x + 55, base - 160, .9, t, look); } }
// A1 - hook: 2,000 people died (frame 0 = full hook)
S(0.00, 1.62, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 940 + hh[1], z: 1.02 + lt * .03 }; harbour(ctx, cam, t, { sky: '#7d8796', sky2: '#d8cfc0' }); applyCam(ctx, cam, 1);
  steamer(ctx, 700, 1060, 1.1, t); fireball(ctx, 700, 920, 110, t, .9); smoke(ctx, 700, 880, t, 1);
  HUD(ctx); drawProfessor(ctx, { x: 210, y: 1235, s: 380, t, mood: 'grave', props: 'candle' });
  bigNumber(ctx, '2,000 DEAD', 540, 260, 140, 1, '#ff5a4a'); tag(ctx, 'MANY WERE JUST WATCHING', 540, 400, 52, QGOLD, INK, 1);
});
// A2 - ...a city stopped to watch a burning ship
S(1.62, 3.35, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.0], [2.4, 1.1]]) }; applyCam(ctx, cam, .05); drawSky(ctx, '#8a8f9a', '#e0c8a8'); applyCam(ctx, cam, 1);
  townRow(ctx, t, 1180, 1, 1); ctx.fillStyle = '#7a7266'; ctx.fillRect(-600, 1180, 2300, 900);
  HUD(ctx); bigNumber(ctx, 'JUST WATCHING', 540, 270, 110, clamp(lt / .15), '#fff');
});
// B1 - Halifax 1917: a ship full of explosives
S(3.35, 6.12, 'whip', (ctx, lt, t) => {
  const cam = { x: kf(lt, [[0, 460], [2.5, 600]]), y: 960, z: 1.05 }; harbour(ctx, cam, t); applyCam(ctx, cam, 1); steamer(ctx, 540, 1150, 1.5, t);
  for (let i = 0; i < 3; i++) { rrect(ctx, 330 + i * 120, 920, 100, 80, 6); fillStroke(ctx, '#c94a3a', 5); text(ctx, 'TNT', 380 + i * 120, 962, 30, '#fff', null); }
  HUD(ctx); bigNumber(ctx, 'HALIFAX · 1917', 540, 270, 110, clamp(lt / .15), '#fff'); tag(ctx, '2,900 TONNES OF EXPLOSIVES', 540, 410, 48, '#ff5a4a', INK, clamp((lt - .9) / .2));
});
// B2 - ...hit another
S(6.12, 8.56, 'cut', (ctx, lt, t) => {
  const k = clamp(lt / 1.0), hit = lt > 1.0, hh = shake(t, hit ? 10 * clamp(2 - lt) : 0, 1, 2), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 };
  harbour(ctx, cam, t); applyCam(ctx, cam, 1); steamer(ctx, 120 + k * 280, 1150, 1.0, t); ctx.save(); ctx.translate(1000 - k * 300, 0); ctx.scale(-1, 1); steamer(ctx, 0, 1150, 1.0, t); ctx.restore();
  if (hit) { fireball(ctx, 560, 1080, 90 * clamp((lt - 1) / .3), t, 1); }
  HUD(ctx); bigNumber(ctx, 'COLLISION', 540, 270, 140, clamp(lt / .15), '#fff');
});
// C - it caught fire; people came to their windows to watch
S(8.56, 12.16, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 900, z: 1.05 }; applyCam(ctx, cam, .05); drawSky(ctx, '#6a6a76', '#e0a878'); applyCam(ctx, cam, .3); smoke(ctx, 540, 700, t, 1, 500); fireball(ctx, 540, 760, 80, t, .8);
  applyCam(ctx, cam, 1); townRow(ctx, t, 1180, 1, 0); ctx.fillStyle = '#7a7266'; ctx.fillRect(-600, 1180, 2300, 900);
  HUD(ctx); tag(ctx, 'ON FIRE', 540, 260, 84, '#ff5a4a', INK, clamp(lt / .15)); tag(ctx, 'PEOPLE CAME TO WATCH', 540, 380, 54, '#fff', INK, clamp((lt - 1.2) / .2));
});
// D - then it exploded: biggest blast before the atomic bomb
S(12.16, 16.69, 'cut', (ctx, lt, t) => {
  const b = ease(clamp(lt / .9)), hh = shake(t, 22 * (1 - clamp(lt / 2.5)), 1, 5), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 };
  harbour(ctx, cam, t, { sky: '#ffb46a', sky2: '#ffe2b0' }); applyCam(ctx, cam, 1); smoke(ctx, 540, 900 - b * 300, t, 1, 900); fireball(ctx, 540, 900, 520 * b, t, 1);
  HUD(ctx); flashFrame(ctx, kf(lt, [[0, 1], [.5, 0]])); bigNumber(ctx, 'BOOM', 540, 260, 170, clamp((lt - .3) / .15), '#fff');
  tag(ctx, 'BIGGEST MAN-MADE BLAST', 540, 410, 52, QGOLD, INK, clamp((lt - 1.2) / .2));
});
// E - hundreds blinded by glass from the windows (Mr. Question cameo)
S(16.69, 20.72, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#5a4a42'; ctx.fillRect(0, 0, W, H); const br = clamp((lt - .3) / .6);
  rrect(ctx, 290, 420, 500, 620, 14); fillStroke(ctx, '#7a5236', 10); if (br <= 0) { ctx.fillStyle = 'rgba(200,230,250,.6)'; ctx.fillRect(300, 430, 480, 600); line(ctx, 540, 430, 540, 1030, 8); line(ctx, 300, 730, 780, 730, 8); }
  glassShards(ctx, 540, 730, br * 1.4, 22, 3);
  if (lt > 2.0) { ctx.fillStyle = 'rgba(40,30,28,.85)'; ctx.fillRect(0, 400, W, 900); drawStick(ctx, LOCAL(['#5a6a8a', '#5a6a8a'], { x: 600, y: 1230, s: 520, face: { eyes: 'half', mouth: 'flat' }, headFront: (c, hx, hy, hr) => { c.save(); c.translate(hx, hy); c.rotate(-.35); rrect(c, -hr * 1.05, -hr * .32, hr * 2.1, hr * .5, hr * .2); c.fillStyle = '#f4f0e6'; c.fill(); c.lineWidth = hr * .06; c.strokeStyle = INK; c.stroke(); c.restore(); } })); }
  HUD(ctx); bigNumber(ctx, 'HUNDREDS', 540, 240, 130, clamp((lt - .3) / .15), '#fff'); tag(ctx, 'LOST AN EYE', 540, 370, 62, '#ff5a4a', INK, clamp((lt - .9) / .2));
  qCameo(ctx, t, (lt - 1.5) / .35, 'scared');
});
// F - Vince Coleman stayed behind to stop an incoming train
S(20.72, 25.44, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; applyCam(ctx, cam, 1); ctx.fillStyle = '#4a3a30'; ctx.fillRect(-600, -600, 2300, 3200);
  rrect(ctx, 560, 380, 420, 380, 12); fillStroke(ctx, '#9fb8cc', 8); ctx.save(); rrect(ctx, 560, 380, 420, 380, 12); ctx.clip(); smoke(ctx, 770, 760, t, 1, 400);
  const tx = kf(lt, [[0, 1100], [4.5, 800]]); rrect(ctx, tx, 640, 260, 100, 10); fillStroke(ctx, '#2a2a30', 5); circle(ctx, tx + 40, 750, 20); fillStroke(ctx, '#555', 4); ctx.restore();
  rrect(ctx, 80, 1060, 920, 46, 8); fillStroke(ctx, '#7a4a2a', 6); telegraphKey(ctx, 360, 1050, 1.0, Math.sin(t * 14) > .3 ? 1 : 0);
  drawStick(ctx, C(COLEMAN, { x: 260, y: 1235, s: 340, face: { eyes: 'squint', mouth: 'flat', browAng: .3 }, arms: { L: [.3, -.2], R: { ik: [.4, -.45] } } }));
  HUD(ctx); bigNumber(ctx, 'VINCE COLEMAN', 540, 260, 110, clamp(lt / .15), '#fff'); tag(ctx, 'STAYED TO WARN A TRAIN', 540, 400, 54, QGOLD, INK, clamp((lt - 1.3) / .2));
});
// G1 - his warning saved around 300 passengers
S(25.44, 27.93, 'cut', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.05 }; applyCam(ctx, cam, .05); drawSky(ctx, '#9fb8cc', '#e8eef0'); applyCam(ctx, cam, 1); ctx.fillStyle = '#6a6a5a'; ctx.fillRect(-600, 1100, 2300, 900);
  line(ctx, -600, 1120, 1700, 1120, 10, '#3a3a3a'); for (let i = 0; i < 4; i++) { rrect(ctx, 60 + i * 260, 900, 240, 200, 12); fillStroke(ctx, '#7a2a2a', 6); for (let j = 0; j < 3; j++) { rrect(ctx, 80 + i * 260 + j * 75, 940, 55, 60, 6); fillStroke(ctx, '#ffd27a', 4); } }
  HUD(ctx); const n = Math.round(300 * ease(clamp(lt / 1.2))); bigNumber(ctx, `${n} SAVED`, 540, 270, 140, 1, '#5aa36a'); tag(ctx, 'CREDITED TO HIM', 540, 420, 56, QGOLD, INK, clamp((lt - .8) / .2));
});
// G2 - he died at his desk
S(27.93, 30.07, 'cut', (ctx, lt, t) => {
  ctx.fillStyle = '#2a2230'; ctx.fillRect(0, 0, W, H); rrect(ctx, 80, 1060, 920, 46, 8); fillStroke(ctx, '#5a3a22', 6); telegraphKey(ctx, 420, 1050, 1.0, 0); profCandle(ctx, 720, 1060, 50, t);
  bigNumber(ctx, 'HE DIED AT HIS DESK', 540, 270, 84, clamp(lt / .2), '#fff'); darkVignette(ctx, .5);
});
// H - Professor: I think about the ones who just went to look, because... (loops into "2,000 people died")
S(30.07, 33.45, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.2, 1.08]]) }; applyCam(ctx, cam, 1); ctx.fillStyle = '#2a2230'; ctx.fillRect(-600, -600, 2300, 3200);
  rrect(ctx, 600, 420, 380, 460, 12); fillStroke(ctx, '#7a5236', 10); ctx.save(); rrect(ctx, 600, 420, 380, 460, 12); ctx.clip(); ctx.fillStyle = '#e0a878'; ctx.fillRect(600, 420, 380, 460); smoke(ctx, 790, 860, t, 1, 400); ctx.restore(); line(ctx, 790, 420, 790, 880, 8); line(ctx, 600, 650, 980, 650, 8);
  drawProfessor(ctx, { x: 360, y: 1230, s: 600, t, mood: 'grave', props: 'none', face: { look: [.8, -.2] } });
  HUD(ctx); tag(ctx, 'THEY JUST WENT TO LOOK', 540, 260, 60, QGOLD, INK, clamp((lt - .3) / .2)); darkVignette(ctx, .35);
});
