import React from 'react';
import { Schematic, SCH, SchLabel, DrawOn, camT, kf, clamp, lerp, easeOut, ShotProps } from '../../engine';
import { say, stat, words, roof, PopText, YELLOW, ORANGE, CYAN, GROUND } from '../factkit';

// "Half of you will yawn before this video ends." Fact Short in the What If look.

/** A yawn on the rooftop: arms stretch up while the mouth opens. */
const yawnKeys = (at: number) => [
  { f: at, p: { armL: { a: 20, b: 10 }, armR: { a: 20, b: 10 }, headTilt: 0 } },
  { f: at + 10, p: { armL: { a: 145, b: -25 }, armR: { a: 145, b: -25 }, headTilt: -12, squash: -0.04 }, ease: easeOut },
  { f: at + 40, p: { armL: { a: 140, b: -20 }, armR: { a: 140, b: -20 }, headTilt: -10 } },
];

export const S1 = roof({ keys: yawnKeys(0), expr: [[0, 'yawn']], zoom: [1.25, 1.15], camY: 600 });

export const S2 = say({ set: 'roof', expr: [[0, 'smug']], look: 0.6, label: 'YOU NEXT', at: 3 });

export const S3 = stat({ top: 'ONE STUDY', to: 55, suffix: '%', unit: 'YAWNED', size: 200 });
export const S4 = say({ set: 'study', expr: [[0, 'neutral'], [26, 'yawn']], label: '< 5 MIN', color: ORANGE, at: 4, look: -0.4 });

// ---------- S5: the word itself ----------
export const S5: React.FC<ShotProps> = ({ t }) => {
  const stretch = 1 + 0.12 * easeOut(clamp((t - 6) / 20));
  return (
    <g transform={camT(960, 540, 1.0)}>
      <Schematic t={t + 200} />
      <SchLabel x={960} y={300} t={t} text="JUST READING" size={40} />
      <g transform={`translate(960 520) scale(${stretch} ${1 / Math.sqrt(stretch)})`}>
        <PopText x={0} y={0} t={t - 2} text="YAWN" size={150} color={YELLOW} />
      </g>
    </g>
  );
};

export const S6 = say({ set: 'study', expr: [[0, 'oops'], [5, 'yawn']], yaw: 0.05 });

// ---------- S7: a baby curled in the womb, 11 weeks ----------
export const S7: React.FC<ShotProps> = ({ t }) => {
  const yawn = t > 14 && t < 40 ? Math.sin(((t - 14) / 26) * Math.PI) : 0;
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.0], [60, 1.06]]))}>
      <Schematic t={t + 260} />
      <circle cx={960} cy={460} r={210} fill="#FF8A3D" opacity={0.08} />
      <DrawOn d="M 960 250 A 210 210 0 1 1 959 250" t={t} dur={14} color={SCH.dim} width={4} />
      {/* the baby: big head, curled body */}
      <g opacity={clamp((t - 4) / 6)}>
        <path d="M 905 470 C 860 560 960 640 1050 590 C 1100 560 1090 500 1050 480" fill="#F6E3D3" stroke={SCH.line} strokeWidth={4} />
        <circle cx={930} cy={400} r={85} fill="#F6E3D3" stroke={SCH.line} strokeWidth={4} />
        <path d="M 900 395 q 10 -6 20 0 M 945 395 q 10 -6 20 0" stroke="#3A2A2A" strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={935} cy={438} rx={8 + 8 * yawn} ry={3 + 14 * yawn} fill="#3A2A2A" />
      </g>
      <SchLabel x={960} y={170} t={t - 6} text="IN THE WOMB" size={40} />
    </g>
  );
};

export const S14 = stat({ top: 'AT AROUND', to: 11, unit: 'WEEKS', dur: 10 });
export const S8 = say({ set: 'night', expr: [[0, 'neutral'], [6, 'smug']], label: 'THEORY', at: 2, look: 0.3 });

// ---------- S15: cool air pulled in ----------
export const S15 = say({
  set: 'night', expr: [[0, 'neutral'], [4, 'yawn']], yaw: 0.05, label: 'COOL AIR', color: CYAN, at: 4,
  extra: (t) => (
    <g>
      {Array.from({ length: 7 }).map((_, i) => {
        const k = ((t / 22 + i / 7) % 1);
        const y = 540 + 90 + (i - 3) * 26;
        return <path key={i} d={`M ${lerp(1260, 1000, k)} ${y} q 20 -10 40 0 t 40 0`} stroke={CYAN} strokeWidth={6} fill="none" strokeLinecap="round" opacity={Math.sin(k * Math.PI) * (t > 4 ? 0.9 : 0)} />;
      })}
    </g>
  ),
});

// ---------- S9: the warm brain cools ----------
export const S9: React.FC<ShotProps> = ({ t }) => {
  const k = clamp((t - 4) / 30);
  const col = k < 0.5 ? '#FF6A4A' : CYAN;
  return (
    <g transform={camT(960, 520, 1.0)}>
      <Schematic t={t + 380} />
      <SchLabel x={960} y={170} t={t} text="COOLS THE BRAIN?" size={40} />
      <path d="M 790 470 C 780 370 860 300 960 300 C 1070 300 1140 370 1130 460 C 1120 540 1040 570 960 560 C 870 570 800 550 790 470 Z" fill={col} fillOpacity={0.18} stroke={col} strokeWidth={6} />
      <path d="M 880 380 q 30 30 0 60 M 960 340 q -30 40 0 80 q 30 40 0 80 M 1040 380 q -30 30 0 60" stroke={col} strokeWidth={4} fill="none" opacity={0.8} />
      <PopText x={960} y={700} t={t - 2} text={k < 0.5 ? 'WARM' : 'COOLED'} size={96} color={col} />
    </g>
  );
};

// ---------- S10: Pip yawns, and his dog catches it ----------
const Dog: React.FC<{ x: number; y: number; s: number; yawn: number }> = ({ x, y, s, yawn }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-60} rx={70} ry={42} fill="#B07A4A" stroke="#1A1230" strokeWidth={6} />
    {[-45, -20, 25, 50].map((lx) => <rect key={lx} x={lx - 9} y={-30} width={18} height={34} rx={8} fill="#B07A4A" stroke="#1A1230" strokeWidth={5} />)}
    <path d="M -70 -80 q -30 -30 -10 -50" stroke="#1A1230" strokeWidth={14} strokeLinecap="round" fill="none" />
    <path d="M -70 -80 q -30 -30 -10 -50" stroke="#B07A4A" strokeWidth={8} strokeLinecap="round" fill="none" />
    <g transform={`translate(70 -110) rotate(${-15 * yawn})`}>
      <circle cx={0} cy={0} r={44} fill="#C48A58" stroke="#1A1230" strokeWidth={6} />
      <path d="M -30 -30 q -20 30 -6 56" fill="#7A4A2A" stroke="#1A1230" strokeWidth={5} />
      <ellipse cx={34} cy={10} rx={24} ry={18} fill="#E8C49C" stroke="#1A1230" strokeWidth={5} />
      <circle cx={52} cy={2} r={7} fill="#1A1230" />
      {yawn > 0.3 ? <path d="M 4 -10 q 8 -6 16 0" stroke="#1A1230" strokeWidth={5} fill="none" strokeLinecap="round" /> : <circle cx={12} cy={-10} r={6} fill="#1A1230" />}
      <ellipse cx={30} cy={26} rx={10} ry={4 + 16 * yawn} fill="#5A1A2A" />
    </g>
  </g>
);
export const S10 = roof({
  x: 880, keys: yawnKeys(0), expr: [[0, 'yawn'], [36, 'happy']], scale: 0.95, zoom: [1.05, 1.1],
  extra: (t) => <Dog x={1010} y={GROUND} s={0.95} yawn={t > 14 ? Math.sin(clamp((t - 14) / 30) * Math.PI) : 0} />,
});

export const S11 = words({ top: 'MORE OFTEN FROM', lines: ['PEOPLE', 'THEY KNOW'], colors: ['#F6EFE3', ORANGE], sizes: [96, 86] });

export const S12 = say({ set: 'night', expr: [[0, 'tired']], label: 'x3', size: 130, color: ORANGE, at: 6 });

export const S13 = say({ set: 'roof', expr: [[0, 'smug'], [24, 'yawn']], look: 0.5, yaw: 0.05 });

