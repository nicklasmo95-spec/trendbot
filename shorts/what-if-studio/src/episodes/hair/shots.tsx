import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, rnd, ShotProps } from '../../engine';
import { say, stat, words, PopText, Stamp, YELLOW, ORANGE, CYAN } from '../factkit';

// Hair shedding: American Academy of Dermatology (50-100 a day); Cleveland Clinic (hair growth cycle).

const HAIR = '#3A2A1E';

/** Single hairs drifting down in front of a close-up. */
const Falling: React.FC<{ t: number; n?: number }> = ({ t, n = 9 }) => (
  <g stroke={HAIR} strokeWidth={5} fill="none" strokeLinecap="round">
    {Array.from({ length: n }).map((_, i) => {
      const k = ((t / 50 + rnd(2, i)) % 1);
      const x = 700 + rnd(4, i) * 520 + Math.sin(t / 8 + i) * 20, y = lerp(120, 660, k);
      return <path key={i} d={`M ${x} ${y} q 20 20 0 40 q -20 20 0 40`} opacity={Math.sin(k * Math.PI)} transform={`rotate(${30 * Math.sin(t / 10 + i)} ${x} ${y + 40})`} />;
    })}
  </g>
);
/** A follicle in the skin, a hair of length len (px) and colour, at x. */
const Follicle: React.FC<{ x: number; len: number; c?: string; dy?: number; bulb?: string }> = ({ x, len, c = SCH.line, dy = 0, bulb = SCH.dim }) => (
  <g>
    <path d={`M ${x - 22} 520 L ${x - 14} 600 Q ${x} 625 ${x + 14} 600 L ${x + 22} 520`} fill="none" stroke={SCH.dim} strokeWidth={4} />
    <circle cx={x} cy={596} r={12} fill={bulb} />
    {len > 0 ? <line x1={x} x2={x} y1={590 - dy} y2={590 - dy - len} stroke={c} strokeWidth={7} strokeLinecap="round" /> : null}
  </g>
);
const Skin: React.FC = () => <line x1={720} x2={1200} y1={520} y2={520} stroke="#F4C9A8" strokeWidth={6} />;

// ---------- S1 / S2: hairs fall around Pip ----------
export const S1 = say({ set: 'study', expr: [[0, 'neutral'], [20, 'worried']], look: 0.4, extra: (t) => <Falling t={t} /> });
export const S2 = say({ set: 'study', expr: [[0, 'shock']], look: 0.0, label: 'BALD?', color: '#FF4D5E', size: 110, at: 4, extra: (t) => <Falling t={t + 40} /> });

// ---------- S3: 100,000 ----------
export const S3 = stat({ top: 'YOU HAVE ABOUT', to: 100000, unit: 'HAIRS', dur: 16, size: 120, color: ORANGE });

// ---------- S4: grows 2-7 years ----------
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [80, 1.05]]))}>
    <Schematic t={t + 20} />
    <Skin />
    <Follicle x={960} len={lerp(20, 330, easeOut(clamp(t / 50)))} c={ORANGE} bulb={ORANGE} />
    <PopText x={960} y={170} t={t - 2} text="GROWS 2-7 YEARS" size={54} color={ORANGE} />
  </g>
);
// ---------- S5: rests, then falls out ----------
export const S5: React.FC<ShotProps> = ({ t }) => {
  const fall = clamp((t - 22) / 18);
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 60} />
      <Skin />
      <Follicle x={960} len={0} />
      <g transform={`translate(${lerp(0, 120, fall)} ${lerp(0, -40, fall) + 30 * fall * fall}) rotate(${50 * fall} 960 400)`} opacity={1 - 0.6 * fall}>
        <line x1={960} x2={960} y1={560} y2={240} stroke={SCH.dim} strokeWidth={7} strokeLinecap="round" />
      </g>
      <PopText x={960} y={170} t={t - 2} text={t < 22 ? 'RESTS...' : 'FALLS OUT'} size={76} color={t < 22 ? CYAN : '#FF4D5E'} />
    </g>
  );
};
// ---------- S6: many hairs, each on its own clock ----------
const ROW = [740, 800, 860, 920, 980, 1040, 1100, 1160];
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 100} />
    <Skin />
    {ROW.map((x, i) => {
      const ph = (rnd(5, i) + t / 120) % 1;
      return <Follicle key={i} x={x} len={40 + 260 * ph} c={i === 3 ? CYAN : ORANGE} />;
    })}
    <PopText x={960} y={170} t={t - 2} text="DIFFERENT CLOCKS" size={52} color={YELLOW} />
  </g>
);
// ---------- S7: 1 in 10 resting ----------
export const S7 = words({ top: 'RESTING AT ANY TIME', lines: ['1 IN 10'], colors: [CYAN], sizes: [120] });
// ---------- S8: the new hair pushes the old one out ----------
export const S8: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 2) / 26));
  return (
    <g transform={camT(960, 470, kf(t, [[0, 1.0], [60, 1.06]]))}>
      <Schematic t={t + 140} />
      <Skin />
      <Follicle x={960} len={lerp(10, 90, k)} c={ORANGE} bulb={ORANGE} />
      <line x1={960} x2={960} y1={540 - 80 * k} y2={240 - 80 * k} stroke={SCH.dim} strokeWidth={7} strokeLinecap="round" opacity={1 - 0.5 * k} />
      <SchLabel x={1090} y={470} t={t - 6} text="NEW" size={34} color={ORANGE} />
      <SchLabel x={1080} y={260} t={t - 8} text="OLD" size={34} color={SCH.dim} />
      <PopText x={960} y={170} t={t - 2} text="PUSHED OUT" size={76} color="#F6EFE3" />
    </g>
  );
};

// ---------- S9 / S10: Pip and his hairbrush ----------
const Brush: React.FC<{ t: number }> = ({ t }) => (
  <g opacity={clamp(t / 5)} transform="translate(1140 520) rotate(-20)">
    <rect x={-20} y={20} width={40} height={150} rx={16} fill="#B5651D" stroke="#1A1230" strokeWidth={6} />
    <rect x={-80} y={-90} width={160} height={120} rx={50} fill="#C9773A" stroke="#1A1230" strokeWidth={6} />
    <g stroke={HAIR} strokeWidth={4} fill="none">
      <path d="M -60 -60 q 40 30 120 0" /><path d="M -50 -30 q 50 -30 100 10" /><path d="M -60 0 q 60 20 110 -20" />
    </g>
  </g>
);
export const S9 = say({ set: 'bedroom', expr: [[0, 'shock']], look: 0.6, yaw: 0.25, label: 'PANIC!', color: '#FF4D5E', size: 96, at: 4, extra: (t) => <Brush t={t} /> });
export const S10 = say({ set: 'bedroom', expr: [[0, 'smug']], look: 0.1, label: 'NOT ANYMORE', color: CYAN, size: 72, at: 2 });
