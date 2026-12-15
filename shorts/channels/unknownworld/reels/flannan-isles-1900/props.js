// Flannan Isles 1900 - reel-only props (stormSky, cloudBank, islandRock, lighthouse, steamer live in shared props.js)
function wallClock(ctx, x, y, r, swing = 0) {
  rrect(ctx, x - r * .7, y - r * 1.2, r * 1.4, r * 3.4, r * .15); fillStroke(ctx, '#7a4a2a', 6);
  circle(ctx, x, y, r * .62); fillStroke(ctx, '#fbf4e2', 6);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, x + Math.sin(a) * r * .5, y - Math.cos(a) * r * .5, x + Math.sin(a) * r * .56, y - Math.cos(a) * r * .56, 4); }
  line(ctx, x, y, x + r * .2, y - r * .35, 7); line(ctx, x, y, x - r * .42, y + r * .05, 5);
  rrect(ctx, x - r * .45, y + r * .8, r * .9, r * 1.2, r * .1); fillStroke(ctx, '#3a2a20', 5);
  ctx.save(); ctx.translate(x, y + r * .85); ctx.rotate(swing); line(ctx, 0, 0, 0, r * .85, 5, '#c9962e'); circle(ctx, 0, r * .9, r * .16); fillStroke(ctx, '#d4a03a', 4); ctx.restore();
}
function coatPeg(ctx, x, y, coat, sway = 0) {
  circle(ctx, x, y, 14); fillStroke(ctx, '#5a3a22', 4);
  if (!coat) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(sway);
  ctx.beginPath(); ctx.moveTo(-30, 10); ctx.quadraticCurveTo(0, -5, 30, 10); ctx.lineTo(95, 360); ctx.quadraticCurveTo(0, 385, -95, 360); ctx.closePath(); fillStroke(ctx, '#d6a72c', 6);
  line(ctx, 0, 20, 0, 360, 4, '#9c7414'); for (let i = 0; i < 4; i++) { circle(ctx, 12, 80 + i * 65, 8); ctx.fillStyle = INK; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-30, 10); ctx.lineTo(-75, 200); ctx.lineTo(-55, 205); ctx.closePath(); fillStroke(ctx, '#c4961f', 5);
  ctx.beginPath(); ctx.moveTo(30, 10); ctx.lineTo(75, 200); ctx.lineTo(55, 205); ctx.closePath(); fillStroke(ctx, '#c4961f', 5);
  ctx.restore();
}
function ropeBox(ctx, x, y, s, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rrect(ctx, -70, -45, 140, 90, 8); fillStroke(ctx, '#8a5a32', 5); line(ctx, -70, -10, 70, -10, 4);
  ctx.strokeStyle = '#d9c28a'; ctx.lineWidth = 9; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(-30 + i * 30, -48, 28, 12, 0, Math.PI, TAU); ctx.stroke(); }
  ctx.restore();
}
const KEEPER = LOCAL(['#2c3a55', '#2c3a55'], { hat: 'sailor', hatCol: '#1d2436' });
