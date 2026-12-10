import React from 'react';
import { Schematic, SCH, SchLabel, Arrow, camT, kf, clamp, lerp, easeOut, backOut, FONT, ShotProps } from '../../engine';
import { say, stat, words, PopText, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "Pruney fingers are no accident." Fact Short in the What If look.

const INK = '#1A1230';
const SKIN = '#F4EBDD';
const BLOOD = '#FF4D5E';
const WATER = '#6FD3FF';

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

/** A big finger pointing up, tip at (x, y), wrinkled by w (0..1). */
const Finger: React.FC<{ x: number; y: number; w: number; s?: number; line?: boolean; t?: number }> = ({ x, y, w, s = 1, line = false, t = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-50} y={0} width={100} height={340} rx={50} fill={line ? 'none' : SKIN} stroke={line ? SCH.line : INK} strokeWidth={line ? 5 : 7} />
    <path d="M -26 40 Q 0 22 26 40" stroke={line ? SCH.dim : '#D8C9B4'} strokeWidth={5} fill="none" />
    {w > 0.02 ? [70, 100, 130, 160, 190].map((yy, i) => (
      <path key={i} d={`M -40 ${yy} q 10 ${-10 * w} 20 0 q 10 ${10 * w} 20 0 q 10 ${-10 * w} 20 0 q 10 ${10 * w} 20 0`} stroke={line ? CYAN : '#B59C83'} strokeWidth={4} fill="none" opacity={clamp(w * 1.5 - i * 0.12)} />
    )) : null}
    {!line ? <rect x={-50} y={250} width={100} height={90} fill="#3A6EA5" stroke={INK} strokeWidth={7} /> : null}
  </g>
);

// ---------- S1 / S2: Pip looks at a wrinkly fingertip ----------
export const S1 = say({
  set: 'kitchen', expr: [[0, 'neutral'], [30, 'worried']], look: 0.5, yaw: 0.2,
  extra: (t) => <g opacity={clamp(t / 6)}><Finger x={1150} y={lerp(520, 480, easeOut(clamp(t / 12)))} w={clamp((t - 14) / 30)} s={0.72} /></g>,
});
export const S2 = say({
  set: 'kitchen', expr: [[0, 'shock']], look: 0.5, yaw: 0.2,
  extra: (t) => <g><Finger x={1150} y={480} w={1} s={0.72} /><Stamp x={960} y={240} t={t - 2} text="ON PURPOSE" size={70} /></g>,
});

// ---------- S3 / S14: the myth ----------
export const S3 = words({ top: 'THE MYTH', lines: ['SKIN SOAKS', 'UP WATER'], colors: ['#F6EFE3', WATER], sizes: [86, 86], cross: true });
export const S14 = say({ set: 'study', expr: [[0, 'smug']], look: 0, yaw: 0.05, label: 'NOPE.', color: RED, at: 2, size: 110 });

// ---------- S4 / S5: nerve says shrink, the vessels shrink, the skin buckles ----------
const Section: React.FC<{ t: number; k: number; pulse?: boolean }> = ({ t, k, pulse = true }) => {
  const amp = 26 * k;
  let top = 'M 700 330';
  for (let x = 700; x < 1220; x += 40) top += ` Q ${x + 20} ${330 - amp} ${x + 40} 330`;
  const p = (t / 20) % 1;
  return (
    <g>
      <path d={`${top} L 1220 660 L 700 660 Z`} fill="#F4C9B0" fillOpacity={0.18} stroke={SCH.line} strokeWidth={5} />
      <SchLabel x={760} y={300} t={t} text="SKIN" size={30} anchor="start" />
      {[420, 500, 580].map((y, i) => (
        <line key={i} x1={720} x2={1200} y1={y} y2={y} stroke={BLOOD} strokeWidth={lerp(34, 12, k)} strokeLinecap="round" opacity={0.85} style={{ filter: `drop-shadow(0 0 10px ${BLOOD})` }} />
      ))}
      <path d="M 700 630 L 1220 630" stroke={YELLOW} strokeWidth={6} />
      {pulse ? <circle cx={lerp(700, 1220, p)} cy={630} r={14} fill={YELLOW} style={{ filter: `drop-shadow(0 0 14px ${YELLOW})` }} /> : null}
      <SchLabel x={1200} y={700} t={t - 4} text="NERVE" size={30} color={YELLOW} anchor="end" />
    </g>
  );
};
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, kf(t, [[0, 1.0], [50, 1.05]]))}>
    <Schematic t={t} />
    <g transform="translate(960 500) scale(0.85) translate(-960 -500)"><Section t={t} k={0} /></g>
    <PopText x={960} y={200} t={t - 2} text="NERVES: SHRINK!" size={60} color={YELLOW} />
  </g>
);
export const S5: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 2) / 26));
  return (
    <g transform={camT(960, 500, kf(t, [[0, 1.05], [46, 1.12]]))}>
      <Schematic t={t + 60} />
      <g transform="translate(960 500) scale(0.85) translate(-960 -500)"><Section t={t} k={k} /></g>
      <PopText x={960} y={200} t={t - 10} text="SKIN BUCKLES" size={60} color={CYAN} />
    </g>
  );
};

// ---------- S6, S7, S15: 1935, cut nerves, no wrinkles ----------
export const S6 = words({ top: 'DOCTORS NOTICED IN', lines: ['1935'], colors: [ORANGE], sizes: [190] });
const TwoFingers: React.FC<{ t: number; stamp?: boolean }> = ({ t, stamp }) => (
  <g>
    <Finger x={820} y={300} w={0} line t={t} />
    <Finger x={1100} y={300} w={1} line t={t} />
    <line x1={820} y1={560} x2={820} y2={640} stroke={YELLOW} strokeWidth={6} />
    <line x1={1100} y1={560} x2={1100} y2={640} stroke={YELLOW} strokeWidth={6} />
    <g stroke={BLOOD} strokeWidth={10} strokeLinecap="round" opacity={clamp((t - 4) / 4)}>
      <line x1={790} y1={610} x2={850} y2={670} /><line x1={850} y1={610} x2={790} y2={670} />
    </g>
    <SchLabel x={820} y={260} t={t - 2} text="CUT" size={34} color={BLOOD} />
    <SchLabel x={1100} y={260} t={t - 2} text="NORMAL" size={34} color={CYAN} />
    {stamp ? <Stamp x={820} y={450} t={t - 4} text="SMOOTH" size={50} /> : null}
  </g>
);
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, 1.0)}>
    <Schematic t={t + 100} />
    <PopText x={960} y={170} t={t - 2} text="CUT NERVES" size={74} color={BLOOD} />
    <TwoFingers t={t} />
  </g>
);
export const S15: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(900, 500, kf(t, [[0, 1.0], [40, 1.1]]))}>
    <Schematic t={t + 140} />
    <TwoFingers t={t + 20} stamp />
  </g>
);

// ---------- S8, S16, S9: like tire treads ----------
export const S8 = say({ set: 'kitchen', expr: [[0, 'neutral'], [16, 'smug']], look: 0.3, label: 'BUT WHY?', color: YELLOW, at: 2, size: 96 });
const Tire: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(960 470) rotate(${t * 3})`}>
    <circle r={230} fill="#22324C" stroke={SCH.line} strokeWidth={6} />
    <circle r={120} fill={SCH.ground} stroke={SCH.dim} strokeWidth={5} />
    {Array.from({ length: 18 }).map((_, i) => (
      <rect key={i} x={-14} y={-232} width={28} height={56} rx={6} fill={SCH.ground} stroke={SCH.line} strokeWidth={3} transform={`rotate(${i * 20})`} />
    ))}
  </g>
);
export const S16: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, 1.0)}>
    <Schematic t={t + 180} />
    <Tire t={t} />
    <PopText x={960} y={170} t={t - 2} text="TIRE TREADS" size={74} color={ORANGE} />
  </g>
);
export const S9: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, kf(t, [[0, 1.0], [46, 1.08]]))}>
    <Schematic t={t + 220} />
    <Finger x={960} y={230} w={1} s={1.2} line />
    {Array.from({ length: 10 }).map((_, i) => {
      const k = ((t / 26 + i / 10) % 1);
      const side = i % 2 ? 1 : -1;
      return <circle key={i} cx={960 + side * lerp(20, 260, k)} cy={380 + (i % 5) * 42 + k * 30} r={lerp(12, 6, k)} fill={WATER} opacity={1 - k} />;
    })}
    <PopText x={960} y={190} t={t - 2} text="WATER OUT" size={74} color={WATER} />
  </g>
);

// ---------- S10, S17, S18, S11, S19: the marble test and the retest ----------
export const S10 = words({ top: 'ONE TEST IN', lines: ['2013', 'WET MARBLES'], colors: [ORANGE, WATER], sizes: [170, 80] });
export const S17: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, 1.0)}>
    <Schematic t={t + 260} />
    <rect x={700} y={510} width={160} height={110} rx={16} fill="none" stroke={SCH.line} strokeWidth={5} />
    <rect x={1060} y={510} width={160} height={110} rx={16} fill="none" stroke={SCH.line} strokeWidth={5} />
    {Array.from({ length: 6 }).map((_, i) => {
      const k = clamp((t - i * 7) / 12);
      const x = lerp(740 + (i % 3) * 40, 1100 + (i % 3) * 40, easeOut(k));
      const y = 550 + Math.floor(i / 3) * 34 - Math.sin(k * Math.PI) * 140;
      return <circle key={i} cx={x} cy={y} r={18} fill={WATER} stroke={SCH.line} strokeWidth={3} />;
    })}
    <Finger x={lerp(780, 1140, (t % 12) / 12)} y={250} w={1} s={0.6} line />
    <PopText x={960} y={190} t={t - 2} text="WRINKLY FINGERS" size={58} color={CYAN} />
  </g>
);
export const S18 = stat({ top: 'WET MARBLES MOVED', to: 12, suffix: '%', unit: 'FASTER', dur: 12, size: 200, color: CYAN });
export const S11 = words({ top: 'BUT A', lines: ['2014', 'RETEST'], colors: [ORANGE, '#F6EFE3'], sizes: [170, 96] });
export const S19 = words({ top: 'FOUND', lines: ['NO', 'DIFFERENCE'], colors: ['#F6EFE3', RED], sizes: [110, 80] });

// ---------- S12 / S13: clever, wet mode on (loops to S1) ----------
export const S12 = say({ set: 'kitchen', expr: [[0, 'smug']], look: 0.2, label: 'CLEVER.', color: YELLOW, at: 2, size: 104 });
export const S13 = say({
  set: 'kitchen', expr: [[0, 'cool'], [10, 'happy']], look: 0.1, glint: 0.6, glintColor: WATER, label: 'WET MODE: ON', color: WATER, at: 3, size: 64,
  extra: (t) => <Finger x={1150} y={480} w={1} s={0.72} />,
});
