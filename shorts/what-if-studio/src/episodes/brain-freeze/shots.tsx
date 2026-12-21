import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, rnd, toWorld, ShotProps, Pose } from '../../engine';
import { say, stat, words, roof, PopText, HeadProfile, Stamp, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "Your brain can't feel pain, but brain freeze still hurts." Fact Short in the What If look.

const BLOOD = '#FF4D5E';

/** An ice cream cone held at a hand point. */
const IceCream: React.FC<{ x: number; y: number; s?: number; bite?: number }> = ({ x, y, s = 1, bite = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-12)`}>
    <path d="M -28 0 L 0 90 L 28 0 Z" fill="#D9A25A" stroke="#1A1230" strokeWidth={5} strokeLinejoin="round" />
    <path d="M -20 10 L 14 60 M 20 10 L -14 60" stroke="#B07A3A" strokeWidth={3} />
    <circle cx={0} cy={-18} r={34} fill="#F6D7E8" stroke="#1A1230" strokeWidth={5} />
    <circle cx={-12} cy={-52} r={24} fill="#BFEFFF" stroke="#1A1230" strokeWidth={5} />
    {bite ? <circle cx={20} cy={-56} r={16} fill="#1A1230" opacity={0} /> : null}
  </g>
);
const hand = (p: Pose) => toWorld(p, { x: 70, y: -40 });

// ---------- S1: an ice cream, a big bite, then the freeze ----------
export const S1 = roof({
  x: 920, expr: [[0, 'happy'], [14, 'oops']], zoom: [1.05, 1.1], camY: 560,
  keys: [
    { f: 0, p: { armR: { a: 120, b: 70 }, armL: { a: 12, b: -6 } } },
    { f: 14, p: { armL: { a: 150, b: 110 }, headTilt: -10 }, ease: easeOut },
  ],
  extra: (t, p) => (
    <g>
      <IceCream x={p.x + 60} y={p.y - 130} s={0.85} />
      {t > 14 ? Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <line key={i} x1={p.x + Math.cos(a) * 90} y1={p.y - 210 + Math.sin(a) * 90} x2={p.x + Math.cos(a) * 120} y2={p.y - 210 + Math.sin(a) * 120} stroke={CYAN} strokeWidth={6} strokeLinecap="round" opacity={clamp((t - 14) / 4)} />;
      }) : null}
    </g>
  ),
});
export const S2 = say({ set: 'roof', expr: [[0, 'oops']], glint: 0.5, glintColor: CYAN });

// ---------- S3: the brain itself: zero pain sensors ----------
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [36, 1.0], [42, 1.12], [79, 1.14]]))}>
    <Schematic t={t} />
    <HeadProfile dy={-60} neck={false} t={t + 10} brain="#F6A6B8" brainFill={0.25} />
    <Stamp x={960} y={420} t={t - 40} text="0" size={110} />
    <PopText x={960} y={190} t={t - 2} text="NO PAIN SENSORS" size={60} color={YELLOW} />
  </g>
);

export const S4 = say({
  set: 'kitchen', expr: [[0, 'happy']], look: 0.3, glint: 0.4, glintColor: CYAN, label: 'ICE COLD', color: CYAN, at: 4,
  extra: (t) => <IceCream x={1120} y={680 - Math.min(1, t / 20) * 40} s={1.8} />,
});

/** The artery at the front of the brain, drawn red, width w. */
const Artery: React.FC<{ w: number; flow?: number; t: number }> = ({ w, flow = 0, t }) => (
  <g>
    <path d="M 900 640 C 980 600 1060 520 1070 420 C 1078 360 1050 330 1020 320" stroke={BLOOD} strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.9} style={{ filter: `drop-shadow(0 0 ${w / 2}px ${BLOOD})` }} />
    {flow > 0 ? Array.from({ length: 10 }).map((_, i) => {
      const k = ((t / 24 + i / 10) % 1);
      const x = lerp(900, 1050, k) + Math.sin(k * 3) * 30;
      const y = lerp(640, 340, k);
      return <circle key={i} cx={x} cy={y} r={7} fill="#FFD0D6" opacity={flow * Math.sin(k * Math.PI)} />;
    }) : null}
  </g>
);
export const S5: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [34, 1.0], [40, 1.14], [73, 1.16]]))}>
    <Schematic t={t + 40} />
    <HeadProfile dy={-60} neck={false} t={20}>
      <Artery w={lerp(8, 26, easeOut(clamp((t - 6) / 20))) + (t > 36 ? 10 * Math.sin(clamp((t - 36) / 10) * Math.PI) : 0)} t={t} />
    </HeadProfile>
    <PopText x={960} y={170} t={t - 4} text="ARTERY WIDENS" size={62} color={BLOOD} />
  </g>
);
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [50, 1.06]]))}>
    <Schematic t={t + 70} />
    <HeadProfile dy={-60} neck={false} t={20}>
      <Artery w={26} flow={1} t={t} />
    </HeadProfile>
    <PopText x={960} y={170} t={t - 2} text="BLOOD FLOODS IN" size={60} color={BLOOD} />
  </g>
);
export const S7: React.FC<ShotProps> = ({ t }) => {
  const on = clamp((t - 4) / 8);
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 100} />
      <HeadProfile dy={-60} neck={false} t={20}>
        <Artery w={26} flow={0.6} t={t} />
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d={`M ${1040 + (i % 3) * 30} ${360 + i * 40} q 40 -20 70 ${10 - i * 6}`} stroke={ORANGE} strokeWidth={6} fill="none" strokeLinecap="round" opacity={on * (0.6 + 0.4 * Math.sin(t / 3 + i))} style={{ filter: `drop-shadow(0 0 10px ${SCH.glow})` }} />
        ))}
      </HeadProfile>
      <PopText x={960} y={170} t={t - 4} text="NERVES: PAIN!" size={64} color={ORANGE} />
    </g>
  );
};
export const S8 = say({
  set: 'kitchen', expr: [[0, 'oops']], label: 'FOREHEAD', color: RED, at: 2, size: 92,
  extra: (t) => <ellipse cx={960} cy={420} rx={140} ry={50} fill={BLOOD} opacity={0.25 + 0.15 * Math.sin(t / 2)} filter="url(#blur16)" />,
});

export const S9 = say({ set: 'study', expr: [[0, 'neutral'], [10, 'smug']], label: 'TESTED', at: 2, size: 100, look: 0.3 });
export const S15 = stat({ top: 'ON PURPOSE, IN', to: 13, unit: 'VOLUNTEERS', dur: 10 });
export const S10: React.FC<ShotProps> = ({ t }) => {
  const k = clamp((t - 2) / 30);
  const pts = Array.from({ length: 30 }).map((_, i) => {
    const x = 720 + i * 16.5;
    const bump = i > 10 ? Math.exp(-((i - 18) ** 2) / 18) * 220 : 0;
    return `${x},${620 - bump - rnd(4, i) * 10}`;
  });
  const shown = pts.slice(0, Math.max(2, Math.floor(k * pts.length)));
  return (
    <g transform={camT(960, 500, 1.0)}>
      <Schematic t={t + 140} />
      <line x1={710} x2={1220} y1={640} y2={640} stroke={SCH.dim} strokeWidth={4} />
      <line x1={710} x2={710} y1={300} y2={640} stroke={SCH.dim} strokeWidth={4} />
      <polyline points={shown.join(' ')} stroke={BLOOD} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <SchLabel x={960} y={210} t={t} text="BLOOD FLOW" size={44} color={BLOOD} />
      <SchLabel x={960} y={700} t={t - 6} text="ICE WATER ON THE PALATE" size={30} />
    </g>
  );
};

export const S11 = words({ lines: ['THE FIX'], colors: [YELLOW], sizes: [124] });
export const S12 = say({
  set: 'kitchen', expr: [[0, 'smug']], look: 0, yaw: 0.05, label: 'TONGUE UP', color: ORANGE, at: 2, size: 92,
  extra: (t) => (
    <g opacity={clamp((t - 6) / 6)}>
      <path d="M 1180 620 q -60 -40 -110 -40" stroke={YELLOW} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M 1070 660 l 30 -20 m -30 20 l 26 22" stroke={YELLOW} strokeWidth={10} fill="none" strokeLinecap="round" />
      <PopText x={1090} y={660} t={t - 8} text="WARM IT" size={50} color={YELLOW} />
    </g>
  ),
});

export const S13 = roof({
  x: 920, expr: [[0, 'happy']], zoom: [1.2, 1.25], camY: 560,
  keys: [{ f: 0, p: { armR: { a: 120, b: 70 }, armL: { a: 150, b: 20 } } }],
  extra: (t, p) => <g><IceCream x={hand(p).x} y={p.y - 170} s={0.9} /><PopText x={p.x} y={359} t={t - 4} text="IT WORKS" size={88} color={YELLOW} /></g>,
});
export const S14 = say({ set: 'roof', expr: [[0, 'neutral'], [14, 'shock']], look: 0.3, label: 'NOT YOUR BRAIN', color: CYAN, at: 2, size: 60 });
