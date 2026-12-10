import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, rnd, ShotProps } from '../../engine';
import { say, words, roof, PopText, YELLOW, ORANGE, CYAN } from '../factkit';

// "Goosebumps are your body trying to puff up fur you lost." Fact Short in the What If look.

/** Little hairs bristling round Pip's outline (the shiver). */
const Bristle: React.FC<{ x: number; y: number; t: number; k: number; r?: number }> = ({ x, y, t, k, r = 190 }) => (
  <g opacity={k}>
    {Array.from({ length: 26 }).map((_, i) => {
      const a = (i / 26) * Math.PI * 2;
      const rr = r * (0.8 + 0.4 * rnd(3, i));
      const cx = x + Math.cos(a) * rr * 0.6;
      const cy = y + Math.sin(a) * rr;
      const len = 14 + 10 * k + Math.sin(t * 0.9 + i) * 3;
      return <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * len} y2={cy + Math.sin(a) * len} stroke={CYAN} strokeWidth={4} strokeLinecap="round" />;
    })}
  </g>
);

const shiver = (t: number) => Math.sin(t * 2.6) * 3;

export const S1 = roof({
  expr: [[0, 'worried']], red: 0, sunY: 640, zoom: [1.3, 1.22], camY: 600,
  keys: [{ f: 0, p: { armL: { a: 35, b: 110 }, armR: { a: 35, b: 110 }, headTilt: -4 } }],
  extra: (t, p) => (
    <g transform={`translate(${shiver(t)} 0)`}>
      <Bristle x={p.x} y={p.y - 120} t={t} k={clamp(t / 10)} r={170} />
    </g>
  ),
});

export const S2 = say({ set: 'roof', expr: [[0, 'shock']], label: 'PUFF!', at: 2, size: 110 });

/** Skin cross-section: surface, a hair in its follicle and the little muscle at its root. k = 0 relaxed, 1 contracted. */
const Skin: React.FC<{ t: number; k: number; glow: number; stem?: number }> = ({ k, glow, stem = 0 }) => {
  const Y = 400;
  const ex = { x: 960, y: Y - 40 * k }; // where the hair leaves the skin (the bump rises with it)
  const root = { x: lerp(800, 900, k), y: 690 };
  const out = lerp(12, 72, k) * (Math.PI / 180); // the outside hair's angle above the surface
  const tip = { x: ex.x + Math.cos(out) * 230, y: ex.y - Math.sin(out) * 230 };
  const mid = { x: lerp(root.x, ex.x, 0.35), y: lerp(root.y, ex.y, 0.35) };
  const anchor = { x: 1170, y: Y + 40 };
  const surf = `M 600 ${Y} L ${ex.x - 170} ${Y} Q ${ex.x} ${Y - 80 * k} ${ex.x + 170} ${Y} L 1320 ${Y}`;
  return (
    <g>
      <path d={`${surf} L 1320 780 L 600 780 Z`} fill="#F2C29B" opacity={0.18} />
      <path d={surf} stroke={SCH.line} strokeWidth={7} fill="none" />
      <path d={`M ${root.x - 24} ${root.y + 6} L ${ex.x - 22} ${ex.y + 4} M ${root.x + 24} ${root.y - 6} L ${ex.x + 22} ${ex.y + 4}`} stroke={SCH.dim} strokeWidth={5} fill="none" />
      <ellipse cx={root.x} cy={root.y} rx={38} ry={28} fill={stem ? '#5BE08A' : SCH.dim} opacity={stem ? 0.4 + 0.6 * stem : 0.45} style={stem ? { filter: 'drop-shadow(0 0 18px #5BE08A)' } : undefined} />
      <polyline points={`${root.x},${root.y} ${ex.x},${ex.y} ${tip.x},${tip.y}`} stroke="#1A1230" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <polyline points={`${root.x},${root.y} ${ex.x},${ex.y} ${tip.x},${tip.y}`} stroke="#8A5A3A" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M ${mid.x} ${mid.y} Q ${(mid.x + anchor.x) / 2} ${(mid.y + anchor.y) / 2 + 60 * (1 - k)} ${anchor.x} ${anchor.y}`} stroke={ORANGE} strokeWidth={22 + 10 * k} strokeLinecap="round" fill="none" opacity={0.3 + 0.7 * glow} style={glow ? { filter: `drop-shadow(0 0 ${16 * glow}px ${SCH.glow})` } : undefined} />
    </g>
  );
};

export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 520, kf(t, [[0, 1.0], [60, 1.05]]))}>
    <Schematic t={t} />
    <SchLabel x={960} y={200} t={t} text="YOUR SKIN" size={44} />
    <Skin t={t} k={0} glow={0} />
    <SchLabel x={1210} y={330} t={t - 8} text="HAIR" size={36} color={SCH.line} />
  </g>
);
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(1000, 560, kf(t, [[0, 1.15], [50, 1.3]]))}>
    <Schematic t={t + 40} />
    <Skin t={t} k={0} glow={clamp((t - 2) / 6)} />
    <PopText x={1000} y={330} t={t - 4} text="TINY MUSCLE" size={64} color={ORANGE} />
  </g>
);

export const S5 = say({ set: 'night', expr: [[0, 'worried'], [12, 'shock']], label: 'COLD OR SCARED', size: 62, color: CYAN, at: 2 });

export const S6: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 4) / 14));
  return (
    <g transform={camT(960, 520, 1.0)}>
      <Schematic t={t + 80} />
      <Skin t={t} k={k} glow={1} />
      <PopText x={960} y={720} t={t - 12} text="HAIR UP!" size={88} color={YELLOW} />
    </g>
  );
};

/** A round furry animal that puffs up: spiky outline, two eyes. */
const Fluff: React.FC<{ x: number; y: number; r: number; puff: number; t: number }> = ({ x, y, r, puff, t }) => {
  const n = 40;
  const pts = Array.from({ length: n }).map((_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + puff * 0.35) + (i % 2 ? 10 + 26 * puff : 0) + Math.sin(t * 0.8 + i) * 2;
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  });
  return (
    <g>
      <polygon points={pts.join(' ')} fill="#B98A62" stroke="#1A1230" strokeWidth={6} strokeLinejoin="round" />
      <circle cx={x - 30} cy={y - 20} r={12} fill="#1A1230" />
      <circle cx={x + 30} cy={y - 20} r={12} fill="#1A1230" />
      <ellipse cx={x} cy={y + 14} rx={10} ry={7} fill="#1A1230" />
    </g>
  );
};
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 520, 1.0)}>
    <Schematic t={t + 120} />
    <SchLabel x={960} y={200} t={t} text="FURRY ANIMAL" size={44} />
    <Fluff x={960} y={500} r={130} puff={easeOut(clamp((t - 10) / 16))} t={t} />
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={i} d={`M ${790 + i * 70} 700 q 10 -20 0 -40`} stroke="#FFB15A" strokeWidth={5} fill="none" opacity={clamp((t - 14) / 8) * 0.7} />
    ))}
    <SchLabel x={960} y={760} t={t - 16} text="WARM AIR TRAPPED" size={34} color={SCH.live} />
  </g>
);
export const S8: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 520, kf(t, [[0, 1.0], [30, 0.92]]))}>
    <Schematic t={t + 160} />
    <Fluff x={960} y={500} r={130} puff={1 + 0.3 * easeOut(clamp(t / 10))} t={t} />
    <PopText x={960} y={210} t={t - 2} text="BIGGER" size={110} color={YELLOW} />
  </g>
);

export const S9 = say({
  set: 'study', expr: [[0, 'oops']], label: 'JUST BUMPS', at: 4, size: 88, look: -0.3,
  extra: (t) => (
    <g opacity={clamp((t - 2) / 6)}>
      {Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={760 + rnd(5, i) * 400} cy={820 + rnd(6, i) * 200} r={7} fill="#F6EFE3" opacity={0.6} />)}
    </g>
  ),
});

export const S10 = words({ top: 'BUT IN 2020', lines: ['HARVARD', 'FOUND MORE'], colors: ['#F6EFE3', ORANGE], sizes: [104, 76] });
export const S14 = say({ set: 'study', expr: [[0, 'neutral'], [8, 'shock']], label: 'SAME SYSTEM', size: 80, at: 2, look: 0.3 });

export const S11: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 540, 1.0)}>
    <Schematic t={t + 200} />
    <Skin t={t} k={1} glow={1} stem={clamp((t - 6) / 10)} />
    <PopText x={960} y={660} t={t - 8} text="STEM CELLS" size={80} color="#5BE08A" />
    <SchLabel x={960} y={735} t={t - 14} text="WAKE UP (IN MICE)" size={32} />
  </g>
);

/** Headphones and music notes. */
const Notes: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g>
    {Array.from({ length: 5 }).map((_, i) => {
      const k = ((t / 40 + i / 5) % 1);
      const nx = x + Math.sin(k * 6 + i) * 60 + (i - 2) * 40;
      const ny = y - k * 260;
      return (
        <g key={i} transform={`translate(${nx} ${ny})`} opacity={Math.sin(k * Math.PI)}>
          <ellipse cx={0} cy={0} rx={14} ry={10} fill={YELLOW} transform="rotate(-20)" />
          <line x1={12} y1={-4} x2={12} y2={-50} stroke={YELLOW} strokeWidth={5} />
        </g>
      );
    })}
  </g>
);
export const S12 = roof({
  expr: [[0, 'happy']], zoom: [1.2, 1.28], camY: 580,
  keys: [{ f: 0, p: { headTilt: -6, armL: { a: 20, b: 6 }, armR: { a: 20, b: 6 } } }, { f: 20, p: { headTilt: 6 } }, { f: 40, p: { headTilt: -6 } }],
  extra: (t, p) => (
    <g>
      <path d={`M ${p.x - 70} ${p.y - 190} A 72 72 0 0 1 ${p.x + 70} ${p.y - 190}`} stroke="#2A2340" strokeWidth={14} fill="none" />
      <rect x={p.x - 84} y={p.y - 200} width={26} height={46} rx={10} fill={ORANGE} />
      <rect x={p.x + 58} y={p.y - 200} width={26} height={46} rx={10} fill={ORANGE} />
      <Notes x={p.x + 40} y={p.y - 260} t={t} />
    </g>
  ),
});

export const S13 = say({
  set: 'roof', expr: [[0, 'happy']], label: 'CHORUS!', at: 4, glint: 0.6, glintColor: YELLOW,
  extra: (t) => <Notes x={1160} y={420} t={t} />,
});
export const S15 = roof({
  expr: [[0, 'happy']], zoom: [1.15, 1.25], camY: 560, glint: 0.7, glintColor: YELLOW,
  keys: [{ f: 0, p: { armL: { a: 30, b: 10 }, armR: { a: 30, b: 10 } } }, { f: 8, p: { armL: { a: 150, b: 20 }, armR: { a: 150, b: 20 }, squash: -0.05 }, ease: easeOut }],
  extra: (t, p) => <Notes x={p.x} y={p.y - 300} t={t} />,
});
