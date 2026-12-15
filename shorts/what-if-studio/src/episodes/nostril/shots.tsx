import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, ShotProps } from '../../engine';
import { say, words, PopText, Stamp, YELLOW, ORANGE, CYAN } from '../factkit';

// Nasal cycle: Kahana-Zweig et al. 2016 (PLoS ONE); Pendolino et al. 2018 (Eur Arch Otorhinolaryngol).

const SKIN = '#F4EBDD';
const SWELL = '#FF8A8A';

/** Little breath puffs leaving one side of Pip's nose in a close-up. */
const Puffs: React.FC<{ t: number; side?: 1 | -1 }> = ({ t, side = -1 }) => (
  <g stroke={CYAN} strokeWidth={6} fill="none" strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const k = ((t / 20 + i / 3) % 1);
      return <path key={i} d={`M ${960 + side * (60 + 200 * k)} ${600 + 30 * k} q ${side * 30} -24 ${side * 60} 0`} opacity={Math.sin(k * Math.PI)} />;
    })}
  </g>
);
/** A finger held flat under the nose (close-up), fading in. */
const Finger: React.FC<{ t: number }> = ({ t }) => (
  <g opacity={clamp(t / 5)}>
    <rect x={880} y={628} width={330} height={48} rx={24} fill={SKIN} stroke="#1A1230" strokeWidth={6} />
    <rect x={1150} y={600} width={110} height={100} rx={34} fill={SKIN} stroke="#1A1230" strokeWidth={6} />
  </g>
);
/** The nose from below: two nostrils; l and r are how open each one is (0 shut .. 1 open); flow arrows scale with it. */
const Nostrils: React.FC<{ t: number; l: number; r: number; flow?: boolean }> = ({ t, l, r, flow = true }) => (
  <g>
    <path d="M 760 470 C 760 300 1160 300 1160 470 C 1160 540 760 540 760 470 Z" fill="none" stroke={SCH.line} strokeWidth={6} />
    {[[870, l], [1050, r]].map(([x, o], i) => (
      <g key={i}>
        <ellipse cx={x} cy={455} rx={62} ry={38} fill="#0B1220" stroke={SCH.line} strokeWidth={5} />
        <ellipse cx={x} cy={455} rx={62 * (1 - o) + 4} ry={38 * (1 - o) + 3} fill={SWELL} opacity={0.85} />
        {flow ? [0, 1, 2].map((j) => {
          const k = ((t / 16 + j / 3) % 1);
          return <line key={j} x1={x - 30 + j * 30} x2={x - 30 + j * 30} y1={500 + 90 * k} y2={500 + 90 * k + 40 * o} stroke={CYAN} strokeWidth={6} strokeLinecap="round" opacity={o * Math.sin(k * Math.PI)} />;
        }) : null}
      </g>
    ))}
  </g>
);

// ---------- S1: Pip breathes, one side flows (hook on screen) ----------
export const S1 = say({ set: 'bedroom', expr: [[0, 'neutral']], look: -0.3, extra: (t) => <Puffs t={t} /> });
// ---------- S11: OFF ----------
export const S11 = say({ set: 'bedroom', expr: [[0, 'shock']], look: 0.2, extra: (t) => <><Puffs t={t + 10} /><Stamp x={960} y={250} t={t - 2} text="OFF" size={100} /></> });
// ---------- S2: try it, finger under your nose ----------
export const S2 = say({ set: 'bedroom', expr: [[0, 'happy']], look: 0.1, label: 'TRY IT', color: CYAN, size: 100, at: 2, extra: (t) => <Finger t={t} /> });

// ---------- S3: one nostril flows more ----------
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [70, 1.04]]))}>
    <Schematic t={t + 20} />
    <Nostrils t={t} l={0.95} r={0.35} />
    <PopText x={960} y={190} t={t - 2} text="ONE FLOWS MORE" size={58} color={CYAN} />
  </g>
);
// ---------- S4: the nasal cycle ----------
export const S4 = words({ top: "IT'S CALLED THE", lines: ['NASAL', 'CYCLE'], colors: ['#F6EFE3', CYAN], sizes: [130, 130] });
// ---------- S5 / S12: one side swells, the other shrinks ----------
export const S5: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 60} />
    <Nostrils t={t} l={0.95} r={lerp(0.9, 0.3, easeOut(clamp((t - 2) / 20)))} />
    <SchLabel x={1050} y={580} t={t - 4} text="SWELLS" size={36} color={SWELL} />
    <PopText x={960} y={190} t={t - 2} text="TISSUE SWELLS" size={60} color={SWELL} />
  </g>
);
export const S12: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 100} />
    <Nostrils t={t} l={lerp(0.5, 0.95, easeOut(clamp((t - 2) / 16)))} r={0.3} />
    <SchLabel x={870} y={580} t={t - 4} text="SHRINKS" size={36} color={CYAN} />
    <PopText x={960} y={190} t={t - 2} text="OTHER SHRINKS" size={60} color={CYAN} />
  </g>
);
// ---------- S6: every few hours they swap ----------
export const S6: React.FC<ShotProps> = ({ t }) => {
  const s = 0.5 + 0.5 * Math.cos(clamp((t - 6) / 22) * Math.PI);
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 140} />
      <Nostrils t={t} l={lerp(0.3, 0.95, s)} r={lerp(0.95, 0.3, s)} />
      <PopText x={960} y={190} t={t - 2} text="EVERY FEW HOURS" size={54} color={YELLOW} />
    </g>
  );
};
// ---------- S7: total airflow stays the same ----------
export const S7: React.FC<ShotProps> = ({ t }) => {
  const s = 0.5 + 0.4 * Math.sin(t / 10);
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 180} />
      <rect x={740} y={380} width={440 * s} height={90} rx={10} fill={ORANGE} />
      <rect x={740 + 440 * s} y={380} width={440 * (1 - s)} height={90} rx={10} fill={CYAN} />
      <rect x={740} y={380} width={440} height={90} rx={10} fill="none" stroke={SCH.line} strokeWidth={5} />
      <SchLabel x={800} y={520} t={t - 2} text="LEFT" size={34} color={ORANGE} />
      <SchLabel x={1120} y={520} t={t - 2} text="RIGHT" size={34} color={CYAN} />
      <PopText x={960} y={190} t={t - 2} text="TOTAL: SAME" size={72} color="#F6EFE3" />
    </g>
  );
};
// ---------- S13 / S8 / S9 / S10: Pip tried it ----------
export const S13 = say({ set: 'study', expr: [[0, 'neutral']], look: -0.3, label: 'NEVER NOTICED', color: '#F6EFE3', size: 62, at: 2 });
export const S8 = say({ set: 'study', expr: [[0, 'happy']], look: 0.2, extra: (t) => <Finger t={t} /> });
export const S9 = say({ set: 'study', expr: [[0, 'oops']], look: -0.4, label: 'LEFT = LAZY', color: ORANGE, size: 72, at: 3, extra: () => <Finger t={20} /> });
export const S10 = say({ set: 'study', expr: [[0, 'smug']], look: 0.0, label: 'CHECK YOURS', color: CYAN, size: 72, at: 2 });
