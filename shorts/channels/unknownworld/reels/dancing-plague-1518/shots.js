// Dancing plague, Strasbourg 1518 - seconds of the voiceover (words.json)
const WOMAN = LOCAL(['#d8312b', '#d8312b'], { blush: true });
const TOWNS = [LOCAL(['#2f63c9', '#f6f1e8']), LOCAL(['#3fa35b', '#3fa35b']), LOCAL(['#f2b52a', '#f2b52a']), LOCAL(['#7a4bc4', '#7a4bc4']), LOCAL(['#2a3f8f', '#f6f1e8'])];
const DOCTOR = { cols: ['#2b2230', '#2b2230'], hat: 'captain', belt: false };

const dance = (t, ph = 0, tired = 0) => {
  const a = t * (8 - tired * 4) + ph;
  return { arms: { L: [2.4 + Math.sin(a) * .5, .3 + Math.sin(a * 2) * .3], R: [2.1 - Math.sin(a) * .5, .4] },
           legs: { L: [.1 + Math.max(0, Math.sin(a)) * .8, -Math.max(0, Math.sin(a)) * 1.1], R: [.1 + Math.max(0, -Math.sin(a)) * .8, -Math.max(0, -Math.sin(a)) * 1.1] },
           bob: -Math.abs(Math.sin(a)) * .04, lean: Math.sin(a * .5) * .12 };
};
function timberHouse(ctx, x, y, w, h, col = '#f1e3c4', lit = 0) {
  drawBuilding(ctx, x, y, w, h, col, { roof: '#8a3a2a', lit });
  ctx.save(); rrect(ctx, x - w / 2, y - h, w, h, 6); ctx.clip();
  for (let k = 1; k < 4; k++) line(ctx, x - w / 2, y - h + k * h / 4, x + w / 2, y - h + k * h / 4, 9, '#5a3a24');
  line(ctx, x - w / 2 + 10, y - h, x + w / 2 - 10, y - h * .5, 7, '#5a3a24'); ctx.restore();
}
function oldStreet(ctx, t, cam, o = {}) {
  applyCam(ctx, cam, .08); if (o.night) nightSky(ctx, '#141a3a', '#3a3f74', 2); else drawSky(ctx, '#f2c27a', '#fbe9c4');
  if (!o.night) { applyCam(ctx, cam, .1); drawSun(ctx, 830, 230, 60, t, .8); }
  applyCam(ctx, cam, .4);
  [[60, 360, '#f1e3c4'], [290, 440, '#eedac0'], [540, 380, '#f4e6cc'], [790, 460, '#ead2b4'], [1030, 380, '#f1e3c4']].forEach(([x, h, c]) => timberHouse(ctx, x, 1000, 220, h, c, o.night ? .6 : 0));
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#b8a688'; ctx.fillRect(-600, 1000, 2300, 1700); line(ctx, -600, 1000, 1700, 1000, 6);
  for (let i = 0; i < 40; i++) { const x = -500 + (i * 97) % 2100, y = 1040 + (i * 53) % 500; ellipse(ctx, x, y, 34, 14); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(90,70,50,.35)'; ctx.stroke(); }
}

const SHOTS = [];
// A - hook: up to 400 dancers, on frame 1
SHOTS.push({ start: 0, end: 3.34, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 4);
  const cam = { x: 540 + hh[0], y: 900 + hh[1] + (lt > 1.5 ? 80 : 0), z: (lt > 1.5 ? 1.3 : 1.05) + lt * .05 };
  oldStreet(ctx, t, cam, { night: true });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
    const x = 60 + i * 190 + (r % 2) * 90, y = 1010 + r * 70, d = dance(t, i * 1.3 + r);
    drawStick(ctx, C(TOWNS[(i + r) % 5], { x, y, s: 170 + r * 30, ...d, face: { eyes: 'spiral', mouth: 'grin' }, t }));
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const punch = kf(lt, [[1.6, 1], [1.75, 1.15, backOut], [2.0, 1]]);
  ctx.save(); ctx.translate(540, 360); ctx.scale(punch, punch); text(ctx, '400', 0, 0, 230, '#ffd23a', INK, 32); ctx.restore();
  text(ctx, 'UP TO', 540, 205, 60, '#fff', INK, 12);
  text(ctx, 'PEOPLE DANCING', 540, 530, 70, '#fff', INK, 14);
  tag(ctx, '1518 STRASBOURG', 540, 640, 54, '#ff5a4a', '#fff', clamp((lt - 1.5) / .15));
  darkVignette(ctx, .45);
} });
// B - close up: can't stop
SHOTS.push({ start: 3.34, end: 4.73, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 1000, z: 1.0 + lt * .1 };
  oldStreet(ctx, t, cam, { night: true });
  drawStick(ctx, C(TOWNS[0], { x: 540, y: 1240, s: 560, ...dance(t, 0, .6), face: { eyes: 'x', mouth: 'teeth' }, t }));
  sweat(ctx, 680, 560, 40, 1); sweat(ctx, 420, 600, 30, 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, "CAN'T STOP", 540, 300, 70, '#ff5a4a', '#fff', clamp(lt / .15));
  darkVignette(ctx, .5);
} });
// C - Strasbourg: one woman dancing alone
SHOTS.push({ start: 4.73, end: 8.74, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: kf(lt, [[0, 760], [1.4, 900]]), z: kf(lt, [[0, 1.0], [4.3, 1.15]]) };
  oldStreet(ctx, t, cam);
  drawStick(ctx, C(WOMAN, { x: 540, y: 1180, s: 430, ...dance(t, 0), face: { eyes: 'happy', mouth: 'smile' } }));
  drawStick(ctx, C(TOWNS[1], { x: 140, y: 1100, s: 260, face: { eyes: 'normal', look: [1, 0], mouth: 'flat', browOne: 1 } }));
  drawStick(ctx, C(TOWNS[3], { x: 940, y: 1110, s: 260, flip: -1, face: { eyes: 'wide', look: [-1, 0], mouth: 'o' } }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'STRASBOURG', 540, 290, 64, '#ffd23a', INK, clamp((lt - .45) / .2));
  tag(ctx, 'ALONE', 540, 420, 54, '#fff', INK, clamp((lt - 3.0) / .2));
} });
// D - for days; within weeks dozens joined
SHOTS.push({ start: 8.74, end: 13.23, tr: 'cut', draw(ctx, lt, t) {
  const night = lt > .7 && lt < 1.6;
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.15], [2.4, 1.15], [3.2, .95]]) };
  oldStreet(ctx, t, cam, { night });
  const n = lt < 2.4 ? 1 : Math.min(14, 1 + Math.floor((lt - 2.4) * 9));
  for (let i = 0; i < n; i++) { const x = 540 + ((i % 7) - 3) * 150 + (i > 6 ? 75 : 0), y = 1150 + (i > 6 ? 90 : 0) - (i === 0 ? 0 : 60);
    drawStick(ctx, C(i === 0 ? WOMAN : TOWNS[i % 5], { x, y, s: i === 0 ? 330 : 240, ...dance(t, i * 1.7, i === 0 ? clamp(lt / 3) : 0), face: { eyes: i === 0 ? 'half' : 'spiral', mouth: i === 0 ? 'flat' : 'grin' }, t })); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const days = Math.min(6, 1 + Math.floor(lt * 2.5));
  if (lt < 2.4) bigNumber(ctx, 'DAY ' + days, 540, 330, 130, 1, '#fff');
  else bigNumber(ctx, 'DOZENS', 540, 330, 140, clamp((lt - 2.4) / .2), '#ffd23a');
  if (night) darkVignette(ctx, .4);
} });
// E - doctors blame hot blood; the city hires musicians and builds a stage
SHOTS.push({ start: 13.23, end: 18.0, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.02 };
  oldStreet(ctx, t, cam);
  const stage = clamp((lt - 3.4) / .4);
  if (lt < 2.3) {
    drawStick(ctx, C(DOCTOR, { x: 380, y: 1200, s: 460, face: { eyes: 'smug', mouth: 'smirk', browOne: 1 }, arms: { L: [.3, -.1], R: [2.0, .3] } }));
    // thermometer
    rrect(ctx, 640, 520, 60, 420, 30); fillStroke(ctx, '#fff', 6); circle(ctx, 670, 960, 55); fillStroke(ctx, '#e0392f', 6);
    rrect(ctx, 655, 940 - 380 * clamp(lt / .9), 30, 380 * clamp(lt / .9), 15); ctx.fillStyle = '#e0392f'; ctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0); tag(ctx, 'HOT BLOOD', 540, 300, 64, '#ff5a4a', '#fff', clamp((lt - .7) / .2));
  } else {
    if (stage > 0) { rrect(ctx, 140, 1050 - 120 * stage, 800, 120 * stage, 6); fillStroke(ctx, '#9a5a2a', 6); }
    [[260, 0], [540, 1], [820, 2]].forEach(([x, i]) => drawStick(ctx, C(TOWNS[i + 1], { x, y: 1050 - 120 * stage, s: 300, face: { eyes: 'happy', mouth: 'smile' }, arms: { L: [1.5, -1.2 + Math.sin(t * 8 + i) * .3], R: [1.2, -1.4] } })));
    for (let i = 0; i < 6; i++) { const k = ((t * .6 + i / 6) % 1); musicNote(ctx, 200 + i * 140 + Math.sin(t * 2 + i) * 30, 700 - k * 300, .9, `rgba(255,255,255,${1 - k})`); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); tag(ctx, 'MORE DANCING = CURE?', 540, 300, 56, '#ffd23a', INK, clamp((lt - 2.4) / .2));
  }
} });
// F - that only made it spread
SHOTS.push({ start: 18.0, end: 19.27, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 900, z: kf(lt, [[0, 1.2], [1.3, .85]]) };
  oldStreet(ctx, t, cam);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) drawStick(ctx, C(TOWNS[(i + r) % 5], { x: -60 + i * 170 + (r % 2) * 85, y: 1020 + r * 80, s: 150 + r * 25, ...dance(t, i + r * 2), face: { eyes: 'spiral', mouth: 'grin' }, t }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'IT SPREAD', 540, 320, 70, '#ff5a4a', '#fff', clamp(lt / .15));
} });
// G - later chronicles claim some danced until they died
SHOTS.push({ start: 19.27, end: 23.07, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 980, z: kf(lt, [[0, 1.0], [3.8, 1.15]]) };
  oldStreet(ctx, t, cam, { night: true });
  const fall = clamp((lt - 2.3) / .5);
  drawStick(ctx, C(TOWNS[2], { x: 540, y: 1200, s: 460, ...(fall > 0 ? { arms: { L: [1.2, 0], R: [1.4, 0] }, legs: { L: [.3, 0], R: [-.1, 0] } } : dance(t, 0, .9)),
    lean: fall > 0 ? -1.4 * easeIn(fall) : 0, face: { eyes: fall > .5 ? 'x' : 'half', mouth: 'flat' }, t }));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'LATER CHRONICLES CLAIM', 540, 290, 52, '#fff', INK, clamp((lt - .2) / .2));
  darkVignette(ctx, .45 + .3 * fall);
  ctx.setTransform(1, 0, 0, 1, 0, 0); qCameo(ctx, t, (lt - .9) / .35, 'scared');  // Mr. Question reacts to the twist
} });
// H - famine and fear push a whole town into a trance
SHOTS.push({ start: 23.07, end: 28.66, tr: 'whip', draw(ctx, lt, t) {
  const cam = { x: 540, y: 920, z: kf(lt, [[0, 1.0], [5.6, 1.12]]) };
  applyCam(ctx, cam, .08); drawSky(ctx, '#c9a26a', '#ecd9b0');
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#b8955a'; ctx.fillRect(-600, 1000, 2300, 1700);
  for (let i = 0; i < 14; i++) line(ctx, -200 + i * 110, 1000, -180 + i * 110, 920 + (i % 3) * 20, 7, '#8a6a3a');
  if (lt < 3.1) {
    // empty bread basket
    ctx.beginPath(); ctx.moveTo(360, 1000); ctx.lineTo(720, 1000); ctx.lineTo(680, 1150); ctx.lineTo(400, 1150); ctx.closePath(); fillStroke(ctx, '#c08a4a', 7);
    drawStick(ctx, C(TOWNS[4], { x: 860, y: 1200, s: 330, flip: -1, face: { eyes: 'normal', look: [-1, .6], mouth: 'frown', browAng: .3 } }));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    tag(ctx, 'FAMINE', 380, 320, 66, '#fff', INK, clamp((lt - 1.1) / .2));
    tag(ctx, 'FEAR', 720, 320, 66, '#ff5a4a', '#fff', clamp((lt - 1.85) / .2));
  } else {
    for (let i = 0; i < 6; i++) drawStick(ctx, C(TOWNS[i % 5], { x: 120 + i * 170, y: 1180, s: 300, lean: Math.sin(t * 2 + i) * .15, face: { eyes: 'spiral', mouth: 'flat' }, t, arms: { L: [.6, -.2], R: [.6, -.2] } }));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    tag(ctx, 'TRANCE', 540, 320, 70, '#ffd23a', INK, clamp((lt - 4.6) / .2));
    tag(ctx, 'WHOLE TOWN', 540, 450, 54, '#fff', INK, clamp((lt - 3.2) / .2));
  }
} });
// I - loop line: the narrator and the city's records
SHOTS.push({ start: 28.66, end: 32.74, tr: 'cut', draw(ctx, lt, t) {
  const cam = { x: 540, y: 960, z: kf(lt, [[0, 1.0], [4.1, 1.2]]) };
  applyCam(ctx, cam, .1); drawSky(ctx, '#2a2030', '#5a4050', -400, 1900);
  applyCam(ctx, cam, 1);
  drawLantern(ctx, 900, 700, 1.2, 1, t);
  const up = lt > 1.2;
  drawProfessor(ctx, C({ t, mood: 'warm' }, { x: 480, y: 1200, s: 470, face: { eyes: up ? 'wide' : 'normal', look: up ? [0, 0] : [.5, .6], mouth: up ? 'o' : 'flat', browUp: up ? 1 : 0 }, arms: { L: { ik: [-.1, -.42] }, R: { ik: [.2, -.45] } } }));
  // scroll
  rrect(ctx, 440, 950, 220, 150, 10); fillStroke(ctx, '#f1e3c4', 6); text(ctx, '1518', 550, 1010, 44, '#5a3a24', null, 0, 'Lora', 700);
  for (let i = 0; i < 3; i++) line(ctx, 470, 1045 + i * 18, 630, 1045 + i * 18, 5, 'rgba(90,60,40,.5)');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  tag(ctx, 'THE CHRONICLES', 540, 320, 56, '#ffd23a', INK, clamp((lt - 1.15) / .2));
  darkVignette(ctx, .45);
} });
