import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, ShotProps, LEG_LEN } from '../../engine';
import { say, stat, words, roof, PopText, Stamp, GROUND, YELLOW, ORANGE, CYAN } from '../factkit';

// DOMS: Cheung et al. 2003 (Sports Med); Schwane et al. 1983 (lactate); McHugh 2003.

const MUSCLE = '#FF8A8A';
const SQUAT = GROUND - LEG_LEN + 51;

// ---------- S1: Pip lowers himself slowly (hook on screen) ----------
const Crate: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={840} y={SQUAT + 18} width={100} height={GROUND - SQUAT - 18} rx={8} fill="#8A5A3B" stroke="#1A1230" strokeWidth={6} />
    <line x1={840} x2={940} y1={SQUAT + 50} y2={SQUAT + 50} stroke="#1A1230" strokeWidth={4} />
    <g stroke={YELLOW} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.6 + 0.4 * Math.sin(t / 4)}>
      <path d={`M 1080 ${SQUAT - 150} L 1080 ${SQUAT - 40} M 1060 ${SQUAT - 62} L 1080 ${SQUAT - 40} L 1100 ${SQUAT - 62}`} />
    </g>
  </g>
);
export const S1 = roof({
  x: 960, expr: [[0, 'worried']], zoom: [1.15, 1.2],
  keys: [
    { f: 0, p: { y: GROUND - LEG_LEN + 18, yaw: 0.6, look: 0.6, tilt: 8, legL: { a: 34, b: -44 }, legR: { a: 30, b: -40 }, armL: { a: 70, b: 0 }, armR: { a: 70, b: 0 } } },
    { f: 60, p: { y: SQUAT, yaw: 0.6, tilt: 18, legL: { a: 70, b: -90 }, legR: { a: 66, b: -86 }, armL: { a: 80, b: 0 }, armR: { a: 80, b: 0 } } },
  ],
  extra: (t) => <Crate t={t} />,
});
// ---------- S2: sore two days later ----------
export const S2 = say({ set: 'study', expr: [[0, 'tired']], look: -0.2, label: '2 DAYS LATER', color: ORANGE, size: 68, at: 3 });

// ---------- the leg and the muscle ----------
/** Side view of a seated-down movement: torso, hip, knee, ankle, foot on the floor; k 0 standing .. 1 low. The thigh muscle lengthens. */
const FLOOR = 600;
const Leg: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const r = Math.PI / 180;
  const ank = { x: 1060, y: FLOOR - 20 };
  const sa = lerp(0, 35, k) * r; // shin leans forward
  const knee = { x: ank.x + Math.sin(sa) * 150, y: ank.y - Math.cos(sa) * 150 };
  const ta = lerp(0, 95, k) * r; // thigh folds back
  const hip = { x: knee.x - Math.sin(ta) * 150, y: knee.y - Math.cos(ta) * 150 };
  const sh = { x: hip.x + lerp(0, 50, k), y: hip.y - 170 };
  const mx = (hip.x + knee.x) / 2 + Math.cos(ta) * 22, my = (hip.y + knee.y) / 2 + Math.sin(ta) * -22 + 4;
  const ang = Math.atan2(knee.y - hip.y, knee.x - hip.x) / r;
  return (
    <g opacity={clamp(t / 4)}>
      <line x1={740} x2={1200} y1={FLOOR} y2={FLOOR} stroke={SCH.dim} strokeWidth={4} />
      <rect x={830} y={FLOOR - 140} width={120} height={150} rx={8} fill="none" stroke={SCH.dim} strokeWidth={4} strokeDasharray="10 8" />
      <ellipse cx={mx} cy={my} rx={lerp(58, 82, k)} ry={24} transform={`rotate(${ang} ${mx} ${my})`} fill={MUSCLE} opacity={0.75} />
      <polyline points={`${sh.x},${sh.y} ${hip.x},${hip.y} ${knee.x},${knee.y} ${ank.x},${ank.y} ${ank.x + 60},${ank.y + 4}`} fill="none" stroke={SCH.line} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={sh.x} cy={sh.y - 50} r={40} fill="none" stroke={SCH.line} strokeWidth={8} />
      <circle cx={hip.x} cy={hip.y} r={12} fill={SCH.line} /><circle cx={knee.x} cy={knee.y} r={12} fill={SCH.line} />
      <g stroke={YELLOW} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp((t - 6) / 6)}>
        <path d="M 1170 260 L 1170 400 M 1150 378 L 1170 400 L 1190 378" />
      </g>
    </g>
  );
};
export const S3: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp(t / 60));
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 20} />
      <Leg t={t} k={k} />
      <PopText x={960} y={170} t={t - 2} text="SLOW LOWERING" size={62} color={ORANGE} />
      <SchLabel x={960} y={630} t={t - 14} text="MUSCLE LENGTHENS" size={32} color={MUSCLE} />
    </g>
  );
};

/** A bundle of muscle fibres, stretched by s (0..1); tears and patches appear by count. */
const FIBRE_Y = [330, 370, 410, 450, 490];
const Fibres: React.FC<{ t: number; s: number; tears?: number; fix?: number }> = ({ t, s, tears = 0, fix = 0 }) => {
  const w = lerp(380, 460, s);
  return (
    <g>
      {FIBRE_Y.map((y, i) => <line key={i} x1={960 - w / 2} x2={960 + w / 2} y1={y} y2={y} stroke={MUSCLE} strokeWidth={22} strokeLinecap="round" opacity={0.85} />)}
      {[[900, 370], [1020, 450], [960, 330], [1060, 410], [880, 490]].slice(0, Math.ceil(5 * tears)).map(([x, y], i) => (
        <g key={i}>
          <path d={`M ${x - 14} ${y - 14} L ${x} ${y} L ${x - 10} ${y + 4} L ${x + 8} ${y + 16}`} fill="none" stroke="#1A1230" strokeWidth={6} />
          {fix > i / 5 ? <circle cx={x - 3} cy={y + 1} r={18} fill="none" stroke={CYAN} strokeWidth={5} /> : null}
        </g>
      ))}
    </g>
  );
};
const Arrows: React.FC<{ t: number }> = ({ t }) => (
  <g stroke={YELLOW} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={clamp(t / 6)}>
    <path d="M 740 560 L 1180 560 M 760 540 L 740 560 L 760 580 M 1160 540 L 1180 560 L 1160 580" />
  </g>
);
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 60} />
    <Fibres t={t} s={0.5 + 0.5 * Math.sin(t / 8)} />
    <Arrows t={t} />
    <PopText x={960} y={190} t={t - 2} text="STRETCH + WORK" size={58} color={YELLOW} />
  </g>
);
export const S5: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [60, 1.06]]))}>
    <Schematic t={t + 100} />
    <Fibres t={t} s={1} tears={clamp((t - 4) / 20)} />
    <Stamp x={960} y={200} t={t - 2} text="TINY TEARS" size={60} />
  </g>
);
// ---------- S6 / S7: not lactic acid, it's gone within an hour ----------
export const S6 = words({ top: "IT'S NOT", lines: ['LACTIC ACID'], colors: ['#F6EFE3'], sizes: [76], cross: true });
export const S7 = stat({ top: 'LACTIC ACID GONE IN', to: 1, unit: 'HOUR', dur: 4, color: CYAN });
// ---------- S8: repair work ----------
export const S8: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 140} />
    <Fibres t={t} s={1} tears={1} fix={clamp((t - 4) / 24)} />
    <PopText x={960} y={190} t={t - 2} text="REPAIR WORK" size={72} color={CYAN} />
  </g>
);
// ---------- S9: soreness peaks 1-3 days later ----------
export const S9: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 2) / 30));
  const X = (d: number) => 760 + d * 105, Y = (v: number) => 540 - v * 240;
  const pts = Array.from({ length: 41 }).map((_, i) => { const d = i / 10; const v = Math.exp(-Math.pow((d - 2) / 1.0, 2)) * (d > 0 ? 1 : 0); return `${X(d)},${Y(v)}`; });
  const n = Math.max(2, Math.round(41 * k));
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 180} />
      <rect x={X(1)} y={Y(1.05)} width={X(3) - X(1)} height={Y(0) - Y(1.05)} fill={MUSCLE} opacity={0.15 * clamp((t - 20) / 8)} />
      <line x1={X(0)} x2={X(4)} y1={Y(0)} y2={Y(0)} stroke={SCH.line} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((d) => <SchLabel key={d} x={X(d)} y={Y(0) + 44} t={t} text={`${d}`} size={30} color={SCH.dim} />)}
      <polyline points={pts.slice(0, n).join(' ')} fill="none" stroke={MUSCLE} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <PopText x={960} y={190} t={t - 2} text="PEAK: DAY 1-3" size={62} color={MUSCLE} />
    </g>
  );
};
// ---------- S10 / S11 / S12: Pip skipped leg day ----------
export const S10 = say({ set: 'study', expr: [[0, 'oops']], look: -0.3, label: 'BACK TO LEG DAY', color: ORANGE, size: 54, at: 3 });
export const S11 = say({ set: 'study', expr: [[0, 'shock']], look: 0.2, red: 0.3, label: 'OUCH', color: '#FF4D5E', size: 110, at: 2 });
export const S12 = say({ set: 'study', expr: [[0, 'smug']], look: 0.0, label: 'TRY IT', color: CYAN, size: 100, at: 2 });
