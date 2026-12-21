// Gimli Glider 1983 - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at "All 69 people survived".
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
const PILOT = o => LOCAL(['#2a3a5a', '#2a3a5a'], Object.assign({ hat: 'none' }, o));
function highSky(ctx, cam, t, o = {}) { applyCam(ctx, cam, .05); drawSky(ctx, o.sky || '#2a6ab0', o.sky2 || '#a9d0ec'); applyCam(ctx, cam, .3); cloudBank(ctx, 1450, t * (o.speed || 1) * 8, '#eef3f6', 8, 4); applyCam(ctx, cam, 1); }
function gauge(ctx, x, y, r, k) { circle(ctx, x, y, r + 12); fillStroke(ctx, '#2c2a2e', 6); circle(ctx, x, y, r); fillStroke(ctx, '#f4f1e6', 5); text(ctx, 'E', x - r * .6, y + r * .1, r * .3, '#e0392f'); text(ctx, 'F', x + r * .6, y + r * .1, r * .3, INK); text(ctx, 'FUEL', x, y + r * .5, r * .2, '#555');
  ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2 + lerp(-1.1, 1.1, k)); line(ctx, 0, 0, 0, -r * .8, 9, '#e0392f'); ctx.restore(); circle(ctx, x, y, 10); ctx.fillStyle = INK; ctx.fill(); }
function prairie(ctx, cam, t) { applyCam(ctx, cam, .05); drawSky(ctx, '#7fb8e6', '#eef3f6'); applyCam(ctx, cam, .3); drawHills(ctx, 980, ['#a9b86a', '#98a85a'], 5, 40); applyCam(ctx, cam, 1); ctx.fillStyle = '#9aae5a'; ctx.fillRect(-800, 1000, 2700, 1300); }
// A - hook: 41,000 feet up, a jet ran out of fuel
S(0.00, 3.35, 'cut', (ctx, lt, t) => {
  const hh = handheld(t, 3), cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.02 };
  highSky(ctx, cam, t, { speed: 3 }); plane(ctx, 600, 820, 1.0, -.03, 'jet', t);
  HUD(ctx); gauge(ctx, 760, 1170, 120, kf(lt, [[0, .25], [2.1, .25], [2.6, 0]]));
  drawProfessor(ctx, { x: 220, y: 1300, s: 380, t, mood: lt > 2.2 ? 'scared' : 'grave', props: 'book' });
  bigNumber(ctx, '41,000 FT', 540, 260, 150, 1, '#fff'); tag(ctx, 'OUT OF FUEL', 540, 420, 66, '#ff5a4a', '#fff', clamp((lt - 2.3) / .2));
});
// B - Air Canada 1983: someone mixed up pounds and kilograms
S(3.35, 8.00, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.0 }; prairie(ctx, cam, t); ctx.fillStyle = '#6a6a70'; ctx.fillRect(-800, 1000, 2700, 300);
  plane(ctx, 620, 860, .8, 0, 'jet', 0);
  drawStick(ctx, LOCAL(['#e0a03a', '#e0a03a'], { x: 260, y: 1150, s: 300, hat: 'none', face: lt > 3.2 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'normal', mouth: 'flat' }, arms: { L: { ik: [-.1, -.45] }, R: { ik: [.15, -.45] } } }));
  rrect(ctx, 200, 960, 130, 90, 8); fillStroke(ctx, '#f4f1e6', 5); text(ctx, '×?', 265, 1005, 40, INK);
  HUD(ctx); bigNumber(ctx, '1983', 540, 250, 140, clamp((lt - .9) / .15), '#fff');
  tag(ctx, 'POUNDS', 330, 1580, 60, '#ff5a4a', '#fff', clamp((lt - 2.8) / .2)); text(ctx, 'VS', 545, 1585, 54, '#fff', INK, 8); tag(ctx, 'KILOGRAMS', 760, 1580, 60, '#5aa36a', '#fff', clamp((lt - 3.4) / .2));
  tag(ctx, 'UNIT MIX-UP', 540, 410, 62, QGOLD, INK, clamp((lt - 2.3) / .2));
});
// C - took off with less than half the fuel it needed
S(8.00, 10.51, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(0, 0, W, H);
  rrect(ctx, 140, 700, 800, 220, 30); fillStroke(ctx, '#3a3a44', 8); const k = kf(lt, [[0, 0], [.9, .45]]);
  rrect(ctx, 160, 720, 760 * k, 180, 22); fillStroke(ctx, '#ffb43a', 0.01); ctx.save(); ctx.setLineDash([20, 14]); line(ctx, 540, 670, 540, 950, 6, '#fff'); ctx.restore(); text(ctx, 'NEEDED', 760, 640, 44, '#fff', INK, 6);
  bigNumber(ctx, 'LESS THAN HALF', 540, 300, 104, clamp((lt - .5) / .15), '#ff5a4a'); tag(ctx, 'THE FUEL IT NEEDED', 540, 1580, 56, QGOLD, INK, clamp((lt - 1.3) / .2));
});
// D - both engines stopped; most cockpit screens went black
S(10.51, 14.12, 'whip', (ctx, lt, t) => {
  if (lt < 1.3) { const cam = { x: 540, y: 960, z: 1.1 }; highSky(ctx, cam, t, { speed: 1 }); plane(ctx, 540, 900, 1.15, .04, 'jet', t); HUD(ctx);
    bigNumber(ctx, 'ENGINES: OFF', 540, 260, 120, clamp((lt - .4) / .15), '#ff5a4a'); return; }
  ctx.fillStyle = '#7fb8e6'; ctx.fillRect(0, 0, W, 760); rrect(ctx, 60, 520, 960, 1400, 40); fillStroke(ctx, '#3a3a44', 8);
  for (let i = 0; i < 4; i++) { rrect(ctx, 110 + i * 230, 620, 200, 150, 12); fillStroke(ctx, lt > 1.6 + i * .15 ? '#0a0a0c' : '#2a8a5a', 6); }
  [[300, 0], [780, 1]].forEach(([x, i]) => drawStick(ctx, PILOT({ x, y: 1300, s: 320, face: { eyes: 'wide', mouth: 'o' }, arms: { L: [1.2, .2], R: [1.2, -.2] } })));
  HUD(ctx); bigNumber(ctx, 'ENGINES: OFF', 540, 260, 110, 1, '#ff5a4a'); tag(ctx, 'SCREENS BLACK', 540, 410, 62, '#fff', INK, clamp((lt - 1.7) / .2));
});
// E - luckily, the captain also flew gliders
S(14.12, 17.39, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.02 }; highSky(ctx, cam, t, { sky: '#4a90d0', sky2: '#cfe6f4', speed: .5 });
  ctx.save(); ctx.translate(lerp(1500, -300, clamp(lt / 3.2)), 620 + Math.sin(t * 1.5) * 40); rrect(ctx, -150, -20, 300, 40, 20); fillStroke(ctx, '#f4f1e6', 5); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-20, -24); ctx.lineTo(380, -10); ctx.lineTo(380, 6); ctx.closePath(); fillStroke(ctx, '#f4f1e6', 5); ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-420, -10); ctx.lineTo(-420, 6); ctx.closePath(); fillStroke(ctx, '#f4f1e6', 5); ctx.restore();
  HUD(ctx); drawStick(ctx, PILOT({ x: kf(lt, [[0, 300], [1.6, 300], [2.2, 460]]), y: 1300, s: kf(lt, [[0, 460], [1.6, 460], [2.2, 560]]), face: { eyes: 'smug', mouth: 'smirk' }, arms: { L: [.4, -.2], R: [2.4, .3] } }));
  bigNumber(ctx, 'THE CAPTAIN', 540, 260, 120, clamp(lt / .15), '#fff'); tag(ctx, 'ALSO A GLIDER PILOT', 540, 410, 60, '#5aa36a', '#fff', clamp((lt - 1.6) / .2));
});
// F - his co-pilot knew an old air base nearby: Gimli
S(17.39, 21.11, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#cfe0c0'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#7fb8e6'; ellipse(ctx, 260, 760, 180, 420, .2); ctx.fill(); text(ctx, 'LAKE WINNIPEG', 280, 640, 34, '#2a4a6a', null, 0);
  for (let i = 0; i < 10; i++) line(ctx, 0, 420 + i * 120, W, 420 + i * 120, 2, 'rgba(0,0,0,.06)');
  const p = clamp(lt / 2.6); ctx.save(); ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.moveTo(980, 1400); ctx.quadraticCurveTo(820, 700, lerp(980, 520, p), lerp(1400, 980, p)); ctx.lineWidth = 8; ctx.strokeStyle = '#2c2a2e'; ctx.stroke(); ctx.restore();
  plane(ctx, lerp(980, 540, p), lerp(1350, 940, p), .3, -2.2, 'jet', 0);
  drawPin(ctx, 520, 980, clamp((lt - 2.7) / .2) * 1.2);
  bigNumber(ctx, 'OLD AIR BASE', 540, 260, 110, clamp((lt - .6) / .15), '#fff'); bigNumber(ctx, 'GIMLI', 540, 1560, 130, clamp((lt - 2.85) / .15), '#ffd25a');
});
// G - now a racetrack, with families on it that day
S(21.11, 23.83, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.02 }; prairie(ctx, cam, t); ctx.fillStyle = '#6a6a70'; ctx.fillRect(-800, 1040, 2700, 240); for (let i = 0; i < 8; i++) { rrect(ctx, -60 + i * 160, 1150, 90, 14, 4); ctx.fillStyle = '#fff'; ctx.fill(); }
  for (let i = 0; i < 8; i++) { rrect(ctx, -40 + i * 70, 1018, 30, 30, 2); ctx.fillStyle = i % 2 ? '#fff' : INK; ctx.fill(); }
  oldCar(ctx, 300, 1240, .5, t, '#c8322b'); oldCar(ctx, 760, 1260, .5, t, '#3a6ab0');
  ['#e0a03a', '#5aa36a', '#c84a5a'].forEach((c, i) => drawStick(ctx, LOCAL([c, c], { x: 160 + i * 380, y: 1040, s: i === 1 ? 170 : 250, hat: 'none', face: { eyes: 'happy', mouth: 'smile' } })));
  HUD(ctx); bigNumber(ctx, 'RACETRACK', 540, 260, 130, clamp((lt - .3) / .15), '#fff'); tag(ctx, 'FAMILIES ON IT', 540, 410, 64, '#ff5a4a', '#fff', clamp((lt - 1.2) / .2));
});
// H - nose gear collapsed, jet scraped to a stop; all 69 survived (Mr. Question cameo)
S(23.83, 29.21, 'whip', (ctx, lt, t) => {
  const land = clamp(lt / .6), slide = kf(lt, [[.6, 0], [2.6, 1]], easeOut), stop = lt > 2.6;
  const cam = { x: 540 + (stop ? 0 : shake(t, 10, 1, 5)[0]), y: 960, z: 1.02 }; prairie(ctx, cam, t); ctx.fillStyle = '#6a6a70'; ctx.fillRect(-800, 1040, 2700, 260);
  const x = lerp(-200, 520, slide), y = lerp(780, 1050, land), nose = clamp((lt - .65) / .3);
  plane(ctx, x, y, .95, nose * .12, 'jet', t);
  if (!stop && lt > .7) for (let i = 0; i < 10; i++) { const R = rng(i + Math.floor(t * 20)); line(ctx, x + 330, 1100, x + 330 + (R() - .3) * 160, 1100 - R() * 120, 6, '#ffd25a'); }
  if (lt < 2.8) { drawStick(ctx, LOCAL(['#5aa36a', '#5aa36a'], { x: 940, y: 1150, s: 220, hat: 'none', face: { eyes: 'wide', mouth: 'o' }, arms: { L: [2.6, .3], R: [2.6, -.3] } })); }
  HUD(ctx); tag(ctx, 'NOSE GEAR COLLAPSED', 540, 260, 60, '#ff5a4a', '#fff', clamp((lt - .6) / .2));
  bigNumber(ctx, 'ALL 69 SURVIVED', 540, 420, 100, clamp((lt - 3.5) / .2), '#5aff8a'); qCameo(ctx, t, (lt - 3.7) / .35, 'wow');
  if (lt > 2.6 && lt < 3.5) tag(ctx, 'STOPPED', 540, 420, 64, '#fff', INK, clamp((lt - 2.6) / .2));
});
// I - Professor: I'd want that pilot on every flight. I still can't believe that... (loops into "41,000 feet up")
S(29.21, 33.60, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 920, z: kf(lt, [[0, 1], [4.3, 1.08]]) }; highSky(ctx, cam, t, { sky: '#4a90d0', sky2: '#cfe6f4' });
  plane(ctx, lerp(1500, -500, clamp((lt - .8) / 3.4)), 560, .7, -.05, 'jet', t);
  HUD(ctx); drawProfessor(ctx, { x: 420, y: 1260, s: 600, t, mood: lt > 2.3 ? 'wow' : 'warm', props: 'book' });
  tag(ctx, lt > 2.3 ? "STILL CAN'T BELIEVE..." : 'EVERY FLIGHT, PLEASE', 540, 260, 64, lt > 2.3 ? '#ff5a4a' : QGOLD, lt > 2.3 ? '#fff' : INK, clamp((lt - .2) / .2)); darkVignette(ctx, .3);
});
