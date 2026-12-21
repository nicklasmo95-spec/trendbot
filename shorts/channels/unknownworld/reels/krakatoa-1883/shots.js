// Krakatoa 1883 - CASE #23. Seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at the red-sky reveal.
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function rings(ctx, x, y, t, n = 4, sp = 260, max = 1400, col = '255,240,200') { for (let i = 0; i < n; i++) { const r = ((t * sp + i * max / n) % max); circle(ctx, x, y, r); ctx.lineWidth = 10; ctx.strokeStyle = `rgba(${col},${.7 * (1 - r / max)})`; ctx.stroke(); } }
function seaSky(ctx, cam, t, top, bot, hz = 1000) { applyCam(ctx, cam, .05); drawSky(ctx, top, bot); applyCam(ctx, cam, .4); drawSea(ctx, hz, t, 2600, ['#6fb8c8', '#1f7a9a', '#11506a']); applyCam(ctx, cam, 1); }
function island(ctx, x, base, w, h, erupt, t) { ctx.fillStyle = '#4f7a3a'; ellipse(ctx, x, base, w * .7, 40); fillStroke(ctx, '#4f7a3a', 6); volcano(ctx, x, base, w, h, erupt, t); }
// A - hook: the sound heard 4,800 km away (explosion visible from frame 0)
S(0.00, 3.60, 'whip', (ctx, lt, t) => {
  const hh = handheld(t, 5), cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.12], [3.4, 1.0]]) };
  seaSky(ctx, cam, t, '#e07a3a', '#f4d29a', 1050); island(ctx, 540, 1050, 520, 260, 1, t); rings(ctx, 540, 760, t, 4, 380, 1500);
  HUD(ctx);
  bigNumber(ctx, '4,800 KM', 540, 260, 150, 1, '#fff'); tag(ctx, 'AND THEY HEARD IT', 540, 420, 60, QGOLD, INK, 1);
  const ear = clamp((lt - 1.9) / .3); if (ear > 0) drawStick(ctx, LOCAL(['#3a5a7a', '#3a5a7a'], { x: 880, y: 1230, s: 230 * ease(ear), face: { eyes: 'wide', mouth: 'o', look: [-1, -.2] }, arms: { L: [2.6, 1.6], R: [2.6, 1.6] } }));
});
// B - 1883: Krakatoa blew itself apart
S(3.60, 8.06, 'whip', (ctx, lt, t) => {
  const boom = clamp((lt - 2.7) / .25), sh = shake(t, 22 * boom * (1 - clamp(lt - 3.2)), 1, 3);
  const cam = { x: 540 + sh[0], y: 960 + sh[1], z: kf(lt, [[0, 1.0], [2.7, 1.12], [3.0, .95], [4.4, 1.0]]) };
  seaSky(ctx, cam, t, '#6fa8d8', '#f1e3c0', 1050);
  if (boom <= 0) island(ctx, 540, 1050, 600, 300, clamp(lt / 2.7) * .45, t);
  else { fireball(ctx, 540, 800, 560 * ease(boom), t, 1 - clamp((lt - 3.3) / 1.2)); for (let i = 0; i < 14; i++) { const R = rng(i + 7), k = lt - 2.7; circle(ctx, 540 + (R() - .5) * 1400 * k, 800 - 600 * k + 500 * k * k + R() * 100, 18 + R() * 20); fillStroke(ctx, '#4a3a34', 5); } ellipse(ctx, 540, 1060, 200, 26); fillStroke(ctx, '#2a3a40', 5); }
  HUD(ctx); flashFrame(ctx, boom * (1 - clamp((lt - 2.75) / .4)));
  bigNumber(ctx, '1883', 540, 260, 150, clamp((lt - .2) / .15), '#fff'); tag(ctx, 'KRAKATOA, INDONESIA', 540, 420, 58, QGOLD, INK, clamp((lt - .9) / .2));
  if (lt > 2.8) tag(ctx, '2/3 OF ISLAND GONE', 540, 1580, 62, '#ff5a4a', '#fff', clamp((lt - 2.8) / .2));
});
// C - a ship 64 km away: half the crew's eardrums burst
S(8.06, 12.76, 'whip', (ctx, lt, t) => {
  const hit = clamp((lt - 2.3) / .2), sh = shake(t, 14 * hit * (1 - clamp(lt - 2.9)), 1, 5), cam = { x: 540 + sh[0], y: 960 + sh[1], z: kf(lt, [[0, 1.0], [4.4, 1.1]]) };
  seaSky(ctx, cam, t, '#9a8a8a', '#e8cfa8', 900);
  const wr = lerp(-200, 1400, clamp(lt / 2.3)); if (lt < 2.6) { ctx.beginPath(); ctx.arc(-600, 900, wr + 600, -.6, .6); ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(255,240,200,.75)'; ctx.stroke(); }
  steamer(ctx, 560, 1000, 1.2, t);
  for (let i = 0; i < 3; i++) drawStick(ctx, LOCAL(['#2f4a6a', '#2f4a6a'], { x: 390 + i * 120, y: 905, s: 120, hat: 'sailor', face: { eyes: hit > 0 ? 'wide' : 'normal', mouth: hit > 0 ? 'o' : 'flat' }, arms: hit > 0 ? { L: [2.7, 1.6], R: [2.7, 1.6] } : { L: [.3, -.2], R: [.3, -.2] } }));
  HUD(ctx); bigNumber(ctx, '64 KM AWAY', 540, 260, 130, clamp(lt / .15), '#fff');
  tag(ctx, 'HALF THE CREW', 540, 420, 60, QGOLD, INK, clamp((lt - 1.2) / .2)); if (lt > 2.4) tag(ctx, 'EARDRUMS BURST', 540, 1580, 62, '#ff5a4a', '#fff', clamp((lt - 2.4) / .2));
});
// D - barometers worldwide recorded the shockwave circling Earth, several times
S(12.76, 17.84, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#0d1430'; ctx.fillRect(0, 0, W, H); const R = rng(3); ctx.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { circle(ctx, R() * 1080, R() * 1920, 2 + R() * 2); ctx.fill(); }
  const gx = 540, gy = 820, gr = 300, rot = lt * .5;
  circle(ctx, gx, gy, gr); fillStroke(ctx, '#2f7fb8', 8); ctx.save(); circle(ctx, gx, gy, gr); ctx.clip();
  for (let i = 0; i < 5; i++) { const x = gx + ((i * 260 + rot * 200) % 1300) - 650; ellipse(ctx, x, gy - 120 + i * 60, 110, 70, i); fillStroke(ctx, '#6fae5a', 6); }
  const lap = (lt * .9) % 1, ex = gx - gr + lap * gr * 2; ellipse(ctx, ex, gy, 30 + Math.sin(lap * Math.PI) * 50, gr * Math.sin(Math.acos(clamp(Math.abs(ex - gx) / gr, 0, .999)))); ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(255,220,120,.9)'; ctx.stroke(); ctx.restore();
  circle(ctx, gx, gy, gr); fillStroke(ctx, null, 8);
  const bx = 540, by = 1640; circle(ctx, bx, by, 150); fillStroke(ctx, '#f3ead6', 8); for (let i = 0; i < 9; i++) { const a = Math.PI * (1.15 + i * .0875); line(ctx, bx + Math.cos(a) * 120, by + Math.sin(a) * 120, bx + Math.cos(a) * 140, by + Math.sin(a) * 140, 5); }
  const nd = Math.PI * 1.5 + Math.sin(t * 9) * .5 * (.4 + .6 * Math.abs(Math.sin(lt * 2.4))); line(ctx, bx, by, bx + Math.cos(nd) * 115, by + Math.sin(nd) * 115, 9, '#c8322b'); circle(ctx, bx, by, 14); fillStroke(ctx, INK, 3);
  bigNumber(ctx, 'SHOCKWAVE', 540, 260, 130, clamp(lt / .15), '#fff'); tag(ctx, 'AROUND THE EARTH', 540, 420, 58, QGOLD, INK, clamp((lt - 1.0) / .2));
  if (lt > 2.6) tag(ctx, 'SEVERAL TIMES', 540, 1210, 52, '#ff5a4a', '#fff', clamp((lt - 2.6) / .2));
});
// E - tsunamis killed around 36,000 people along the coasts
S(17.84, 22.32, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, -60], [3.8, 60]]), y: 960, z: 1.0 };
  applyCam(ctx, cam, .05); drawSky(ctx, '#5a6a80', '#c9b89a'); applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d9c08a'; ctx.fillRect(-600, 1080, 2400, 1000);
  for (let i = 0; i < 4; i++) { palmTree(ctx, 150 + i * 280, 1090, .8, t); drawHut(ctx, 260 + i * 280, 1100, .6); }
  const wx = kf(lt, [[0, -700], [3.6, 380]]); bigWave(ctx, wx, 1150, 620, t, '#1d6c8a');
  HUD(ctx); bigNumber(ctx, '36,000', 540, 260, 160, clamp((lt - .1) / .15), '#fff'); tag(ctx, 'MOSTLY IN TSUNAMIS', 540, 430, 60, '#ff5a4a', '#fff', clamp((lt - .9) / .2));
});
// F - months later, New York sent fire engines toward a glowing red sky
S(22.32, 26.73, 'whip', (ctx, lt, t) => {
  const cam = { x: 540 + kf(lt, [[0, 80], [4, -60]]), y: 960, z: kf(lt, [[0, 1.0], [4, 1.08]]) };
  applyCam(ctx, cam, .05); drawSky(ctx, '#2a0e1e', '#ff4a2a', -400, 1150); applyCam(ctx, cam, .5);
  for (let i = 0; i < 9; i++) drawBuilding(ctx, -200 + i * 190, 1150, 150, 300 + (i * 97) % 260, '#3a2a36', { lit: .5 });
  applyCam(ctx, cam, 1); ctx.fillStyle = '#2a2026'; ctx.fillRect(-600, 1150, 2400, 900);
  const fx = kf(lt, [[0, 1300], [3.8, 300]]);
  drawHorse(ctx, fx - 200, 1230, .8, -1, t); rrect(ctx, fx - 40, 1060, 280, 130, 12); fillStroke(ctx, '#c8322b', 6); rrect(ctx, fx + 120, 960, 70, 110, 20); fillStroke(ctx, '#c9a24a', 6);
  for (const wx of [fx + 20, fx + 200]) { circle(ctx, wx, 1200, 44); fillStroke(ctx, '#2a2a2a', 6); }
  drawStick(ctx, LOCAL(['#2a3a5a', '#2a3a5a'], { x: fx + 60, y: 1060, s: 120, hat: 'fedora', hatCol: '#222', face: { eyes: 'wide', mouth: 'o', look: [-1, -.5] }, arms: { L: [2.4, .3], R: [.3, -.2] } }));
  HUD(ctx); bigNumber(ctx, 'NEW YORK STATE', 540, 260, 116, clamp(lt / .15), '#fff'); tag(ctx, 'A GIANT FIRE?', 540, 420, 62, '#ff5a4a', '#fff', clamp((lt - 1.4) / .2));
});
// G - it was just Krakatoa's ash, turning sunsets red across the world (Mr. Question cameo)
S(26.73, 30.20, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960 + kf(lt, [[0, -40], [4.5, 40]]), z: kf(lt, [[0, 1.06], [4.5, 1.0]]) };
  applyCam(ctx, cam, .05); drawSky(ctx, '#3a1440', '#ff6a3a', -400, 1100); drawSun(ctx, 540, 1000, 120, t, .6);
  ctx.fillStyle = 'rgba(80,40,40,.5)'; const R = rng(5); for (let i = 0; i < 90; i++) { const x = (R() * 1300 + t * 30 * (1 + R())) % 1300 - 110, y = R() * 1000; circle(ctx, x, y, 3 + R() * 4); ctx.fill(); }
  applyCam(ctx, cam, .4); drawHills(ctx, 1080, ['#2a1a2a', '#1a1020'], 6, 90); applyCam(ctx, cam, 1);
  for (let i = 0; i < 3; i++) drawStick(ctx, LOCAL(['#1a1020', '#1a1020'], { x: 560 + i * 150, y: 1180, s: 170, face: { eyes: 'normal', mouth: 'smile', look: [0, -1] }, arms: { L: [.3, -.2], R: [i === 1 ? 2.3 : .3, .2] } }));
  HUD(ctx); bigNumber(ctx, 'JUST ASH', 540, 260, 150, clamp((lt - .3) / .15), '#fff'); tag(ctx, 'RED SUNSETS WORLDWIDE', 540, 420, 56, QGOLD, INK, clamp((lt - 1.6) / .2));
  qCameo(ctx, t, (lt - .8) / .35, 'wow');
});
// H - Professor: I'd love to know what that sounded like, when... (loops into "A sound was heard 4,800 km away")
S(30.20, 33.26, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [2.9, 1.1]]) };
  seaSky(ctx, cam, t, '#e07a3a', '#f4d29a', 1050); island(ctx, 830, 1050, 260, 130, .6, t); rings(ctx, 830, 900, t, 3, 300, 900);
  drawProfessor(ctx, { x: 360, y: 1300, s: 600, t, mood: lt > 1.4 ? 'wow' : 'warm', props: 'book' });
  HUD(ctx); tag(ctx, 'WHAT DID IT SOUND LIKE?', 540, 260, 58, QGOLD, INK, clamp((lt - .2) / .2)); darkVignette(ctx, .25);
});
