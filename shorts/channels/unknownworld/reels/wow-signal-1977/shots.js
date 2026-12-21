// Wow! signal 1977 - seconds of the voiceover (words.json). Narrator: Professor Dust; cameo: Mr. Question at "nobody has proven it".
const SHOTS = []; const S = (start, end, tr, draw) => SHOTS.push({ start, end, tr, draw }); const HUD = ctx => ctx.setTransform(1, 0, 0, 1, 0, 0);
function stars(ctx, seed = 3, n = 120) { ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, W, H); const R = rng(seed); for (let i = 0; i < n; i++) { circle(ctx, R() * W, R() * H, 1.5 + R() * 2.5); ctx.fillStyle = `rgba(255,255,255,${.4 + R() * .6})`; ctx.fill(); } }
function field(ctx, cam, t) { applyCam(ctx, cam, .05); nightSky(ctx, '#0b1230', '#2a3a6a', 8, 110); applyCam(ctx, cam, .3); drawHills(ctx, 1050, ['#1f2a3a', '#18222f'], 3, 60); applyCam(ctx, cam, 1); ctx.fillStyle = '#1c2630'; ctx.fillRect(-800, 1100, 2700, 1200); }
function wave(ctx, x0, x1, y, amp, t, col = '#7affb0', lw = 8, a = 1) { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, y + Math.sin(x * .05 - t * 12) * amp); ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
// A - hook: a signal from space lasted 72 seconds and never came back
S(0.00, 4.62, 'cut', (ctx, lt, t) => {
  stars(ctx, 3); const live = lt < 3.3;
  rrect(ctx, 90, 640, 900, 420, 24); fillStroke(ctx, '#0d2a1a', 8); for (let i = 1; i < 4; i++) line(ctx, 90, 640 + i * 105, 990, 640 + i * 105, 2, 'rgba(80,255,140,.25)');
  ctx.save(); rrect(ctx, 90, 640, 900, 420, 24); ctx.clip(); if (live) wave(ctx, 100, 980, 850, 120 * clamp(lt / .3), t); else line(ctx, 100, 850, 980, 850, 8, '#7affb0'); ctx.restore();
  drawProfessor(ctx, { x: 200, y: 1330, s: 380, t, mood: live ? 'wow' : 'grave', props: 'candle' });
  bigNumber(ctx, '72 SECONDS', 540, 260, 140, 1, '#fff'); text(ctx, `${Math.min(72, Math.floor(lt / 3.2 * 72))} s`, 820, 1160, 64, '#7affb0', INK, 8);
  tag(ctx, 'NEVER CAME BACK', 540, 420, 64, '#ff5a4a', '#fff', clamp((lt - 3.3) / .2));
});
// B - 1977: an Ohio radio telescope picked up something strong
S(4.62, 9.76, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1], [5.1, 1.08]]) }; field(ctx, cam, t); radioDish(ctx, 600, 1180, 1.6, t);
  if (lt > 3.1) for (let k = 0; k < 4; k++) { const r = ((lt * 500 + k * 180) % 700); ctx.beginPath(); ctx.arc(200, 200, r, .2, 1.4); ctx.lineWidth = 8; ctx.strokeStyle = `rgba(122,255,176,${1 - r / 700})`; ctx.stroke(); }
  HUD(ctx); bigNumber(ctx, '1977', 540, 260, 140, clamp((lt - .45) / .15), '#fff'); tag(ctx, 'OHIO, USA', 540, 420, 60, QGOLD, INK, clamp((lt - 1.5) / .2));
  tag(ctx, 'SOMETHING STRONG', 540, 1580, 60, '#5aa36a', '#fff', clamp((lt - 3.8) / .2));
});
// C - 30 times louder than the hiss of space
S(9.76, 12.51, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#0d1a14'; ctx.fillRect(0, 0, W, H); line(ctx, 100, 1200, 980, 1200, 6, '#7affb0');
  const R = rng(7); for (let i = 0; i < 14; i++) { const big = i === 9, h = big ? 600 * ease(clamp((lt - .3) / .5)) : 30 + R() * 30 + Math.sin(t * 9 + i) * 10; rrect(ctx, 120 + i * 60, 1200 - h, 40, h, 6); fillStroke(ctx, big ? '#ffd25a' : '#3a8a5a', 4); }
  text(ctx, 'HISS OF SPACE', 300, 1260, 38, '#7affb0', null, 0);
  bigNumber(ctx, '30× LOUDER', 540, 300, 130, clamp((lt - .3) / .15), '#ffd25a');
});
// D - Jerry Ehman circled it on the printout and wrote: Wow!
S(12.51, 16.88, 'whip', (ctx, lt, t) => {
  ctx.fillStyle = '#4a3a2c'; ctx.fillRect(0, 0, W, H);
  printout(ctx, 620, 840, 520, 680, lt < 1.3 ? 0 : lt < 2.8 ? clamp((lt - 1.3) / .7) : 1.5, -.04);
  drawStick(ctx, LOCAL(['#6a5a4a', '#6a5a4a'], { x: 200, y: 1320, s: 330, hat: 'none', face: lt > 2.8 ? { eyes: 'wide', mouth: 'o' } : { eyes: 'normal', mouth: 'flat', look: [1, 0] }, arms: { L: [.4, -.2], R: { ik: [.35, -.5] } } }));
  tag(ctx, 'JERRY EHMAN', 540, 260, 70, QGOLD, INK, clamp((lt - .5) / .2)); bigNumber(ctx, 'WOW!', 540, 400, 120, clamp((lt - 2.8) / .15), '#ff5a4a');
});
// E - near hydrogen's frequency, the one many thought aliens would use
S(16.88, 21.51, 'whip', (ctx, lt, t) => {
  stars(ctx, 9, 70); rrect(ctx, 80, 760, 920, 180, 20); fillStroke(ctx, '#2c2a2e', 7);
  for (let i = 0; i <= 20; i++) line(ctx, 120 + i * 42, 840, 120 + i * 42, i % 5 ? 880 : 900, 4, '#ddd');
  const nx = kf(lt, [[0, 200], [1.0, 560]]); line(ctx, nx, 790, nx, 920, 8, '#ff5a4a'); text(ctx, '1420 MHz', 560, 990, 46, '#fff', INK, 6);
  if (lt > 2.6) { const k = clamp((lt - 2.6) / .3), x = 760, y = 1200; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); drawStick(ctx, LOCAL(['#5aa36a', '#5aa36a'], { x: 0, y: 0, s: 300, hat: 'none', face: { eyes: 'happy', mouth: 'smile' }, arms: { L: [.4, -.2], R: [2.5 + Math.sin(t * 6) * .3, .2] } }));
    line(ctx, -20, -300, -50, -380, 5, '#5aa36a'); line(ctx, 20, -300, 50, -380, 5, '#5aa36a'); circle(ctx, -50, -385, 12); circle(ctx, 50, -385, 12); ctx.fillStyle = '#5aa36a'; ctx.fill(); ctx.restore(); }
  bigNumber(ctx, 'HYDROGEN', 540, 260, 130, clamp((lt - .4) / .15), '#7affb0'); tag(ctx, "ALIENS' CHANNEL?", 540, 420, 62, QGOLD, INK, clamp((lt - 2.7) / .2));
});
// F - that spot has been searched for decades. Nothing.
S(21.51, 24.55, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 960, z: 1.02 }; field(ctx, cam, t); radioDish(ctx, 540, 1180, 1.3, t);
  HUD(ctx); const yr = Math.floor(lerp(1977, 2024, clamp(lt / 2.1))); bigNumber(ctx, String(yr), 540, 260, 140, 1, '#fff');
  tag(ctx, 'SEARCHING...', 540, 420, 60, '#fff', INK, clamp(lt / .2) * (lt < 2.3 ? 1 : 0)); bigNumber(ctx, 'NOTHING', 540, 1580, 120, clamp((lt - 2.3) / .15), '#ff5a4a');
});
// G - a 2024 study suggests a gas cloud
S(24.55, 27.77, 'whip', (ctx, lt, t) => {
  stars(ctx, 11); ctx.save(); for (let i = 0; i < 12; i++) { const R = rng(i + 2); circle(ctx, 540 + (R() - .5) * 500, 980 + (R() - .5) * 300, 120 + R() * 120); ctx.fillStyle = 'rgba(120,140,200,.16)'; ctx.fill(); } ctx.restore();
  rrect(ctx, 300, 1450, 480, 120, 12); fillStroke(ctx, '#f1ead8', 6); text(ctx, 'STUDY, 2024', 540, 1512, 48, INK, null, 0, 'Lora', 700);
  bigNumber(ctx, 'NEW THEORY', 540, 260, 130, clamp(lt / .15), '#fff'); tag(ctx, 'A COLD GAS CLOUD', 540, 420, 62, '#8ab0ff', INK, clamp((lt - 1.9) / .2));
});
// H - briefly lit up by a burst from a dead star
S(27.77, 30.41, 'cut', (ctx, lt, t) => {
  stars(ctx, 11); const hit = clamp((lt - .9) / .3);
  circle(ctx, 180, 1500, 40); fillStroke(ctx, '#c8d8ff', 5); if (lt > .5) { const k = clamp((lt - .5) / .4); line(ctx, 180, 1500, lerp(180, 540, k), lerp(1500, 980, k), 22, 'rgba(200,220,255,.9)'); }
  for (let i = 0; i < 12; i++) { const R = rng(i + 2); circle(ctx, 540 + (R() - .5) * 500, 980 + (R() - .5) * 300, 120 + R() * 120); ctx.fillStyle = `rgba(${hit > 0 ? '150,255,190' : '120,140,200'},${.16 + hit * .14})`; ctx.fill(); }
  if (hit > 0) { const r = 200 + hit * 400; circle(ctx, 540, 980, r); ctx.lineWidth = 10; ctx.strokeStyle = `rgba(122,255,176,${1 - hit})`; ctx.stroke(); }
  tag(ctx, 'DEAD STAR', 180, 1620, 50, '#c8d8ff', INK, clamp((lt - .3) / .2)); bigNumber(ctx, 'LIT UP', 540, 260, 140, hit, '#7affb0'); tag(ctx, 'BRIEFLY', 540, 420, 62, QGOLD, INK, clamp((lt - 1.6) / .2));
});
// I - but nobody has proven it (Mr. Question cameo)
S(30.41, 32.03, 'whip', (ctx, lt, t) => {
  stars(ctx, 11); for (let i = 0; i < 12; i++) { const R = rng(i + 2); circle(ctx, 540 + (R() - .5) * 500, 980 + (R() - .5) * 300, 120 + R() * 120); ctx.fillStyle = 'rgba(120,140,200,.16)'; ctx.fill(); }
  const k = clamp((lt - .15) / .25); ctx.save(); ctx.translate(560, 720); ctx.rotate(-.18); ctx.scale(lerp(1.6, 1, k), lerp(1.6, 1, k)); ctx.globalAlpha = k; rrect(ctx, -330, -90, 660, 180, 18); ctx.lineWidth = 14; ctx.strokeStyle = '#e0392f'; ctx.stroke(); text(ctx, 'NOT PROVEN', 0, 6, 100, '#e0392f', null, 0); ctx.restore();
  tag(ctx, 'STILL UNSOLVED', 540, 300, 70, '#fff', INK, clamp((lt - .6) / .2)); qCameo(ctx, t, (lt - .3) / .35, 'suspicious');
});
// J - Professor: I still hope someone was saying hello, because... (loops into "A signal from space")
S(32.03, 35.20, 'whip', (ctx, lt, t) => {
  const cam = { x: 540, y: 940, z: kf(lt, [[0, 1], [3.2, 1.08]]) }; field(ctx, cam, t); radioDish(ctx, 860, 1150, .8, t);
  if (lt > 1.0) wave(ctx, 0, 1080, 380, 40, t, '#7affb0', 6, clamp((lt - 1.0) / .4));
  HUD(ctx); drawProfessor(ctx, { x: 400, y: 1260, s: 600, t, mood: 'warm', props: 'none', face: { look: [.3, -.8] }, arms: { L: [.4, -.2], R: [2.5 + Math.sin(t * 5) * .25, .2] } });
  tag(ctx, lt > 1.6 ? 'BECAUSE...' : 'HELLO?', 540, 260, 74, lt > 1.6 ? '#ff5a4a' : QGOLD, lt > 1.6 ? '#fff' : INK, clamp((lt - .2) / .2)); darkVignette(ctx, .3);
});
