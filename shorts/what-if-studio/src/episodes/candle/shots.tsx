import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, rnd, ShotProps } from '../../engine';
import { say, stat, words, PopText, Stamp, YELLOW, ORANGE, CYAN } from '../factkit';

// Candle visibility: Krisciunas & Carona 2015 (arXiv:1507.06270); Hecht, Shlaer & Pirenne 1942.

const FLAME = '#FFD27A';

/** A small candle with a flickering flame; x, y is the base. */
const Candle: React.FC<{ x: number; y: number; s?: number; t: number; glow?: number }> = ({ x, y, s = 1, t, glow = 1 }) => {
  const f = 1 + 0.08 * Math.sin(t / 2) + 0.05 * Math.sin(t / 1.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={-90} rx={60} ry={70} fill={FLAME} opacity={0.25 * glow} style={{ filter: 'blur(12px)' }} />
      <rect x={-22} y={-60} width={44} height={60} rx={6} fill="#F6EFE3" stroke="#1A1230" strokeWidth={4} />
      <path d={`M 0 ${-60 - 50 * f} C 16 ${-80} 14 -66 0 -62 C -14 -66 -16 -80 0 ${-60 - 50 * f} Z`} fill={FLAME} stroke="#FF8A3D" strokeWidth={3} />
    </g>
  );
};
/** An eye in profile (schematic). */
const Eye: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g opacity={clamp(t / 4)}>
    <path d={`M ${x - 60} ${y} Q ${x} ${y - 55} ${x + 60} ${y} Q ${x} ${y + 55} ${x - 60} ${y} Z`} fill="none" stroke={SCH.line} strokeWidth={5} />
    <circle cx={x + 18} cy={y} r={20} fill={SCH.line} />
  </g>
);
const Stars: React.FC<{ t: number; n?: number; dim?: number }> = ({ t, n = 14, dim = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => (
      <circle key={i} cx={720 + rnd(3, i) * 480} cy={170 + rnd(5, i) * 260} r={2 + rnd(7, i) * 4} fill="#FFFFFF" opacity={dim * (0.4 + 0.6 * Math.abs(Math.sin(t / 6 + i)))} />
    ))}
  </g>
);
const Photon: React.FC<{ t: number; x0: number; x1: number; y: number; i: number }> = ({ t, x0, x1, y, i }) => {
  const k = ((t / 24 + i * 0.27) % 1);
  return <circle cx={lerp(x0, x1, k)} cy={y + Math.sin(i * 3) * 20 * (1 - k)} r={7} fill={FLAME} style={{ filter: `drop-shadow(0 0 6px ${FLAME})` }} />;
};

// ---------- S1: Pip on the roof at night, a candle far away (hook on screen) ----------
export const S1 = say({ set: 'night', expr: [[0, 'neutral'], [14, 'shock']], look: 0.8, yaw: 0.3,
  extra: (t) => <g opacity={0.6 + 0.4 * Math.sin(t / 3)}><circle cx={1190} cy={600} r={12} fill={FLAME} /><circle cx={1190} cy={600} r={40} fill={FLAME} opacity={0.35} /><circle cx={1190} cy={600} r={80} fill={FLAME} opacity={0.12} /></g> });

// ---------- S2: 2.6 km away ----------
const Range: React.FC<{ t: number; label?: string }> = ({ t, label = '2.6 KM' }) => {
  const k = easeOut(clamp((t - 2) / 14));
  return (
    <g>
      <line x1={720} x2={1200} y1={520} y2={520} stroke={SCH.dim} strokeWidth={4} />
      <Eye x={760} y={440} t={t} />
      <Candle x={1160} y={520} s={0.6} t={t} />
      <line x1={830} x2={lerp(830, 1120, k)} y1={440} y2={460} stroke={FLAME} strokeWidth={4} strokeDasharray="12 10" />
      <SchLabel x={960} y={590} t={t - 8} text={label} size={44} color={FLAME} />
    </g>
  );
};
export const S2: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [70, 1.04]]))}>
    <Schematic t={t + 20} />
    <Range t={t} />
    <PopText x={960} y={190} t={t - 2} text="2.6 KM AWAY" size={76} color={YELLOW} />
  </g>
);

// ---------- S3: the internet says 48 ----------
export const S3 = words({ top: 'THE INTERNET SAYS', lines: ['48 KM'], colors: ['#F6EFE3'], sizes: [150], cross: true });
// ---------- S4: astronomers tested it, 2015 ----------
export const S4 = words({ lines: ['ASTRONOMERS', 'TESTED IT'], colors: ['#F6EFE3', YELLOW], sizes: [76, 90] });
export const S14 = words({ top: 'IN', lines: ['2015'], colors: [YELLOW], sizes: [190] });

// ---------- S5: candle vs the faintest stars ----------
export const S5: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 80} />
    <Stars t={t} n={12} />
    <Candle x={800} y={600} s={0.9} t={t} />
    <SchLabel x={1080} y={600} t={t - 4} text="FAINT STARS" size={34} color="#FFFFFF" />
    <PopText x={960} y={170} t={t - 2} text="CANDLE vs STARS" size={54} color={YELLOW} />
  </g>
);
// ---------- S6: the faintest star your eye can see ----------
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [60, 1.05]]))}>
    <Schematic t={t + 120} />
    <Eye x={780} y={440} t={t} />
    <circle cx={1150} cy={330} r={6} fill="#FFFFFF" opacity={0.3 + 0.3 * Math.abs(Math.sin(t / 5))} />
    <circle cx={1150} cy={330} r={30} fill="none" stroke={CYAN} strokeWidth={3} opacity={clamp((t - 6) / 6)} />
    <line x1={850} y1={430} x2={1120} y2={340} stroke={SCH.dim} strokeWidth={3} strokeDasharray="10 10" opacity={clamp((t - 2) / 6)} />
    <PopText x={960} y={170} t={t - 2} text="FAINTEST STAR" size={62} color="#F6EFE3" />
  </g>
);
// ---------- S7: the limit, 2.6 km ----------
export const S7: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 2) / 30));
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 240} />
      <Stars t={t} n={12} dim={0.8} />
      <g opacity={1 - 0.85 * k}><Candle x={lerp(800, 1100, k)} y={lerp(620, 520, k)} s={lerp(0.9, 0.25, k)} t={t} glow={1 - k} /></g>
      <PopText x={960} y={170} t={t - 2} text="DIMMER THAN STARS" size={48} color={FLAME} />
    </g>
  );
};
// ---------- S12: total darkness ----------
export const S12 = say({ set: 'night', expr: [[0, 'neutral']], look: 0.3, label: 'TOTAL DARKNESS', color: '#F6EFE3', size: 58, at: 2 });

// ---------- S8: a few light particles reach the eye ----------
export const S8: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 160} />
    <Eye x={780} y={430} t={99} />
    {[0, 1, 2, 3, 4].map((i) => <Photon key={i} t={t} x0={1180} x1={830} y={430} i={i} />)}
    <PopText x={960} y={170} t={t - 2} text="YOUR EYE" size={80} color="#F6EFE3" />
  </g>
);
// ---------- S13: a handful of photons ----------
export const S13 = words({ top: 'IT CAN REACT TO', lines: ['A HANDFUL', 'OF PHOTONS'], colors: ['#F6EFE3', FLAME], sizes: [90, 80] });

// ---------- S9: Pip lives near a city ----------
export const S9 = say({ set: 'night', expr: [[0, 'neutral'], [12, 'worried']], look: -0.2, label: 'NEVER SEEN IT', color: '#F6EFE3', size: 62, at: 8 });
// ---------- S10: city glow drowns the candle ----------
export const S10: React.FC<ShotProps> = ({ t }) => {
  const g = easeOut(clamp((t - 2) / 16));
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 200} />
      <Stars t={t} n={12} dim={1 - g} />
      <ellipse cx={960} cy={600} rx={420} ry={260} fill={ORANGE} opacity={0.35 * g} style={{ filter: 'blur(40px)' }} />
      {[740, 800, 870, 930, 1000, 1060, 1130, 1180].map((x, i) => (
        <rect key={i} x={x - 26} y={600 - 60 - rnd(9, i) * 140} width={52} height={60 + rnd(9, i) * 140} fill="#0B1220" stroke={SCH.dim} strokeWidth={3} />
      ))}
      <Candle x={1160} y={420} s={0.4} t={t} glow={1 - g} />
      <PopText x={960} y={170} t={t - 2} text="LIGHT POLLUTION" size={54} color={ORANGE} />
    </g>
  );
};
// ---------- S11: loop, a dark night ----------
export const S11 = say({ set: 'night', expr: [[0, 'smug']], look: 0.5, yaw: 0.25, glint: 0.4, glintColor: FLAME, extra: (t) => <g opacity={clamp(t / 5)}><Candle x={1150} y={660} s={1.1} t={t} /></g> });
