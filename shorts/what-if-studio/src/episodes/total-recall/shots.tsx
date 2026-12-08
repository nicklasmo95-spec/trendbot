import React from 'react';
import {
  Hero, Pose, basePose, poseAt, kf, clamp, lerp, easeOut, backOut, LEG_LEN, faceAt, camT, Sparkle, FocusRings, FloatLabel,
  Study, Desk, OpenBook, Paper, Classroom, SchoolDesk, Kid, Foreground, Tag, Rooftop,
  Schematic, SCH, SchLabel, Glow, rnd, ShotProps,
} from '../../engine';
import { CloseUp, PIP } from '../wiw';

// "What if you could never forget anything?" Vertical. The power's word is "Remember." and its look is a cyan glint.

const CYAN = '#6FF3FF';

// ---------- S1: he reads a book once, pages flying ----------
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [{ f: 0, p: { x: 960, y: 712, yaw: 0, look: 0.2, headTilt: 6, armL: { a: 40, b: 70 }, armR: { a: 40, b: 70 } } }]);
  return (
    <g transform={camT(960, 580, kf(t, [[0, 1.5], [len, 1.7]]))}>
      <Study t={t} id="r1" />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} shadow={0} rimId="rimR" />
      <Desk x0={560} x1={1360} y={700} laptop={false} />
      <OpenBook x={960} y={690} w={240} turn={(t * 0.45) % 1} />
    </g>
  );
};

// ---------- the "Remember." close-up: eyes light cyan, focus rings ----------
const Remember: React.FC<{ t: number; Set: React.ReactNode; expr: [number, string][]; rim?: string }> = ({ t, Set, expr, rim }) => (
  <CloseUp t={t} expr={expr} rim={rim} glint={clamp(t / 4)} glintColor={CYAN} look={0} Set={Set}>
    <FocusRings x={960} y={560} t={t - 2} color={CYAN} />
  </CloseUp>
);
export const S2: React.FC<ShotProps> = ({ t }) => (
  <Remember t={t} expr={[[0, 'neutral'], [8, 'smug']]} Set={<g transform="translate(-900 -480) scale(2)"><Study t={t + 40} id="r2" /></g>} />
);

// ---------- S3: every page: the book huge, pages flicking, each one lighting cyan as it's stored ----------
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g>
    <g filter="url(#blur16)"><g transform="translate(-900 -480) scale(2)"><Study t={t + 70} id="r3" /></g></g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#07040C" opacity={0.3} />
    <Glow x={960} y={600} r={380} kind="cool" o={0.55} />
    <g transform="translate(960 760) scale(2.3) translate(-960 -700)">
      <OpenBook x={960} y={700} w={240} turn={(t * 0.6) % 1} />
    </g>
    {Array.from({ length: 10 }).map((_, i) => {
      const k = ((t * 0.04 + i / 10) % 1);
      return <rect key={i} x={760 + rnd(i, 2) * 360} y={lerp(560, 140, k)} width={60} height={8} rx={4} fill={CYAN} opacity={Math.sin(k * Math.PI) * 0.8} />;
    })}
  </g>
);

// ---------- S4: test day: he's alone at his desk, the paper in front of him ----------
export const S4: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [{ f: 0, p: { x: 1260, y: 760, yaw: -0.3, look: -0.4, armL: { a: 30, b: 60 }, armR: { a: 30, b: 60 } } }]);
  return (
    <g transform={camT(1240, 600, kf(t, [[0, 1.5], [24, 1.6]]))}>
      <Classroom t={t} id="r4" />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral']]) }} shadow={0} rimId="rimL" />
      <SchoolDesk x={1260} />
      <Foreground blur={16}>
        <Kid x={1000} y={1120} s={2.4} look={{ hair: 'short', hairC: '#140F1A', top: '#241C2A' }} t={t} />
      </Foreground>
    </g>
  );
};
export const S5: React.FC<ShotProps> = ({ t }) => (
  <Remember t={t} expr={[[0, 'neutral'], [10, 'cool']]} rim="rimL" Set={<g transform="translate(-700 -300) scale(2)"><Classroom t={t + 30} id="r5" /></g>} />
);

// ---------- S6: full marks ----------
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g>
    <g filter="url(#blur16)"><g transform="translate(-700 -300) scale(2)"><Classroom t={t + 60} id="r6" solved /></g></g>
    <rect x={-400} y={-400} width={2720} height={1880} fill="#07040C" opacity={0.25} />
    <g transform={`translate(960 600) scale(${backOut(clamp(t / 8)) * 1.6}) translate(-960 -600)`}>
      <Paper x={960} y={600} w={300} rot={-4} grade="A+" />
    </g>
    <Sparkle x={1150} y={330} t={t - 6} s={2} />
    <Sparkle x={780} y={900} t={t - 10} s={1.4} />
  </g>
);

// ---------- S7: every mean thing anyone ever said: the class laughs at him, and it lands ----------
export const S7: React.FC<ShotProps> = ({ t, len }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 1260, y: 760, yaw: -0.35, look: -0.3, armL: { a: 14, b: -8 }, armR: { a: 14, b: -8 } } },
    { f: 30, p: { headTilt: -10, look: 0.3 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 1180], [len, 1220]]), 560, kf(t, [[0, 1.55], [len, 1.75]]))}>
      <Classroom t={t + 100} laugh={1} id="r7" />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'oops'], [20, 'worried']]) }} shadow={0} rimId="rimL" />
      <SchoolDesk x={1260} />
      <Foreground blur={16}>
        <Kid x={1075} y={1100} s={2.3} look={{ hair: 'curly', hairC: '#120E18', top: '#1E1A28' }} laugh={1} t={t} />
      </Foreground>
      <FloatLabel x={1080} y={430} t={t - 2} text="HA HA" size={64} color="#FF8A8A" />
      <FloatLabel x={1330} y={380} t={t - 14} text="LOSER" size={56} color="#FF8A8A" />
      <FloatLabel x={1120} y={330} t={t - 28} text="HA!" size={60} color="#FF8A8A" />
    </g>
  );
};
export const S8: React.FC<ShotProps> = ({ t }) => (
  <Remember t={t} expr={[[0, 'worried']]} rim="rimL" Set={<g transform="translate(-700 -300) scale(2)"><Classroom t={t + 170} laugh={1} id="r8" /></g>} />
);

// ---------- S9: the title ----------
export const S9: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [
    { f: 0, p: { x: 960, y: 820 - LEG_LEN * 0.85, scale: 0.85, yaw: 0, armL: { a: 20, b: 6 }, armR: { a: 20, b: 6 } } },
    { f: 18, p: { armL: { a: 150, b: 10 }, armR: { a: 150, b: 10 } }, ease: easeOut },
  ]);
  return (
    <g transform={camT(960, 620, kf(t, [[0, 0.95], [60, 1.02]]))}>
      <Rooftop t={t} sunY={620} />
      <Hero look={PIP} pose={{ ...pose, glint: 1, glintColor: CYAN, ...faceAt(t, [[0, 'happy']]) } as Pose} shadow={0.6} rimId="rimR" />
    </g>
  );
};

// ---------- S10: low angle, "Sounds like genius." ----------
export const S10: React.FC<ShotProps> = ({ t }) => {
  const pose = poseAt(t, [{ f: 0, p: { x: 960, y: 800, scale: 1.8, yaw: 0.1, armL: { a: 20, b: 6 }, armR: { a: 150, b: 30 } } }]);
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.0], [40, 1.04]]))}>
      <Rooftop t={t + 60} sunX={1080} sunY={480} low={260} />
      <Hero look={PIP} pose={{ ...pose, glint: 1, glintColor: CYAN, ...faceAt(t, [[0, 'smug']]) } as Pose} shadow={0} rimId="rimR" />
      <Sparkle x={780} y={330} t={t} s={1.4} />
      <Sparkle x={1150} y={280} t={t - 5} s={1.1} />
    </g>
  );
};

// ---------- S11: Jill Price: every day since age 14, a calendar that fills and never empties ----------
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const cols = 14;
  const rows = 13;
  const fill = clamp((t - 14) / (len - 30));
  return (
    <g transform={camT(960, 560, kf(t, [[0, 1.0], [len, 1.08]]))}>
      <Schematic t={t} />
      <SchLabel x={960} y={130} t={t} text="JILL PRICE" size={56} anchor="middle" color={SCH.live} />
      <SchLabel x={960} y={185} t={t - 6} text="REAL CASE · HSAM" size={28} anchor="middle" />
      {Array.from({ length: cols * rows }).map((_, i) => {
        const on = i / (cols * rows) < fill;
        return <rect key={i} x={700 + (i % cols) * 37} y={300 + Math.floor(i / cols) * 34} width={28} height={26} rx={4} fill={on ? CYAN : 'none'} stroke={SCH.dim} strokeWidth={2} opacity={on ? 0.85 : 0.5} />;
      })}
      <SchLabel x={960} y={255} t={t - 30} text="EVERY DAY SINCE AGE 14" size={30} anchor="middle" color={SCH.live} />
    </g>
  );
};

// ---------- S12: "She calls it a burden" ----------
export const S12: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 560, 1.0)}>
    <Schematic t={t + 200} />
    <g opacity={0.25}>
      {Array.from({ length: 14 * 13 }).map((_, i) => <rect key={i} x={700 + (i % 14) * 37} y={300 + Math.floor(i / 14) * 34} width={28} height={26} rx={4} fill={CYAN} />)}
    </g>
    <g transform={`translate(960 470) scale(${backOut(clamp(t / 8))})`}>
      <text textAnchor="middle" fontFamily="Bricolage Grotesque" fontWeight={800} fontSize={92} fill="#F6EFE3" stroke="#101A2A" strokeWidth={14} paintOrder="stroke">
        <tspan x={0} dy={0}>“I CALL IT</tspan>
        <tspan x={0} dy={110} fill="#FF8A3D">A BURDEN”</tspan>
      </text>
    </g>
  </g>
);

// ---------- S13: the turn: red sky, it never switches off ----------
export const S13: React.FC<ShotProps> = ({ t, len }) => {
  const red = easeOut(clamp(t / 10));
  const pose = poseAt(t, [
    { f: 0, p: { x: 950, y: 800, scale: 1.9, yaw: -0.1, armL: { a: 18, b: 6 }, armR: { a: 18, b: 6 }, look: 0.4 } },
    { f: 30, p: { look: 1, headTilt: 4 } },
  ]);
  return (
    <g transform={camT(kf(t, [[0, 960], [len, 950]]), kf(t, [[0, 560], [len, 480]]), kf(t, [[0, 1.0], [len, 1.3]]))}>
      <Rooftop t={t + 150} sunX={1050} sunY={460} red={red} lightsOut={clamp((t - 8) / 26)} low={260} />
      <Hero look={PIP} pose={{ ...pose, glint: 0.6 + 0.4 * Math.sin(t * 0.5) ** 2, glintColor: CYAN, ...faceAt(t, [[0, 'worried'], [16, 'tired']]) } as Pose} shadow={0} rimId="rimRed" />
    </g>
  );
};

// ---------- S14: "That's real." His smile drops ----------
export const S14: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'smug'], [8, 'worried']]} glint={0.5} glintColor={CYAN} look={0.4} Set={<g transform="translate(-900 -500) scale(2)"><Rooftop t={t + 200} sunX={980} sunY={520} red={clamp(t / 30) * 0.5} low={260} /></g>} />
);
