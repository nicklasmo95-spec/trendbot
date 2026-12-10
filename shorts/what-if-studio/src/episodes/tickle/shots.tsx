import React from 'react';
import { Schematic, SCH, SchLabel, Arrow, camT, kf, clamp, lerp, easeOut, backOut, FONT, ShotProps } from '../../engine';
import { say, stat, words, roof, PopText, HeadProfile, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "You can't tickle yourself." Fact Short in the What If look.

const INK = '#1A1230';
const SKIN = '#F4EBDD';

/** Self-tickle arms for roof(): both forearms fold in to the ribs and wiggle. */
const tickleKeys = (from: number, to: number, speed = 4) => {
  const k: { f: number; p: any }[] = [];
  for (let f = from, i = 0; f <= to; f += speed, i++) {
    const w = i % 2 ? 18 : -10;
    k.push({ f, p: { armL: { a: 34, b: -105 + w }, armR: { a: 34, b: -105 - w } } });
  }
  return k;
};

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

/** A cartoon hand reaching in from the right edge, fingers wiggling. */
const Hand: React.FC<{ x: number; y: number; t: number; s?: number; ghost?: boolean; color?: string; rot?: number }> = ({ x, y, t, s = 1, ghost = false, color = SKIN, rot = 0 }) => {
  const st = ghost ? { fill: 'none', stroke: CYAN, strokeWidth: 5, strokeDasharray: '14 10' } : { fill: color, stroke: INK, strokeWidth: 6 };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {!ghost ? <rect x={40} y={-34} width={260} height={68} rx={20} fill="#3A6EA5" stroke={INK} strokeWidth={6} /> : null}
      <ellipse cx={0} cy={0} rx={52} ry={44} {...st} />
      {[-30, -10, 10, 30].map((dy, i) => {
        const wig = ghost ? 0 : Math.sin(t * 0.9 + i * 1.3) * 10;
        return <rect key={i} x={-112} y={dy - 9 + wig * 0.3} width={70 + wig} height={18} rx={9} {...st} />;
      })}
    </g>
  );
};

/** Laugh lines around a close-up face. */
const HaHa: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {['HA', 'HA!', 'HA'].map((s, i) => (
      <PopText key={i} x={[760, 1160, 800][i]} y={[420, 470, 640][i] + Math.sin(t * 0.8 + i) * 8} t={t - 4 - i * 4} text={s} size={64} color={YELLOW} rot={[-14, 12, -6][i]} />
    ))}
  </g>
);

// ---------- S1: Pip tickles his own ribs. Nothing. ----------
export const S1 = roof({
  x: 940, expr: [[0, 'neutral']], zoom: [1.25, 1.32], camY: 560,
  keys: tickleKeys(2, 60),
});

export const S2 = say({
  set: 'roof', expr: [[0, 'tired']], look: 0, yaw: 0.05,
  extra: (t) => <Stamp x={960} y={680} t={t - 3} text="CANCELLED" size={74} />,
});

// ---------- S3: the cerebellum lights up ----------
const Cerebellum: React.FC<{ t: number; glow: number }> = ({ t, glow }) => (
  <ellipse cx={820} cy={566} rx={62} ry={36} fill={ORANGE} fillOpacity={0.25 + 0.6 * glow} stroke={ORANGE} strokeWidth={5}
    style={{ filter: `drop-shadow(0 0 ${12 + 16 * glow * (0.7 + 0.3 * Math.sin(t / 3))}px ${ORANGE})` }} />
);
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(940, 500, kf(t, [[0, 1.0], [40, 1.08]]))}>
    <Schematic t={t} />
    <HeadProfile t={t + 10} brain={SCH.dim} brainFill={0.15}>
      <Cerebellum t={t} glow={clamp((t - 4) / 8)} />
    </HeadProfile>
    <PopText x={960} y={190} t={t - 4} text="CEREBELLUM" size={72} color={ORANGE} />
  </g>
);

// ---------- S4 / S16: a predicted hand, then the real one lands on it ----------
const Prediction: React.FC<{ t: number; land: number }> = ({ t, land }) => (
  <g>
    <Hand x={1000} y={450} t={t} ghost s={1.9} />
    <Hand x={lerp(1500, 1000, easeOut(land))} y={450} t={t} s={1.9} />
  </g>
);
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, 1.0)}>
    <Schematic t={t + 80} />
    <PopText x={960} y={220} t={t - 2} text="PREDICTED" size={80} color={CYAN} />
    <Prediction t={t} land={0} />
    <SchLabel x={960} y={640} t={t - 8} text="BEFORE IT MOVES" size={40} />
  </g>
);
export const S16: React.FC<ShotProps> = ({ t }) => {
  const land = clamp((t - 2) / 12);
  return (
    <g transform={camT(960, 500, 1.0)}>
      <Schematic t={t + 120} />
      <PopText x={960} y={220} t={t - 2} text="PREDICTED" size={80} color={CYAN} />
      <Prediction t={t} land={land} />
      <Stamp x={960} y={660} t={t - 10} text="MATCH" color={YELLOW} size={64} />
    </g>
  );
};

// ---------- S5: the feeling meter drains ----------
export const S5: React.FC<ShotProps> = ({ t }) => {
  const v = lerp(1, 0.06, easeOut(clamp((t - 4) / 30)));
  const H = 360, top = 230;
  return (
    <g transform={camT(960, 500, 1.0)}>
      <Schematic t={t + 160} />
      <SchLabel x={960} y={190} t={t} text="TICKLE FEELING" size={44} />
      <rect x={890} y={top} width={140} height={H} rx={20} fill="none" stroke={SCH.line} strokeWidth={6} />
      <rect x={902} y={top + 12 + (H - 24) * (1 - v)} width={116} height={(H - 24) * v} rx={12} fill={v > 0.3 ? ORANGE : '#FF4D5E'} style={{ filter: `drop-shadow(0 0 14px ${ORANGE})` }} />
      <Arrow x0={1120} y0={300} x1={1120} y1={600} t={t - 6} color={RED} bend={0} />
      <text x={960} y={660} textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={56} fill={SCH.line} opacity={clamp((t - 14) / 6)}>WAY DOWN</text>
    </g>
  );
};
export const S6 = words({ lines: ['ALMOST', 'ZERO'], colors: ['#F6EFE3', '#FF4D5E'], sizes: [96, 140] });

// ---------- S7 / S8: someone else's fingers ----------
export const S7 = say({
  set: 'study', expr: [[0, 'neutral'], [16, 'shock']], look: 0.4,
  extra: (t) => <g><Hand x={lerp(1420, 1150, easeOut(clamp((t - 2) / 12)))} y={690} t={t} s={1} rot={-14} /><PopText x={960} y={240} t={t - 14} text="SURPRISE!" size={92} color={YELLOW} /></g>,
});
export const S8 = say({
  set: 'roof', expr: [[0, 'happy']], look: 0, yaw: 0.05, glint: 0.4,
  extra: (t) => <g transform={`translate(${Math.sin(t * 1.6) * 6} 0)`}><HaHa t={t} /><Hand x={1160} y={690} t={t * 1.4} rot={-14} /></g>,
});

// ---------- S9 - S13: the 1999 tickle robot ----------
export const S9 = words({ top: 'IN', lines: ['1999', 'A TICKLE ROBOT'], colors: [ORANGE, '#F6EFE3'], sizes: [170, 72] });

/** The robot: your hand moves a handle (left), the robot arm moves a foam tip onto your palm (right). */
const Robot: React.FC<{ t: number; tip: number; delay?: number; touched?: number }> = ({ t, tip, delay = 0, touched = 0 }) => (
  <g>
    <rect x={850} y={430} width={220} height={150} rx={18} fill="#22324C" stroke={SCH.line} strokeWidth={5} />
    <circle cx={910} cy={485} r={14} fill={CYAN} opacity={0.6 + 0.4 * Math.sin(t / 2)} />
    <circle cx={1010} cy={485} r={14} fill={CYAN} opacity={0.6 + 0.4 * Math.sin(t / 2 + 1)} />
    <rect x={900} y={530} width={120} height={14} rx={7} fill={SCH.dim} />
    <path d={`M 1070 470 L 1140 ${400 + tip * 40} L 1180 ${470 + tip * 60}`} stroke={SCH.line} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={1180} cy={480 + tip * 60} r={18} fill={YELLOW} style={{ filter: touched ? `drop-shadow(0 0 ${18 * touched}px ${YELLOW})` : undefined }} />
    <path d="M 850 500 L 760 500" stroke={SCH.line} strokeWidth={8} strokeLinecap="round" />
    <rect x={720} y={470 + Math.sin(t / 5) * 10} width={40} height={60} rx={10} fill={ORANGE} />
    {delay > 0 ? (
      <g transform="translate(960 350)">
        <circle r={46} fill="none" stroke={YELLOW} strokeWidth={6} />
        <line x1={0} y1={0} x2={Math.sin(delay * 6.28) * 32} y2={-Math.cos(delay * 6.28) * 32} stroke={YELLOW} strokeWidth={6} strokeLinecap="round" />
      </g>
    ) : null}
  </g>
);
export const S10: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, kf(t, [[0, 1.0], [50, 1.06]]))}>
    <Schematic t={t + 200} />
    <PopText x={960} y={220} t={t - 2} text="TICKLE ROBOT" size={80} color={ORANGE} />
    <Robot t={t} tip={0.5 + 0.5 * Math.sin(t / 5)} />
    <SchLabel x={740} y={620} t={t - 8} text="YOU" size={36} color={ORANGE} />
    <SchLabel x={1170} y={620} t={t - 10} text="PALM" size={36} color={YELLOW} />
  </g>
);
export const S11: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 500, 1.04)}>
    <Schematic t={t + 240} />
    <PopText x={960} y={220} t={t - 2} text="+ TINY DELAY" size={80} color={YELLOW} />
    <Robot t={t} tip={0} delay={clamp(t / 30)} />
  </g>
);
export const S12 = stat({ top: 'WITH JUST', to: 0.2, decimals: 1, unit: 'SECONDS OF LAG', dur: 10, size: 190, color: YELLOW });
export const S13: React.FC<ShotProps> = ({ t }) => {
  const tip = easeOut(clamp((t - 2) / 8));
  return (
    <g transform={camT(1000, 500, kf(t, [[0, 1.05], [30, 1.15]]))}>
      <Schematic t={t + 280} />
      <Robot t={t} tip={tip} delay={1} touched={clamp((t - 10) / 4)} />
      <PopText x={980} y={220} t={t - 6} text="OWN TOUCH..." size={70} color={CYAN} />
    </g>
  );
};
export const S17 = say({
  set: 'study', expr: [[0, 'shock'], [6, 'happy']], look: 0, yaw: 0.05, glint: 0.5, label: 'TICKLISH!', color: YELLOW, at: 3, size: 104,
  extra: (t) => <g transform={`translate(${Math.sin(t * 1.8) * 6} 0)`}><HaHa t={t} /></g>,
});

// ---------- S14 / S15: eyes closed, still nothing (loops to S1) ----------
export const S14 = roof({
  x: 940, expr: [[0, 'neutral']], zoom: [1.3, 1.4], camY: 560, blink: () => 1,
  keys: tickleKeys(4, 70),
  extra: (t, p) => <PopText x={p.x} y={399} t={t - 4} text="EYES CLOSED" size={58} color={CYAN} />,
});
export const S15 = say({
  set: 'roof', expr: [[0, 'tired']], look: 0, yaw: 0.05, label: 'NOTHING.', color: RED, at: 2, size: 100,
});
