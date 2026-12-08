// Semmelweis 1847 - test short in the diorama style (paper cutouts in a toy courtyard). Time is in seconds of the VO.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode, HueSaturationEffect, BrightnessContrastEffect, VignetteEffect } from "postprocessing";
import { World, Kit, loadKit, TRAMPLED } from "./world";
import { Card } from "./chars";
import { LensBlur } from "./lensblur";
import { CHAR } from "./shade";
import { INK, Outfit, FrontOpts } from "./toon";
import WORDS from "./words.json";

export const DUR = WORDS.duration + 0.6;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// ---------- cast ----------
const SEMM: Outfit = { jacket: "#2a2a33", pants: "#30303a", boots: INK, hat: "hair", hair: "#4a2e1c", chops: "#4a2e1c", buttons: "#c9c9c9", build: "adult", skin: "#ffffff", hairTop: 0.3 };
const CHIEF: Outfit = { jacket: "#5a2f3c", pants: "#2e2a33", boots: INK, hat: "hair", hair: "#d8d8d8", moustache: "#d8d8d8", glasses: true, buttons: "#e8c45a", build: "stout", skin: "#ffffff", hairTop: 0.34 };
const DOC: Outfit = { jacket: "#34405e", pants: "#2e2a33", boots: INK, moustache: "#5a3a22", buttons: "#c9c9c9", build: "adult", skin: "#ffffff" };
const STU1: Outfit = { jacket: "#7a5530", pants: "#3a3030", boots: INK, hat: "hair", hair: "#b07a3a", build: "adult", skin: "#ffffff" };
const STU2: Outfit = { jacket: "#2f6a55", pants: "#33303a", boots: INK, hat: "hair", hair: "#2e2018", build: "adult", skin: "#ffffff" };
const MOM = (h: string): Outfit => ({ jacket: "#efe8d6", pants: "#efe8d6", boots: INK, hat: "hair", hair: h, hairdo: "bun", dress: "#efe8d6", build: "adult", skin: "#ffffff" });
const MIDWIFE: Outfit = { jacket: "#4f6c94", pants: "#4f6c94", boots: INK, hat: "bonnet", dress: "#4f6c94", build: "adult", skin: "#ffffff" };

// ---------- shots (seconds) ----------
const W = WORDS.words;
const at = (i: number) => W[i].s;
const SH = [0, 5.71, 7.46, 11.76, 16.38, 19.81, 23.09, 25.18, 28.22, 99];
const shotAt = (t: number) => SH.findIndex((s, i) => t >= s && t < SH[i + 1]);

// set layout (world xz). Gatehouse with the arch at x=3, z=-9 is the "hospital".
const BASIN: [number, number] = [0.4, -4.6];
const WARD = [[-4.6, -1.2], [-3.4, -1.2], [-2.2, -1.2]] as [number, number][];   // doctors' ward beds (heads to -z)
const WARD2 = [[4.6, -1.0], [5.8, -1.0]] as [number, number][];                  // midwives' ward
const TABLES = [[-6.2, -5.4], [-4.9, -5.6]] as [number, number][];               // dissection tables by the shed
TRAMPLED.push([BASIN[0], BASIN[1], 1.8], [-3.4, -1.0, 2.2], [5.2, -1.0, 1.7], [-5.5, -5.0, 1.6], [3.0, -6.6, 1.4], [0.0, 1.5, 1.6]);

type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; focus: THREE.Vector3; sat: number; dark: number };
const camAt = (s: number, t: number): Cam => {
  const lt = t - SH[s], k = (a: number, b: number) => ease((lt - a) / (b - a));
  const L = (a: THREE.Vector3, b: THREE.Vector3, u: number) => a.clone().lerp(b, u);
  switch (s) {
    case 0: if (lt < 2.61) return { pos: L(V(-0.5, 1.85, -2.3), V(-0.45, 1.8, -2.7), k(0, 2.61)), look: V(-0.15, 1.15, -6.5), fov: 40, focus: V(BASIN[0] - 0.6, 1.2, BASIN[1] + 0.3), sat: 0.45, dark: 0 };
      return { pos: L(V(1.6, 2.6, 0.6), V(1.3, 2.2, -1.2), k(0, 5.7)), look: V(-0.4, 0.2, -6.5), fov: 46, focus: V(BASIN[0], 1, BASIN[1]), sat: 0.45, dark: 0 };
    case 1: return { pos: L(V(0.6, 2.5, -1.2), V(0.9, 2.4, -1.8), k(0, 1.8)), look: V(3.0, 0.7, -8.0), fov: 46, focus: V(2.9, 1, -6.3), sat: 0.45, dark: 0 };
    case 2: return { pos: L(V(-3.4, 4.1, 3.0), V(-3.4, 3.7, 2.2), k(0, 4.3)), look: V(-3.4, -0.8, -2.4), fov: 50, focus: V(-3.4, 0.6, -1.2), sat: 0.3, dark: 0.15 };
    case 3: return { pos: L(V(5.3, 3.8, 2.7), V(5.5, 3.5, 1.9), k(0, 4.6)), look: V(5.3, -0.7, -2.4), fov: 46, focus: V(5.2, 0.6, -1.0), sat: 0.5, dark: 0 };
    case 4: return { pos: L(V(-2.4, 2.7, -1.2), V(-2.0, 2.5, -1.8), k(0, 3.4)), look: V(-5.4, 0.3, -5.6), fov: 46, focus: V(-5.3, 0.8, -5.2), sat: 0.2, dark: 0.25 };
    case 5: return { pos: L(V(0.2, 2.5, -0.6), V(0.5, 2.3, -1.6), k(0, 3.3)), look: V(0.3, 0.3, -6.5), fov: 48, focus: V(BASIN[0], 1, BASIN[1]), sat: 0.55, dark: 0 };
    case 6: return { pos: L(V(1.2, 2.6, -1.4), V(1.6, 2.8, -0.6), k(0, 2.1)), look: V(3.0, 0.6, -8.5), fov: 46, focus: V(2.6, 1, -6.4), sat: 0.35, dark: 0.1 };
    case 7: return { pos: L(V(-0.8, 1.9, -0.6), V(-0.8, 3.6, 0.6), k(0, 3.0)), look: V(-0.8, 0.3, -4.0), fov: 44, focus: V(-0.8, 0.8, -2.8), sat: -0.5, dark: 0.85 };
    default: return { pos: L(V(0.4, 2.2, -1.2), V(0.4, 2.5, -0.4), k(0, 3)), look: V(0.4, 0.4, -6.5), fov: 48, focus: V(BASIN[0], 1, BASIN[1]), sat: 0.6, dark: 0 };
  }
};

// ---------- props ----------
const std = (c: string, r = 0.7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; return b; };
const makeBasin = () => {
  const g = new THREE.Group(), wood = std("#8a5a32"), metal = new THREE.MeshStandardMaterial({ color: "#c9cfd4", roughness: 0.3, metalness: 0.6 });
  g.add(box(0.9, 0.06, 0.6, wood, 0, 0.82, 0));
  for (const [x, z] of [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]]) g.add(box(0.06, 0.82, 0.06, wood, x, 0.41, z));
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.18, 24, 1, true), metal); bowl.position.y = 0.94; bowl.castShadow = true; g.add(bowl);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), new THREE.MeshStandardMaterial({ color: "#bfe8d0", roughness: 0.1, emissive: "#4a8a6a", emissiveIntensity: 0.3 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.99; g.add(water);
  const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.3, 16), std("#e8e2d2", 0.5)); jug.position.set(0.33, 1.0, 0.1); jug.castShadow = true; g.add(jug);
  return g;
};
const makeBed = () => {
  const g = new THREE.Group(), frame = std("#6b4a2e"), sheet = std("#f4efe2", 0.9);
  g.add(box(0.9, 0.35, 2.0, frame, 0, 0.2, 0)); g.add(box(0.06, 0.8, 0.06, frame, -0.42, 0.4, -0.97)); g.add(box(0.06, 0.8, 0.06, frame, 0.42, 0.4, -0.97));
  g.add(box(0.9, 0.08, 0.06, frame, 0, 0.78, -0.97));
  g.add(box(0.84, 0.1, 1.92, sheet, 0, 0.42, 0)); g.add(box(0.5, 0.1, 0.3, std("#ffffff", 0.9), 0, 0.5, -0.78));
  const blanket = box(0.88, 0.1, 0.8, std("#b8c7d9", 0.9), 0, 0.5, 0.56); blanket.name = "blanket"; g.add(blanket);
  return g;
};
const makeTable = () => {
  const g = new THREE.Group(), wood = std("#5a3a24");
  g.add(box(0.8, 0.08, 1.9, wood, 0, 0.85, 0));
  for (const [x, z] of [[-0.35, -0.85], [0.35, -0.85], [-0.35, 0.85], [0.35, 0.85]]) g.add(box(0.07, 0.85, 0.07, wood, x, 0.42, z));
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.2, 6, 12), std("#ece8dc", 0.95)); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, 0.6); body.position.y = 1.0; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), std("#ece8dc", 0.95)); head.position.set(0, 1.02, -0.78); head.castShadow = true; g.add(head);
  return g;
};

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("kit", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.8, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.7 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const fwd = new THREE.Vector3();

type Who = "semm" | "chief" | "doc" | "stu1" | "stu2" | "m1" | "m2" | "m3" | "m4" | "m5" | "mid";
type Pose = FrontOpts & { x: number; z: number; s?: number; lie?: number };

const Inner: React.FC<{ kit: Kit }> = ({ kit }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const t = frame / fps, F = t * 30; // F: 30 fps frame clock for the template's motion formulas
  const s = Math.max(0, shotAt(t)), lt = t - SH[s];
  const { camera, scene, gl } = useThree();
  const world = useMemo(() => new World(kit, gl, scene), [kit, gl, scene]);
  const props = useMemo(() => {
    const basin = makeBasin(); basin.position.set(BASIN[0], 0, BASIN[1]); world.root.add(basin);
    const beds = [...WARD, ...WARD2].map(([x, z]) => { const b = makeBed(); b.position.set(x, 0, z); world.root.add(b); return b; });
    const tables = TABLES.map(([x, z], i) => { const b = makeTable(); b.position.set(x, 0, z); b.rotation.y = 0.3 - i * 0.5; world.root.add(b); return b; });
    return { basin, beds, tables };
  }, [world]);
  const cast = useMemo(() => {
    const c = (o: Outfit) => new Card(world.root, o, "plain");
    return { semm: c(SEMM), chief: c(CHIEF), doc: c(DOC), stu1: c(STU1), stu2: c(STU2), m1: c(MOM("#7a4a2a")), m2: c(MOM("#2e2018")), m3: c(MOM("#b07a3a")),
      m4: c(MOM("#5a3a22")), m5: c(MOM("#a0522d")), mid: c(MIDWIFE) } as Record<Who, Card>;
  }, [world]);
  const fx = useMemo(() => ({
    lens: new LensBlur({ maxCoC: 30, nearScale: 1.4 }), bloom: makeBloom(), tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    sat: new HueSaturationEffect({ saturation: 0.4 }), con: new BrightnessContrastEffect({ contrast: -0.02, brightness: 0 }), vig: new VignetteEffect({ offset: 0.3, darkness: 0.5 }),
  }), []);
  const post = useMemo(() => (
    <EffectComposer multisampling={4} autoClear={false}>
      <>
        <N8AO aoRadius={0.9} distanceFalloff={0.6} intensity={2.2} aoSamples={16} denoiseSamples={8} denoiseRadius={8} halfRes={false} />
        <primitive object={fx.lens.pre} dispose={null} />
        <primitive object={fx.lens.main} dispose={null} />
        {[fx.bloom, fx.tone, fx.sat, fx.con, fx.vig].map((o, i) => <primitive key={i} object={o} dispose={null} />)}
      </>
    </EffectComposer>
  ), [fx]);

  // camera
  const cam = camera as THREE.PerspectiveCamera, c = camAt(s, t);
  cam.position.copy(c.pos); cam.lookAt(c.look);
  if (cam.fov !== c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); }
  world.update(F, cam, "back");
  CHAR.uCharTint.value.set(1, 0.98, 0.95); CHAR.uCharShade.value = 0.88;
  fx.sat.saturation = c.sat; fx.con.brightness = -0.28 * c.dark; fx.vig.darkness = 0.5 + 0.4 * c.dark;
  world.board.visible = false; world.extras.visible = true; world.shed.position.set(-8.4, 0, -8.6); world.fences.visible = false;

  // acting helpers
  const blink = (seed: number) => ((F + seed * 17) % 80 > 76 ? 1 : 0);
  const scrub = (seed: number): Partial<FrontOpts> => ({ arm: "reach", armK: 1, reach: Math.sin(F * 0.6 + seed), crouch: 0.3, lean: 10 + Math.sin(F * 0.6 + seed) * 2 });
  const laugh = (seed: number): Partial<FrontOpts> => ({ expr: "laugh", lean: -6 + Math.sin(F * 0.9 + seed) * 4, headTilt: Math.sin(F * 0.7 + seed) * 5, talk: Math.max(0, Math.sin(F * 1.2 + seed)) });
  const idle = (seed: number): Partial<FrontOpts> => ({ lean: Math.sin(F * 0.09 + seed) * 1.5, headTilt: Math.sin(F * 0.13 + seed) * 2, blink: blink(seed), seed });
  const walk = (from: [number, number], to: [number, number], a: number, b: number): [number, number, number] => { const u = clamp((lt - a) / (b - a)); return [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, u > 0 && u < 1 ? 1 : 0]; };

  const P: Partial<Record<Who, Pose>> = {};
  const lieIn = (who: Who, bed: [number, number], expr: FrontOpts["expr"], seed: number) => { P[who] = { x: bed[0], z: bed[1] + 0.7, lie: 0.45, mode: "stand", expr, ...idle(seed), lean: 0 }; };
  switch (s) {
    case 0: case 5: case 8: {
      const happy = s !== 0;
      if (s === 8) {
        P.stu1 = { x: BASIN[0] - 0.55, z: BASIN[1] + 0.35, ...idle(1), ...scrub(0), expr: "smile_closed" };
        P.stu2 = { x: BASIN[0] + 0.55, z: BASIN[1] + 0.35, ...idle(2), ...scrub(2), expr: "smile", facing: -1 };
        P.doc = { x: BASIN[0] + 1.5, z: BASIN[1] + 0.9, ...idle(3), expr: "relief", arm: "fold", armK: 1 };
        break;
      }
      P.semm = { x: BASIN[0] - 0.6, z: BASIN[1] + 0.3, ...idle(0), ...scrub(0), expr: happy ? "relief" : "stern" };
      const step = s === 0 ? ease((lt - 2.7) / 0.8) : 1;
      P.stu1 = { x: BASIN[0] + 0.9, z: BASIN[1] + 1.4 - 0.5 * step, ...idle(1), expr: s === 0 ? "nervous" : "smile_closed", facing: -1, mode: step > 0 && step < 1 ? "stroll" : "stand", phase: F / 16 };
      P.stu2 = { x: BASIN[0] + 1.6, z: BASIN[1] + 2.2 - 0.5 * step, ...idle(2), expr: s === 0 ? "suspicious" : "smile", facing: -1 };
      if (s === 5) { P.m1 = { x: -1.6, z: -2.4, ...idle(4), expr: "relief", arm: "chest", armK: 1 }; }
      break;
    }
    case 1:
      P.chief = { x: 2.5, z: -6.4, s: 1.08, ...idle(0), ...laugh(0), arm: "hips", armK: 1 };
      P.doc = { x: 3.5, z: -6.0, ...idle(1), ...laugh(2), arm: "point", armK: 1, facing: -1 };
      P.semm = { x: 1.25, z: -5.4, ...idle(2), expr: "stern", facing: 1 };
      break;
    case 2:
      lieIn("m1", WARD[0], "pained", 1); lieIn("m2", WARD[1], "sad", 2); lieIn("m3", WARD[2], "dazed", 3);
      P.semm = { x: -1.3, z: -2.2, ...idle(0), expr: lt > 1.6 ? "sad" : "nervous", facing: -1 };
      break;
    case 3:
      lieIn("m4", WARD2[0], "smile_closed", 4); lieIn("m5", WARD2[1], "relief", 5);
      P.mid = { x: 4.0, z: -0.6, ...idle(6), expr: "smile", arm: "chest", armK: 1 };
      break;
    case 4: {
      const [x, z, w] = walk([-5.0, -4.2], [-3.4, -2.6], 1.4, 3.4);
      P.doc = { x, z, ...idle(1), expr: "whistle", mode: w ? "stroll" : "stand", phase: F / 16, facing: 1 };
      const [x2, z2, w2] = walk([-6.0, -4.0], [-4.4, -2.4], 1.7, 3.4);
      P.stu1 = { x: x2, z: z2, ...idle(2), expr: "grin", mode: w2 ? "stroll" : "stand", phase: F / 16 + 0.5, facing: 1 };
      break;
    }
    case 6: {
      P.chief = { x: 2.05, z: -4.7, s: 1.08, ...idle(0), expr: "angry", arm: "point", armK: 1, facing: 1, talk: Math.max(0, Math.sin(F * 1.1)) };
      const [x, z, w] = walk([2.9, -6.2], [3.1, -8.9], 0.5, 2.1);
      P.semm = { x, z, ...idle(1), expr: "sad", mode: w ? "stroll" : "stand", phase: F / 16, facing: -1 };
      break;
    }
    case 7:
      P.semm = { x: -0.8, z: -2.8, ...idle(1), expr: "sad", mode: "sit", headTilt: -8 };
      break;
  }
  for (const k of Object.keys(cast) as Who[]) {
    const card = cast[k], p = P[k];
    card.mesh.visible = !!p;
    if (!p) continue;
    const { x, z, s: sc = 1, lie, ...opts } = p;
    card.draw({ mode: "stand", ...opts } as FrontOpts);
    card.place(x, z, cam, 0.95 * sc);
    if (lie) { card.mesh.rotation.set(-1.2, 0, 0); card.mesh.position.y = lie; card.mesh.scale.setScalar(0.62); }
  }
  // blankets cover the lying mothers' legs: only beds in use show a person
  props.beds.forEach((b) => { b.getObjectByName("blanket")!.position.z = 0.38; });

  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, c.focus.clone().sub(cam.position).dot(fwd)); fx.lens.cInf = 15;
  return (<><primitive object={world.root} dispose={null} />{post}</>);
};

// ---------- 2D overlay: our channel's captions + big numbers ----------
const capWord = (w: string) => w.replace(/[^\p{L}\p{N}'-]/gu, "").toUpperCase();
const groups = (() => {
  const out: { s: number; e: number; text: string }[] = []; let cur: typeof W = [];
  const flush = () => { if (cur.length) out.push({ s: cur[0].s, e: cur[cur.length - 1].e, text: cur.map((w) => capWord(w.w)).join(" ") }); cur = []; };
  W.forEach((w, i) => { cur.push(w); const end = /[.,!?]$/.test(w.w) || cur.length >= 3 || (W[i + 1] && W[i + 1].line !== w.line); if (end) flush(); });
  flush(); return out;
})();
const TAGS: { s: number; e: number; text: string; big?: boolean; col?: string }[] = [
  { s: 0, e: 5.71, text: "1847", big: true }, { s: 1.7, e: 5.71, text: "VIENNA" },
  { s: 9.36, e: 11.76, text: "1 IN 10", big: true, col: "#ff5a4a" }, { s: 15.25, e: 16.38, text: "1 IN 25", big: true, col: "#ffd23a" },
  { s: 21.88, e: 23.09, text: "1 IN 100", big: true, col: "#9be36a" },
];
const font = `@font-face{font-family:Pop;src:url(${staticFile("fonts/Poppins-Bold.ttf")})}`;
const Overlay: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), t = frame / fps;
  const g = groups.find((x, i) => t >= (i === 0 ? 0 : x.s) && t < (groups[i + 1]?.s ?? x.e + 0.4));
  const stroke = (n: number) => `${n}px ${n}px 0 #111, -${n}px ${n}px 0 #111, ${n}px -${n}px 0 #111, -${n}px -${n}px 0 #111, 0 ${n + 4}px 0 #111`;
  return (
    <AbsoluteFill style={{ fontFamily: "Pop" }}>
      <style>{font}</style>
      {TAGS.filter((x) => t >= x.s && t < x.e).map((x, i) => {
        const pop = x.s === 0 ? 1 : Math.min(1, (t - x.s) / 0.12), sc = pop < 1 ? 0.6 + 0.5 * pop : 1;
        return x.big
          ? <div key={i} style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontSize: 190, color: x.col ?? "#fff", textShadow: stroke(7), transform: `scale(${sc})` }}>{x.text}</div>
          : <div key={i} style={{ position: "absolute", top: 470, width: "100%", textAlign: "center" }}><span style={{ background: "#ffd23a", color: "#111", fontSize: 60, padding: "6px 26px", borderRadius: 16, border: "6px solid #111" }}>{x.text}</span></div>;
      })}
      {g && <div style={{ position: "absolute", top: 1290, width: "100%", textAlign: "center", fontSize: 76, color: "#fff", textShadow: stroke(5), padding: "0 90px", lineHeight: 1.1 }}>{g.text}</div>}
    </AbsoluteFill>
  );
};

export const SemmelweisShort: React.FC = () => {
  const kit = useKit();
  if (!kit) return null;
  return (
    <AbsoluteFill style={{ background: "#9cc4ea" }}>
      <ThreeCanvas width={1080} height={1920} shadows="soft" gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 46, near: 0.15, far: 1500 }}>
        <Inner kit={kit} />
      </ThreeCanvas>
      <Overlay />
    </AbsoluteFill>
  );
};
