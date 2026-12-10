import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, backOut, rnd, FONT, ShotProps } from '../../engine';
import { say, stat, words, PopText, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "Your stomach growl isn't just hunger. It's cleaning." Fact Short in the What If look.

const INK = '#1A1230';
const GUT = '#FF9DB0';
const FLUID = '#6FD3FF';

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

/** The gut as a tube across the frame. wave: x of the squeeze (or null). Crumbs and bacteria sit ahead of the wave. */
const X0 = 650, X1 = 1270, CY = 480, R = 70;
const Gut: React.FC<{ t: number; wave?: number | null; crumbs?: number; bugs?: number; bubbles?: number; food?: number }> = ({ t, wave = null, crumbs = 0, bugs = 0, bubbles = 0, food = 0 }) => {
  const r = (x: number) => (wave === null ? R : R - (R - 12) * Math.exp(-(((x - wave) / 60) ** 2)));
  let top = '', bot = '';
  for (let x = X0; x <= X1; x += 10) {
    top += `${x === X0 ? 'M' : 'L'} ${x} ${CY - r(x)} `;
    bot += `${x === X0 ? 'M' : 'L'} ${x} ${CY + r(x)} `;
  }
  const ahead = (i: number, n: number) => (wave === null ? X0 + 40 + (i / n) * (X1 - X0 - 80) : Math.max(wave + 40 + (i % 4) * 26, X0 + 40 + (i / n) * (X1 - X0 - 80)));
  return (
    <g>
      <rect x={X0} y={CY - R} width={X1 - X0} height={2 * R} fill={GUT} opacity={0.08} />
      <path d={top} stroke={GUT} strokeWidth={8} fill="none" />
      <path d={bot} stroke={GUT} strokeWidth={8} fill="none" />
      {food > 0 ? <rect x={X0 + 20} y={CY - 46} width={(X1 - X0 - 40) * food} height={92} rx={30} fill={ORANGE} opacity={0.75} /> : null}
      {Array.from({ length: crumbs }).map((_, i) => <rect key={`c${i}`} x={ahead(i, crumbs)} y={CY - 30 + (i % 3) * 22} width={18} height={18} rx={4} fill={ORANGE} transform={`rotate(${i * 37} ${ahead(i, crumbs) + 9} ${CY - 21 + (i % 3) * 22})`} />)}
      {Array.from({ length: bugs }).map((_, i) => <rect key={`b${i}`} x={ahead(i + 0.5, bugs)} y={CY - 26 + (i % 3) * 20} width={34} height={14} rx={7} fill={CYAN} />)}
      {Array.from({ length: Math.round(bubbles * 10) }).map((_, i) => {
        const k = ((t / 30 + rnd(3, i)) % 1);
        return <circle key={`g${i}`} cx={X0 + 60 + rnd(5, i) * (X1 - X0 - 120)} cy={CY + 40 - k * 80} r={10 + rnd(7, i) * 16} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.9 - k * 0.5} />;
      })}
      {bubbles > 0 ? <path d={`M ${X0 + 10} ${CY + 50} Q ${(X0 + X1) / 2} ${CY + 30 + Math.sin(t / 4) * 8} ${X1 - 10} ${CY + 50} L ${X1 - 10} ${CY + R - 6} L ${X0 + 10} ${CY + R - 6} Z`} fill={FLUID} opacity={0.6 * bubbles} /> : null}
    </g>
  );
};
const waveX = (t: number, start = 0, dur = 50) => lerp(X0 - 60, X1 + 60, clamp((t - start) / dur));

/** Rumble lines at the belly. */
const Rumble: React.FC<{ t: number; y?: number }> = ({ t, y = 740 }) => (
  <g stroke={YELLOW} strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.6 + 0.4 * Math.sin(t * 1.2)}>
    {[-1, 1].map((d) => <g key={d}>{[0, 1, 2].map((i) => <path key={i} d={`M ${960 + d * (150 + i * 26)} ${y - 30} q ${d * 14} 30 0 60`} />)}</g>)}
  </g>
);
const Broom: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${-20 + Math.sin(t / 3) * 14})`}>
    <rect x={-8} y={-220} width={16} height={220} rx={8} fill="#C98A4A" stroke={INK} strokeWidth={5} />
    <path d="M -50 0 L 50 0 L 66 80 L -66 80 Z" fill="#E8C35A" stroke={INK} strokeWidth={6} />
    {[-40, -20, 0, 20, 40].map((dx) => <line key={dx} x1={dx} y1={10} x2={dx * 1.3} y2={76} stroke="#B8902E" strokeWidth={4} />)}
  </g>
);

// ---------- S1 / S2 ----------
export const S1 = say({ set: 'kitchen', expr: [[0, 'neutral'], [16, 'worried']], look: 0.3, extra: (t) => <g transform={`translate(${Math.sin(t * 1.5) * 3} 0)`}><Rumble t={t} /></g> });
export const S2 = say({ set: 'kitchen', expr: [[0, 'smug']], look: 0.4, yaw: 0.2, glint: 0.3, extra: (t) => <g><Broom x={1150} y={760} t={t} /><Rumble t={t} /></g> });

// ---------- S3 - S7, S16: the cleaning wave ----------
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [56, 1.04]]))}>
    <Schematic t={t} />
    <Gut t={t} />
    <PopText x={960} y={260} t={t - 2} text="EMPTY GUT" size={84} color={GUT} />
  </g>
);
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.04)}>
    <Schematic t={t + 40} />
    <Gut t={t} wave={waveX(t, 0, 56)} crumbs={6} />
    <PopText x={960} y={260} t={t - 2} text="CLEANING WAVE" size={62} color={YELLOW} />
  </g>
);
export const S5 = stat({ top: 'ABOUT EVERY', to: 90, unit: 'MINUTES', dur: 9, size: 200, color: YELLOW });
export const S6 = words({ top: 'DOCTORS CALL IT', lines: ['MIGRATING', 'MOTOR COMPLEX'], colors: [YELLOW, '#F6EFE3'], sizes: [96, 62] });
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(980, 470, kf(t, [[0, 1.04], [56, 1.1]]))}>
    <Schematic t={t + 80} />
    <Gut t={t} wave={waveX(t, -10, 70)} crumbs={8} />
    <PopText x={960} y={260} t={t - 2} text="LEFTOVERS OUT" size={60} color={ORANGE} />
  </g>
);
export const S16: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(1020, 470, 1.1)}>
    <Schematic t={t + 120} />
    <Gut t={t} wave={waveX(t, -30, 60)} bugs={6} />
    <PopText x={1000} y={280} t={t - 2} text="+ BACTERIA" size={70} color={CYAN} />
  </g>
);

// ---------- S8, S17, S9: the drum ----------
export const S8: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 160} />
    <Gut t={t} />
    <PopText x={960} y={260} t={t - 2} text="NO FOOD" size={86} color="#FFFFFF" />
    <line x1={780} x2={1140} y1={650} y2={650} stroke={RED} strokeWidth={0} />
  </g>
);
export const S17: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [36, 1.08]]))}>
    <Schematic t={t + 200} />
    <Gut t={t} bubbles={clamp((t - 2) / 8)} />
    <SchLabel x={820} y={330} t={t - 4} text="GAS" size={46} color="#FFFFFF" />
    <SchLabel x={1100} y={330} t={t - 12} text="FLUID" size={46} color={FLUID} />
  </g>
);
export const S9 = say({
  set: 'kitchen', expr: [[0, 'shock']], look: 0, yaw: 0.05, sc: 3.5,
  extra: (t) => <g transform={`translate(${Math.sin(t * 2.2) * 6} 0)`}><Rumble t={t} /><PopText x={960} y={250} t={t - 1} text="GRRRRR" size={110} color={YELLOW} rot={-4} /></g>,
});

// ---------- S10, S11: hunger and chores ----------
export const S10 = say({ set: 'study', expr: [[0, 'neutral']], look: -0.4, yaw: -0.15, label: 'JUST HUNGER?', color: '#F6EFE3', at: 2, size: 80 });
export const S11 = say({ set: 'study', expr: [[0, 'smug']], look: 0.4, yaw: 0.2, label: 'DOING CHORES', color: YELLOW, at: 2, size: 74, extra: (t) => <Broom x={1150} y={760} t={t} /> });

// ---------- S12, S13: food pauses the wave ----------
export const S12: React.FC<ShotProps> = ({ t }) => {
  const f = easeOut(clamp((t - 2) / 16));
  return (
    <g transform={camT(960, 470, 1.04)}>
      <Schematic t={t + 240} />
      <Gut t={t} wave={lerp(900, 840, f)} food={f} />
      <Stamp x={960} y={280} t={t - 18} text="PAUSED" size={74} color={ORANGE} />
    </g>
  );
};
const Cookie: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={62} fill="#D9A25A" stroke={INK} strokeWidth={6} />
    {[[-24, -16], [18, -26], [8, 14], [-20, 24], [30, 12]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={8} fill="#5A3A22" />)}
    <path d="M 40 -48 a 18 18 0 0 0 22 24" fill="#2A2238" />
  </g>
);
export const S13 = say({ set: 'kitchen', expr: [[0, 'happy']], look: 0.4, yaw: 0.2, label: 'SILENCE', color: CYAN, at: 4, size: 92, extra: () => <Cookie x={1140} y={720} /> });

// ---------- S14, S15: space your meals (loops to S1) ----------
export const S14: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 280} />
    <line x1={720} x2={1200} y1={520} y2={520} stroke={SCH.line} strokeWidth={5} />
    {[740, 960, 1180].map((x, i) => <g key={x} transform={`translate(${x} 520) scale(${backOut(clamp((t - 2 - i * 4) / 6))})`}><circle r={34} fill={ORANGE} stroke={INK} strokeWidth={5} /></g>)}
    {[850, 1070].map((x, i) => (
      <g key={x} opacity={clamp((t - 14 - i * 6) / 6)}>
        <path d={`M ${x - 56} 470 q 28 -40 56 0 q 28 40 56 0`} stroke={YELLOW} strokeWidth={6} fill="none" />
        <SchLabel x={x} y={600} t={99} text="CLEAN" size={30} color={YELLOW} />
      </g>
    ))}
    <PopText x={960} y={300} t={t - 2} text="SPACE YOUR MEALS" size={52} color={YELLOW} />
  </g>
);
export const S15 = say({ set: 'kitchen', expr: [[0, 'smug']], look: 0.1, glint: 0.4, label: 'IT\'S CLEANING', color: YELLOW, at: 2, size: 76, extra: (t) => <Rumble t={t} /> });
