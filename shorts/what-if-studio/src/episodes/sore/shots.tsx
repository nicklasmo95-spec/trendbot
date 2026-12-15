import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, ShotProps, LEG_LEN } from '../../engine';
import { say, stat, words, roof, PopText, Stamp, GROUND, YELLOW, ORANGE, CYAN } from '../factkit';

// DOMS: Cheung et al. 2003 (Sports Med); Schwane et al. 1983 (lactate); McHugh 2003.

const MUSCLE = '#FF8A8A';
const SQUAT = GROUND - LEG_LEN + 51;

// ---------- S1: Pip lowers himself slowly (hook on screen) ----------
export const S1 = roof({
  x: 960, expr: [[0, 'neutral'], [20, 'worried']], zoom: [1.15, 1.2],
  keys: [
    { f: 0, p: { yaw: 0.6, look: 0.6 } },
    { f: 40, p: { y: SQUAT, yaw: 0.6, tilt: 18, legL: { a: 70, b: -90 }, legR: { a: 66, b: -86 }, armL: { a: 80, b: 0 }, armR: { a: 80, b: 0 } }, ease: easeOut },
  ],
});
// ---------- S2: sore two days later ----------
export const S2 = say({ set: 'study', expr: [[0, 'tired']], look: -0.2, label: '2 DAYS LATER', color: ORANGE, size: 68, at: 3 });

// ---------- the leg and the muscle ----------
/** Side view of a leg bending at the knee by k (0 straight .. 1 bent), with the thigh muscle lengthening. */
const Leg: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const hip = { x: 860, y: 250 };
  const a = lerp(0, 70, k) * Math.PI / 180;
  const knee = { x: hip.x + Math.sin(a) * 200, y: hip.y + Math.cos(a) * 200 };
  const b = a - lerp(0, 120, k) * Math.PI / 180;
  const foot = { x: knee.x + Math.sin(b) * 190, y: knee.y + Math.cos(b) * 190 };
  const mx = (hip.x + knee.x) / 2 + Math.cos(a) * 30, my = (hip.y + knee.y) / 2 - Math.sin(a) * 30;
  return (
    <g opacity={clamp(t / 4)}>
      <ellipse cx={mx} cy={my} rx={34} ry={lerp(90, 112, k)} transform={`rotate(${-a * 180 / Math.PI} ${mx} ${my})`} fill={MUSCLE} opacity={0.6} />
      <polyline points={`${hip.x},${hip.y} ${knee.x},${knee.y} ${foot.x},${foot.y}`} fill="none" stroke={SCH.line} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={knee.x} cy={knee.y} r={14} fill={SCH.line} />
    </g>
  );
};
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 20} />
    <Leg t={t} k={easeOut(clamp(t / 60))} />
    <PopText x={960} y={170} t={t - 2} text="SLOW LOWERING" size={62} color={ORANGE} />
  </g>
);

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
export const S10 = say({ set: 'study', expr: [[0, 'oops']], look: -0.3, label: 'SKIPPED LEG DAY', color: ORANGE, size: 54, at: 3 });
export const S11 = say({ set: 'study', expr: [[0, 'shock']], look: 0.2, red: 0.3, label: 'OUCH', color: '#FF4D5E', size: 110, at: 2 });
export const S12 = say({ set: 'study', expr: [[0, 'smug']], look: 0.0, label: 'TRY IT', color: CYAN, size: 100, at: 2 });
