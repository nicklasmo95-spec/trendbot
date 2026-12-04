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
  const skull = inked(new THREE.SphereGeometry(1.05, 48, 36), p.skin, 0.06);
  head.add(skull);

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
  const cheeks = [];
  for (const sx of [-1, 1]) {
    const ch = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20),
      new THREE.MeshBasicMaterial({ color: 0xff8fa3, transparent: true, opacity: 0.55 }));
    ch.position.set(sx * 0.62, -0.2, 0.84); ch.rotation.y = sx * 0.55; head.add(ch); cheeks.push(ch);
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
  return { root, body, head, eyes, mouth, arms, diaphragm, skull, hair, shirt, cheeks };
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
  // One mascot, many actions - the 3D hook for every video. params: action, word, period
  //   heartbeat | hold_breath | peek | xray | stomach | idea   (frame 0 is always a strong pose)
  figure(scene, cam, P, params) {
    const ch = character(P);
    ch.root.position.y = -0.55;
    scene.add(ch.root);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48),
      new THREE.MeshBasicMaterial({ color: P.accent, transparent: true, opacity: 0.12 }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -1.3; scene.add(floor);
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.3, 40),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.35 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.29; scene.add(shadow);

    const glow = (color, op = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op });
    const ring = () => {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.62, 48), glow(P.accent, 0));
      r.material.side = THREE.DoubleSide; scene.add(r); return r;
    };
    const action = params.action || "heartbeat";
    const word = params.word ? textSprite(params.word, P.css.accent, 1.4) : null;
    if (word) scene.add(word);
    const period = params.period || 1.0;
    let update;

    if (action === "heartbeat") {
      const sh = new THREE.Shape();
      sh.moveTo(5, 5); sh.bezierCurveTo(5, 5, 4, 0, 0, 0); sh.bezierCurveTo(-6, 0, -6, 7, -6, 7);
      sh.bezierCurveTo(-6, 11, -3, 15.4, 5, 19); sh.bezierCurveTo(12, 15.4, 16, 11, 16, 7);
      sh.bezierCurveTo(16, 7, 16, 0, 10, 0); sh.bezierCurveTo(7, 0, 5, 5, 5, 5);
      const g = new THREE.ExtrudeGeometry(sh, { depth: 4, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 4 });
      g.center();
      const heart = new THREE.Group();
      const hm = new THREE.Mesh(g, glow(0xff3355));
      const ho = new THREE.Mesh(g, OUTLINE); ho.scale.setScalar(1.08);
      heart.add(ho, hm); heart.scale.setScalar(0.035); heart.rotation.z = Math.PI;
      heart.position.set(0.38, 1.15, 0.95); ch.body.add(heart);
      const rings = [ring(), ring()];
      update = (t) => {
        const u = t + 0.05, k = u % period;
        const b = pulse(k / 0.14) + 0.6 * pulse((k - 0.2) / 0.14);
        heart.scale.setScalar(0.035 * (1 + 0.45 * b));
        ch.arms[0].rotation.set(-0.9, 0, 0.75); // hand on chest
        ch.arms[1].rotation.z = 0.3 + 0.15 * b;
        ch.body.position.y = 0.04 * b;
        ch.head.rotation.x = -0.08 * b;
        for (const e of ch.eyes) e.scale.setScalar(1 + 0.2 * b);
        ch.mouth.scale.set(1, 0.4 + 0.6 * b, 0.5);
        rings.forEach((r, i) => {
          const kk = (k + i * period / 2) % period;
          r.position.set(0.38, 0.6 + ch.body.position.y, 1.1);
          r.scale.setScalar(1 + kk * 3); r.material.opacity = Math.max(0, 0.8 - kk * 1.1);
        });
        if (word) { word.position.set(-1.65, 3.35, 0.5); word.material.opacity = 0.35 + 0.65 * b; word.scale.set(1.5 * (1 + 0.15 * b), 0.75 * (1 + 0.15 * b), 1); }
      };
    } else if (action === "hold_breath") {
      const puffs = [-1, 1].map((sx) => {
        const c = inked(new THREE.SphereGeometry(0.3, 20, 14), P.skin, 0.02);
        c.position.set(sx * 0.5, -0.32, 0.72); ch.head.add(c); return c;
      });
      const lungs = [-1, 1].map((sx) => {
        const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.45, 8, 16), glow(0x7fd8ff, 0.85));
        l.position.set(sx * 0.36, 1.2, 0.98); l.rotation.z = sx * 0.2; ch.body.add(l); return l;
      });
      const skinMat = ch.skull.userData.mat, base = new THREE.Color(P.skin), blue = new THREE.Color(0x9a7fe0);
      update = (t) => {
        const strain = 0.55 + 0.45 * Math.sin(t * 2.0);
        skinMat.color.copy(base).lerp(blue, 0.25 + 0.45 * strain);
        puffs.forEach((c) => c.scale.setScalar(1 + 0.35 * strain));
        lungs.forEach((l) => { l.scale.set(1 + 0.25 * strain, 1 + 0.15 * strain, 1); l.material.opacity = 0.5 + 0.5 * strain; });
        ch.mouth.scale.set(0.9, 0.12, 0.4);
        for (const e of ch.eyes) { e.scale.set(1, 0.25 + 0.15 * (1 - strain), 1); e.userData.brow.position.y = 0.38; }
        ch.body.position.x = Math.sin(t * 47) * 0.03 * strain;
        ch.arms[0].rotation.z = -0.15; ch.arms[1].rotation.z = 0.15;
        ch.body.scale.set(1 + 0.05 * strain, 1, 1 + 0.05 * strain);
        if (word) { word.position.set(1.9, 2.9 + Math.sin(t * 3) * 0.08, 0.5); word.material.opacity = 1; }
      };
    } else if (action === "peek") {
      const hand = inked(new THREE.SphereGeometry(0.33, 20, 14), P.skin, 0.03);
      hand.position.set(0.37, 0.12, 1.05); hand.scale.set(1.15, 1, 0.6); ch.head.add(hand);
      ch.arms[1].visible = false;
      const cross = textSprite("+", "#ffffff", 1.6); scene.add(cross);
      const dot = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), glow(0xffffff));
      scene.add(dot);
      const ringD = ring();
      update = (t) => {
        const k = (t % (period * 2)) / (period * 2);
        const gone = k > 0.5 ? ease((k - 0.5) / 0.12) : 1 - ease(k / 0.12) * 0; // visible first half, then vanishes
        const vis = k < 0.5 ? 1 : 1 - ease((k - 0.5) / 0.1);
        cross.position.set(-1.85, 2.4, 0.8);
        dot.position.set(-1.85, 0.8, 0.8); dot.material.opacity = vis;
        ringD.position.copy(dot.position); ringD.scale.setScalar(0.6 + (1 - vis) * 1.2); ringD.material.opacity = (1 - vis) * 0.7 * (k < 0.75 ? 1 : 0);
        ch.root.rotation.y = -0.35;
        ch.eyes[0].scale.setScalar(1.3 + 0.15 * (1 - vis));
        ch.head.rotation.z = 0.12;
        ch.mouth.scale.set(0.8 + 0.4 * (1 - vis), 0.3 + 1.0 * (1 - vis), 0.5);
        ch.arms[0].rotation.z = -0.3 - 0.5 * (1 - vis);
        void gone;
        if (word) { word.position.set(1.9, 2.9, 0.5); word.material.opacity = 1 - vis; }
      };
    } else if (action === "xray") {
      const bone = (geo, x, y, z, rz = 0, parent = ch.body) => {
        const m = new THREE.Mesh(geo, glow(0xeaffff, 0)); m.renderOrder = 2; m.material.depthTest = false; m.position.set(x, y, z); m.rotation.z = rz; parent.add(m); bones.push(m); return m;
      };
      const bones = [];
      bone(new THREE.SphereGeometry(0.72, 28, 20), 0, 0.15, 0, 0, ch.head);
      for (const sx of [-1, 1]) {
        const so = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), new THREE.MeshBasicMaterial({ color: 0x0a0f1e, transparent: true, opacity: 0, depthTest: false }));
        so.renderOrder = 3; so.position.set(sx * 0.27, 0.15, 0.75); ch.head.add(so); bones.push(so);
      }
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.05), new THREE.MeshBasicMaterial({ color: 0x0a0f1e, transparent: true, opacity: 0, depthTest: false }));
      jaw.renderOrder = 3; jaw.position.set(0, -0.3, 0.75); ch.head.add(jaw); bones.push(jaw);
      bone(new THREE.CylinderGeometry(0.09, 0.09, 1.5, 12), 0, 1.05, 0);
      for (let i = 0; i < 4; i++) {
        const r = bone(new THREE.TorusGeometry(0.62 - i * 0.05, 0.05, 8, 28, Math.PI), 0, 1.55 - i * 0.22, 0.05);
        r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI;
      }
      bone(new THREE.TorusGeometry(0.45, 0.08, 8, 24, Math.PI), 0, 0.35, 0).rotation.x = Math.PI / 2;
      for (const sx of [-1, 1]) bone(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 10), sx * 0.42, -0.25, 0.1);
      ch.arms.forEach((a) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 10), glow(0xeaffff, 0)); m.renderOrder = 2; m.material.depthTest = false; m.position.y = -0.55; a.add(m); bones.push(m); });
      const mats = [];
      ch.root.traverse((o) => { if (o.material && o.material.isMeshToonMaterial) { o.material.transparent = true; o.material.depthWrite = false; mats.push(o.material); } });
      OUTLINE.transparent = true;
      update = (t) => {
        const k = (t % (period * 2)) / (period * 2);
        const x = k < 0.55 ? 1 : 0; // frame 0: x-ray on
        const on = x ? 1 - ease((k - 0.45) / 0.1) * (k > 0.45 ? 1 : 0) : ease((k - 0.9) / 0.1) * (k > 0.9 ? 1 : 0);
        mats.forEach((m) => { m.opacity = 1 - 0.75 * on; });
        OUTLINE.opacity = 1 - 0.85 * on;
        bones.forEach((b) => { b.material.opacity = on; });
        ch.body.position.y = Math.sin(t * 2.4) * 0.04;
        ch.arms[0].rotation.z = -0.5; ch.arms[1].rotation.z = 0.5;
        for (const e of ch.eyes) e.scale.setScalar(1.15);
        ch.mouth.scale.set(1.1, 0.9, 0.5);
        ch.root.rotation.y = Math.sin(t * 0.8) * 0.3;
        if (word) { word.position.set(1.9, 2.8, 0.5); word.material.opacity = on; }
      };
    } else if (action === "stomach") {
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 16, 32, Math.PI * 1.4), glow(0xff8a3d, 0.9));
      st.position.set(0.05, 0.75, 0.95); st.rotation.z = 0.6; ch.body.add(st);
      const bubbles = Array.from({ length: 7 }, (_, i) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.07 + (i % 3) * 0.03, 10, 8), glow(0xb6ff5a, 0.9));
        ch.body.add(b); return b;
      });
      update = (t) => {
        const w = 0.5 + 0.5 * Math.sin(t * 5);
        st.material.opacity = 0.6 + 0.4 * w;
        st.scale.setScalar(1 + 0.1 * w);
        bubbles.forEach((b, i) => {
          const kk = (t * 0.8 + i / 7) % 1;
          b.position.set(Math.sin(i * 2.3) * 0.35, 0.6 + kk * 0.7, 1.05);
          b.material.opacity = 1 - kk;
        });
        ch.arms[0].rotation.set(-0.7, 0, 0.6); ch.arms[1].rotation.set(-0.7, 0, -0.6);
        ch.body.rotation.z = Math.sin(t * 6) * 0.04;
        for (const e of ch.eyes) { e.scale.set(1, 0.45, 1); e.userData.brow.position.y = 0.5; }
        ch.eyes[0].userData.brow.rotation.z = Math.PI / 2 - 0.45; ch.eyes[1].userData.brow.rotation.z = Math.PI / 2 + 0.45;
        ch.mouth.scale.set(1.3, 0.35 + 0.2 * w, 0.5);
        if (word) { word.position.set(-1.9, 2.7 + w * 0.1, 0.5); word.material.opacity = 1; word.material.rotation = 0.15; }
      };
    } else if (action === "idea") {
      ch.hair.visible = false;
      const brain = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 3), toon(0xff8fb8));
      const pos = brain.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(pos, i);
        v.multiplyScalar(1 + 0.06 * Math.sin(v.x * 11) * Math.sin(v.y * 9 + v.z * 7));
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      brain.geometry.computeVertexNormals();
      brain.position.set(0, 0.55, -0.05); brain.scale.set(1.15, 0.7, 1.05); ch.head.add(brain);
      const bulb = new THREE.Group();
      const glass = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), glow(0xffe066));
      const baseB = inked(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 16), 0x8a93a6, 0.03); baseB.position.y = -0.45;
      bulb.add(glass, baseB);
      const rays = [];
      for (let i = 0; i < 8; i++) {
        const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 0.02), glow(0xffe066));
        bulb.add(r); rays.push(r);
      }
      scene.add(bulb);
      update = (t) => {
        const k = t % period;
        const on = k < period * 0.7 ? 1 : 0.25;
        glass.material.opacity = 0.35 + 0.65 * on;
        bulb.position.set(1.7, 3.6 + Math.sin(t * 2.5) * 0.08, 0);
        rays.forEach((r, i) => {
          const a = (i / 8) * Math.PI * 2 + t * 0.6;
          r.position.set(Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0); r.rotation.z = a - Math.PI / 2;
          r.material.opacity = on;
        });
        brain.material.color.setHex(on > 0.5 ? 0xff8fb8 : 0xd07a9a);
        ch.head.rotation.x = -0.15;
        for (const e of ch.eyes) { e.scale.setScalar(1.2); }
        ch.eyes.forEach((e) => e.children[1].position.set(0.05, 0.08, 0.13));
        ch.mouth.scale.set(1.2, 0.5 + 0.4 * on, 0.5);
        ch.arms[1].rotation.z = 2.3; ch.arms[0].rotation.z = -0.3;
        ch.body.position.y = 0.05 * on;
        if (word) { word.position.set(-1.7, 3.0, 0.5); word.material.opacity = 0.5 + 0.5 * on; }
      };
    }
    return (t) => {
      update(t);
      shadow.scale.setScalar(1 - ch.body.position.y * 0.5);
      cam.position.x = Math.sin(t * 0.5) * 0.3;
      cam.lookAt(0, 0.65, 0);
    };
  },
};
