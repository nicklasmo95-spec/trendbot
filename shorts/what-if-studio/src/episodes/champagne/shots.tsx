import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, rnd, ShotProps } from '../../engine';
import { say, stat, words, PopText, Stamp, Bars, YELLOW, ORANGE, CYAN } from '../factkit';

// Ridout, Gould, Nunes, Hindmarch 2003, Alcohol & Alcoholism 38(4): 381-385.

const GOLD = '#FFD98A';

/** A champagne flute; x, y is the base; fizz 0..1. */
const Flute: React.FC<{ x: number; y: number; t: number; s?: number; fizz?: number }> = ({ x, y, t, s = 1, fizz = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -50 -330 L 50 -330 L 40 -160 Q 0 -120 -40 -160 Z" fill={GOLD} fillOpacity={0.85} stroke="#F6EFE3" strokeWidth={6} strokeLinejoin="round" />
    <line x1={0} x2={0} y1={-130} y2={-10} stroke="#F6EFE3" strokeWidth={6} />
    <ellipse cx={0} cy={-6} rx={50} ry={10} fill="none" stroke="#F6EFE3" strokeWidth={6} />
    {fizz > 0 ? Array.from({ length: 8 }).map((_, i) => {
      const k = ((t / 20 + rnd(3, i)) % 1);
      return <circle key={i} cx={-30 + rnd(5, i) * 60} cy={lerp(-170, -320, k)} r={4 + 3 * k} fill="#FFFFFF" opacity={fizz * (1 - k)} />;
    }) : null}
  </g>
);
const HandFlute: React.FC<{ t: number }> = ({ t }) => <g opacity={clamp(t / 5)}><Flute x={1150} y={690} t={t} s={0.85} /></g>;

// ---------- S1: Pip raises a glass (hook on screen) ----------
export const S1 = say({ set: 'kitchen', expr: [[0, 'happy']], look: 0.5, yaw: 0.25, extra: (t) => <HandFlute t={t} /> });
// ---------- S2 / S3: fizzy vs flat, bubbles won ----------
const Pair: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Flute x={840} y={620} t={t} fizz={1} />
    <Flute x={1080} y={620} t={t} fizz={0} />
    <SchLabel x={840} y={260} t={t - 2} text="FIZZY" size={36} color={YELLOW} />
    <SchLabel x={1080} y={260} t={t - 4} text="FLAT" size={36} color={SCH.dim} />
  </g>
);
export const S2: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 20} />
    <Pair t={t} />
    <PopText x={960} y={180} t={t - 2} text="FIZZY vs FLAT" size={62} color="#F6EFE3" />
  </g>
);
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 60} />
    <Pair t={t + 30} />
    <Stamp x={900} y={420} t={t - 2} text="BUBBLES WON" size={56} color={YELLOW} />
  </g>
);
// ---------- S4: 2003, England ----------
export const S4 = words({ top: 'SCIENTISTS IN ENGLAND', lines: ['2003'], colors: [YELLOW], sizes: [190] });
// ---------- S5: the same 12 people, both drinks, different days ----------
const Person: React.FC<{ x: number; y: number; c: string; o: number }> = ({ x, y, c, o }) => (
  <g opacity={o}><circle cx={x} cy={y} r={16} fill="none" stroke={c} strokeWidth={4} /><path d={`M ${x - 22} ${y + 54} Q ${x} ${y + 14} ${x + 22} ${y + 54}`} fill="none" stroke={c} strokeWidth={4} /></g>
);
export const S5: React.FC<ShotProps> = ({ t }) => {
  const day2 = false;
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 100} />
      {Array.from({ length: 12 }).map((_, i) => (
        <Person key={i} x={780 + (i % 6) * 72} y={320 + Math.floor(i / 6) * 110} c={day2 ? SCH.dim : YELLOW} o={clamp((t - i) / 4)} />
      ))}
      <SchLabel x={960} y={580} t={t - 8} text={day2 ? 'DAY 2: FLAT' : 'DAY 1: FIZZY'} size={40} color={day2 ? SCH.line : YELLOW} />
      <PopText x={960} y={180} t={t - 2} text="SAME 12 PEOPLE" size={58} color="#F6EFE3" />
    </g>
  );
};
// ---------- S14: on different days ----------
export const S14: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.06], [40, 1.0]]))}>
    <Schematic t={t + 120} />
    <Flute x={840} y={620} t={t} fizz={1} />
    <Flute x={1080} y={620} t={t} fizz={0} />
    <SchLabel x={840} y={260} t={t - 1} text="DAY 1" size={40} color={YELLOW} />
    <SchLabel x={1080} y={260} t={t - 6} text="DAY 2" size={40} color={SCH.line} />
    <PopText x={960} y={170} t={t - 2} text="DIFFERENT DAYS" size={60} color="#F6EFE3" />
  </g>
);
// ---------- S6: five minutes later ----------
export const S6 = stat({ to: 5, unit: 'MINUTES LATER', dur: 6, color: YELLOW });
// ---------- S11: blood alcohol about a third higher (0.54 vs 0.39 mg/ml) ----------
export const S11: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [20, 1.0], [40, 1.08]]))}>
    <Schematic t={t + 140} />
    <Bars t={t} a={0.39} b={0.54} la="FLAT" lb="FIZZY" ca={SCH.dim} cb={YELLOW} y={560} h={250} at={4} />
    <PopText x={1055} y={290} t={t - 22} text="+1/3" size={66} color={YELLOW} />
    <PopText x={960} y={170} t={t - 1} text="BLOOD ALCOHOL" size={60} color="#F6EFE3" />
  </g>
);
// ---------- S7: reactions got slower ----------
export const S7 = say({ set: 'kitchen', expr: [[0, 'dizzy']], look: -0.2, label: 'SLOWER', color: '#FF4D5E', size: 100, at: 4 });
// ---------- S8: gas pushes the drink out of the stomach ----------
const Stomach: React.FC<{ t: number; open: number }> = ({ t, open }) => (
  <g>
    <path d="M 860 220 C 860 300 760 330 760 430 C 760 560 960 600 1060 520 C 1110 480 1120 430 1110 400" fill={GOLD} fillOpacity={0.12} stroke={SCH.line} strokeWidth={6} />
    <path d="M 1110 400 C 1140 380 1180 400 1190 440" fill="none" stroke={SCH.line} strokeWidth={6} />
    <line x1={1100} y1={385} x2={1100 + 30 * open} y2={420 + 10 * open} stroke={ORANGE} strokeWidth={8} strokeLinecap="round" />
    {Array.from({ length: 10 }).map((_, i) => {
      const k = ((t / 30 + rnd(2, i)) % 1);
      return <circle key={i} cx={820 + rnd(4, i) * 220 + 80 * k * open} cy={500 - k * 80} r={6 + 4 * k} fill="#FFFFFF" opacity={0.7 * (1 - k)} />;
    })}
    {open > 0.3 ? [0, 1, 2].map((i) => {
      const k = ((t / 14 + i / 3) % 1);
      return <circle key={i} cx={lerp(1110, 1190, k)} cy={lerp(410, 460, k)} r={9} fill={GOLD} />;
    }) : null}
  </g>
);
export const S8: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [70, 1.04]]))}>
    <Schematic t={t + 180} />
    <Stomach t={t} open={easeOut(clamp((t - 8) / 14))} />
    <SchLabel x={880} y={600} t={t - 4} text="STOMACH" size={34} color={SCH.line} />
    <PopText x={960} y={170} t={t - 2} text="FASTER EXIT" size={72} color={YELLOW} />
  </g>
);
// ---------- S9: the gut absorbs it much faster ----------
export const S9: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 220} />
    <path d="M 740 300 C 820 240 860 380 940 320 C 1020 260 1060 400 1180 330" fill="none" stroke={SCH.line} strokeWidth={30} strokeLinecap="round" opacity={0.35} />
    <path d="M 740 300 C 820 240 860 380 940 320 C 1020 260 1060 400 1180 330" fill="none" stroke={SCH.line} strokeWidth={5} />
    <line x1={740} x2={1180} y1={520} y2={520} stroke="#FF4D5E" strokeWidth={18} strokeLinecap="round" opacity={0.7} />
    {Array.from({ length: 8 }).map((_, i) => {
      const k = ((t / 16 + i / 8) % 1);
      const x = 780 + i * 52;
      return <circle key={i} cx={x} cy={lerp(330, 520, k)} r={8} fill={GOLD} opacity={Math.sin(k * Math.PI)} />;
    })}
    <SchLabel x={960} y={590} t={t - 4} text="BLOOD" size={34} color="#FF8A8A" />
    <PopText x={960} y={170} t={t - 2} text="GUT ABSORBS FAST" size={52} color={GOLD} />
  </g>
);
// ---------- S10: loop, sipping slowly ----------
export const S10 = say({ set: 'kitchen', expr: [[0, 'happy']], look: 0.5, yaw: 0.25, label: "NEW YEAR'S", color: GOLD, size: 76, at: 3, extra: (t) => <HandFlute t={t} /> });
export const S13 = say({ set: 'kitchen', expr: [[0, 'smug']], look: 0.2, yaw: 0.2, sc: 3.8, label: 'SIP SLOWLY', color: GOLD, size: 76, at: 2, extra: (t) => <HandFlute t={20 + t} /> });
// ---------- S12: much faster ----------
export const S12 = words({ lines: ['MUCH', 'FASTER'], colors: ['#F6EFE3', GOLD], sizes: [120, 130] });
