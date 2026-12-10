import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, backOut, FONT, ShotProps } from '../../engine';
import { say, PopText, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "Body Test #2: your foot can't do this." Fact Short in the What If look.

const FOOT = ORANGE;
const HAND = CYAN;

/** A stamp that slams in. */
const Stamp: React.FC<{ x: number; y: number; t: number; text: string; color?: string; size?: number }> = ({ x, y, t, text, color = '#FF4D5E', size = 70 }) => {
  if (t < 0) return null;
  const w = text.length * size * 0.62 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(-8) scale(${lerp(1.6, 1, backOut(clamp(t / 6)))})`} opacity={clamp(t / 3)}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.45} rx={14} fill="rgba(20,10,30,0.35)" stroke={color} strokeWidth={8} />
      <text textAnchor="middle" y={size * 0.33} fontFamily={FONT.title} fontWeight={800} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};

/** A circular arrow around (x, y), turning clockwise (dir 1) or counterclockwise (dir -1). */
const Spin: React.FC<{ x: number; y: number; r: number; dir: number; t: number; color: string; w?: number }> = ({ x, y, r, dir, t, color, w = 8 }) => {
  const a0 = (t * 6 * dir) % 360;
  const pt = (deg: number) => [x + r * Math.cos((deg * Math.PI) / 180), y + r * Math.sin((deg * Math.PI) / 180)];
  const [sx, sy] = pt(a0);
  const [ex, ey] = pt(a0 + 280 * dir);
  const [hx, hy] = pt(a0 + 280 * dir - 14 * dir);
  const ang = Math.atan2(ey - hy, ex - hx);
  return (
    <g style={{ filter: `drop-shadow(0 0 10px ${color})` }}>
      <path d={`M ${sx} ${sy} A ${r} ${r} 0 1 ${dir > 0 ? 1 : 0} ${ex} ${ey}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={`M ${ex + Math.cos(ang) * 18} ${ey + Math.sin(ang) * 18} L ${ex + Math.cos(ang + 2.4) * 22} ${ey + Math.sin(ang + 2.4) * 22} L ${ex + Math.cos(ang - 2.4) * 22} ${ey + Math.sin(ang - 2.4) * 22} Z`} fill={color} />
    </g>
  );
};

/** A foot seen from the side, toes tracing a small circle (dir 1 = clockwise). phase in frames. */
const Foot: React.FC<{ x: number; y: number; t: number; dir: number; s?: number; arrow?: boolean }> = ({ x, y, t, dir, s = 1, arrow = true }) => {
  const a = t * 0.22 * dir;
  const dx = Math.cos(a) * 18, dy = Math.sin(a) * 18;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -30 -260 L -30 -40" stroke={SCH.line} strokeWidth={46} strokeLinecap="round" opacity={0.25} />
      <path d="M -30 -260 L -30 -40" stroke={SCH.line} strokeWidth={5} fill="none" />
      <g transform={`rotate(${dy * 0.8} -30 -40)`}>
        <path d={`M -60 -60 L -60 10 Q -60 40 -20 40 L ${130 + dx} ${36 + dy * 0.4} Q ${170 + dx} ${30 + dy * 0.4} ${150 + dx} ${0 + dy * 0.3} L 10 -50 Z`} fill={SCH.ground} stroke={FOOT} strokeWidth={6} strokeLinejoin="round" />
      </g>
      {arrow ? <Spin x={150} y={20} r={70} dir={dir} t={t} color={FOOT} /> : null}
    </g>
  );
};

/** A fingertip tracing the digit 6 in the air (counterclockwise), progress k 0..1. */
const SIX = 'M 70 -150 C 0 -160 -70 -90 -70 10 C -70 90 -30 130 10 130 C 60 130 80 90 80 50 C 80 0 40 -20 0 -20 C -40 -20 -70 10 -70 40';
const Six: React.FC<{ x: number; y: number; k: number; s?: number; t: number }> = ({ x, y, k, s = 1, t }) => {
  const L = 760;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={SIX} stroke={SCH.dim} strokeWidth={4} fill="none" strokeDasharray="8 12" />
      <path d={SIX} stroke={HAND} strokeWidth={12} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - k)} style={{ filter: `drop-shadow(0 0 10px ${HAND})` }} />
      <circle cx={0} cy={0} r={0} />
      <g transform={`translate(${k < 1 ? 70 - 140 * k : -70} ${k < 1 ? -150 + 190 * k : 40})`} opacity={k > 0 ? 1 : 0}>
        <circle r={16 + Math.sin(t) * 2} fill={HAND} />
      </g>
    </g>
  );
};

// ---------- S1, S16, S2: the whole test in 4 seconds (labels low: the hook is on top) ----------
export const S1: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 520, 1.0)}>
    <Schematic t={t} />
    <Foot x={880} y={600} t={t} dir={1} s={1.1} />
  </g>
);
export const S16: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 520, 1.0)}>
    <Schematic t={t + 40} />
    <Foot x={820} y={640} t={t + 40} dir={1} s={0.9} />
    <Six x={1110} y={420} k={clamp(t / 34)} s={0.8} t={t} />
  </g>
);
export const S2: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 520, 1.04)}>
    <Schematic t={t + 80} />
    <Foot x={820} y={640} t={t} dir={t < 6 ? 1 : -1} s={0.9} />
    <Six x={1110} y={420} k={1} s={0.8} t={t} />
    <Stamp x={1110} y={650} t={t - 8} text="FLIP!" size={64} />
  </g>
);

// ---------- S3 - S8: do it with me ----------
export const S3 = say({ set: 'study', expr: [[0, 'smug']], look: 0.2, label: 'SIT DOWN', color: YELLOW, at: 1, size: 96 });
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [68, 1.05]]))}>
    <Schematic t={t + 120} />
    <Foot x={880} y={600} t={t} dir={1} s={1.1} />
    <PopText x={960} y={220} t={t - 2} text="CLOCKWISE" size={86} color={FOOT} />
  </g>
);
export const S5: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 160} />
    <Foot x={820} y={640} t={t + 60} dir={1} s={0.9} />
    <g opacity={clamp((t - 20) / 8)}><circle cx={1110} cy={270} r={18} fill={HAND} /><SchLabel x={1110} y={350} t={t - 20} text="RIGHT HAND" size={34} color={HAND} /></g>
    <PopText x={960} y={160} t={t - 2} text="KEEP GOING" size={80} color={YELLOW} />
  </g>
);
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 200} />
    <Foot x={820} y={640} t={t + 120} dir={1} s={0.9} />
    <Six x={1110} y={400} k={clamp(t / 46)} s={0.8} t={t} />
    <PopText x={960} y={160} t={t - 2} text="DRAW A 6" size={86} color={HAND} />
  </g>
);
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(880, 560, kf(t, [[0, 1.1], [60, 1.25]]))}>
    <Schematic t={t + 240} />
    <Foot x={820} y={640} t={t} dir={t < 10 ? 1 : -1} s={0.9} />
    <Stamp x={880} y={330} t={t - 12} text="SWITCHED" size={66} />
  </g>
);
export const S8 = say({ set: 'study', expr: [[0, 'shock']], look: 0.5, yaw: 0.15, label: "CAN'T STOP IT", color: RED, at: 2, size: 74 });

// ---------- S9, S10, S17: the brain links same-side limbs ----------
const Body: React.FC<{ t: number; hi: number; arrows?: number; handDir?: number; footDir?: number }> = ({ t, hi, arrows = 0, handDir = 1, footDir = 1 }) => (
  <g transform="translate(960 170) scale(0.75) translate(-960 -170)">
    <circle cx={960} cy={230} r={60} fill="none" stroke={SCH.line} strokeWidth={5} />
    <path d="M 935 225 c 0 -30 50 -30 50 0" stroke={YELLOW} strokeWidth={5} fill="none" opacity={0.4 + 0.6 * hi} />
    <rect x={890} y={300} width={140} height={250} rx={50} fill="none" stroke={SCH.line} strokeWidth={5} />
    <path d="M 895 320 L 820 460 L 800 560" stroke={SCH.line} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M 930 550 L 915 740" stroke={SCH.line} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M 1025 320 L 1100 460 L 1120 560" stroke={lerp(0, 1, hi) > 0.5 ? HAND : SCH.line} strokeWidth={5 + 5 * hi} fill="none" strokeLinecap="round" />
    <path d="M 990 550 L 1005 740" stroke={hi > 0.5 ? FOOT : SCH.line} strokeWidth={5 + 5 * hi} fill="none" strokeLinecap="round" />
    {hi > 0 ? <path d="M 975 210 C 1080 240 1100 380 1110 540 M 975 210 C 1060 300 1020 480 1005 720" stroke={YELLOW} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-t * 2} fill="none" opacity={hi * 0.8} /> : null}
    {arrows > 0 ? <g opacity={arrows}><Spin x={1120} y={575} r={48} dir={handDir} t={t} color={HAND} w={7} /><Spin x={1010} y={750} r={48} dir={footDir} t={t} color={FOOT} w={7} /></g> : null}
  </g>
);
export const S9: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [44, 1.04]]))}>
    <Schematic t={t + 280} />
    <Body t={t} hi={clamp((t - 6) / 10)} />
    <SchLabel x={960} y={140} t={t - 2} text="YOUR BRAIN LINKS" size={44} color={YELLOW} />
  </g>
);
export const S10: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(1040, 500, 1.15)}>
    <Schematic t={t + 320} />
    <Body t={t + 40} hi={1} />
    <PopText x={1040} y={170} t={t - 2} text="SAME SIDE" size={80} color={YELLOW} />
  </g>
);
export const S17: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(1000, 500, 1.05)}>
    <Schematic t={t + 360} />
    <Body t={t + 80} hi={1} arrows={clamp((t - 2) / 8)} />
    <PopText x={1000} y={160} t={t - 4} text="SAME DIRECTION" size={56} color="#FFFFFF" />
  </g>
);

// ---------- S11, S12, S13: the fight ----------
export const S11: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 400} />
    <Six x={960} y={470} k={clamp(t / 40)} s={1.4} t={t} />
    <Spin x={960} y={470} r={250} dir={-1} t={t} color={HAND} w={6} />
    <PopText x={960} y={150} t={t - 6} text="COUNTERCLOCKWISE" size={52} color={HAND} />
  </g>
);
export const S12: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(1000, 500, 1.05)}>
    <Schematic t={t + 440} />
    <Body t={t + 120} hi={1} arrows={1} handDir={-1} footDir={1} />
    <path d={`M 1080 640 l 30 30 l -24 6 l 30 34`} stroke={RED} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.5 + 0.5 * Math.sin(t * 1.4)} />
    <Stamp x={1000} y={120} t={t - 4} text="FIGHT" size={76} />
  </g>
);
export const S13: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(1000, 500, 1.05)}>
    <Schematic t={t + 480} />
    <Body t={t + 160} hi={1} arrows={1} handDir={-1} footDir={t < 8 ? 1 : -1} />
    <PopText x={1000} y={160} t={t - 8} text="HAND WINS" size={86} color={HAND} />
  </g>
);

// ---------- S14, S15 (loops to S1) ----------
export const S14 = say({ set: 'study', expr: [[0, 'smug']], look: 0.3, label: 'MOST OF US FAIL', color: YELLOW, at: 2, size: 66 });
export const S15 = say({ set: 'study', expr: [[0, 'happy']], look: 0.1, glint: 0.5, label: 'AGAIN?', color: YELLOW, at: 2, size: 110 });
