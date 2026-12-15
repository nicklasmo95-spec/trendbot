import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, backOut, ShotProps } from '../../engine';
import { say, stat, words, PopText, Stamp, RaisedHand, SchHand, YELLOW, ORANGE, CYAN } from '../factkit';

// Knuckle cracking: Kawchuk et al. 2015 (PLoS ONE, real-time MRI); Unger 1998 (Arthritis & Rheumatism), Ig Nobel 2009.

const GREEN = '#7CF29A';

/** Little crack sparks next to a fist. */
const Cracks: React.FC<{ t: number; x?: number; y?: number; at?: number }> = ({ t, x = 1140, y = 520, at = 6 }) => {
  const k = t - at;
  if (k < 0 || k > 14) return null;
  const s = Math.sin((k / 14) * Math.PI);
  return (
    <g opacity={s} stroke={YELLOW} strokeWidth={8} strokeLinecap="round">
      {[[-1, -1], [1, -1], [0, -1.3], [-1.2, 0], [1.2, 0]].map(([dx, dy], i) => (
        <line key={i} x1={x + dx * 90} y1={y + dy * 90} x2={x + dx * (90 + 50 * s)} y2={y + dy * (90 + 50 * s)} />
      ))}
    </g>
  );
};

/** A finger joint in cross-section: two bones, a capsule of fluid, optionally a gas bubble of size b (0..1). */
const Joint: React.FC<{ t: number; b?: number; gap?: number; pop?: number }> = ({ t, b = 0, gap = 0, pop = 0 }) => (
  <g opacity={clamp(t / 4)}>
    <ellipse cx={960} cy={400} rx={150} ry={120} fill={CYAN} fillOpacity={0.12} stroke={CYAN} strokeWidth={5} strokeDasharray="14 10" />
    <path d={`M 760 ${330 - gap} L 900 ${330 - gap} Q 960 ${300 - gap} 1020 ${330 - gap} L 1160 ${330 - gap} L 1160 ${250 - gap} L 760 ${250 - gap} Z`} fill="#F6EFE3" fillOpacity={0.15} stroke={SCH.line} strokeWidth={6} />
    <path d={`M 760 ${470 + gap} L 900 ${470 + gap} Q 960 ${500 + gap} 1020 ${470 + gap} L 1160 ${470 + gap} L 1160 ${550 + gap} L 760 ${550 + gap} Z`} fill="#F6EFE3" fillOpacity={0.15} stroke={SCH.line} strokeWidth={6} />
    {b > 0 ? <circle cx={960} cy={400} r={46 * b} fill="#FFFFFF" fillOpacity={0.25} stroke="#FFFFFF" strokeWidth={5} /> : null}
    {pop > 0 ? <circle cx={960} cy={400} r={46 + 90 * pop} fill="none" stroke={YELLOW} strokeWidth={6} opacity={1 - pop} /> : null}
  </g>
);

// ---------- S1: Pip cracks his knuckles (hook on screen, no label) ----------
export const S1 = say({ set: 'kitchen', expr: [[0, 'smug'], [10, 'happy']], look: 0.6, yaw: 0.25, extra: (t) => <><RaisedHand t={t} fist /><Cracks t={t} at={10} /></> });

// ---------- S2: pop = gas ----------
export const S2: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [50, 1.05]]))}>
    <Schematic t={t + 20} />
    <Joint t={t} b={t < 14 ? clamp(t / 10) : 0} pop={t >= 14 ? clamp((t - 14) / 10) : 0} gap={lerp(0, 18, easeOut(clamp((t - 4) / 10)))} />
    <PopText x={960} y={180} t={t - 2} text="POP = GAS" size={80} color={YELLOW} />
  </g>
);

// ---------- S3: 2015 ----------
export const S3 = words({ top: 'LIVE MRI SCAN', lines: ['2015'], colors: [YELLOW], sizes: [190] });

// ---------- S12: the hand slides into an MRI ring ----------
export const S12: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [60, 1.06]]))}>
    <Schematic t={t + 60} />
    <circle cx={960} cy={420} r={210} fill="none" stroke={SCH.line} strokeWidth={34} opacity={0.9} />
    <circle cx={960} cy={420} r={160} fill="none" stroke={SCH.dim} strokeWidth={4} />
    <g transform={`translate(${lerp(1260, 960, easeOut(clamp(t / 16)))} 0)`}>
      <SchHand x={0} y={400} t={t} s={0.8} color={CYAN} dots={YELLOW} />
    </g>
    <circle cx={1140} cy={250} r={12} fill="#FF4D5E" opacity={Math.floor(t / 8) % 2 ? 1 : 0.2} />
    <PopText x={960} y={170} t={t - 2} text="FILMED LIVE" size={72} color={CYAN} />
  </g>
);

// ---------- S4: a bubble forms in the joint fluid ----------
export const S4: React.FC<ShotProps> = ({ t }) => {
  const g = lerp(0, 22, easeOut(clamp((t - 6) / 20)));
  return (
    <g transform={camT(960, 470, kf(t, [[0, 1.0], [86, 1.1]]))}>
      <Schematic t={t + 100} />
      <Joint t={99} gap={g} b={clamp((t - 10) / 30)} />
      <SchLabel x={960} y={600} t={t - 4} text="JOINT FLUID" size={34} color={CYAN} />
      <PopText x={960} y={170} t={t - 14} text="A BUBBLE FORMS" size={54} color="#F6EFE3" />
    </g>
  );
};

// ---------- S5: your mom: arthritis! ----------
export const S5 = say({ set: 'kitchen', expr: [[0, 'neutral'], [8, 'worried']], look: 0.2, label: 'ARTHRITIS?!', color: '#FF4D5E', size: 86, at: 6 });

// ---------- S6 / S7 / S8: one doctor, left hand only ----------
const TwoHands: React.FC<{ t: number; left?: string; right?: string; lc?: string; rc?: string }> = ({ t, left, right, lc = ORANGE, rc = SCH.dim }) => (
  <g>
    <SchHand x={840} y={390} t={t} s={0.85} color={lc} dots={left ? lc : undefined} mirror />
    <SchHand x={1080} y={390} t={t - 3} s={0.85} color={rc} />
    {left ? <SchLabel x={840} y={590} t={t - 4} text={left} size={34} color={lc} /> : null}
    {right ? <SchLabel x={1080} y={590} t={t - 6} text={right} size={34} color={rc} /> : null}
  </g>
);
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 140} />
    <TwoHands t={t} left="LEFT" right="RIGHT" lc={SCH.line} rc={SCH.line} />
    <PopText x={960} y={170} t={t - 1} text="ONE DOCTOR" size={76} color={YELLOW} />
  </g>
);
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 180} />
    <TwoHands t={99} left="CRACKED" right="RARELY" />
    <Cracks t={t % 30} x={840} y={360} at={4} />
    <PopText x={960} y={170} t={t - 2} text="2x A DAY" size={84} color={ORANGE} />
  </g>
);
export const S13 = stat({ top: 'FOR', to: 60, unit: 'YEARS', dur: 5, color: ORANGE });
export const S8: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 220} />
    <TwoHands t={99} lc={GREEN} rc={GREEN} />
    {[840, 1080].map((x, i) => (
      <g key={i} transform={`translate(${x} 560) scale(${backOut(clamp((t - 3 - i * 4) / 6))})`}>
        <path d="M -34 0 L -8 26 L 38 -26" fill="none" stroke={GREEN} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
    <PopText x={960} y={170} t={t - 2} text="NO ARTHRITIS" size={70} color={GREEN} />
  </g>
);

// ---------- S9: Ig Nobel ----------
export const S9 = words({ top: 'HE WON AN', lines: ['IG NOBEL', 'PRIZE'], colors: [YELLOW, ORANGE], sizes: [120, 104] });

// ---------- S10 / S11: Pip cracks all day; your turn ----------
export const S10 = say({ set: 'study', expr: [[0, 'happy']], look: 0.5, yaw: 0.25, label: 'ALL DAY', at: 3, extra: (t) => <><RaisedHand t={t} fist /><Cracks t={t} at={8} /></> });
export const S11 = say({ set: 'study', expr: [[0, 'smug']], look: 0.0, label: 'YOUR TURN', color: CYAN, at: 3, extra: (t) => <RaisedHand t={t} fist tilt={-8} /> });
