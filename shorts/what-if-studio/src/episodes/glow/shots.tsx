import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, rnd, ShotProps } from '../../engine';
import { say, stat, words, PopText, HeadProfile, Stamp, RaisedHand, Bars, YELLOW, CYAN } from '../factkit';

// "Your body glows in the dark." Kobayashi et al. 2009, PLoS ONE.

const GLOW = '#BFF7FF';

/** A soft cyan aura around Pip in a close-up. */
const Aura: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <g opacity={k}>
    <ellipse cx={960} cy={560} rx={430} ry={560} fill={GLOW} opacity={0.12 + 0.04 * Math.sin(t / 5)} style={{ filter: 'blur(40px)' }} />
    {Array.from({ length: 14 }).map((_, i) => {
      const a = rnd(2, i) * Math.PI * 2, r = 380 + ((t * 2 + i * 30) % 160);
      return <circle key={i} cx={960 + Math.cos(a) * r} cy={520 + Math.sin(a) * r * 0.9} r={5} fill={GLOW} opacity={0.7 * (1 - ((t * 2 + i * 30) % 160) / 160)} />;
    })}
  </g>
);

/** Photons drifting off a point. */
const Photons: React.FC<{ t: number; x: number; y: number; n?: number; spread?: number }> = ({ t, x, y, n = 10, spread = 160 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const a = rnd(4, i) * Math.PI * 2, k = ((t / 30 + rnd(6, i)) % 1);
      return <circle key={i} cx={x + Math.cos(a) * spread * k} cy={y + Math.sin(a) * spread * k} r={6} fill={GLOW} opacity={1 - k} style={{ filter: `drop-shadow(0 0 8px ${GLOW})` }} />;
    })}
  </g>
);

// ---------- S1: Pip glowing faintly in the dark ----------
export const S1 = say({ set: 'night', expr: [[0, 'neutral'], [16, 'shock']], look: 0.2, glint: 0.4, glintColor: GLOW, extra: (t) => <Aura t={t} k={0.6 + 0.4 * clamp(t / 10)} /> });

// ---------- S2: 1,000x too faint ----------
export const S2 = stat({ top: 'YOUR GLOW IS', to: 1000, suffix: 'x', unit: 'TOO FAINT', dur: 5, color: GLOW, size: 130 });

// ---------- S3: 2009, Japan ----------
export const S3 = words({ top: 'SCIENTISTS IN JAPAN', lines: ['2009'], colors: [YELLOW], sizes: [190] });

// ---------- S4: a camera films a figure in total darkness ----------
const Figure: React.FC<{ x: number; glow: number; t: number }> = ({ x, glow, t }) => (
  <g>
    <ellipse cx={x} cy={420} rx={110} ry={200} fill={GLOW} opacity={0.18 * glow} style={{ filter: 'blur(18px)' }} />
    <circle cx={x} cy={300} r={52} fill="none" stroke={glow > 0.5 ? GLOW : SCH.dim} strokeWidth={5} />
    <rect x={x - 60} y={365} width={120} height={200} rx={44} fill="none" stroke={glow > 0.5 ? GLOW : SCH.dim} strokeWidth={5} />
    {glow > 0.3 ? <Photons t={t} x={x} y={330} n={8} spread={120} /> : null}
  </g>
);
export const S4: React.FC<ShotProps> = ({ t }) => {
  const rec = Math.floor(t / 8) % 2;
  return (
    <g transform={camT(960, 470, kf(t, [[0, 1.0], [40, 1.04]]))}>
      <Schematic t={t + 40} />
      <rect x={660} y={150} width={600} height={480} fill="#05030c" opacity={0.6} />
      <Figure x={1080} glow={clamp((t - 4) / 10)} t={t} />
      <g transform="translate(760 420)">
        <rect x={-70} y={-45} width={120} height={90} rx={12} fill="none" stroke={SCH.line} strokeWidth={5} />
        <circle cx={70} cy={0} r={30} fill="none" stroke={SCH.line} strokeWidth={5} />
        <circle cx={-48} cy={-28} r={9} fill="#FF4D5E" opacity={rec ? 1 : 0.2} />
      </g>
      <SchLabel x={960} y={200} t={t - 2} text="TOTAL DARKNESS" size={40} color={GLOW} />
    </g>
  );
};

// ---------- S5: the face glows most ----------
export const S5: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 80} />
    <ellipse cx={980} cy={400} rx={200} ry={180} fill={GLOW} opacity={0.15 + 0.15 * clamp((t - 2) / 10)} style={{ filter: 'blur(24px)' }} />
    <HeadProfile t={99} dy={-60} neck={false} />
    <Photons t={t} x={1020} y={380} n={14} spread={200} />
    <PopText x={960} y={170} t={t - 2} text="FACES GLOW MOST" size={54} color={GLOW} />
  </g>
);

// ---------- S6 / S7: a cell gives off light while burning energy ----------
const Cell: React.FC<{ t: number; fire?: number }> = ({ t, fire = 0 }) => (
  <g>
    <circle cx={960} cy={420} r={190} fill={GLOW} fillOpacity={0.06} stroke={SCH.line} strokeWidth={6} />
    <circle cx={930} cy={400} r={54} fill="none" stroke={SCH.dim} strokeWidth={5} />
    {[[1040, 330], [880, 510], [1060, 490]].map(([x, y], i) => (
      <ellipse key={i} cx={x} cy={y} rx={42} ry={20} fill="none" stroke={YELLOW} strokeWidth={5} transform={`rotate(${i * 50} ${x} ${y})`} opacity={0.6 + 0.4 * fire} />
    ))}
    <Photons t={t} x={960} y={420} n={16} spread={260} />
  </g>
);
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [40, 1.05]]))}>
    <Schematic t={t + 120} />
    <Cell t={t} />
    <PopText x={960} y={170} t={t - 2} text="YOUR CELLS" size={80} color={GLOW} />
  </g>
);
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.05)}>
    <Schematic t={t + 160} />
    <Cell t={t + 30} fire={1} />
    <Stamp x={960} y={190} t={t - 2} text="SIDE EFFECT" size={60} color={YELLOW} />
  </g>
);

// ---------- S8: brightest around 4 p.m. ----------
export const S8 = stat({ top: 'BRIGHTEST AROUND', to: 4, unit: 'P.M.', dur: 8, color: YELLOW });

// ---------- S9 / S10: Pip stares at his hand in the dark. Nothing. ----------
export const S9 = say({ set: 'night', expr: [[0, 'neutral']], look: 0.7, yaw: 0.25, extra: (t) => <RaisedHand t={t} glow={0.15} /> });
export const S10 = say({ set: 'night', expr: [[0, 'worried']], look: 0.1, label: 'NOTHING.', color: '#F6EFE3', at: 1, size: 100, extra: () => <RaisedHand t={20} /> });

// ---------- S11: what the eye needs vs your glow ----------
export const S11: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 200} />
    <Bars t={t} a={1} b={1000} la="YOURS" lb="NEEDED" ca={GLOW} cb={YELLOW} y={560} h={320} />
    <PopText x={960} y={170} t={t - 6} text="1,000x" size={96} color={YELLOW} />
  </g>
);

// ---------- S12: loop ----------
export const S12 = say({ set: 'night', expr: [[0, 'smug']], look: 0.3, glint: 0.6, glintColor: GLOW, extra: (t) => <Aura t={t + 30} /> });

// ---------- S13: the super-sensitive camera ----------
export const S13: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [50, 1.03]]))}>
    <Schematic t={t + 60} />
    <g transform="translate(940 420) scale(0.75)">
      <rect x={-200} y={-120} width={330} height={240} rx={24} fill="none" stroke={SCH.line} strokeWidth={6} />
      <circle cx={210} cy={0} r={100} fill="none" stroke={SCH.line} strokeWidth={6} />
      <circle cx={210} cy={0} r={60} fill={GLOW} opacity={0.2 + 0.15 * Math.sin(t / 3)} />
      <circle cx={-160} cy={-80} r={14} fill="#FF4D5E" opacity={Math.floor(t / 8) % 2 ? 1 : 0.2} />
    </g>
    <PopText x={960} y={180} t={t - 2} text="SUPER-SENSITIVE" size={50} color={GLOW} />
  </g>
);
