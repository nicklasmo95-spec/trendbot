// Lake Nyos, 21 Aug 1986 - shot list in seconds of the voiceover (see words.json)
// Helpers: lib.js, chars.js, env.js, props.js (NARRATOR, LOCAL, C, handheld, nightSky, drawHills, drawLake, drawHut,
// drawCow, gasCloud, bubbles, drawPipe, mapCard, tag, bigNumber, cross, darkVignette, flashFrame)

const VILLAGER = LOCAL(['#2f63c9', '#f6f1e8']);
const VILLAGER2 = LOCAL(['#3fa35b', '#3fa35b']);

// shared night valley: hills, lake up top, huts below
function nightValley(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .08); nightSky(ctx, '#0f1433', '#33386a', 4);
  applyCam(ctx, cam, .1); drawMoon(ctx, 820, 250, 70);
  applyCam(ctx, cam, .3); drawHills(ctx, 760, ['#26324f', '#1f2a44'], 3, 140);
  applyCam(ctx, cam, .55); drawLake(ctx, 560, 820, 260, 46, t, '#1f5d80', { rim: '#3b3a3f', red: o.red || 0 });
  applyCam(ctx, cam, .8); drawHills(ctx, 960, ['#2c4a3a', '#24402f'], 8, 90);
  applyCam(ctx, cam, 1);
}

const SHOTS = [];
// A - hook: the number, on frame 1
SHOTS.push({ start: 0, end: 3.65, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.04 + lt * .05 };
  nightValley(ctx, t, cam);
  drawHut(ctx, 230, 1180, .9, 1); drawHut(ctx, 870, 1210, .8, 1);
  // the narrator in front, shocked
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 540, y: 1200, s: 400, face: { eyes: 'wide', mouth: 'o', browUp: 1 }, arms: { L: [2.6, .3], R: [2.6, .3] }, bob: Math.sin(t * 9) * .006 }));
  // number: on screen from frame 0, punches again on "1,746"
  const punch = kf(lt, [[1.05, 1], [1.2, 1.12, backOut], [1.5, 1]]);
  ctx.save(); ctx.translate(540, 470); ctx.scale(punch, punch);
  text(ctx, '1,746', 0, 0, 230, '#ff5a4a', INK, 34); ctx.restore();
  text(ctx, 'DEAD IN ONE NIGHT', 540, 640, 64, '#fff', INK, 14);
  darkVignette(ctx, .5);
} });
// B - the village goes dark, hut by hut
SHOTS.push({ start: 3.65, end: 4.88, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 980 - lt * 30, z: 1.15 + lt * .08 };
  nightValley(ctx, t, cam);
  const huts = [[180, 1150, .75], [420, 1220, .9], [700, 1170, .8], [920, 1240, .85]];
  huts.forEach(([x, y, s], i) => drawHut(ctx, x, y, s, lt < .25 + i * .2 ? 1 : 0));
  darkVignette(ctx, .45 + lt * .25);
} });
// C - map: Cameroon, Lake Nyos, August 1986
SHOTS.push({ start: 4.88, end: 9.42, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 2);
  const z = kf(lt, [[0, 1.0], [1.2, 1.0], [2.2, 1.18]]);
  const cam = { x: 540 + hh[0], y: 860 + hh[1], z };
  applyCam(ctx, cam, .2); drawSky(ctx, '#f4d58a', '#e8a95a', -400, 1900);
  applyCam(ctx, cam, 1);
  const pin = clamp((lt - .85) / .35);
  mapCard(ctx, 540, 760, 760, 860, pin, t, { rot: -.03 + Math.sin(t) * .01, pin: [.37, .47], hl: [.37, .47] });
  tag(ctx, 'LAKE NYOS', 640, 470, 50, '#ffd23a', INK, clamp((lt - 1.0) / .2));
  tag(ctx, 'CAMEROON', 400, 1080, 46, '#fff', INK, clamp((lt - 1.5) / .2));
  const yr = clamp((lt - 2.7) / .25);
  if (yr > 0) { ctx.save(); ctx.translate(540, 300); ctx.rotate(-.05); bigNumber(ctx, 'AUG 1986', 0, 0, 96, yr, '#fff'); ctx.restore(); }
} });
// D - not a flood, not a fire, not poison
SHOTS.push({ start: 9.42, end: 12.82, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1 + lt * .03 };
  applyCam(ctx, cam, .1); drawSky(ctx, '#2a3570', '#5f5aa0', -400, 1900);
  applyCam(ctx, cam, 1);
  const items = [[.25, 'flood'], [1.19, 'fire'], [2.16, 'poison']];
  items.forEach(([at, kind], i) => {
    const x = 220 + i * 320, y = 520, k = clamp((lt - at + .15) / .25);
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(backOut(k), backOut(k));
    circle(ctx, 0, 0, 120); fillStroke(ctx, '#fdf6e3', 8);
    if (kind === 'flood') for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let u = -80; u <= 80; u += 8) { const yy = -30 + r * 32 + Math.sin(u * .08 + t * 4) * 10; u === -80 ? ctx.moveTo(u, yy) : ctx.lineTo(u, yy); } ctx.lineWidth = 12; ctx.strokeStyle = '#2f8fd6'; ctx.lineCap = 'round'; ctx.stroke(); }
    if (kind === 'fire') { ctx.beginPath(); ctx.moveTo(0, -85); ctx.bezierCurveTo(60, -20, 70, 40, 0, 80); ctx.bezierCurveTo(-70, 40, -60, -20, 0, -85); fillStroke(ctx, '#ff8a1f', 7); ctx.beginPath(); ctx.moveTo(0, -20); ctx.bezierCurveTo(30, 20, 30, 50, 0, 72); ctx.bezierCurveTo(-30, 50, -30, 20, 0, -20); fillStroke(ctx, '#ffd23a', 5); }
    if (kind === 'poison') { rrect(ctx, -45, -30, 90, 110, 22); fillStroke(ctx, '#62c46a', 7); rrect(ctx, -18, -75, 36, 50, 8); fillStroke(ctx, '#62c46a', 7); circle(ctx, 0, 20, 22); fillStroke(ctx, '#fff', 5); }
    ctx.restore();
    cross(ctx, x, y, 90, clamp((lt - at - .35) / .25));
  });
  // narrator investigates below
  const look = Math.sin(t * 1.5) * .8;
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 540, y: 1220, s: 440, face: { eyes: 'normal', look: [look, -.6], mouth: 'flat', browAng: .25 }, arms: { L: [.3, -.1], R: [.9, -2.2] }, headTilt: look * .08 }));
  text(ctx, 'WHAT KILLED THEM?', 540, 260, 70, '#ffd23a', INK, 14);
  darkVignette(ctx, .4);
} });
// E - cross-section: CO2 trapped at the bottom of the lake
SHOTS.push({ start: 12.82, end: 16.4, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: kf(lt, [[0, 700], [1.0, 960]]), z: kf(lt, [[0, 1], [3.5, 1.1]]) };
  applyCam(ctx, cam, .2); nightSky(ctx, '#0f1433', '#33386a', 5, 40);
  applyCam(ctx, cam, 1);
  // ground cut-away
  ctx.beginPath(); ctx.moveTo(-200, 420); ctx.lineTo(120, 420); ctx.quadraticCurveTo(540, 1700, 960, 420); ctx.lineTo(1300, 420); ctx.lineTo(1300, 2400); ctx.lineTo(-200, 2400); ctx.closePath(); fillStroke(ctx, '#6b4b33', 8);
  // water layers: top layer + heavy deep layer
  ctx.save(); ctx.beginPath(); ctx.moveTo(120, 420); ctx.quadraticCurveTo(540, 1700, 960, 420); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#2a86b8'; ctx.fillRect(0, 420, 1080, 1300);
  const deep = kf(lt, [[.9, 0], [1.9, 1]]);
  ctx.fillStyle = `rgba(30,40,90,${.85 * deep})`; ctx.fillRect(0, 760, 1080, 1000);
  bubbles(ctx, 540, 1040, 800, 520, t, 22, deep);
  ctx.restore();
  line(ctx, 120, 420, 960, 420, 6, '#bfe6f8');
  tag(ctx, 'CO2', 540, 920, 80, '#ffd23a', INK, clamp((lt - 1.75) / .2));
  const yrs = clamp((lt - 2.6) / .3);
  if (yrs > 0) text(ctx, 'stored for years', 540, 1070, 54, '#fff', INK, 10);
  text(ctx, 'LAKE NYOS', 540, 330, 60, '#fff', INK, 12);
} });
// F - the burst: an invisible cloud, heavier than air
SHOTS.push({ start: 16.4, end: 20.33, tr: 'cut', draw(ctx, lt, t) {
  const hit = clamp((lt - .65) / .2);
  const sh = lt > .65 && lt < 1.6 ? shake(t, 22 * (1 - (lt - .65) / .95), 3) : [0, 0];
  const cam = { x: 540 + sh[0], y: 900 + sh[1], z: kf(lt, [[0, 1.2], [.65, 1.25], [1.6, 1.0]]) };
  nightValley(ctx, t, cam, { red: .35 * hit });
  applyCam(ctx, cam, .55);
  // water column
  const col = kf(lt, [[.6, 0], [1.0, 1, backOut], [2.6, .2]]);
  if (col > 0) { ctx.beginPath(); ctx.moveTo(470, 820); ctx.quadraticCurveTo(500, 820 - 520 * col, 560, 820 - 600 * col); ctx.quadraticCurveTo(620, 820 - 520 * col, 650, 820); ctx.closePath(); fillStroke(ctx, '#8fd3ef', 6); }
  // the gas: drawn pale so you can follow it - in reality nobody could see it
  const g = kf(lt, [[.7, 0], [1.5, 1]]);
  gasCloud(ctx, 560, 820 - 120 * g, 700 * g + 50, 260 * g + 20, t, .9 * g);
  applyCam(ctx, cam, 1);
  if (lt > 1.4) tag(ctx, 'INVISIBLE', 540, 1120, 64, '#fff', INK, clamp((lt - 1.45) / .2));
  if (lt > 2.75) { const k = clamp((lt - 2.8) / .25); ctx.save(); ctx.globalAlpha = k; text(ctx, 'HEAVIER THAN AIR', 540, 330, 68, '#ffd23a', INK, 14); ctx.restore();
    const ar = kf(lt, [[2.8, 0], [3.4, 1]]); line(ctx, 540, 400, 540, 400 + 200 * ar, 16, '#ffd23a'); }
  flashFrame(ctx, .7 * (1 - clamp((lt - .65) / .3)) * (lt > .65 ? 1 : 0));
  darkVignette(ctx, .45);
  ctx.setTransform(1, 0, 0, 1, 0, 0); qCameo(ctx, t, (lt - .9) / .35, 'scared');  // Mr. Question reacts to the twist
} });
// G - the cloud rolls downhill into the villages, 25 km
SHOTS.push({ start: 20.33, end: 24.75, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: kf(lt, [[0, 380], [4.4, 700]]), y: 1000, z: 1.1 };
  applyCam(ctx, cam, .08); nightSky(ctx, '#0f1433', '#2a2f5a', 6);
  applyCam(ctx, cam, .4); drawHills(ctx, 700, ['#22304a'], 6, 160);
  applyCam(ctx, cam, 1);
  // slope
  ctx.beginPath(); ctx.moveTo(-600, 700); ctx.quadraticCurveTo(300, 760, 700, 1150); ctx.lineTo(1800, 1250); ctx.lineTo(1800, 2600); ctx.lineTo(-600, 2600); ctx.closePath(); fillStroke(ctx, '#2c4a3a', 7);
  const front = kf(lt, [[0, -300], [4.4, 1500]], x => x);
  const huts = [[420, 1010, .55], [760, 1170, .6], [1020, 1220, .6], [1280, 1240, .55]];
  huts.forEach(([x, y, s]) => drawHut(ctx, x, y, s, front < x - 60 ? 1 : 0, front > x ? .5 : 0));
  gasCloud(ctx, front - 450, 1000 + (front - 100) * .12, 900, 260, t, .75);
  // km counter pinned to the screen
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const km = Math.round(25 * ease(clamp((lt - 1.6) / 1.2)));
  if (lt > 1.4) bigNumber(ctx, km + ' km', 540, 360, 150, clamp((lt - 1.4) / .25), '#fff');
  darkVignette(ctx, .5);
} });
// H - 3,500 cattle
SHOTS.push({ start: 24.75, end: 28.5, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [3.7, 1.12]]) };
  applyCam(ctx, cam, .1); drawSky(ctx, '#e9b48a', '#f6e3c0', -400, 1300);
  applyCam(ctx, cam, .4); drawHills(ctx, 820, ['#8fae6a'], 11, 80);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#7d9c58'; ctx.fillRect(-400, 1000, 1900, 1600);
  gasCloud(ctx, 540, 1030, 1400, 160, t, .35, '235,240,230');
  const down = clamp((lt - 2.0) / .4);
  const cows = [[250, 1080, .9, 1], [640, 1050, .75, -1], [880, 1140, .95, -1], [430, 1190, 1.0, 1]];
  cows.forEach(([x, y, s, f], i) => drawCow(ctx, x, y, s, f, clamp(down * 1.4 - i * .12) > .5 ? 1 : 0, t + i));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bigNumber(ctx, '~3,500', 540, 420, 190, clamp((lt - .3) / .25), '#fff');
  text(ctx, 'CATTLE', 540, 580, 70, '#ffd23a', INK, 14);
} });
// I - today: pipes pump the gas out
SHOTS.push({ start: 28.5, end: 31.9, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: kf(lt, [[0, 1.15], [1.0, 1.0]]) };
  applyCam(ctx, cam, .08); drawSky(ctx, '#3ea6ee', '#c9ecfb');
  applyCam(ctx, cam, .1); drawSun(ctx, 850, 250, 70, t, .8);
  applyCam(ctx, cam, .15); drawCloud(ctx, 200, 300, 100, 1); drawCloud(ctx, 900, 450, 70, 2);
  applyCam(ctx, cam, .3); drawHills(ctx, 760, ['#5aa36a', '#4c955c'], 3, 140);
  applyCam(ctx, cam, .6); drawLake(ctx, 560, 840, 300, 60, t, '#2a8fc0');
  drawPipe(ctx, 560, 560, 850, t, clamp((lt - .3) / .3));
  applyCam(ctx, cam, 1);
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 300, y: 1230, s: 380, face: { eyes: 'happy', mouth: 'smile' }, arms: { L: [.3, -.1], R: [2.2, .2] } }));
  tag(ctx, 'SINCE 2001', 760, 1120, 50, '#ffd23a', INK, clamp((lt - 1.2) / .2));
} });
// J - loop line: the narrator reading survivor stories at night
SHOTS.push({ start: 31.9, end: 35.65, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 980, z: kf(lt, [[0, 1.0], [3.7, 1.25]]) };
  nightValley(ctx, t, cam);
  // lantern light
  ctx.save(); const g = ctx.createRadialGradient(560, 1050, 40, 560, 1050, 520); g.addColorStop(0, 'rgba(255,200,110,.5)'); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.fillRect(0, 500, 1080, 1100); ctx.restore();
  const shakeHead = lt > 1.4 ? Math.sin((lt - 1.4) * 9) * .08 * Math.max(0, 1 - (lt - 1.4) / 1.6) : 0;
  const up = lt > 2.0;
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 540, y: 1220, s: 460, headTilt: shakeHead + (up ? 0 : .12),
    face: { eyes: up ? 'wide' : 'normal', look: up ? [0, 0] : [0, .8], mouth: up ? 'o' : 'flat', browAng: up ? -.2 : .2 },
    arms: { L: { ik: [-.12, -.42] }, R: { ik: [.12, -.42] } } }));
  // the book
  rrect(ctx, 450, 975, 180, 110, 10); fillStroke(ctx, '#f3e6c4', 6); line(ctx, 540, 977, 540, 1083, 5);
  tag(ctx, 'SURVIVORS', 540, 380, 54, '#fff', INK, clamp((lt - .45) / .2));
  darkVignette(ctx, .55);
} });
