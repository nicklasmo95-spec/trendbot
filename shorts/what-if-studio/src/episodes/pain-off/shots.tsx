import React from 'react';
import {
  Hero, C, Pose, joints, toWorld, basePose, poseAt, kf, clamp, lerp, easeOut, easeIn, backOut, LEG_LEN, faceAt, LOOKS, HEAD,
  Foreground, camT, Sparkle, DizzyStars, FloatLabel, walkPose, stepTop, hipGround, stand, BookTower,
  Study, STUDY, Stairwell, Banister, Rooftop, Kitchen, KITCHEN, KitchenIsland, islandTop,
  Schematic, SCH, DrawOn, SchLabel, CountUp, Glow, ShotProps,
} from '../../engine';

// WhatIfWire's first vertical episode: "What if you could switch off pain?" Every shot is framed for the 9:16 window
// (607.5 x 1080 world units round the camera's centre at zoom 1), so keep the action within about +-280 units of the
// camera's x / zoom.

const PIP = LOOKS.pipHood;

// ---------- a frying pan glowing hot: x, y = the middle of its base, h = the handle's angle (deg) ----------
export const HotPan: React.FC<{ x: number; y: number; rot?: number; s?: number; t: number; heat?: number; flip?: boolean }> = ({ x, y, rot = 0, s = 1, t, heat = 1, flip = false }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={0} cy={6} rx={120} ry={18} fill="#000" opacity={0.3} />
    <rect x={100} y={-34} width={170} height={22} rx={11} fill="#1B1620" stroke={C.ink} strokeWidth={4} />
    <path d="M -120 -40 L 120 -40 L 104 0 L -104 0 Z" fill="#2A2430" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <ellipse cx={0} cy={-40} rx={120} ry={22} fill="#3A3240" stroke={C.ink} strokeWidth={5} />
    <ellipse cx={0} cy={-40} rx={96} ry={15} fill="#FF5A2A" opacity={0.55 * heat + 0.25 * heat * Math.sin(t * 0.9) ** 2} />
    <ellipse cx={0} cy={-40} rx={60} ry={8} fill="#FFD27A" opacity={0.5 * heat} />
    {[-50, 0, 50].map((dx, i) => {
      const k = ((t * 1.6 + i * 9) % 26) / 26;
      return (
        <path key={i} d={`M ${dx} ${-60 - k * 120} q 14 -18 0 -36 q -14 -18 0 -36`} stroke="#FFB27A" strokeWidth={6} fill="none" strokeLinecap="round" opacity={heat * (1 - k) * 0.8} />
      );
    })}
  </g>
);

// ---------- S1: the study, he walks straight into a stack of books on the floor ----------
const W1 = 0.72;
const ST1 = stand(STUDY, 0.5, W1);
const FLOOR1 = ST1.y + LEG_LEN * ST1.scale;
const HIT = 1000;
export const S1: React.FC<ShotProps> = ({ t }) => {
  const walking = t < 14;
  const x = walking ? lerp(800, HIT, t / 14) : HIT + 6 * Math.exp(-(t - 14) / 3);
  let pose: Pose = walkPose(x, walking ? t * 0.62 : 14 * 0.62, FLOOR1, ST1.scale, {}, 1);
  if (!walking) {
    const k = clamp((t - 14) / 10);
    pose = { ...pose, tilt: lerp(14, 0, k), legR: { a: lerp(30, 0, k), b: lerp(-50, 0, k) }, legL: { a: 0, b: 0 }, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 }, yaw: lerp(1, 0.2, k), look: lerp(0, 1, k) };
  }
  const face = faceAt(t, [[0, 'neutral']]);
  const wob = t >= 14 ? Math.sin((t - 14) * 1.3) * 9 * Math.exp(-(t - 14) / 7) : 0;
  const sh = t >= 14 && t < 20 ? Math.sin(t * 3.3) * 8 * (1 - (t - 14) / 6) : 0;
  return (
    <g transform={camT(kf(t, [[0, 900], [14, HIT + 40], [32, HIT + 50]]) + sh, FLOOR1 - 300, 1.15)}>
      <Study t={t} id="s1" veil={0.28} />
      <g transform={`rotate(${wob} ${HIT + 120} ${FLOOR1})`}>
        <BookTower x={HIT + 120} y={FLOOR1} n={6} s={1.1} />
      </g>
      <Hero look={PIP} pose={{ ...pose, ...face }} shadow={0.5} rimId="rimR" />
      {t >= 14 ? <Sparkle x={HIT + 95} y={FLOOR1 - 30} t={t - 14} s={1.2} /> : null}
    </g>
  );
};

// ---------- close-ups: his face fills the frame over a soft set; `children` sit in front ----------
const CloseUp: React.FC<{ t: number; Set: React.ReactNode; expr: [number, string][]; rim?: string; yaw?: number; look?: number; children?: React.ReactNode; dark?: number }> = ({ t, Set, expr, rim = 'rimR', yaw = 0.15, look = 0.1, children, dark = 0.22 }) => {
  const sc = 3.4 * (1 + 0.04 * clamp(t / 24));
  const head = { x: 960, y: 560 };
  const pose: Pose = { ...basePose, x: head.x, y: head.y - HEAD.y * sc, scale: sc, yaw, look, armL: { a: 14, b: -6 }, armR: { a: 14, b: -6 }, ...faceAt(t, expr as never) };
  return (
    <g>
      <g filter="url(#blur16)">{Set}</g>
      <rect x={-400} y={-400} width={2720} height={1880} fill="#07040C" opacity={dark} />
      <Hero look={PIP} pose={pose} shadow={0} rimId={rim} />
      {children}
    </g>
  );
};

// ---------- S2: "Nothing." His face: not even a flinch ----------
export const S2: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'neutral']]} look={kf(t, [[0, -0.6], [8, 0.1]])} Set={<g transform="translate(-900 -500) scale(2)"><Study t={t + 40} id="s2" /></g>} />
);

// ---------- S3: the kitchen, he picks up a red-hot pan with his bare hand ----------
const ST3 = stand(KITCHEN, 0.47, 0.4);
const PAN0 = islandTop(0.6, 0.5);
export const S3: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: ST3.x, y: ST3.y, scale: ST3.scale, yaw: 0.35, look: 0.7, armR: { a: 16, b: -6 }, armL: { a: 14, b: -6 } } },
    { f: 12, p: { armR: { a: 62, b: -4 } }, ease: easeOut },
    { f: 22, p: { armR: { a: 60, b: -6 } } },
    { f: 34, p: { armR: { a: 95, b: -20 }, look: 0 }, ease: easeOut },
    { f: 56, p: { armR: { a: 92, b: -18 } } },
  ]);
  // the handle points back at him (flipped pan); from the grab on, the handle's end rides in his hand
  const PS = 0.45;
  const rest = { x: PAN0.x + 150, y: PAN0.y, r: 0 };
  const hand = toWorld(pose, joints(pose).armR.end);
  const held = { x: hand.x + 250 * PS, y: hand.y + 28 * PS, r: 0 };
  const pan = t < 22 ? rest : held;
  const face = faceAt(t, [[0, 'neutral'], [36, 'cool']]);
  return (
    <g transform={camT(kf(t, [[0, ST3.x + 120], [56, ST3.x + 110]]), ST3.y - 60, kf(t, [[0, 1.22], [56, 1.3]]))}>
      <Kitchen t={t} id="k3" />
      <Hero look={PIP} pose={{ ...pose, ...face }} shadow={0} rimId="rimR" />
      <KitchenIsland />
      <Glow x={pan.x} y={pan.y - 40} r={220} kind="red" o={0.55} />
      <HotPan x={pan.x} y={pan.y} rot={pan.r} s={PS} t={t} flip />
    </g>
  );
};

// ---------- S4: "Nothing." Close: the pan glows in his fist, he doesn't blink ----------
export const S4: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'cool']]} yaw={-0.1} Set={<g transform="translate(-900 -560) scale(2)"><Kitchen t={t + 60} id="k4" /></g>}>
    <Glow x={1130} y={900} r={360} kind="red" o={0.7} />
    <HotPan x={1130} y={1000} rot={-8} s={1.2} t={t + 30} flip />
    <path d="M 812 975 L 660 1300" stroke="#1E1A28" strokeWidth={110} strokeLinecap="round" />
    <circle cx={815} cy={972} r={50} fill="#F4EFE6" stroke={C.ink} strokeWidth={6} />
  </CloseUp>
);

// ---------- S5: the trip at the top of the stairs and the tumble all the way down ----------
const SC = 0.9;
const walkP = (x: number, phase: number, extra: Partial<Pose> = {}): Pose => walkPose(x, phase, hipGround, SC, extra);
const s5Pose = (tIn: number): Pose => {
  if (tIn < 12) return { ...walkP(lerp(300, 560, tIn / 12), tIn * 0.6), ...faceAt(tIn, [[0, 'neutral']]) };
  if (tIn < 14) return { ...walkP(560, 12 * 0.6), tilt: 18, sway: 14, armL: { a: 70, b: 30 }, armR: { a: 60, b: 20 }, ...faceAt(tIn, [[0, 'oops']]) };
  const p = clamp((tIn - 14) / 44);
  const x = lerp(560, 1560, p);
  const y = lerp(hipGround(560) - LEG_LEN * SC, 880, p) - Math.abs(Math.sin(p * Math.PI * 5)) * 70 * (1 - p * 0.5);
  return {
    ...basePose, x, y, scale: SC, yaw: 1, spin: 40 + p * 1080,
    armL: { a: 150, b: 20 }, armR: { a: 150, b: 20 }, legL: { a: 40, b: -60 }, legR: { a: -30, b: -40 },
    ...faceAt(tIn, [[0, 'shock']]),
  };
};
export const S5: React.FC<ShotProps> = ({ t }) => {
  const pose = s5Pose(t);
  return (
    <g transform={camT(clamp(pose.x + 40, 600, 1500), clamp(pose.y - 40, 420, 640), 1.0)}>
      <Stairwell t={t} id="s5" />
      <Hero look={PIP} pose={pose} shadow={pose.spin === 0 ? 0.5 : 0} rimId="rimR" />
      <Banister />
    </g>
  );
};

// ---------- S6: at the foot of the stairs he springs up laughing ----------
const BOT = stepTop(2000);
export const S6: React.FC<ShotProps> = ({ t }) => {
  const up = easeOut(clamp((t - 4) / 10));
  const pose: Pose = {
    ...basePose,
    x: 1640, y: BOT - LEG_LEN * SC * lerp(0.45, 1, up), scale: SC, yaw: 0, spin: lerp(-70, 0, up),
    squash: t > 14 && t < 20 ? 0.1 * Math.sin(((t - 14) / 6) * Math.PI) : 0,
    armL: { a: lerp(60, 150, up), b: 10 }, armR: { a: lerp(60, 150, up), b: 10 },
    legL: { a: lerp(70, 6, up), b: lerp(-90, 0, up) }, legR: { a: lerp(50, -6, up), b: lerp(-80, 0, up) },
    headTilt: Math.sin(t * 0.9) * 6 * up,
    ...faceAt(t, [[0, 'dizzy'], [8, 'happy']]),
  };
  return (
    <g transform={camT(1640, BOT - 230, 1.5)}>
      <Stairwell t={t + 61} id="s6" />
      <Hero look={PIP} pose={pose} shadow={0.6} rimId="rimR" />
      <DizzyStars x={1640} y={BOT - 330} t={t < 10 ? t : -1} />
      <FloatLabel x={1530} y={BOT - 300} t={t - 12} text="HA!" size={80} />
      <FloatLabel x={1760} y={BOT - 250} t={t - 18} text="HA!" size={64} />
    </g>
  );
};

// ---------- S7: the title: the rooftop at dusk (the title itself is drawn in screen space, index.tsx) ----------
export const S7: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 820 - LEG_LEN * 0.85, scale: 0.85, yaw: 0, armL: { a: 20, b: 6 }, armR: { a: 20, b: 6 } } },
    { f: 12, p: {} },
    { f: 20, p: { armL: { a: 150, b: 10 }, armR: { a: 150, b: 10 } }, ease: easeOut },
  ]);
  return (
    <g transform={camT(960, kf(t, [[0, 600], [60, 620]]), kf(t, [[0, 0.95], [60, 1.02]]))}>
      <Rooftop t={t} sunY={600} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]) }} shadow={0.6} rimId="rimR" />
    </g>
  );
};

// ---------- S8: low angle, "Sounds amazing." ----------
export const S8: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 800, scale: 1.8, yaw: 0.1, armL: { a: 20, b: 6 }, armR: { a: 150, b: 30 } } },
    { f: 30, p: { armR: { a: 160, b: 20 } } },
  ]);
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.0], [30, 1.04]]))}>
      <Rooftop t={t + 60} sunX={1080} sunY={480} low={260} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]) }} shadow={0} rimId="rimR" />
      <Sparkle x={780} y={330} t={t} s={1.4} />
      <Sparkle x={1150} y={280} t={t - 5} s={1.1} />
      <Sparkle x={1110} y={620} t={t - 10} s={0.9} />
    </g>
  );
};

// ---------- S9: "That's real. One broken gene." A strand of DNA draws on; one rung snaps red ----------
const HELIX = (() => {
  const a: string[] = [];
  const b: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const y = 230 + i * 14;
    a.push(`${i ? 'L' : 'M'} ${960 + 150 * Math.sin(i * 0.38)} ${y}`);
    b.push(`${i ? 'L' : 'M'} ${960 - 150 * Math.sin(i * 0.38)} ${y}`);
  }
  return [a.join(' '), b.join(' ')];
})();
export const S9: React.FC<ShotProps> = ({ t }) => {
  const broken = 22;
  const snap = clamp((t - 30) / 6);
  return (
    <g transform={camT(960, 540, 1.0)}>
      <Schematic t={t} />
      <DrawOn d={HELIX[0]} t={t} dur={16} width={7} />
      <DrawOn d={HELIX[1]} t={t - 3} dur={16} width={7} color={SCH.dim} />
      {Array.from({ length: 20 }).map((_, k) => {
        const i = k * 2 + 1;
        const y = 230 + i * 14;
        const dx = 150 * Math.sin(i * 0.38);
        const on = clamp((t - 6 - k * 0.6) / 4);
        const red = i === broken + 1;
        if (red && snap > 0) {
          const g = 26 * snap;
          return (
            <g key={k}>
              <path d={`M ${960 - dx} ${y} L ${960 - g} ${y + 6 * snap}`} stroke={SCH.live} strokeWidth={9} strokeLinecap="round" />
              <path d={`M ${960 + dx} ${y} L ${960 + g} ${y - 6 * snap}`} stroke={SCH.live} strokeWidth={9} strokeLinecap="round" />
              <Glow x={960} y={y} r={160 * snap} kind="red" o={0.8} />
            </g>
          );
        }
        return <path key={k} d={`M ${960 - dx} ${y} L ${960 + dx} ${y}`} stroke={red ? SCH.glow : SCH.line} strokeWidth={6} opacity={on} strokeLinecap="round" />;
      })}
      <SchLabel x={960} y={175} t={t - 26} text="SCN9A" size={64} color={SCH.live} anchor="middle" />
      <SchLabel x={960} y={95} t={t - 4} text="THE PAIN GENE" size={40} anchor="middle" />
    </g>
  );
};

// ---------- S10: "In one study, all six kids..." six heads pop on, every one marked ----------
export const S10: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 540, 1.0)}>
    <Schematic t={t + 61} />
    <SchLabel x={960} y={130} t={t} text="1 STUDY · 3 FAMILIES" size={34} anchor="middle" />
    {Array.from({ length: 6 }).map((_, i) => {
      const cx = 960 + ((i % 2) * 2 - 1) * 110;
      const cy = 410 + Math.floor(i / 2) * 150;
      const s = backOut(clamp((t - 8 - i * 4) / 8));
      const mark = clamp((t - 40 - i * 3) / 5);
      return (
        <g key={i} transform={`translate(${cx} ${cy}) scale(${s * 0.8})`}>
          <circle r={70} fill="none" stroke={SCH.line} strokeWidth={6} />
          <circle cx={-22} cy={-10} r={7} fill={SCH.line} />
          <circle cx={22} cy={-10} r={7} fill={SCH.line} />
          <path d="M -26 28 Q 0 14 26 28" stroke={mark > 0 ? SCH.live : SCH.line} strokeWidth={6} fill="none" strokeLinecap="round" />
          {mark > 0 ? <circle cx={0} cy={30} r={14 * mark} fill={SCH.live} opacity={0.9} /> : null}
        </g>
      );
    })}
    <CountUp x={960} y={270} t={t - 40} to={6} dur={14} size={96} color={SCH.live} format={(v) => `${Math.round(v)} / 6`} />
  </g>
);

// ---------- S11: close, red: it sinks in ----------
export const S11: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'worried'], [10, 'shock']]} rim="rimRed" yaw={-0.15} look={0.5} dark={0.35}
    Set={<g transform="translate(-900 -500) scale(2)"><Rooftop t={t + 120} sunX={980} sunY={520} red={1} low={260} /></g>} />
);

// ---------- S12: the turn: red sky, the lights go out round him, a slow push in ----------
export const S12: React.FC<ShotProps> = ({ t }) => {
  const red = easeOut(clamp(t / 10));
  const pose = poseAt(t, [
    { f: 0, p: { x: 940, y: 800, scale: 1.9, yaw: -0.1, armL: { a: 18, b: 6 }, armR: { a: 18, b: 6 }, look: 0.4 } },
    { f: 30, p: { look: 1, headTilt: 4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [60, 950]]), kf(t, [[0, 560], [60, 480]]), kf(t, [[0, 1.0], [60, 1.3]]))}>
      <Rooftop t={t + 150} sunX={1050} sunY={460} red={red} lightsOut={clamp((t - 8) / 26)} low={260} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'worried'], [16, 'shock']]) }} shadow={0} rimId="rimRed" />
    </g>
  );
};
