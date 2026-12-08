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
  const tw = x.measureText(txt).width;
  if (tw > 460) x.font = `900 ${Math.floor(150 * 460 / tw)}px Inter, Arial Black, sans-serif`;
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
  //   heartbeat | hold_breath | peek | xray | stomach | idea | lift | diaphragm | gasp | rain(sign) | fish | shrug
  //   point | think | shock | sleep | yawn | sneeze | shiver | grow | freeze | laugh(bored) | hands(marbles)
  //   ring_finger | gulp | food_coma | foot_circle | blink   (params.cuts = camera cuts every 1.5 s)
  //   (frame 0 is always a strong pose)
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
    let update, camZ = null, camLook = 0.65;
    const DOWN = new THREE.Vector3(0, -1, 0);
    // point an arm (shoulder pivot) along a direction in body space
    const aim = (arm, x, y, z) => { arm.rotation.set(0, 0, 0); arm.quaternion.setFromUnitVectors(DOWN, new THREE.Vector3(x, y, z).normalize()); };
    const talk = (t) => ch.mouth.scale.set(1.0, 0.3 + 0.7 * Math.abs(Math.sin(t * 9) * Math.sin(t * 5.3)), 0.5);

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
    } else if (action === "lift") {
      // hoisting a cartoon hog; every hic makes the hog bounce
      const pig = new THREE.Group();
      const pink = 0xffa3b5;
      const pb = inked(new THREE.SphereGeometry(0.75, 28, 20), pink, 0.05); pb.scale.set(1.45, 1, 1); pig.add(pb);
      const ph = inked(new THREE.SphereGeometry(0.5, 24, 18), pink, 0.04); ph.position.set(1.05, 0.25, 0); pig.add(ph);
      const sn = inked(new THREE.CylinderGeometry(0.2, 0.2, 0.18, 20), 0xff8da4, 0.03); sn.rotation.z = Math.PI / 2; sn.position.set(1.52, 0.2, 0); pig.add(sn);
      for (const s of [-1, 1]) {
        const ear = inked(new THREE.ConeGeometry(0.15, 0.3, 12), pink, 0.03); ear.position.set(0.95, 0.72, s * 0.25); ear.rotation.z = -0.3; pig.add(ear);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0x0a0f1e })); eye.position.set(1.42, 0.42, s * 0.2); pig.add(eye);
        for (const fx of [-0.55, 0.55]) { const l = inked(new THREE.CylinderGeometry(0.11, 0.11, 0.4, 10), pink, 0.03); l.position.set(fx, -0.8, s * 0.35); pig.add(l); }
      }
      const tail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.035, 8, 16, Math.PI * 1.6), toon(pink)); tail.position.set(-1.12, 0.25, 0); pig.add(tail);
      pig.scale.setScalar(0.75); pig.rotation.y = -0.5;
      scene.add(pig);
      update = (t) => {
        const k = (t + 0.1) % 1.2, hic = pulse(k / 0.3);
        const strain = 0.5 + 0.5 * Math.sin(t * 9);
        ch.arms[0].rotation.set(-1.2, 0, -0.1); ch.arms[1].rotation.set(-1.2, 0, 0.1);
        ch.body.scale.set(1 + 0.04 * strain, 1 - 0.04 * strain + 0.08 * hic, 1);
        ch.body.position.y = 0.25 * hic;
        pig.position.set(0, 1.2 + ch.body.position.y + 0.45 * hic, 1.55);
        pig.rotation.z = Math.sin(t * 3) * 0.08 + 0.2 * hic;
        for (const e of ch.eyes) { e.scale.set(1 + 0.3 * hic, 0.6 + 0.6 * hic, 1); }
        ch.mouth.scale.set(1.2, 0.3 + 1.2 * hic, 0.5);
        ch.head.rotation.x = -0.25 * hic;
        if (word) { word.position.set(-1.9, 3.3, 0.5); word.material.opacity = 1; }
      };
    } else if (action === "diaphragm" || action === "gasp") {
      // see-through body: lungs + diaphragm dome (diaphragm) or the throat flap close-up (gasp)
      const front = (m) => { m.renderOrder = 2; m.material.depthTest = false; return m; };
      const lungs = [-1, 1].map((sx) => {
        const l = front(new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), glow(0x7fd8ff, 0.9)));
        l.scale.set(0.85, 1.25, 0.6); l.position.set(sx * 0.42, 1.35, 0.4); ch.body.add(l); return l;
      });
      const dome = front(new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), glow(0xff8a3d, 0.95)));
      dome.scale.set(1, 0.35, 0.6); dome.position.set(0, 0.72, 0.4); ch.body.add(dome);
      const pipe = front(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.75, 16), glow(0xffd1dc, 0.9)));
      pipe.position.set(0, 1.62, 0.9); ch.body.add(pipe);
      const flapPivot = new THREE.Group(); flapPivot.position.set(-0.12, 1.92, 0.95); ch.body.add(flapPivot);
      const flap = front(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.12), glow(0xff3355, 1)));
      flap.position.x = 0.15; flapPivot.add(flap);
      const ringA = ring();
      update = (t) => {
        const k = (t + 0.08) % 0.9, hic = pulse(k / 0.25), snap = k < 0.3 ? ease(k / 0.12) : 1 - ease((k - 0.3) / 0.4);
        dome.scale.set(1, 0.35 - 0.2 * hic, 0.6); dome.position.y = 0.72 - 0.12 * hic;
        lungs.forEach((l) => l.scale.set(0.85 + 0.15 * hic, 1.25 + 0.2 * hic, 0.6));
        flapPivot.rotation.z = action === "gasp" ? -1.2 + 1.2 * snap : -1.2 + 0.8 * hic;
        ch.mouth.scale.set(1.1, 0.4 + 1.3 * hic, 0.5);
        ch.body.position.y = 0.15 * hic;
        ringA.position.set(0, action === "gasp" ? 2.0 : 0.25, 1.0);
        ringA.scale.setScalar(1 + k * 2.5); ringA.material.opacity = Math.max(0, 0.8 - k * 1.3);
        if (action === "gasp") { camZ = 12.5; camLook = 1.25; } else { camZ = 15; camLook = 0.9; }
        if (word) {
          word.position.set(action === "gasp" ? -1.0 : -1.15, action === "gasp" ? 2.45 : 3.5, 0.8);
          word.material.opacity = Math.max(hic, 0.25); const s = action === "gasp" ? 0.6 : 0.85; word.scale.set(1.8 * s * (1 + 0.2 * hic), 0.9 * s * (1 + 0.2 * hic), 1);
        }
      };
    } else if (action === "rain") {
      // the lifetime pile: HIC! signs rain down and stack up
      const N = 26, signs = [];
      for (let i = 0; i < N; i++) { const s = textSprite(params.sign || "HIC!", i % 3 ? P.css.accent : P.css.accent2, 0.7); scene.add(s); signs.push(s); }
      update = (t) => {
        signs.forEach((s, i) => {
          const t0 = (i * 0.11) % 2.9 - 0.4, x = Math.sin(i * 12.9898) * 2.4, rest = -0.95 + Math.floor(i / 6) * 0.38 + (i % 2) * 0.1;
          const u = Math.max(0, t - t0), y = Math.max(rest, 2.9 - 0.5 * 18 * u * u);
          s.position.set(x, y, 1.0 + (i % 5) * 0.1); s.material.rotation = Math.sin(i * 3.1) * 0.35 + (y > rest ? Math.sin(t * 6 + i) * 0.15 : 0);
          s.material.opacity = 1;
        });
        ch.head.rotation.x = -0.35; ch.eyes.forEach((e) => e.scale.setScalar(1.35));
        ch.mouth.scale.set(1.1, 1.2, 0.5);
        ch.arms[0].rotation.z = -2.4 + Math.sin(t * 7) * 0.2; ch.arms[1].rotation.z = 2.4 - Math.sin(t * 7) * 0.2;
        ch.body.position.y = Math.abs(Math.sin(t * 3.5)) * 0.12;
        if (word) { word.position.set(1.9, 3.3, 0.5); word.material.opacity = 1; word.scale.set(2.2, 1.1, 1); }
      };
    } else if (action === "fish") {
      // gill theory: a fish circles him, gill slits on his neck light up
      const fish = new THREE.Group();
      const fb = inked(new THREE.SphereGeometry(0.5, 24, 16), 0xffa53d, 0.04); fb.scale.set(1.5, 0.9, 0.7); fish.add(fb);
      const ft = inked(new THREE.ConeGeometry(0.38, 0.6, 3), 0xff7b2e, 0.03); ft.rotation.z = Math.PI / 2; ft.position.x = -0.9; fish.add(ft);
      const fe = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: 0x0a0f1e })); fe.position.set(0.45, 0.12, 0.3); fish.add(fe);
      const fishGills = [0, 1, 2].map((i) => { const g = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 6, 12, Math.PI), glow(0xc0392b)); g.position.set(0.18 - i * 0.12, 0, 0.33); g.rotation.z = -Math.PI / 2; fish.add(g); return g; });
      scene.add(fish);
      const gills = [];
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
        const g = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.03, 6, 12, Math.PI), glow(P.accent, 0.9));
        g.position.set(sx * (0.62 + i * 0.08), -0.55 - i * 0.12, 0.62); g.rotation.z = sx > 0 ? -Math.PI / 2 : Math.PI / 2; ch.head.add(g); gills.push(g);
      }
      const bubbles = Array.from({ length: 6 }, () => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), glow(0xbfefff, 0.8)); scene.add(b); return b; });
      update = (t) => {
        const a = t * 1.3 + 0.6;
        fish.position.set(Math.cos(a) * 2.3, 1.3 + Math.sin(t * 2.6) * 0.2, Math.sin(a) * 1.4 + 0.5);
        fish.rotation.y = -a - Math.PI / 2; fish.rotation.z = Math.sin(t * 6) * 0.1;
        ft.rotation.y = Math.sin(t * 12) * 0.5;
        const g = 0.5 + 0.5 * Math.sin(t * 5);
        gills.forEach((m, i) => { m.material.opacity = 0.35 + 0.65 * g; m.scale.setScalar(1 + 0.15 * g); });
        fishGills.forEach((m) => m.scale.setScalar(1 + 0.2 * g));
        bubbles.forEach((b, i) => { const kk = (t * 0.7 + i / 6) % 1; b.position.set(fish.position.x + 0.3, fish.position.y + kk * 1.2, fish.position.z); b.material.opacity = 1 - kk; });
        ch.head.rotation.y = Math.sin(a) * 0.5; ch.head.rotation.z = -0.12;
        ch.arms[1].rotation.z = 0.25; ch.arms[0].rotation.set(-0.4, 0, -0.9 + Math.sin(t * 2) * 0.1);
        ch.mouth.scale.set(0.9, 0.5, 0.5);
        if (word) { word.position.set(-1.9, 3.4, 0.5); word.material.opacity = 1; }
      };
    } else if (action === "shrug") {
      // nobody knows: shrug + question marks
      const qs = [0, 1, 2].map((i) => { const s = textSprite("?", i === 1 ? P.css.accent2 : P.css.accent, 2.0); scene.add(s); return s; });
      update = (t) => {
        const k = (t % 1.6) / 1.6, sh = pulse(k / 0.55);
        ch.arms[0].rotation.set(0, 0, -1.0 - 0.6 * sh); ch.arms[1].rotation.set(0, 0, 1.0 + 0.6 * sh);
        ch.body.position.y = 0.12 * sh; ch.head.rotation.z = 0.18 * Math.sin(t * 2);
        ch.eyes.forEach((e) => { e.userData.brow.position.y = 0.47 + 0.15 * sh; e.scale.setScalar(1.1); });
        ch.mouth.scale.set(1.1, 0.25, 0.5);
        qs.forEach((s, i) => {
          const kk = (t * 0.45 + i / 3) % 1;
          s.position.set((i - 1) * 1.7, 2.4 + kk * 1.4, 0.6); s.material.opacity = Math.min(1, (1 - kk) * 2);
          s.material.rotation = Math.sin(t * 3 + i) * 0.25;
        });
        if (word) { word.position.set(1.95, 1.1, 0.8); word.material.opacity = 1; }
      };
    } else if (action === "point") {
      // explaining: arm points at a big pulsing word, mouth talking
      update = (t) => {
        const b = 0.5 + 0.5 * Math.sin(t * 4.2);
        aim(ch.arms[1], 1, 0.75 + 0.08 * Math.sin(t * 3), 0.35);
        aim(ch.arms[0], -0.25, -1, 0.15);
        ch.root.rotation.y = 0.28; ch.head.rotation.y = 0.25; ch.head.rotation.z = -0.06;
        ch.body.position.y = 0.05 * Math.abs(Math.sin(t * 2.1));
        talk(t);
        for (const e of ch.eyes) e.scale.setScalar(1.15);
        if (word) { word.position.set(2.05, 2.45, 0.6); word.material.opacity = 1; word.scale.set(2.8 * (1 + 0.12 * b), 1.4 * (1 + 0.12 * b), 1); }
      };
    } else if (action === "think") {
      // hand on chin, thought cloud with the word inside
      const cloud = new THREE.Group();
      for (const [x, y, r] of [[0, 0, 0.55], [0.55, 0.12, 0.45], [-0.55, 0.1, 0.45], [0.25, 0.42, 0.42], [-0.3, 0.4, 0.4]]) {
        const s = inked(new THREE.SphereGeometry(r, 20, 14), 0xffffff, 0.03); s.position.set(x, y, 0); s.scale.z = 0.5; cloud.add(s);
      }
      cloud.scale.set(1.35, 1.0, 1); scene.add(cloud);
      const dots = [0.12, 0.18].map((r) => { const d = inked(new THREE.SphereGeometry(r, 14, 10), 0xffffff, 0.02); scene.add(d); return d; });
      update = (t) => {
        const f = Math.sin(t * 1.6);
        aim(ch.arms[0], 0.75, 0.35, 0.75);
        aim(ch.arms[1], 0.2, -1, 0.1);
        ch.head.rotation.z = 0.14 + 0.03 * f; ch.head.rotation.x = -0.12;
        ch.eyes.forEach((e) => { e.children[1].position.set(-0.05, 0.07, 0.13); e.scale.setScalar(1.05); });
        ch.eyes[0].userData.brow.position.y = 0.55;
        ch.mouth.scale.set(0.7, 0.25, 0.4); ch.mouth.position.x = 0.15;
        ch.body.position.y = 0.02 * f;
        cloud.position.set(-2.2, 2.55 + 0.08 * f, 0.3);
        dots[0].position.set(-0.95, 1.85, 0.6); dots[1].position.set(-1.3, 2.15 + 0.04 * f, 0.5);
        if (word) { word.position.set(-2.2, 2.6 + 0.08 * f, 0.9); word.material.opacity = 1; word.scale.set(2.0, 1.0, 1); }
      };
    } else if (action === "shock") {
      // jump with huge eyes and "!" marks; frame 0 is the top of the jump
      const marks = [-1, 1].map((sx, i) => { const s = textSprite("!", i ? P.css.accent2 : P.css.accent, 1.9); scene.add(s); return s; });
      update = (t) => {
        const k = (t % period) / period, j = Math.cos(k * Math.PI * 2) * 0.5 + 0.5; // 1 at frame 0
        ch.body.position.y = 0.45 * j;
        aim(ch.arms[0], -1, 0.9, 0.2); aim(ch.arms[1], 1, 0.9, 0.2);
        ch.arms.forEach((a) => a.scale.setScalar(1));
        for (const e of ch.eyes) { e.scale.setScalar(1.45 + 0.2 * j); e.userData.brow.position.y = 0.62; }
        ch.mouth.scale.set(1.25, 1.6 + 0.3 * j, 0.5);
        ch.head.rotation.x = -0.12 * j;
        ch.body.scale.set(1 - 0.05 * j, 1 + 0.07 * j, 1);
        marks.forEach((m, i) => { m.position.set((i ? 1 : -1) * 1.9, 2.35 + 0.15 * j, 0.6); m.material.rotation = (i ? -1 : 1) * 0.25; m.scale.set(3.8 * (0.85 + 0.25 * j), 1.9 * (0.85 + 0.25 * j), 1); });
        if (word) { word.position.set(-1.9, 1.0, 0.8); word.material.opacity = 1; }
      };
    } else if (action === "sleep") {
      // dozing: closed eyes, slow breath, Zzz drifting up
      const zs = [0, 1, 2].map((i) => { const s = textSprite("Z", i === 1 ? P.css.accent2 : P.css.accent, 1.2); scene.add(s); return s; });
      const moon = inked(new THREE.SphereGeometry(0.42, 24, 18), 0xffe8a3, 0.03); moon.position.set(-2.1, 2.3, -0.5); scene.add(moon);
      update = (t) => {
        const br = 0.5 + 0.5 * Math.sin(t * 1.8);
        for (const e of ch.eyes) { e.scale.set(1.05, 0.08, 1); e.userData.brow.position.y = 0.4; }
        ch.mouth.scale.set(0.55 + 0.25 * br, 0.35 + 0.35 * br, 0.4);
        ch.head.rotation.z = 0.3; ch.head.rotation.x = 0.12;
        ch.body.scale.set(1 + 0.04 * br, 1 + 0.02 * br, 1 + 0.04 * br);
        aim(ch.arms[0], -0.15, -1, 0.1); aim(ch.arms[1], 0.15, -1, 0.1);
        moon.rotation.y = t * 0.3;
        zs.forEach((z, i) => {
          const kk = (t * 0.35 + i / 3) % 1;
          z.position.set(1.2 + kk * 1.0, 2.0 + kk * 0.75, 0.6);
          const s = 0.6 + kk * 0.9; z.scale.set(2 * s, s, 1);
          z.material.opacity = Math.min(1, (1 - kk) * 2.5, kk * 6 + 0.3);
          z.material.rotation = 0.2 * Math.sin(t + i);
        });
        if (word) { word.position.set(-1.9, 1.2, 0.8); word.material.opacity = 1; }
      };
    } else if (action === "yawn") {
      // giant yawn with a full-body stretch; frame 0 is the widest point
      const sh = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.82, 48), glow(P.accent, 0)); sh.material.side = THREE.DoubleSide; scene.add(sh);
      update = (t) => {
        const k = (t % (period * 2.4)) / (period * 2.4), y = Math.cos(k * Math.PI * 2) * 0.5 + 0.5;
        ch.mouth.scale.set(1.3 + 0.5 * y, 0.5 + 2.4 * y, 0.6);
        for (const e of ch.eyes) { e.scale.set(1.1, 0.12 + 0.5 * (1 - y), 1); e.userData.brow.position.y = 0.42 + 0.1 * y; }
        ch.head.rotation.x = -0.3 * y;
        aim(ch.arms[0], -0.55, 0.2 + 0.85 * y, 0.05); aim(ch.arms[1], 0.55, 0.2 + 0.85 * y, 0.05);
        ch.body.scale.set(1 - 0.04 * y, 1 + 0.09 * y, 1);
        ch.body.position.y = 0.05 * y;
        sh.position.set(0, 2.0 + 0.2 * y, 1.2); sh.scale.setScalar(1 + (1 - y) * 1.5); sh.material.opacity = 0.6 * y;
        if (word) { word.position.set(1.9, 2.5, 0.6); word.material.opacity = 0.4 + 0.6 * y; }
      };
    } else if (action === "sneeze") {
      // windup -> burst; frame 0 shows the burst with the spray mid-air
      const N = 46, drops = [];
      for (let i = 0; i < N; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.05 + 0.05 * ((i * 7) % 5) / 5, 8, 6), glow(i % 4 ? 0xbfefff : 0xffffff, 0.9));
        d.userData.v = new THREE.Vector3(1.0 + 0.9 * ((i * 37) % 11) / 11, (((i * 53) % 13) / 13 - 0.4) * 1.1, 0.35 + 0.5 * ((i * 17) % 7) / 7);
        scene.add(d); drops.push(d);
      }
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 32, 1, true), glow(0xbfefff, 0));
      cone.material.side = THREE.DoubleSide; cone.rotation.z = Math.PI / 2; scene.add(cone);
      const P2 = period * 2.2;
      update = (t) => {
        const u = (t + 0.25) % P2, burst = u < 0.9 ? 1 - ease(u / 0.9) * 0.0 : 0;
        const wind = u >= 0.9 ? ease((u - 0.9) / (P2 - 0.9)) : 0; // breathing in
        const hit = u < 0.9 ? 1 - u / 0.9 : 0;
        ch.head.rotation.x = u < 0.9 ? 0.35 * (1 - ease(u / 0.9)) : -0.35 * wind;
        ch.head.rotation.z = -0.1 * hit;
        ch.body.position.y = 0.06 * wind;
        ch.body.rotation.x = u < 0.9 ? 0.18 * hit : -0.06 * wind;
        for (const e of ch.eyes) { e.scale.set(1.1, u < 0.9 ? 0.08 : 0.9 - 0.6 * wind, 1); e.userData.brow.position.y = u < 0.9 ? 0.38 : 0.47 + 0.1 * wind; }
        ch.mouth.scale.set(u < 0.9 ? 1.4 : 0.6 + 0.6 * wind, u < 0.9 ? 1.5 * hit + 0.3 : 0.4 + 1.0 * wind, 0.5);
        aim(ch.arms[0], -0.7, -0.3 - 0.6 * hit, 0.3); aim(ch.arms[1], 0.6, -0.7, 0.1);
        drops.forEach((d) => {
          const s = u < 0.9 ? u + 0.12 : -1;
          d.material.opacity = s < 0 ? 0 : Math.max(0, 0.95 - s * 0.9);
          d.position.set(0.25 + d.userData.v.x * s * 3.2, 1.55 + d.userData.v.y * s * 2.4 - 0.6 * s * s, 1.1 + d.userData.v.z * s * 2.0);
        });
        cone.position.set(1.45, 1.55, 1.1); cone.material.opacity = u < 0.9 ? 0.28 * hit : 0;
        cone.scale.set(1, 1 + 0.4 * (1 - hit), 1);
        if (word) { word.position.set(-1.95, 2.45, 0.6); word.material.opacity = u < 0.9 ? 1 : 0.35; const s = 1 + 0.35 * hit; word.scale.set(2.8 * s, 1.4 * s, 1); }
        void burst;
      };
    } else if (action === "shiver") {
      // cold: blue tint, shaking, hugging himself, bumps popping up, snow
      const skinMat = ch.skull.userData.mat, base = new THREE.Color(P.skin), cold = new THREE.Color(0x9fc7ff);
      const bumps = [];
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39996, r = 0.95 + 0.02 * (i % 3);
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), toon(0xf2c9a8));
        const yy = ((i * 0.37) % 1.6) - 0.8;
        b.position.set(Math.cos(a) * Math.sqrt(1 - yy * yy * 0.5) * r, yy * 0.6, Math.abs(Math.sin(a)) * r * 0.9 + 0.1);
        ch.head.add(b); bumps.push(b);
      }
      const flakes = Array.from({ length: 18 }, (_, i) => { const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.07 + (i % 3) * 0.02), glow(0xffffff, 0.9)); scene.add(f); return f; });
      update = (t) => {
        const c = 0.75 + 0.25 * Math.sin(t * 2.2);
        skinMat.color.copy(base).lerp(cold, 0.55 * c);
        ch.body.position.x = Math.sin(t * 55) * 0.045; ch.head.rotation.z = Math.sin(t * 40) * 0.04;
        aim(ch.arms[0], 0.9, 0.05, 0.85); aim(ch.arms[1], -0.9, 0.05, 0.85);
        for (const e of ch.eyes) { e.scale.set(1.15, 0.85, 1); e.userData.brow.position.y = 0.55; }
        ch.eyes[0].userData.brow.rotation.z = Math.PI / 2 + 0.3; ch.eyes[1].userData.brow.rotation.z = Math.PI / 2 - 0.3;
        ch.mouth.scale.set(1.3, 0.22 + 0.06 * Math.sin(t * 60), 0.5);
        bumps.forEach((b, i) => b.scale.setScalar(0.6 + 0.6 * c + 0.15 * Math.sin(t * 9 + i)));
        flakes.forEach((f, i) => { const kk = (t * 0.25 + i / 18) % 1; f.position.set(Math.sin(i * 12.9898) * 2.6 + Math.sin(t + i) * 0.15, 3.6 - kk * 4.8, 1.0 + (i % 4) * 0.2); f.rotation.set(t + i, t * 1.3, 0); });
        if (word) { word.position.set(1.9, 2.45, 0.6); word.material.opacity = 1; word.position.x += Math.sin(t * 50) * 0.04; }
      };
    } else if (action === "grow") {
      // stretching taller next to a ruler; frame 0 is the tallest pose
      const ruler = new THREE.Group();
      const board = inked(new THREE.BoxGeometry(0.5, 5.0, 0.12), 0xffd166, 0.04); ruler.add(board);
      for (let i = 0; i <= 20; i++) {
        const tk = new THREE.Mesh(new THREE.BoxGeometry(i % 5 ? 0.16 : 0.3, 0.035, 0.02), new THREE.MeshBasicMaterial({ color: 0x0a0f1e }));
        tk.position.set(0.25 - (i % 5 ? 0.08 : 0.15), -2.5 + i * 0.25, 0.07); ruler.add(tk);
      }
      ruler.position.set(-1.95, 1.2, -0.2); scene.add(ruler);
      const marker = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.07, 0.07), glow(P.accent));
      marker.renderOrder = 3; marker.material.depthTest = false; scene.add(marker);
      const ghost = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.05), glow(0xffffff, 0.45)); scene.add(ghost);
      update = (t) => {
        const k = (t % (period * 2)) / (period * 2), g = Math.cos(k * Math.PI * 2) * 0.5 + 0.5;
        const sy = 1 + 0.1 * g;
        ch.body.scale.set(1, sy, 1);
        const top = -0.55 + 3.72 * sy;
        marker.position.set(-1.15, top, 0.5); ghost.position.set(-1.15, -0.55 + 3.72, 0.4);
        aim(ch.arms[0], -0.35, 0.9 * g - 0.4, 0.1); aim(ch.arms[1], 0.35, 0.9 * g - 0.4, 0.1);
        ch.head.rotation.x = -0.15 * g;
        for (const e of ch.eyes) { e.scale.setScalar(1.1 + 0.2 * g); }
        ch.mouth.scale.set(1.0, 0.3 + 0.6 * g, 0.5);
        if (word) { word.position.set(1.95, 2.45, 0.6); word.material.opacity = 0.35 + 0.65 * g; }
      };
    } else if (action === "freeze") {
      // ice cream -> brain freeze: hand to temple, blue flash across the head
      const cone = inked(new THREE.ConeGeometry(0.22, 0.65, 20), 0xd9a066, 0.03); cone.rotation.z = Math.PI;
      const scoop = inked(new THREE.SphereGeometry(0.3, 20, 14), 0xff9ec7, 0.03);
      const scoop2 = inked(new THREE.SphereGeometry(0.26, 20, 14), 0x9ee7ff, 0.03);
      scene.add(cone, scoop, scoop2);
      const skinMat = ch.skull.userData.mat, base = new THREE.Color(P.skin), ice = new THREE.Color(0x7fb6ff);
      const shards = Array.from({ length: 8 }, () => { const s = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.4, 6), glow(0xd8f3ff, 0.9)); scene.add(s); return s; });
      const ringF = ring();
      update = (t) => {
        const k = (t % (period * 2)) / (period * 2), pain = k < 0.55 ? 1 - ease((k - 0.35) / 0.2) * (k > 0.35 ? 1 : 0) : ease((k - 0.85) / 0.15) * (k > 0.85 ? 1 : 0);
        skinMat.color.copy(base).lerp(ice, 0.6 * pain);
        aim(ch.arms[1], 0.25, 0.1 + 0.4 * (1 - pain), 0.95);
        const hp = new THREE.Vector3(0.98, 1.45, 0).add(new THREE.Vector3(0.25, 0.1 + 0.4 * (1 - pain), 0.95).normalize().multiplyScalar(1.0));
        hp.y += ch.root.position.y + ch.body.position.y;
        cone.position.set(hp.x, hp.y + 0.15, hp.z); scoop.position.set(hp.x, hp.y + 0.55, hp.z); scoop2.position.set(hp.x, hp.y + 0.85, hp.z);
        aim(ch.arms[0], -0.45 + 0.25 * pain, -1 + 1.95 * pain, 0.25 + 0.2 * pain);
        for (const e of ch.eyes) { e.scale.set(1.1, 1 - 0.9 * pain, 1); e.userData.brow.position.y = 0.47 - 0.07 * pain; }
        ch.eyes[0].userData.brow.rotation.z = Math.PI / 2 - 0.5 * pain; ch.eyes[1].userData.brow.rotation.z = Math.PI / 2 + 0.5 * pain;
        ch.mouth.scale.set(1.2 + 0.3 * pain, 0.25 + 0.5 * pain, 0.5);
        ch.head.rotation.z = 0.15 * pain + Math.sin(t * 35) * 0.03 * pain;
        shards.forEach((s, i) => { const a = (i / 8) * Math.PI * 2; const r = 1.25 + 0.25 * pain; s.position.set(Math.cos(a) * r, 2.0 + 0.15 + Math.sin(a) * r, 0.4); s.rotation.z = a - Math.PI / 2; s.material.opacity = pain; s.scale.setScalar(0.6 + 0.6 * pain); });
        ringF.position.set(0, 2.15, 1.1); ringF.scale.setScalar(1.2 + (1 - pain) * 2.2); ringF.material.opacity = 0.7 * pain;
        if (word) { word.position.set(-1.95, 2.45, 0.6); word.material.opacity = 0.3 + 0.7 * pain; }
      };
    } else if (action === "laugh") {
      // tickled: belly laugh with "HA" pops; params.bored = flat face, his own fingers do nothing
      const bored = !!params.bored;
      const fingers = [-1, 1].map((sx) => {
        const h = new THREE.Group();
        const palm = inked(new THREE.SphereGeometry(0.26, 18, 12), P.skin, 0.03); palm.scale.set(1, 0.8, 0.6); h.add(palm);
        for (let i = 0; i < 4; i++) { const f = inked(new THREE.CapsuleGeometry(0.06, 0.28, 4, 8), P.skin, 0.02); f.position.set(-sx * 0.3, 0.15 - i * 0.1, 0); f.rotation.z = Math.PI / 2; h.add(f); }
        scene.add(h); return h;
      });
      const has = [0, 1, 2].map((i) => { const s = textSprite("HA", i === 1 ? P.css.accent2 : P.css.accent, 1.1); scene.add(s); return s; });
      update = (t) => {
        if (bored) {
          // frantic self-tickle, dead face: both hands scrabble at his ribs, nothing happens
          const f = t * 22;
          for (const e of ch.eyes) { e.scale.set(1.1, 0.42, 1); e.userData.brow.position.y = 0.36; e.userData.brow.rotation.z = Math.PI / 2; }
          ch.eyes[1].userData.brow.position.y = 0.5; ch.eyes[1].userData.brow.rotation.z = Math.PI / 2 - 0.25;
          ch.mouth.scale.set(1.1, 0.08, 0.4);
          aim(ch.arms[0], 0.35, -0.75, 0.75); aim(ch.arms[1], -0.35, -0.75, 0.75);
          ch.body.position.x = Math.sin(f) * 0.02; ch.head.rotation.z = 0.06;
          fingers.forEach((h, k) => {
            const sx = k ? 1 : -1; h.visible = true; h.scale.setScalar(1.35);
            h.position.set(sx * (1.05 + 0.1 * Math.sin(f + k * 2)), 0.75 + 0.12 * Math.cos(f * 1.3 + k), 1.0);
            h.rotation.z = sx * 0.4 + 0.35 * Math.sin(f + k);
          });
          has.forEach((s2, k) => { s2.material.opacity = 0; });
          if (!ch.zz) {
            ch.zz = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.02), glow(0xffffff, 0.9)); scene.add(m); return m; });
          }
          ch.zz.forEach((m, k) => { const sx = k % 2 ? 1 : -1; const ph = (t * 5 + k * 0.37) % 1; m.position.set(sx * (1.55 + 0.25 * ph), 0.55 + 0.2 * (k >> 1) + 0.1 * Math.sin(f), 1.1); m.rotation.z = sx * 0.5; m.material.opacity = 1 - ph; });
          if (word) { const b = 1 + 0.12 * Math.abs(Math.sin(t * 4)); word.position.set(1.9, 2.45, 0.6); word.material.opacity = 1; word.scale.set(2.4 * b, 1.2 * b, 1); }
          return;
        }
        const sh = Math.sin(t * 16);
        ch.body.position.y = 0.06 * Math.abs(sh); ch.body.rotation.z = 0.04 * sh;
        ch.head.rotation.x = -0.3; ch.head.rotation.z = 0.05 * sh;
        for (const e of ch.eyes) { e.scale.set(1.15, 0.1, 1); e.userData.brow.position.y = 0.55; }
        ch.mouth.scale.set(1.5, 1.4 + 0.4 * Math.abs(sh), 0.5);
        aim(ch.arms[0], 0.55, -0.6, 0.75); aim(ch.arms[1], -0.55, -0.6, 0.75);
        fingers.forEach((h, i) => { const sx = i ? 1 : -1; h.position.set(sx * (1.45 + 0.08 * Math.sin(t * 18 + i)), 0.35 + 0.08 * Math.cos(t * 18 + i), 0.6); h.rotation.z = 0.3 * Math.sin(t * 18 + i); });
        has.forEach((s, i) => { const kk = (t * 0.9 + i / 3) % 1; s.position.set([-2.25, 2.25, -2.1][i], [1.7, 1.9, 0.55][i] + kk * 0.6, 0.7); const z = 0.7 + 0.5 * ease(kk * 3); s.scale.set(2 * z, z, 1); s.material.opacity = Math.min(1, (1 - kk) * 2.5); s.material.rotation = (i - 1) * 0.3; });
        if (word) { word.position.set(2.1, 0.55, 0.8); word.material.opacity = 1; }
      };
    } else if (action === "hands") {
      // big hands up front: pruney wrinkle ridges + drips; params.marbles shows wet marbles being gripped
      const H = [-1, 1].map((sx) => {
        const h = new THREE.Group();
        const palm = inked(new THREE.SphereGeometry(0.55, 24, 18), P.skin, 0.04); palm.scale.set(1, 1.05, 0.45); h.add(palm);
        const fx = [-0.36, -0.12, 0.12, 0.36];
        fx.forEach((x, i) => {
          const len = [0.5, 0.62, 0.58, 0.45][i];
          const f = inked(new THREE.CapsuleGeometry(0.11, len, 6, 12), P.skin, 0.025); f.position.set(x, 0.55 + len / 2, 0); h.add(f);
          for (let r = 0; r < 4; r++) {
            const w = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 6, 16, Math.PI), new THREE.MeshBasicMaterial({ color: 0xa8736a, transparent: true, opacity: 1 }));
            w.position.set(x, 0.45 + 0.17 * r + len * 0.15, 0.08); w.rotation.z = r % 2 ? 0 : Math.PI; w.scale.set(1, 0.5, 1); h.add(w); h.userData.w = (h.userData.w || []).concat(w);
          }
        });
        const th = inked(new THREE.CapsuleGeometry(0.12, 0.38, 6, 12), P.skin, 0.025); th.position.set(-sx * 0.58, 0.1, 0.05); th.rotation.z = -sx * 0.9; h.add(th);
        h.scale.setScalar(0.95); scene.add(h); return h;
      });
      const drips = Array.from({ length: 10 }, (_, i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glow(0x7fd8ff, 0.9)); d.scale.y = 1.4; scene.add(d); return d; });
      const marbles = params.marbles ? [0xff5a5f, 0x3ddc97, 0xffd166, 0x5aa9ff, 0xc77dff].map((c) => { const m = inked(new THREE.SphereGeometry(0.2, 18, 12), c, 0.02); scene.add(m); return m; }) : [];
      update = (t) => {
        const w = 0.5 + 0.5 * Math.sin(t * 2.4);
        H.forEach((h, i) => {
          const sx = i ? 1 : -1;
          h.position.set(sx * 1.05, 1.45 + 0.06 * Math.sin(t * 2 + i), 1.6); h.rotation.set(-0.15, sx * -0.2, sx * -0.12 + (params.marbles ? sx * 0.15 * w : 0));
          h.userData.w.forEach((m) => { m.scale.set(1, 0.4 + 0.5 * w, 1); });
        });
        drips.forEach((d, i) => { const kk = (t * 0.6 + i / 10) % 1; const sx = i % 2 ? 1 : -1; d.position.set(sx * (0.75 + 0.12 * (i % 4)), 0.95 - kk * 2.1, 1.75); d.material.opacity = 1 - kk; });
        marbles.forEach((m, i) => { const a = t * 1.5 + i * 1.26; m.position.set(Math.cos(a) * 0.35, 1.15 + 0.12 * Math.sin(a * 2), 1.85 + Math.sin(a) * 0.1); });
        aim(ch.arms[0], -0.2, -0.3, 1); aim(ch.arms[1], 0.2, -0.3, 1);
        ch.head.rotation.x = 0.2; ch.eyes.forEach((e) => { e.children[1].position.set(0, -0.06, 0.13); e.scale.setScalar(1.2); });
        ch.mouth.scale.set(0.9, 0.6 + 0.3 * w, 0.5);
        if (word) { word.position.set(1.9, 2.5, 0.6); word.material.opacity = 1; }
      };
    } else if (action === "ring_finger") {
      // Body Test: hand flat on a table, middle finger folded under; other fingers lift, the ring finger only trembles
      const table = inked(new THREE.BoxGeometry(5.0, 0.25, 3.4), 0x8a5a3c, 0.04); table.position.set(0, -0.35, 2.6); scene.add(table);
      const hand = new THREE.Group(); hand.position.set(0.1, 0.0, 2.0); hand.scale.setScalar(1.5); scene.add(hand);
      const palm = inked(new THREE.SphereGeometry(0.62, 24, 16), P.skin, 0.04); palm.scale.set(1.25, 0.32, 0.95); hand.add(palm);
      const F = [];
      [[-0.62, 0.5], [-0.22, 0.62], [0.2, 0.58], [0.58, 0.45]].forEach(([x, len], i) => {
        const piv = new THREE.Group(); piv.position.set(x, 0.05, -0.55); hand.add(piv);
        const f = inked(new THREE.CapsuleGeometry(0.13, len, 6, 12), P.skin, 0.025);
        f.rotation.x = Math.PI / 2; f.position.z = -(len / 2 + 0.12); piv.add(f);
        F.push(piv);
      });
      F[1].rotation.x = 1.6; F[1].visible = false; // middle finger folded under the palm (hidden)
      F[2].children[0].userData.mat.color.setHex(0xff8a7a); // the ring finger is the one we watch
      const thumb = inked(new THREE.CapsuleGeometry(0.14, 0.4, 6, 12), P.skin, 0.025); thumb.position.set(-0.95, 0.02, 0.05); thumb.rotation.set(Math.PI / 2, 0, 0.9); hand.add(thumb);
      const LIFT = params.lift_sign || 1;
      const strain = Array.from({ length: 3 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.02), glow(0xff3355, 0.9)); hand.add(m); return m; });
      const skinMat = ch.skull.userData.mat, base = new THREE.Color(P.skin), red = new THREE.Color(0xff6b6b);
      hand.rotation.set(0.32, Math.PI + 0.6, 0);
      update = (t) => {
        const k = (t % 2.4) / 2.4, effort = 0.5 + 0.5 * Math.sin(t * 3.2);
        F[0].rotation.x = LIFT * 0.8 * pulse(((k + 0.0) % 1) / 0.35);   // index lifts
        F[3].rotation.x = LIFT * 0.7 * pulse(((k + 0.55) % 1) / 0.35);  // pinky lifts
        F[2].rotation.x = LIFT * (0.03 + 0.04 * Math.abs(Math.sin(t * 40)) * effort); // ring finger: stuck, trembling
        strain.forEach((m, i) => { m.position.set(0.2 + (i - 1) * 0.22, 0.45 + 0.05 * effort, -1.15 - 0.15 * Math.abs(i - 1)); m.rotation.z = (i - 1) * 0.6; m.material.opacity = 0.4 + 0.6 * effort; });
        skinMat.color.copy(base).lerp(red, 0.35 * effort);
        for (const e of ch.eyes) { e.scale.set(1.1, 0.55, 1); e.userData.brow.position.y = 0.4; e.children[1].position.set(0, -0.06, 0.13); }
        ch.eyes[0].userData.brow.rotation.z = Math.PI / 2 - 0.4; ch.eyes[1].userData.brow.rotation.z = Math.PI / 2 + 0.4;
        ch.mouth.scale.set(1.2, 0.15, 0.5);
        ch.head.rotation.x = 0.3; ch.body.position.x = Math.sin(t * 40) * 0.015 * effort;
        aim(ch.arms[0], 0.3, -0.7, 0.8); aim(ch.arms[1], -0.1, -0.6, 0.9);
        if (word) { word.position.set(1.95, 2.45, 0.6); word.material.opacity = 1; }
      };
    } else if (action === "gulp") {
      // big gulp: cheeks puff, a lump slides down the throat; frame 0 = the swallow
      const lump = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), glow(0x7ee05a, 1)); lump.renderOrder = 3; lump.material.depthTest = false; ch.body.add(lump);
      const puffs = [-1, 1].map((sx) => { const c = inked(new THREE.SphereGeometry(0.28, 18, 12), P.skin, 0.02); c.position.set(sx * 0.5, -0.32, 0.72); ch.head.add(c); return c; });
      const drops = Array.from({ length: 5 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), glow(0x9be37a, 0.9)); d.scale.y = 1.4; scene.add(d); return d; });
      update = (t) => {
        const k = (t % 1.6) / 1.6, sw = k < 0.45 ? k / 0.45 : 0, puff = k < 0.45 ? 0 : pulse((k - 0.45) / 0.55);
        lump.position.set(0, 1.95 - 1.2 * ease(sw), 0.95); lump.material.opacity = k < 0.45 ? 0.95 : 0; lump.scale.setScalar(1 + 0.3 * Math.sin(sw * Math.PI));
        puffs.forEach((c) => c.scale.setScalar(0.6 + 0.6 * puff));
        for (const e of ch.eyes) { e.scale.setScalar(1.2 + 0.35 * (1 - sw) * (k < 0.45 ? 1 : 0)); e.userData.brow.position.y = 0.58; }
        ch.mouth.scale.set(0.9, 0.1, 0.4);
        ch.head.rotation.x = -0.25 * (k < 0.45 ? 1 - sw : 0) + 0.1 * puff;
        aim(ch.arms[0], 0.6, -0.1, 0.8); aim(ch.arms[1], 0.25, -1, 0.1);
        drops.forEach((d, i) => { const kk = (t * 0.5 + i / 5) % 1; d.position.set(Math.sin(i * 7.1) * 1.9, 3.2 - kk * 3.6, 0.4); d.material.opacity = 0.9 * (1 - kk); });
        if (word) { word.position.set(-1.95, 2.45, 0.6); word.material.opacity = 1; const s = 1 + 0.25 * (k < 0.45 ? 1 - sw : 0); word.scale.set(2.4 * s, 1.2 * s, 1); }
      };
    } else if (action === "food_coma") {
      // after the feast: belly swells, head nods off over a plate; frame 0 = the head drop
      const table = inked(new THREE.BoxGeometry(3.6, 0.22, 1.4), 0xb5653a, 0.04); table.position.set(0, 0.55, 1.35); scene.add(table);
      const plate = inked(new THREE.CylinderGeometry(0.75, 0.6, 0.08, 32), 0xffffff, 0.03); plate.position.set(0, 0.72, 1.45); scene.add(plate);
      const leg = new THREE.Group(); const meat = inked(new THREE.SphereGeometry(0.32, 18, 14), 0xb5651d, 0.03); meat.scale.set(1.5, 0.9, 1); leg.add(meat);
      const bone = inked(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 10), 0xfff4e0, 0.02); bone.rotation.z = Math.PI / 2; bone.position.x = 0.6; leg.add(bone);
      const knob = inked(new THREE.SphereGeometry(0.1, 10, 8), 0xfff4e0, 0.02); knob.position.x = 0.85; leg.add(knob);
      leg.position.set(-0.1, 0.92, 1.45); leg.rotation.y = 0.3; scene.add(leg);
      update = (t) => {
        const k = (t % 2.6) / 2.6, nod = k < 0.25 ? 1 - ease(k / 0.25) * 0.15 : (k < 0.55 ? 0.85 - 0.85 * ease((k - 0.25) / 0.3) : ease((k - 0.55) / 0.45));
        ch.head.rotation.x = 0.55 * nod; ch.head.position.y = 2.55 - 0.15 * nod;
        ch.shirt.scale.set(1.05 * (1 + 0.12), 1, 0.9 * 1.2);
        for (const e of ch.eyes) { e.scale.set(1.1, 0.1 + 0.4 * (1 - nod), 1); e.userData.brow.position.y = 0.4; }
        ch.mouth.scale.set(0.8, 0.25 + 0.3 * (1 - nod), 0.4);
        aim(ch.arms[0], -0.35, -0.6, 0.7); aim(ch.arms[1], 0.35, -0.6, 0.7);
        ch.body.rotation.x = 0.12 * nod;
        if (word) { word.position.set(1.95, 2.45, 0.6); word.material.opacity = 0.5 + 0.5 * nod; }
      };
    } else if (action === "foot_circle") {
      // Body Test: right foot circles clockwise while the hand draws a 6; the foot flips direction (arrow flips)
      // the figure faces us, so its RIGHT leg is on screen-left (x < 0), the same side as the hand drawing the 6
      const legs = ch.root.children.filter((o) => o !== ch.body && o.position.x < -0.2 && o.position.y < 0);
      const hip = new THREE.Group(); hip.position.set(-0.42, 0.15, 0); ch.root.add(hip);
      legs.forEach((o) => { o.position.y -= 0.15; o.position.x += 0.42; hip.add(o);
        o.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.color = new THREE.Color(P.accent); } }); });
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 40, Math.PI * 1.5), glow(P.accent, 0.95));
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 12), glow(P.accent, 0.95));
      const arrow = new THREE.Group(); arrow.add(arc, tip); tip.position.set(0.55, 0, 0); scene.add(arrow);
      const trail = Array.from({ length: 28 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), glow(0xffd166, 0.95)); scene.add(m); return m; });
      const six = (u) => { // a "6": down-left stroke then a loop
        if (u < 0.45) { const a = u / 0.45; return [0.35 - 0.45 * a, 0.75 - 1.05 * a]; }
        const a = (u - 0.45) / 0.55 * Math.PI * 2; return [-0.1 + 0.32 * Math.sin(a + Math.PI), -0.62 + 0.32 * Math.cos(a)];
      };
      update = (t) => {
        const k = (t % 3.0) / 3.0, flip = k > 0.5 ? -1 : 1, a = t * 5 * flip;
        hip.rotation.x = -0.55 + 0.25 * Math.sin(a); hip.rotation.z = -0.55 - 0.22 * Math.cos(a);
        arrow.position.set(-1.45, 0.05, 1.4); arrow.scale.setScalar(0.8); arrow.rotation.set(-0.3, 0, a * 0.4); arrow.scale.set(0.8 * flip, 0.8, 0.8);
        tip.rotation.z = 0;
        const draw = Math.min(1, ((k + 0.45) % 0.5) / 0.4); // frame 0 shows the finished 6
        trail.forEach((m, i) => { const u = i / (trail.length - 1); const [x, y] = six(u); m.position.set(-2.0 + 1.5 * x, 1.0 + 1.5 * y, 1.6); m.material.opacity = u <= draw ? 0.95 : 0; });
        const [hx, hy] = six(draw);
        ch.arms[0].quaternion.setFromUnitVectors(DOWN, new THREE.Vector3(-2.0 + 1.5 * hx + 0.98, 1.0 + 1.5 * hy - 0.9, 1.6).normalize());
        aim(ch.arms[1], 0.6, -0.5, 0.2);
        ch.body.position.x = -0.12; ch.body.rotation.z = 0.06;
        for (const e of ch.eyes) { e.scale.setScalar(1.15 + 0.25 * (k > 0.5 && k < 0.65 ? 1 : 0)); e.children[1].position.set(0.03, -0.07, 0.13); }
        ch.mouth.scale.set(1.0, 0.25 + 0.9 * (k > 0.5 && k < 0.7 ? 1 : 0), 0.5);
        if (word) { word.position.set(1.95, 2.45, 0.6); word.material.opacity = 1; }
      };
    } else if (action === "blink") {
      // rapid blinking, each blink flashes the frame dark for an instant; frame 0 = eyes shut
      const lids = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x05070f, transparent: true, opacity: 0, depthTest: false }));
      lids.renderOrder = 9; scene.add(lids);
      const marks = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.06, 0.02), glow(P.accent, 0.9)); scene.add(m); return m; });
      update = (t) => {
        const k = (t % 0.9) / 0.9, shut = k < 0.16 ? 1 : 0;
        for (const e of ch.eyes) { e.scale.set(1.25, shut ? 0.06 : 1.25, 1); e.userData.brow.position.y = shut ? 0.38 : 0.55; }
        ch.mouth.scale.set(0.9, 0.35, 0.5);
        aim(ch.arms[0], -0.3, -1, 0.1); aim(ch.arms[1], 0.3, -1, 0.1);
        lids.position.set(0, 1, 4); lids.material.opacity = shut ? 0.5 : 0;
        marks.forEach((m, i) => { const ang = (i / 6) * Math.PI - Math.PI / 2; const sx = i < 3 ? -1 : 1; m.position.set(sx * (1.35 + 0.15 * Math.cos(ang)), 2.1 + 0.3 * Math.sin(ang), 1.0); m.rotation.z = sx * ang; m.material.opacity = shut ? 1 : 0; });
        if (word) { word.position.set(1.95, 2.45, 0.6); word.material.opacity = shut ? 1 : 0.55; }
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
    // camera cuts (params.cuts): a new shot every CUT_S - wide, 3/4 left, medium, 3/4 right
    const baseZ = cam.position.z, baseY = cam.position.y, CUT_S = params.cut_s || 1.5;
    const SHOTS = [{ a: 0, k: 1, y: 0, look: 0.65 }, { a: -0.45, k: 1, y: 0, look: 0.65 }, { a: 0, k: 0.74, y: 0, look: 1.1 }, { a: 0.42, k: 1, y: -1.6, look: 0.9 }];
    return (t) => {
      update(t);
      shadow.scale.setScalar(1 - ch.body.position.y * 0.5);
      let shot = SHOTS[0];
      if (params.cuts && camZ === null) {
        let idx = (Math.floor(t / CUT_S) + (params.cut0 || 0)) % SHOTS.length;
        if (SHOTS[idx].k < 1 && (action === "think" || action === "grow")) idx = (idx + 1) % SHOTS.length; // these need the full frame
        shot = SHOTS[idx];
      }
      // sound words sit beside the head, never up in the 2D headline zone
      if (word && camZ === null) { word.position.y = Math.min(word.position.y, 2.55); if (Math.abs(word.position.x) < 1.75) word.position.x = Math.sign(word.position.x || -1) * 1.75;
        // keep the word off the face and inside the frame (inner edge >= 1.15, outer edge <= 3.15 at the wide shot, scaled for closer shots)
        if (!params.free) { const outer = 3.15 * shot.k, w = Math.min(word.scale.x, 2.0, outer - 1.15), sg = Math.sign(word.position.x); word.scale.set(w, w / 2, 1); word.position.x = sg * Math.max(Math.abs(word.position.x), 1.15 + w / 2); word.position.x = sg * Math.min(Math.abs(word.position.x), outer - w / 2); } }
      const R = baseZ * shot.k;
      cam.position.set(R * Math.sin(shot.a) + Math.sin(t * 0.5) * 0.3, baseY + shot.y, R * Math.cos(shot.a));
      if (camZ !== null) cam.position.z = camZ;
      cam.lookAt(0, camZ !== null ? camLook : (shot.k < 1 || shot.y ? shot.look : camLook), 0);
    };
  },
};
