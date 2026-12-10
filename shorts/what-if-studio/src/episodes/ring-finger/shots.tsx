import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, backOut, FONT, ShotProps } from '../../engine';
import { say, PopText, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "Body Test #1: your ring finger can't do this." Fact Short in the What If look.

const GREEN = '#7CF29A';
const INK = '#1A1230';
const SKIN = '#F4EBDD';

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

// ---------- the test: a hand flat on a table, seen from the front ----------
type F = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';
const FX: Record<F, number> = { thumb: 735, index: 830, middle: 925, ring: 1020, pinky: 1110 };
const FW: Record<F, number> = { thumb: 66, index: 70, middle: 74, ring: 70, pinky: 58 };
const TABLE = 640;

const TableHand: React.FC<{ t: number; fold: number; lift?: Partial<Record<F, number>>; strain?: number; ticks?: F[]; tickT?: number }> = ({ t, fold, lift = {}, strain = 0, ticks = [], tickT = 0 }) => (
  <g transform="translate(0 -80)">
    <line x1={660} x2={1260} y1={TABLE} y2={TABLE} stroke={SCH.dim} strokeWidth={6} />
    <rect x={660} y={TABLE} width={600} height={60} fill={SCH.grid} opacity={0.6} />
    <rect x={770} y={300} width={390} height={150} rx={50} fill={SCH.ground} stroke={SCH.line} strokeWidth={5} />
    {(Object.keys(FX) as F[]).map((f) => {
      const top = f === 'thumb' ? 420 : 430;
      const l = (lift[f] ?? 0) * 70;
      const wig = f === 'ring' ? strain * Math.abs(Math.sin(t * 1.3)) * 7 : 0;
      const isMid = f === 'middle';
      const bottom = isMid ? lerp(TABLE, 560, fold) : TABLE - l - wig;
      const hot = f === 'ring' && strain > 0;
      return (
        <g key={f}>
          <rect x={FX[f] - FW[f] / 2} y={top} width={FW[f]} height={bottom - top} rx={FW[f] / 2}
            fill={hot ? 'rgba(255,77,94,0.22)' : SCH.ground} stroke={hot ? '#FF4D5E' : isMid && fold > 0.5 ? SCH.dim : SCH.line} strokeWidth={5} />
          {isMid && fold > 0.05 ? <ellipse cx={FX[f]} cy={lerp(TABLE, 612, fold)} rx={40} ry={28 * fold} fill={SCH.ground} stroke={SCH.dim} strokeWidth={5} strokeDasharray="10 8" /> : null}
          {l > 4 ? <path d={`M ${FX[f]} ${TABLE - 6} L ${FX[f]} ${TABLE - l + 10}`} stroke={GREEN} strokeWidth={5} strokeDasharray="6 6" /> : null}
        </g>
      );
    })}
    {ticks.map((f, i) => (
      <g key={f} opacity={clamp((tickT - i * 6) / 3)} transform={`translate(${FX[f]} ${TABLE + 40})`}>
        <path d="M -16 0 L -4 12 L 18 -14" stroke={GREEN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ))}
  </g>
);

// ---------- S1 / S2: Pip and his hand ----------
const PipHand: React.FC<{ t: number; ring?: number }> = ({ t, ring = 0 }) => (
  <g opacity={clamp(t / 5)} transform={`translate(1140 ${lerp(600, 560, easeOut(clamp(t / 10)))})`}>
    <rect x={-70} y={0} width={140} height={110} rx={40} fill={SKIN} stroke={INK} strokeWidth={6} />
    {[-52, -18, 18, 52].map((x, i) => (
      <rect key={i} x={x - 15} y={i === 2 ? -80 - ring : -96 + Math.abs(x) * 0.4} width={30} height={i === 2 ? 90 + ring : 104 - Math.abs(x) * 0.4} rx={15}
        fill={i === 2 && ring ? '#FFD3D8' : SKIN} stroke={i === 2 && ring ? '#FF4D5E' : INK} strokeWidth={6} />
    ))}
    <rect x={-70} y={100} width={140} height={60} fill="#2A2238" stroke={INK} strokeWidth={6} />
  </g>
);
export const S1 = say({ set: 'kitchen', expr: [[0, 'neutral'], [18, 'worried']], look: 0.6, yaw: 0.2, extra: (t) => <PipHand t={t} /> });
export const S2 = say({
  set: 'kitchen', expr: [[0, 'oops']], look: 0.6, yaw: 0.2, glint: 0.3,
  extra: (t) => <g><PipHand t={20} ring={Math.abs(Math.sin(t * 1.2)) * 6} /></g>,
});

// ---------- S3 - S6: the test ----------
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [46, 1.04]]))}>
    <Schematic t={t} />
    <PopText x={960} y={200} t={t - 2} text="HAND FLAT" size={80} color={YELLOW} />
    <TableHand t={t} fold={0} />
  </g>
);
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.04], [50, 1.1]]))}>
    <Schematic t={t + 40} />
    <PopText x={960} y={200} t={t - 2} text="FOLD THE MIDDLE" size={66} color={ORANGE} />
    <TableHand t={t} fold={easeOut(clamp((t - 4) / 14))} />
  </g>
);
export const S5: React.FC<ShotProps> = ({ t }) => {
  const up = (from: number) => Math.sin(clamp((t - from) / 16) * Math.PI);
  return (
    <g transform={camT(960, 470, 1.04)}>
      <Schematic t={t + 80} />
      <PopText x={960} y={200} t={t - 2} text="ALL FINE" size={80} color={GREEN} />
      <TableHand t={t} fold={1} lift={{ thumb: up(2), index: up(22), pinky: up(40) }} ticks={['thumb', 'index', 'pinky']} tickT={t / 3} />
    </g>
  );
};
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.04], [50, 1.1]]))}>
    <Schematic t={t + 120} />
    <TableHand t={t} fold={1} strain={clamp((t - 2) / 6)} ticks={['thumb', 'index', 'pinky']} tickT={99} />
    <Stamp x={960} y={200} t={t - 10} text="WON'T BUDGE" size={58} />
  </g>
);

// ---------- S7 - S15: under the skin, fingers up, tendons to the forearm ----------
const TX: Record<Exclude<F, 'thumb'>, number> = { index: 820, middle: 920, ring: 1020, pinky: 1110 };
const Anatomy: React.FC<{ t: number; hi?: number; bands?: number; pull?: number; bonus?: number; free?: number }> = ({ t, hi = 0, bands = 0, pull = 0, bonus = 0, free = 0 }) => (
  <g transform="translate(960 160) scale(0.74) translate(-960 -190)">
    <path d="M 760 640 C 760 700 800 760 820 820 L 1110 820 C 1130 760 1170 700 1170 640" fill="none" stroke={SCH.dim} strokeWidth={4} />
    <ellipse cx={965} cy={700} rx={120} ry={62} fill={ORANGE} fillOpacity={0.25 + 0.4 * hi} stroke={ORANGE} strokeWidth={5} style={{ filter: hi ? `drop-shadow(0 0 ${16 * hi}px ${ORANGE})` : undefined }} />
    {(Object.keys(TX) as (keyof typeof TX)[]).map((f) => {
      const x = TX[f];
      const mr = f === 'middle' || f === 'ring';
      const dy = f === 'middle' ? pull * 50 : f === 'ring' ? pull * 34 : (f === 'index' || f === 'pinky') ? -free * 60 : 0;
      const w = f === 'pinky' ? 52 : 62;
      return (
        <g key={f}>
          <rect x={x - w / 2} y={190 + dy} width={w} height={230} rx={w / 2} fill={SCH.ground} stroke={mr && hi ? ORANGE : SCH.line} strokeWidth={5} />
          <path d={`M ${x} ${330 + dy} C ${x} ${520} ${965 + (x - 965) * 0.3} ${560} ${965 + (x - 965) * 0.3} ${650}`} stroke={mr && hi ? ORANGE : SCH.line} strokeWidth={mr && hi ? 7 : 4} fill="none" />
        </g>
      );
    })}
    <rect x={770} y={400} width={390} height={150} rx={40} fill="none" stroke={SCH.dim} strokeWidth={4} strokeDasharray="12 10" />
    {bands > 0 ? [[920, 1020], [1020, 1110]].map(([a, b], i) => (
      <path key={i} d={`M ${a} ${470 + pull * 30} L ${b} ${440 + pull * 20}`} stroke={YELLOW} strokeWidth={10} strokeLinecap="round" opacity={clamp(bands * 2 - i * 0.5)} style={{ filter: `drop-shadow(0 0 10px ${YELLOW})` }} />
    )) : null}
    {bonus > 0 ? [[820, 760], [1110, 1170]].map(([fx, mx], i) => (
      <g key={i} opacity={clamp(bonus * 1.5)}>
        <ellipse cx={mx} cy={720} rx={30} ry={52} fill={CYAN} fillOpacity={0.35} stroke={CYAN} strokeWidth={5} style={{ filter: `drop-shadow(0 0 12px ${CYAN})` }} />
        <path d={`M ${fx + (i ? 12 : -12)} ${330 - free * 60} C ${fx + (i ? 20 : -20)} 520 ${mx} 600 ${mx} 670`} stroke={CYAN} strokeWidth={5} fill="none" />
      </g>
    )) : null}
  </g>
);
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, kf(t, [[0, 1.0], [60, 1.04]]))}>
    <Schematic t={t + 160} />
    <PopText x={960} y={140} t={t - 2} text="MIDDLE + RING" size={70} color={ORANGE} />
    <Anatomy t={t} hi={clamp((t - 6) / 10)} />
  </g>
);
export const S8 = say({ set: 'study', expr: [[0, 'shock']], look: 0.2, label: 'SAME MUSCLE', color: ORANGE, at: 2, size: 70 });
export const S9: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(980, 460, kf(t, [[0, 1.05], [50, 1.12]]))}>
    <Schematic t={t + 200} />
    <PopText x={980} y={160} t={t - 2} text="TIED TOGETHER" size={66} color={YELLOW} />
    <Anatomy t={t} hi={1} bands={clamp((t - 4) / 16)} />
  </g>
);
export const S14: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(990, 450, kf(t, [[0, 1.2], [32, 1.3]]))}>
    <Schematic t={t + 240} />
    <Anatomy t={t} hi={1} bands={1} />
    <SchLabel x={1165} y={350} t={t - 2} text="BANDS" size={34} color={YELLOW} />
  </g>
);
export const S10: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, 1.04)}>
    <Schematic t={t + 280} />
    <PopText x={960} y={140} t={t - 2} text="HELD DOWN" size={74} color={RED} />
    <Anatomy t={t} hi={1} bands={1} pull={easeOut(clamp((t - 4) / 16))} />
  </g>
);
export const S11: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, 1.0)}>
    <Schematic t={t + 320} />
    <PopText x={960} y={140} t={t - 2} text="INDEX + PINKY" size={70} color={CYAN} />
    <Anatomy t={t} bands={1} pull={1} />
  </g>
);
export const S15: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, kf(t, [[0, 1.0], [46, 1.05]]))}>
    <Schematic t={t + 360} />
    <PopText x={960} y={140} t={t - 2} text="+ BONUS MUSCLE" size={66} color={CYAN} />
    <Anatomy t={t} bands={1} pull={1} bonus={clamp((t - 2) / 12)} />
  </g>
);
export const S12: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, 1.04)}>
    <Schematic t={t + 400} />
    <Anatomy t={t} bands={1} pull={1} bonus={1} free={easeOut(clamp((t - 2) / 10))} />
    <Stamp x={960} y={160} t={t - 6} text="ESCAPE!" color={GREEN} size={70} />
  </g>
);

// ---------- S13: your turn (loops to S1) ----------
export const S13 = say({
  set: 'kitchen', expr: [[0, 'smug'], [40, 'happy']], look: 0.1, glint: 0.4, label: 'OTHER HAND?', color: YELLOW, at: 3, size: 70,
  extra: (t) => <PipHand t={t} />,
});
