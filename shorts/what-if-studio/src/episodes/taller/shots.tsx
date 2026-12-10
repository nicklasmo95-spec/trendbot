import React from 'react';
import { Hero, Pose, basePose, faceAt, Schematic, SCH, SchLabel, NightSky, Stars, Arrow, camT, kf, clamp, lerp, easeOut, ShotProps } from '../../engine';
import { PIP } from '../wiw';
import { say, stat, roof, PopText, YELLOW, ORANGE, CYAN } from '../factkit';

// "You're 1 centimeter taller every morning. Where does it go?" Fact Short in the What If look.

/** A height mark on a pole beside Pip, with a +/- label. */
const Mark: React.FC<{ x: number; y: number; t: number; text: string; color?: string }> = ({ x, y, t, text, color = YELLOW }) => (
  <g opacity={clamp(t / 6)}>
    <line x1={x - 60} x2={x + 60} y1={y} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
    <PopText x={x} y={y - 30} t={t - 2} text={text} size={64} color={color} />
  </g>
);

export const S1 = roof({
  x: 900, expr: [[0, 'happy']], sunY: 700, zoom: [1.3, 1.2], camY: 560,
  keys: [{ f: 0, p: { squash: 0.03 } }, { f: 10, p: { squash: -0.06, armL: { a: 20, b: 4 }, armR: { a: 20, b: 4 } }, ease: easeOut }],
  extra: (t, p) => <Mark x={p.x} y={p.y - 250} t={t - 4} text="+1 CM" />,
});

export const S2 = say({ set: 'roof', expr: [[0, 'worried']], look: 0.5, label: 'WHERE?', at: 2, size: 110 });

/** The spine side on: n vertebrae with a blue disc between each pair; squeeze 0..1 flattens the discs. */
const Spine: React.FC<{ squeeze: number; glow?: number }> = ({ squeeze, glow = 0 }) => {
  const n = 7;
  const bone = 50;
  const disc = lerp(26, 10, squeeze);
  const total = n * bone + (n - 1) * disc;
  const y0 = 470 - total / 2 + 20;
  return (
    <g>
      {Array.from({ length: n }).map((_, i) => {
        const y = y0 + i * (bone + disc);
        return (
          <g key={i}>
            <rect x={860} y={y} width={200} height={bone} rx={16} fill="#F2E6D6" stroke={SCH.line} strokeWidth={4} />
            <path d={`M 1060 ${y + 16} l 60 14 l -60 14 Z`} fill="#F2E6D6" stroke={SCH.line} strokeWidth={4} />
            {i < n - 1 ? <rect x={870} y={y + bone + 2} width={180} height={disc - 4} rx={(disc - 4) / 2} fill={CYAN} opacity={0.55 + 0.45 * glow} style={glow ? { filter: `drop-shadow(0 0 ${12 * glow}px ${CYAN})` } : undefined} /> : null}
          </g>
        );
      })}
    </g>
  );
};

export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, kf(t, [[0, 1.0], [60, 1.06]]))}>
    <Schematic t={t} />
    <SchLabel x={960} y={150} t={t} text="YOUR SPINE" size={44} />
    <Spine squeeze={0} glow={clamp((t - 8) / 8)} />
    <SchLabel x={960} y={205} t={t - 10} text="DISCS = WATER" size={32} color={CYAN} />
  </g>
);
export const S4 = stat({ top: 'YOUR SPINE HAS', to: 23, unit: 'DISCS', color: CYAN, dur: 12 });
export const S15: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, kf(t, [[0, 1.1], [50, 1.18]]))}>
    <Schematic t={t + 30} />
    <Spine squeeze={0} glow={1} />
    <PopText x={960} y={190} t={t - 2} text="STACKED" size={84} color={CYAN} />
  </g>
);

export const S5: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 4) / 30));
  return (
    <g transform={camT(960, 500, 1.0)}>
      <Schematic t={t + 60} />
      <PopText x={960} y={170} t={t} text="GRAVITY" size={90} color={ORANGE} />
      {[760, 1160].map((x) => <Arrow key={x} x0={x} y0={240} x1={x} y1={400} t={t - 2} color={ORANGE} />)}
      <Spine squeeze={k} />
      {Array.from({ length: 6 }).map((_, i) => {
        const d = ((t / 20 + i / 6) % 1);
        return <circle key={i} cx={i % 2 ? 1080 : 840} cy={300 + i * 70 + d * 30} r={8} fill={CYAN} opacity={k * Math.sin(d * Math.PI)} />;
      })}
    </g>
  );
};

export const S6 = roof({
  x: 900, expr: [[0, 'neutral'], [10, 'worried']], zoom: [1.2, 1.25], camY: 580,
  keys: [{ f: 0, p: { squash: 0 } }, { f: 30, p: { squash: 0.07, headTilt: -4 }, ease: easeOut }],
  extra: (t, p) => <Mark x={p.x} y={p.y - 250} t={t - 6} text="-1 CM" color={ORANGE} />,
});

export const S7 = say({ set: 'bedroom', expr: [[0, 'tired']], blink: () => 1, yaw: 0.05, look: 0, label: 'ZZZ', color: CYAN, at: 6, size: 96 });

export const S8: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, 1.0)}>
    <Schematic t={t + 120} />
    <PopText x={960} y={170} t={t} text="REFILL" size={96} color={CYAN} />
    <Spine squeeze={1 - easeOut(clamp((t - 2) / 26))} glow={clamp((t - 2) / 10)} />
  </g>
);

// ---------- S9: no gravity: Pip floats in space ----------
export const S9: React.FC<ShotProps> = ({ t, len }) => {
  const pose: Pose = {
    ...basePose, x: 960 + Math.sin(t / 30) * 30, y: 560 + Math.sin(t / 22) * 20, scale: 1.0, spin: -12 + t * 0.4, yaw: 0.2,
    armL: { a: 70, b: 20 }, armR: { a: 110, b: 30 }, legL: { a: 25, b: 30 }, legR: { a: -15, b: 20 }, ...faceAt(t, [[0, 'happy']]),
  };
  return (
    <g transform={camT(960, 520, kf(t, [[0, 1.05], [len, 1.12]]))}>
      <NightSky id="spc" horizonY={2000} />
      <Stars seed={9} x0={500} y0={0} w={920} h={1080} t={t} n={80} />
      <circle cx={1180} cy={980} r={260} fill="#2E6FB8" opacity={0.9} />
      <path d="M 1000 900 q 60 -40 120 -10 q 40 30 100 0" stroke="#5BBF6A" strokeWidth={30} fill="none" opacity={0.8} />
      <Hero look={PIP} pose={pose} shadow={0} rimId="rimL" />
      <PopText x={960} y={200} t={t - 2} text="NO GRAVITY" size={88} color={YELLOW} />
    </g>
  );
};
export const S10 = stat({ top: 'GROW UP TO', to: 3, suffix: '%', unit: 'TALLER', dur: 10 });
export const S11 = stat({ top: 'THAT CAN BE', to: 5, unit: 'CENTIMETERS', dur: 10 });
export const S12 = say({ set: 'study', expr: [[0, 'oops']], label: 'TIGHT SUIT!', at: 2, size: 92, color: ORANGE });

/** Pip measuring himself against a wall mark at sunrise. */
export const S13 = roof({
  x: 900, expr: [[0, 'smug']], sunY: 720, zoom: [1.15, 1.22], camY: 560,
  keys: [{ f: 0, p: { armR: { a: 175, b: 0 }, handR: 'open' } }],
  extra: (t, p) => (
    <g>
      <rect x={p.x + 90} y={p.y - 330} width={40} height={420} rx={8} fill="#E9C46A" stroke="#1A1230" strokeWidth={5} />
      {Array.from({ length: 10 }).map((_, i) => <line key={i} x1={p.x + 90} x2={p.x + (i % 2 ? 108 : 118)} y1={p.y - 310 + i * 40} y2={p.y - 310 + i * 40} stroke="#1A1230" strokeWidth={4} />)}
      <PopText x={p.x} y={p.y - 380} t={t - 4} text="BEFORE BREAKFAST" size={48} color={YELLOW} />
    </g>
  ),
});
export const S14 = say({ set: 'roof', expr: [[0, 'neutral'], [8, 'smug']], label: 'HEIGHT CONTEST?', at: 2, size: 58, look: 0.4 });
export const S18 = say({ set: 'roof', expr: [[0, 'happy']], label: 'WINNER', at: 1, size: 110, glint: 0.5, glintColor: YELLOW, yaw: 0.05 });
export const S16 = say({
  set: 'study', expr: [[0, 'worried']], label: 'SQUEEZED', color: CYAN, at: 2, size: 92,
  extra: (t) => <g>{Array.from({ length: 8 }).map((_, i) => { const d = ((t / 18 + i / 8) % 1); return <path key={i} d="M 0 -14 Q 10 4 0 10 Q -10 4 0 -14 Z" transform={`translate(${700 + (i % 4) * 170} ${620 + d * 260}) scale(2)`} fill={CYAN} opacity={Math.sin(d * Math.PI)} />; })}</g>,
});
export const S17 = say({ set: 'night', expr: [[0, 'happy']], label: 'IN SPACE', color: CYAN, at: 2, size: 96, look: 0.3 });
