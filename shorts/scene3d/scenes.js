// 3D scenes for the `scene3d` visual type. Each scene builds into a THREE.Scene and returns
// update(t) -> the scene must be fully posed at any t (frames are rendered out of order is fine).
// Design rule for hook scenes: the character is fully visible at t = 0 (no grow-in).
import * as THREE from "three";

// ---------- toon helpers ----------
function toonRamp() {
  const data = new Uint8Array([90, 170, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}
const RAMP = toonRamp();
const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: RAMP });
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x0a0f1e, side: THREE.BackSide });

// mesh + inverted-hull outline (cartoon ink line)
function inked(geo, color, line = 0.045) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, toon(color));
  const o = new THREE.Mesh(geo, OUTLINE);
  geo.computeBoundingSphere();
  const r = geo.boundingSphere.radius || 1;
  o.scale.setScalar(1 + line / r);
  g.add(o, m);
  g.userData.mat = m.material;
  return g;
}

function textSprite(txt, color, size = 1) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 256;
  const x = c.getContext("2d");
  x.font = "900 150px Inter, Arial Black, sans-serif";
  x.textAlign = "center"; x.textBaseline = "middle";
  x.lineJoin = "round"; x.lineWidth = 26; x.strokeStyle = "#0a0f1e";
  x.strokeText(txt, 256, 128);
  x.fillStyle = color; x.fillText(txt, 256, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  s.scale.set(2 * size, 1 * size, 1);
  return s;
}

const ease = (k) => 1 - Math.pow(1 - Math.min(Math.max(k, 0), 1), 3);
const pulse = (k) => (k < 0 || k > 1 ? 0 : Math.sin(Math.PI * k)); // 0 -> 1 -> 0

// ---------- character ("Wire guy": original mascot, simple shapes) ----------
function character(p) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const shirt = inked(new THREE.CapsuleGeometry(1.0, 0.55, 16, 40), p.accent2, 0.06);
  shirt.position.y = 0.95;
  shirt.scale.set(1.05, 1, 0.9);
  body.add(shirt);

  // glowing diaphragm band (what actually spasms during a hiccup)
  const diaphragm = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.07, 12, 48),
    new THREE.MeshBasicMaterial({ color: p.accent, transparent: true, opacity: 0.0 }));
  diaphragm.rotation.x = Math.PI / 2;
  diaphragm.position.y = 1.0;
  body.add(diaphragm);

  const head = new THREE.Group();
  head.position.y = 2.55;
  body.add(head);
  head.add(inked(new THREE.SphereGeometry(1.05, 48, 36), p.skin, 0.06));

  // ears
  for (const sx of [-1, 1]) {
    const ear = inked(new THREE.SphereGeometry(0.2, 16, 12), p.skin, 0.03);
    ear.position.set(sx * 1.03, 0, 0); head.add(ear);
  }
  // hair tuft
  const hair = inked(new THREE.SphereGeometry(0.55, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), p.hair, 0.03);
  hair.position.set(0, 0.62, -0.08); hair.scale.set(1.7, 0.85, 1.6); head.add(hair);

  // eyes
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = new THREE.Group();
    e.position.set(sx * 0.37, 0.12, 0.9);
    const white = inked(new THREE.SphereGeometry(0.24, 24, 16), 0xffffff, 0.025);
    white.scale.z = 0.6;
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: 0x0a0f1e }));
    pupil.position.z = 0.13;
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    shine.position.set(0.04, 0.05, 0.22);
    e.add(white, pupil, shine);
    head.add(e); eyes.push(e);
    const brow = inked(new THREE.CapsuleGeometry(0.05, 0.22, 4, 8), p.hair, 0.02);
    brow.rotation.z = Math.PI / 2 + sx * 0.15;
    brow.position.set(sx * 0.37, 0.47, 0.92); head.add(brow);
    e.userData.brow = brow;
  }
  // cheeks
  for (const sx of [-1, 1]) {
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20),
      new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.55 }));
    ch.position.set(sx * 0.62, -0.2, 0.84); ch.rotation.y = sx * 0.55; head.add(ch);
  }
  // mouth: dark ellipse that opens into an "O"
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshBasicMaterial({ color: 0x3a0d18 }));
  mouth.position.set(0, -0.38, 0.95);
  head.add(mouth);

  // arms + hands
  const arms = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group();
    a.position.set(sx * 0.98, 1.45, 0);
    const arm = inked(new THREE.CapsuleGeometry(0.2, 0.7, 8, 16), p.accent2, 0.035);
    arm.position.y = -0.48;
    const hand = inked(new THREE.SphereGeometry(0.24, 16, 12), p.skin, 0.03);
    hand.position.y = -1.0;
    a.add(arm, hand);
    a.rotation.z = sx * 0.25;
    body.add(a); arms.push(a);
  }
  // legs
  for (const sx of [-1, 1]) {
    const leg = inked(new THREE.CapsuleGeometry(0.24, 0.45, 6, 12), p.pants, 0.035);
    leg.position.set(sx * 0.42, -0.2, 0);
    const shoe = inked(new THREE.SphereGeometry(0.3, 16, 12), 0x1b2238, 0.03);
    shoe.scale.set(1, 0.6, 1.4); shoe.position.set(sx * 0.42, -0.62, 0.12);
    root.add(leg, shoe);
  }
  return { root, body, head, eyes, mouth, arms, diaphragm };
}

// ---------- scenes ----------
export const SCENES = {
  // A cartoon guy hiccuping on a loop. params: every (s between hics), word ("HIC!")
  hiccup(scene, cam, P, params) {
    const ch = character(P);
    ch.root.position.y = -0.55;
    scene.add(ch.root);

    // floor disc + soft shadow
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48),
      new THREE.MeshBasicMaterial({ color: P.accent, transparent: true, opacity: 0.12 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.3; scene.add(floor);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.29; scene.add(shadow);

    // "HIC!" sprites, alternating sides; ring shockwaves
    const word = params.word || "HIC!";
    const sprites = [0, 1].map(() => { const s = textSprite(word, P.css.accent, 1.5); scene.add(s); return s; });
    const rings = [0, 1].map(() => {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48),
        new THREE.MeshBasicMaterial({ color: P.accent, transparent: true, opacity: 0, side: THREE.DoubleSide }));
      scene.add(r); return r;
    });

    const every = params.every || 0.9;
    const first = params.first ?? -0.16; // default: frame 0 lands on the peak of a hic (the feed thumbnail)
    return (t) => {
      const u = t - first;
      const n = Math.floor(u / every);
      const k = u - n * every;               // time since the last hic
      const hic = u >= 0 ? pulse(k / 0.32) : 0; // fast jolt
      const settle = u >= 0 ? Math.exp(-k * 7) : 0;
      const idle = Math.sin(t * 2.2) * 0.05;

      // body: jump + squash/stretch, head snaps back
      ch.body.position.y = hic * 0.28 + idle * 0.3;
      ch.body.scale.set(1 - hic * 0.08, 1 + hic * 0.12, 1 - hic * 0.08);
      ch.head.rotation.x = -hic * 0.35;
      ch.head.rotation.z = Math.sin(t * 1.3) * 0.06 + (n % 2 ? 1 : -1) * hic * 0.12;
      ch.root.rotation.y = Math.sin(t * 0.7) * 0.25;
      // face: surprised eyes, mouth "O" on the hic, small line otherwise
      for (const e of ch.eyes) { e.scale.setScalar(1 + hic * 0.35); e.userData.brow.position.y = 0.45 + hic * 0.14; }
      ch.mouth.scale.set(0.9 + hic * 0.5, 0.25 + hic * 1.4 + settle * 0.3, 0.5);
      ch.arms[0].rotation.z = -0.25 - hic * 0.9;
      ch.arms[1].rotation.z = 0.25 + hic * 0.9;
      ch.diaphragm.material.opacity = Math.max(hic, settle * 0.6);
      ch.diaphragm.scale.setScalar(1 + hic * 0.12);
      shadow.scale.setScalar(1 - hic * 0.25);

      // HIC! sprite: pops at the jolt, floats up, fades
      sprites.forEach((s, i) => {
        const active = u >= 0 && (n % 2) === i;
        const a = active ? Math.max(0, 1 - k / (every * 0.95)) : 0;
        const side = i ? 1 : -1;
        s.material.opacity = Math.min(1, a * 1.6);
        const pop = 0.6 + ease(k / 0.18) * 0.6;
        s.scale.set(1.8 * pop, 0.9 * pop, 1);
        s.position.set(side * 2.05, 2.5 + k * 0.7, 0.5);
        s.material.rotation = side * -0.18;
      });
      rings.forEach((r, i) => {
        const active = u >= 0 && (n % 2) === i;
        r.material.opacity = active ? Math.max(0, 0.7 - k * 1.6) : 0;
        r.scale.setScalar(1 + k * 2.2);
        r.position.set(0, 0.4 + ch.body.position.y, 0);
        r.rotation.x = Math.PI / 2;
      });
      cam.position.x = Math.sin(t * 0.5) * 0.3;
      cam.lookAt(0, 0.65, 0);
    };
  },
};
