import React from 'react';
import {
  Hero, Pose, basePose, poseAt, kf, clamp, lerp, easeOut, backOut, LEG_LEN, faceAt, camT, Sparkle, FloatLabel,
  Study, Desk, Bedroom, bedSit, BedDuvet, AlarmClock, OpenBook, PaperStack, Paper, Rooftop,
  Schematic, SCH, SchLabel, CountUp, Glow, rnd, ShotProps,
} from '../../engine';
import { CloseUp, PIP } from '../wiw';

// "What if you never had to sleep?" Vertical. The A/B test against the 3D format's "never sleep" Short.

// ---------- S1: midnight, he sits up in bed wide awake ----------
const SIT = bedSit(0.2);
export const S1: React.FC<ShotProps> = ({ t }) => {
  const pose: Pose = { ...basePose, x: SIT.x, y: SIT.y, scale: SIT.scale, yaw: 0.25, look: kf(t, [[0, -0.4], [10, 0.5]]), armL: { a: 20, b: -10 }, armR: { a: 20, b: -10 }, legL: { a: 90, b: 0 }, legR: { a: 90, b: 0 }, ...faceAt(t, [[0, 'neutral']]) };
  return (
    <g transform={camT(SIT.x + 10, SIT.y - 110, kf(t, [[0, 1.9], [26, 2.05]]))}>
      <Bedroom t={t} duvet={false} clock="00:00" />
      <Hero look={PIP} pose={pose} shadow={0} rimId="rimBlue" />
      <BedDuvet knees={0.6} />
    </g>
  );
};

// ---------- S2 / S5: "Awake." His eyes, wide open, lit ----------
export const S2: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'neutral']]} rim="rimBlue" glint={0.8} look={0} Set={<g transform="translate(-700 -500) scale(2)"><Bedroom t={t + 30} clock="00:00" /></g>} />
);

// ---------- S3: he reads every book he owns: the shelves empty, pages flick ----------
export const S3: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 712, yaw: 0, look: 0.2, headTilt: 8, armL: { a: 40, b: 70 }, armR: { a: 40, b: 70 } } },
    { f: 55, p: { headTilt: -6 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 840], [len, 900]]), 560, 1.1)}>
      <Study t={t} id="s3" night shelf={1 - clamp(t / 50)} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]) }} shadow={0} rimId="rimBlue" />
      <Desk x0={560} x1={1360} y={700} laptop={false} />
      <OpenBook x={960} y={690} w={230} turn={(t * 0.35) % 1} />
      <PaperStack x={760} y={700} n={Math.min(9, Math.floor(t / 6))} w={150} />
    </g>
  );
};

// ---------- S4: the clock, 03:00 ----------
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g>
    <g filter="url(#blur16)"><g transform="translate(-700 -500) scale(2)"><Bedroom t={t + 60} clock="03:00" /></g></g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#07040C" opacity={0.3} />
    <Glow x={960} y={560} r={420} kind="cool" o={0.5} />
    <g transform={`translate(960 560) scale(${2.6 * (1 + 0.03 * t / 14)}) translate(-960 -480)`}>
      <AlarmClock x={960} y={600} s={1} text="03:00" />
    </g>
  </g>
);

export const S5: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'cool']]} rim="rimBlue" glint={0.8} look={0.2} Set={<g transform="translate(-800 -480) scale(2)"><Study t={t + 70} night id="s5" /></g>} />
);

// ---------- S6: homework done: a stack of finished sheets, he slaps the last one on ----------
export const S6: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 712, yaw: 0.3, look: 0.4, armR: { a: 70, b: -20 }, armL: { a: 14, b: -6 } } },
    { f: 8, p: { armR: { a: 40, b: -10 } }, ease: easeOut },
    { f: 14, p: { armR: { a: 20, b: -6 }, look: 1 } },
  ]);
  const drop = easeOut(clamp(t / 8));
  return (
    <g transform={camT(990, 600, kf(t, [[0, 1.55], [28, 1.65]]))}>
      <Study t={t + 100} night id="s6" />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy'], [12, 'smug']]) }} shadow={0} rimId="rimBlue" />
      <Desk x0={560} x1={1360} y={700} laptop={false} />
      <PaperStack x={1080} y={700} n={14} w={170} />
      <Paper x={1080} y={lerp(560, 640, drop)} w={150} rot={lerp(-12, 3, drop)} />
      <Sparkle x={1160} y={560} t={t - 8} s={1.1} />
    </g>
  );
};

// ---------- S7: sunrise on the roof, still full of beans ----------
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 820 - LEG_LEN * 1.1, scale: 1.1, yaw: 0.1, armL: { a: 20, b: 6 }, armR: { a: 20, b: 6 } } },
    { f: 10, p: { armL: { a: 160, b: 6 }, armR: { a: 160, b: 6 } }, ease: easeOut },
    { f: 40, p: { armL: { a: 150, b: 20 }, armR: { a: 165, b: 10 }, headTilt: -6 } },
  ]);
  return (
    <g transform={camT(960, kf(t, [[0, 600], [len, 580]]), 1.0)}>
      <Rooftop t={t} sunY={kf(t, [[0, 800], [len, 650]])} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]) }} shadow={0.5} rimId="rimR" />
    </g>
  );
};

// ---------- S8: the title ----------
export const S8: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 820 - LEG_LEN * 0.85, scale: 0.85, yaw: 0, armL: { a: 20, b: 6 }, armR: { a: 20, b: 6 } } },
    { f: 18, p: { armL: { a: 150, b: 10 }, armR: { a: 150, b: 10 } }, ease: easeOut },
  ]);
  return (
    <g transform={camT(960, 620, kf(t, [[0, 0.95], [60, 1.02]]))}>
      <Rooftop t={t + 60} sunY={620} clock spin={t * 2} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]) }} shadow={0.6} rimId="rimR" />
    </g>
  );
};

// ---------- S9: eight extra hours: the sun is a clock and it races ----------
export const S9: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [{ f: 0, p: { x: 930, y: 800, scale: 1.8, yaw: 0.15, armL: { a: 20, b: 6 }, armR: { a: 150, b: 30 } } }]);
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [70, 1.06]]))}>
      <Rooftop t={t + 120} clock spin={t * 24} sunX={1000} sunY={470} low={260} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'happy']]) }} shadow={0} rimId="rimR" />
      <FloatLabel x={960} y={300} t={t - 6} text="+8 HOURS" size={84} />
      <FloatLabel x={960} y={300} t={t - 34} text="+8 HOURS" size={84} />
    </g>
  );
};

// ---------- S10: "That's real science, and it's bad news." ----------
export const S10: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'happy'], [20, 'worried']]} look={0.4} Set={<g transform="translate(-900 -500) scale(2)"><Rooftop t={t + 200} sunX={980} sunY={520} red={clamp(t / 60) * 0.6} low={260} /></g>} />
);

// ---------- S11 / S12: the sleeping brain: the gaps between cells widen, then the waste flows out ----------
const CELLS = (() => {
  const a: { x: number; y: number; r: number }[] = [];
  for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) a.push({ x: 780 + col * 120 + (row % 2) * 60, y: 300 + row * 105, r: 50 + 8 * rnd(row, col) });
  return a;
})();
const Cells: React.FC<{ k: number; t: number; red?: number }> = ({ k, t, red = 0 }) => (
  <g>
    {CELLS.map((c, i) => (
      <ellipse key={i} cx={c.x + Math.sin(t / 9 + i) * 2} cy={c.y} rx={c.r * lerp(1.12, 0.78, k)} ry={c.r * lerp(0.95, 0.66, k)} fill="#2B3E5E" stroke={red > 0 ? '#FF6A4A' : SCH.line} strokeWidth={4} opacity={0.95} />
    ))}
  </g>
);
export const S11: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 10) / 40));
  return (
    <g transform={camT(960, 560, 1.0)}>
      <Schematic t={t} />
      <SchLabel x={960} y={150} t={t} text="SLEEPING MOUSE BRAIN" size={38} anchor="middle" />
      <Cells k={k} t={t} />
      <g transform={`translate(960 1010) scale(${backOut(clamp((t - 30) / 9))})`}>
        <CountUp x={0} y={0} t={t - 30} to={60} dur={30} size={110} color={SCH.live} format={(v) => `+${Math.round(v)}%`} />
      </g>
    </g>
  );
};
export const S12: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 560, 1.0)}>
    <Schematic t={t + 80} />
    <SchLabel x={960} y={150} t={t} text="WASTE FLUSHED OUT" size={38} anchor="middle" color={SCH.live} />
    <Cells k={1} t={t + 80} />
    {Array.from({ length: 26 }).map((_, i) => {
      const p = ((t * 0.018 + rnd(i, 3)) % 1);
      const x = 750 + rnd(i, 1) * 460;
      return <circle key={i} cx={x + Math.sin(p * 6 + i) * 12} cy={lerp(240, 1060, p)} r={13} fill={SCH.live} opacity={Math.sin(p * Math.PI)} />;
    })}
  </g>
);

// ---------- S13: "Skip sleep, and the junk just keeps..." He's wrecked, and the junk piles up round his head ----------
export const S13: React.FC<ShotProps> = ({ t, len }) => {
  const pile = clamp(t / len);
  const pose: Pose = { ...basePose, x: 960, y: 712, yaw: 0, look: 0, headTilt: kf(t, [[0, 0], [len, 14]]), armL: { a: 20, b: 40 }, armR: { a: 20, b: 40 }, ...faceAt(t, [[0, 'tired']]) };
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.6], [len, 2.1]]))}>
      <Study t={t + 300} night id="s13" />
      <Hero look={PIP} pose={pose} shadow={0} rimId="rimRed" />
      <Desk x0={560} x1={1360} y={700} laptop={false} />
      {Array.from({ length: 40 }).map((_, i) => {
        const on = clamp((pile * 40 - i) / 2);
        const a = rnd(i, 7) * Math.PI * 2;
        const d = 95 + rnd(i, 8) * 70;
        return <circle key={i} cx={960 + Math.cos(a) * d * 1.1} cy={530 + Math.sin(a) * d * 0.8} r={8 + 6 * rnd(i, 9)} fill="#FF5A3A" opacity={0.85 * on} />;
      })}
      <Glow x={960} y={530} r={300 * pile} kind="red" o={0.6} />
    </g>
  );
};
