import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, backOut, FONT, ShotProps } from '../../engine';
import { say, stat, words, PopText, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "Turkey isn't why you get sleepy after Christmas dinner." Fact Short in the What If look.

const INK = '#1A1230';
const ROAST = '#C97A3A';
const SOY = '#9BE36A';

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

/** A roast turkey on a platter, centred at (x, y). */
const Turkey: React.FC<{ x: number; y: number; s?: number; line?: boolean }> = ({ x, y, s = 1, line = false }) => {
  const st = line ? { fill: 'none', stroke: SCH.line, strokeWidth: 5 } : { stroke: INK, strokeWidth: 6 };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={50} rx={170} ry={34} fill={line ? 'none' : '#E8E2D6'} {...(line ? st : { stroke: INK, strokeWidth: 6 })} />
      <ellipse cx={0} cy={0} rx={120} ry={74} fill={line ? 'none' : ROAST} {...st} />
      <path d="M -60 -30 Q 0 -60 60 -30" stroke={line ? SCH.dim : '#E8A766'} strokeWidth={8} fill="none" strokeLinecap="round" />
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={`M ${d * 90} -20 L ${d * 150} -80`} stroke={line ? SCH.line : INK} strokeWidth={line ? 5 : 30} strokeLinecap="round" />
          {!line ? <path d={`M ${d * 90} -20 L ${d * 150} -80`} stroke={ROAST} strokeWidth={22} strokeLinecap="round" /> : null}
          <circle cx={d * 158} cy={-88} r={12} fill={line ? 'none' : '#F4EBDD'} {...st} />
        </g>
      ))}
    </g>
  );
};

/** A chicken sandwich. */
const Sandwich: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-8)`}>
    <path d="M -100 0 Q -100 -60 0 -64 Q 100 -60 100 0 Z" fill="#E0A85A" stroke={INK} strokeWidth={6} />
    <rect x={-108} y={0} width={216} height={14} rx={7} fill="#7CC36A" stroke={INK} strokeWidth={5} />
    <rect x={-100} y={14} width={200} height={28} rx={10} fill="#E8C9A0" stroke={INK} strokeWidth={5} />
    <path d="M -100 42 L 100 42 Q 100 76 0 78 Q -100 76 -100 42 Z" fill="#E0A85A" stroke={INK} strokeWidth={6} />
  </g>
);

// ---------- S1 / S2: the post-dinner crash ----------
export const S1 = say({ set: 'kitchen', expr: [[0, 'tired']], look: 0.4, yaw: 0.15, extra: () => <Turkey x={1150} y={700} s={0.7} /> });
export const S2 = say({
  set: 'kitchen', expr: [[0, 'tired'], [10, 'yawn']], look: 0.4, yaw: 0.15,
  extra: (t) => <g><Turkey x={1190} y={700} s={0.7} /><Stamp x={880} y={590} t={t - 14} text="NOT THE TURKEY" size={44} /></g>,
});

// ---------- S3, S14, S4: tryptophan ----------
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, kf(t, [[0, 1.0], [36, 1.05]]))}>
    <Schematic t={t} />
    <Turkey x={960} y={500} s={1.3 * backOut(clamp(t / 8))} />
    <PopText x={960} y={220} t={t - 2} text="TURKEY" size={96} color={ORANGE} />
  </g>
);
const Bars: React.FC<{ t: number; soy: number; grow: number }> = ({ t, soy, grow }) => {
  const B = [{ n: 'TURKEY', v: 1, c: ORANGE }, { n: 'CHICKEN', v: 1.05, c: YELLOW }, { n: 'SOYBEANS', v: 1.9, c: SOY }];
  const base = 530, unit = 150;
  return (
    <g>
      <line x1={680} x2={1240} y1={base} y2={base} stroke={SCH.line} strokeWidth={5} />
      {B.map((b, i) => {
        const k = i === 2 ? soy : grow;
        const h = unit * b.v * easeOut(k);
        const x = 780 + i * 180;
        return (
          <g key={b.n}>
            <rect x={x - 55} y={base - h} width={110} height={h} rx={10} fill={b.c} opacity={0.85} style={{ filter: `drop-shadow(0 0 10px ${b.c})` }} />
            <SchLabel x={x} y={base + 50} t={k > 0 ? 20 : -1} text={b.n} size={30} color={b.c} />
          </g>
        );
      })}
    </g>
  );
};
export const S14: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, 1.0)}>
    <Schematic t={t + 40} />
    <SchLabel x={960} y={170} t={t} text="TRYPTOPHAN" size={50} color={CYAN} />
    <Bars t={t} soy={0} grow={clamp((t - 2) / 12)} />
    <PopText x={870} y={260} t={t - 16} text="SAME" size={64} color="#FFFFFF" />
  </g>
);
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 460, kf(t, [[0, 1.0], [54, 1.04]]))}>
    <Schematic t={t + 80} />
    <SchLabel x={960} y={170} t={t} text="TRYPTOPHAN" size={50} color={CYAN} />
    <Bars t={t} soy={clamp((t - 2) / 16)} grow={1} />
    <PopText x={1050} y={300} t={t - 18} text="x2" size={80} color={SOY} />
  </g>
);

// ---------- S5, S6: the chicken sandwich test ----------
export const S5 = say({ set: 'study', expr: [[0, 'smug']], look: 0.5, yaw: 0.2, label: 'IF IT WERE TRUE...', color: YELLOW, at: 2, size: 64, extra: (t) => <Sandwich x={1150} y={lerp(860, 700, easeOut(clamp(t / 10)))} s={0.9} /> });
export const S6 = say({
  set: 'study', expr: [[0, 'dizzy']], look: 0, yaw: 0.05, sc: 3.4,
  extra: (t) => <g><Sandwich x={1150} y={700} s={0.9} /><Stamp x={960} y={250} t={t - 4} text="KNOCKED OUT" size={64} /></g>,
});

// ---------- S7, S8, S15, S9: size ----------
export const S7 = words({ top: 'THE REAL CAUSE', lines: ['THE', 'SIZE'], colors: ['#F6EFE3', ORANGE], sizes: [90, 190] });
export const S8: React.FC<ShotProps> = ({ t }) => {
  const items = [[-120, 0, 70, ROAST], [40, -20, 80, '#E0A85A'], [150, 10, 50, '#7CC36A'], [-40, -70, 60, '#F2C14E'], [90, -90, 55, '#D96A4A'], [-150, -60, 45, '#B88AD9'], [10, -140, 60, ROAST]] as const;
  return (
    <g transform={camT(960, 470, kf(t, [[0, 1.0], [40, 1.08]]))}>
      <Schematic t={t + 120} />
      <ellipse cx={960} cy={560} rx={260} ry={60} fill="none" stroke={SCH.line} strokeWidth={6} />
      {items.map(([dx, dy, r, c], i) => <circle key={i} cx={960 + dx} cy={520 + dy} r={r * backOut(clamp((t - 2 - i * 3) / 6))} fill={c} stroke={INK} strokeWidth={5} />)}
      <SchLabel x={960} y={200} t={t - 2} text="ONE HOLIDAY MEAL" size={44} color={YELLOW} />
    </g>
  );
};
export const S15 = stat({ top: 'OVER', to: 3000, unit: 'CALORIES', dur: 9, size: 190, color: ORANGE });
const Icon: React.FC<{ k: 'plate' | 'sugar' | 'wine'; x: number; y: number; t: number }> = ({ k, x, y, t }) => (
  <g transform={`translate(${x} ${y}) scale(${backOut(clamp(t / 6))})`}>
    {k === 'plate' ? <g><circle r={70} fill="none" stroke={SCH.line} strokeWidth={6} /><circle r={44} fill={ROAST} opacity={0.8} /></g> : null}
    {k === 'sugar' ? <g><rect x={-50} y={-30} width={100} height={60} rx={14} fill="#FF8AC8" stroke={SCH.line} strokeWidth={5} /><path d="M -50 0 L -80 -24 L -80 24 Z M 50 0 L 80 -24 L 80 24 Z" fill="#FF8AC8" stroke={SCH.line} strokeWidth={4} /></g> : null}
    {k === 'wine' ? <g><path d="M -40 -70 L 40 -70 Q 40 0 0 6 Q -40 0 -40 -70 Z" fill="#B0304A" stroke={SCH.line} strokeWidth={5} /><path d="M 0 6 L 0 60 M -30 60 L 30 60" stroke={SCH.line} strokeWidth={6} strokeLinecap="round" /></g> : null}
  </g>
);
export const S9: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 160} />
    <Icon k="plate" x={960} y={300} t={t - 1} />
    <PopText x={960} y={415} t={t - 10} text="+" size={70} color="#FFFFFF" />
    <Icon k="sugar" x={820} y={540} t={t - 8} />
    <Icon k="wine" x={1110} y={540} t={t - 16} />
    <SchLabel x={820} y={640} t={t - 10} text="SUGAR" size={34} color="#FF8AC8" />
    <SchLabel x={1110} y={640} t={t - 18} text="ALCOHOL" size={34} color={RED} />
  </g>
);

// ---------- S10, S16: the switch ----------
const Switch: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <g transform="translate(0 -110)">
    <rect x={820} y={300} width={280} height={360} rx={40} fill={SCH.ground} stroke={SCH.line} strokeWidth={6} />
    <SchLabel x={960} y={270} t={99} text="GO" size={36} color={k < 0.5 ? ORANGE : SCH.dim} />
    <SchLabel x={960} y={710} t={99} text="REST" size={36} color={k > 0.5 ? CYAN : SCH.dim} />
    <rect x={930} y={340} width={60} height={280} rx={30} fill="none" stroke={SCH.dim} strokeWidth={4} />
    <circle cx={960} cy={lerp(380, 580, k)} r={44} fill={k > 0.5 ? CYAN : ORANGE} style={{ filter: `drop-shadow(0 0 ${16 + 6 * Math.sin(t / 3)}px ${k > 0.5 ? CYAN : ORANGE})` }} />
  </g>
);
export const S10: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, 1.0)}>
    <Schematic t={t + 200} />
    <Switch t={t} k={easeOut(clamp((t - 6) / 14))} />
    <PopText x={960} y={90} t={t - 2} text="SWITCH" size={80} color={YELLOW} />
  </g>
);
export const S16: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, kf(t, [[0, 1.0], [56, 1.06]]))}>
    <Schematic t={t + 240} />
    <Switch t={t} k={1} />
    <PopText x={960} y={90} t={t - 2} text="REST + DIGEST" size={72} color={CYAN} />
  </g>
);

// ---------- S11, S12, S17: warm room, long day, eyelids ----------
export const S11 = say({
  set: 'night', expr: [[0, 'tired']], look: 0.3, label: 'WARM ROOM', color: ORANGE, at: 2, size: 78, red: 0,
  extra: (t) => <rect x={600} y={100} width={720} height={800} fill={ORANGE} opacity={0.12 + 0.04 * Math.sin(t / 5)} />,
});
const Clock: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={70} fill="#F4EBDD" stroke={INK} strokeWidth={7} />
    <line x1={0} y1={0} x2={Math.sin(t / 2) * 50} y2={-Math.cos(t / 2) * 50} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <line x1={0} y1={0} x2={Math.sin(t / 24) * 32} y2={-Math.cos(t / 24) * 32} stroke={INK} strokeWidth={9} strokeLinecap="round" />
  </g>
);
export const S12 = say({ set: 'night', expr: [[0, 'tired']], look: 0.5, yaw: 0.15, label: 'LONG DAY', color: YELLOW, at: 2, size: 92, extra: (t) => <Clock t={t} x={1150} y={620} /> });
export const S17 = say({ set: 'night', expr: [[0, 'tired']], look: 0, yaw: 0.05, blink: (t) => clamp((t - 6) / 20), label: 'z z z', color: CYAN, at: 14, size: 96 });

// ---------- S13 / S18: blame the turkey anyway (loops to S1) ----------
export const S13 = say({ set: 'kitchen', expr: [[0, 'smug']], look: 0.5, yaw: 0.15, label: 'BLAME IT ANYWAY', color: ORANGE, at: 2, size: 54, extra: () => <Turkey x={1150} y={700} s={0.7} /> });
export const S18 = say({ set: 'kitchen', expr: [[0, 'happy']], look: 0.1, glint: 0.5, label: 'NOW YOU KNOW', color: YELLOW, at: 2, size: 64 });
