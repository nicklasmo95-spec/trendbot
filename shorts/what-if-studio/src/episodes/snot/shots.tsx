import React from 'react';
import { Schematic, SCH, SchLabel, Arrow, camT, kf, clamp, lerp, easeOut, backOut, rnd, FONT, ShotProps } from '../../engine';
import { say, stat, words, PopText, HeadProfile, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "You swallow up to a liter of snot every day." Fact Short in the What If look.

const SNOT = '#9BE36A';
const ACID = '#E8F25A';
const VIRUS = '#FF5E7A';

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

// ---------- S1 / S2: the gulp, the liter ----------
export const S1 = say({
  set: 'kitchen', expr: [[0, 'neutral'], [12, 'oops']], look: 0.1,
  extra: (t) => <g opacity={clamp((t - 10) / 3) * (1 - clamp((t - 26) / 4))}><circle cx={960} cy={720 - clamp((t - 10) / 16) * 30} r={20} fill={SNOT} opacity={0.8} /></g>,
});
export const S2: React.FC<ShotProps> = ({ t }) => {
  const f = easeOut(clamp((t - 2) / 26));
  const top = 300, bot = 660;
  return (
    <g transform={camT(960, 480, kf(t, [[0, 1.0], [66, 1.05]]))}>
      <Schematic t={t} />
      <path d="M 900 230 L 900 290 C 820 320 820 340 820 380 L 820 660 Q 820 690 850 690 L 1070 690 Q 1100 690 1100 660 L 1100 380 C 1100 340 1100 320 1020 290 L 1020 230 Z" fill="none" stroke={SCH.line} strokeWidth={6} />
      <clipPath id="sn-bottle"><path d="M 826 380 L 826 660 Q 826 684 850 684 L 1070 684 Q 1094 684 1094 660 L 1094 380 Z" /></clipPath>
      <g clipPath="url(#sn-bottle)">
        <rect x={820} y={lerp(bot + 30, top + 80, f)} width={280} height={500} fill={SNOT} opacity={0.85} />
        <path d={`M 820 ${lerp(bot + 30, top + 80, f)} q 35 -12 70 0 q 35 12 70 0 q 35 -12 70 0 q 35 12 70 0`} fill={SNOT} transform={`translate(${Math.sin(t / 4) * 10} 0)`} />
      </g>
      <PopText x={960} y={540} t={t - 6} text="1 LITER" size={66} color="#FFFFFF" />
      
    </g>
  );
};

// ---------- S3 / S4: the factory you never notice ----------
const Drip: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const k = (t / 24) % 1;
  return <ellipse cx={x} cy={y + k * 60} rx={10} ry={14} fill={SNOT} opacity={1 - k} />;
};
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(970, 470, kf(t, [[0, 1.0], [70, 1.04]]))}>
    <Schematic t={t + 40} />
    <HeadProfile t={t + 10} dy={-60} neck={false}>
      {[[1110, 470, 34, 22], [1060, 420, 26, 18], [1070, 520, 30, 18]].map(([x, y, rx, ry], i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={SNOT} fillOpacity={0.35 + 0.25 * Math.sin(t / 4 + i)} stroke={SNOT} strokeWidth={4} opacity={clamp((t - 4 - i * 3) / 6)} />
      ))}
      <Drip t={t} x={1150} y={560} />
    </HeadProfile>
    <PopText x={960} y={170} t={t - 4} text="NONSTOP" size={84} color={SNOT} />
  </g>
);
export const S4 = say({ set: 'study', expr: [[0, 'cool']], look: -0.6, yaw: -0.2, label: 'UNNOTICED', color: SNOT, at: 3, size: 84 });

// ---------- S5, S6, S14: the sticky trap ----------
type Bit = 'dust' | 'pollen' | 'bacteria' | 'virus';
const Particle: React.FC<{ kind: Bit; x: number; y: number; s?: number; rot?: number }> = ({ kind, x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {kind === 'dust' ? <circle r={10} fill="#9AA3B5" /> : null}
    {kind === 'pollen' ? <g>{Array.from({ length: 10 }).map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * 0.63) * 22} y2={Math.sin(i * 0.63) * 22} stroke={YELLOW} strokeWidth={5} strokeLinecap="round" />)}<circle r={14} fill={YELLOW} /></g> : null}
    {kind === 'bacteria' ? <rect x={-24} y={-11} width={48} height={22} rx={11} fill="#6FD3FF" stroke="#2A6E9A" strokeWidth={3} /> : null}
    {kind === 'virus' ? <g>{Array.from({ length: 8 }).map((_, i) => <g key={i} transform={`rotate(${i * 45})`}><line x1={0} y1={16} x2={0} y2={26} stroke={VIRUS} strokeWidth={4} /><circle cx={0} cy={28} r={4} fill={VIRUS} /></g>)}<circle r={17} fill={VIRUS} /></g> : null}
  </g>
);
const Mucus: React.FC<{ t: number; shift?: number }> = ({ t, shift = 0 }) => {
  let d = 'M 640 560';
  for (let x = 640; x < 1280; x += 40) d += ` q 20 ${Math.sin((x + t * 3) / 50) * 10 - 10} 40 0`;
  return <path d={`${d} L 1280 660 L 640 660 Z`} fill={SNOT} fillOpacity={0.55} stroke={SNOT} strokeWidth={4} transform={`translate(${shift} 0)`} />;
};
const kinds: Bit[] = ['dust', 'pollen', 'bacteria', 'virus'];
const Trap: React.FC<{ t: number; show: Bit[]; from?: number }> = ({ t, show, from = 0 }) => (
  <g>
    <Mucus t={t} />
    {Array.from({ length: 12 }).map((_, i) => {
      const kind = kinds[i % 4];
      if (!show.includes(kind)) return null;
      const delay = from + (i % 6) * 3;
      const k = easeOut(clamp((t - delay) / 12));
      const x = 700 + rnd(2, i) * 520;
      const y = lerp(220 + rnd(4, i) * 120, 570 + rnd(6, i) * 40, k);
      return <Particle key={i} kind={kind} x={x} y={y} s={1.6} rot={t * (1 - k) * 4 + i * 30} />;
    })}
  </g>
);
export const S5: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 80} />
    <PopText x={960} y={160} t={t - 2} text="STICKY TRAP" size={82} color={SNOT} />
    <Trap t={t} show={['dust']} from={4} />
  </g>
);
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.04)}>
    <Schematic t={t + 120} />
    <Trap t={t + 40} show={['dust']} />
    <Trap t={t} show={['pollen', 'bacteria']} from={2} />
    <SchLabel x={800} y={170} t={t - 2} text="POLLEN" size={44} color={YELLOW} />
    <SchLabel x={1120} y={170} t={t - 12} text="BACTERIA" size={44} color="#6FD3FF" />
  </g>
);
export const S14: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.04], [56, 1.12]]))}>
    <Schematic t={t + 160} />
    <Trap t={t + 60} show={['dust', 'pollen', 'bacteria']} />
    <Trap t={t} show={['virus']} from={2} />
    <SchLabel x={960} y={170} t={t - 2} text="VIRUSES" size={50} color={VIRUS} />
    <Stamp x={960} y={380} t={t - 18} text="TRAPPED" size={70} color={SNOT} />
  </g>
);

// ---------- S7, S15, S8, S9: the cilia conveyor ----------
const Cilia: React.FC<{ t: number; wave: number; move: number }> = ({ t, wave, move }) => (
  <g>
    <rect x={640} y={680} width={640} height={40} fill="#F4C9B0" fillOpacity={0.25} />
    {Array.from({ length: 26 }).map((_, i) => {
      const x = 650 + i * 24;
      const a = Math.sin(t / 2.2 - i * 0.6) * 30 * wave;
      return <line key={i} x1={x} y1={680} x2={x + Math.sin((a * Math.PI) / 180) * 70} y2={680 - Math.cos((a * Math.PI) / 180) * 70} stroke={SCH.line} strokeWidth={4} strokeLinecap="round" />;
    })}
    <g transform={`translate(0 30)`}>
      <Mucus t={t} shift={(move * t * 4) % 80 - 40} />
      {Array.from({ length: 6 }).map((_, i) => <Particle key={i} kind={kinds[i % 4]} x={((700 + i * 100 + move * t * 4) % 640) + 640} y={575} s={0.8} />)}
    </g>
  </g>
);
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 520, kf(t, [[0, 1.0], [56, 1.1]]))}>
    <Schematic t={t + 200} />
    <PopText x={960} y={240} t={t - 2} text="MILLIONS OF HAIRS" size={50} color="#FFFFFF" />
    <Cilia t={t} wave={0.15} move={0} />
  </g>
);
export const S15: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 520, 1.06)}>
    <Schematic t={t + 240} />
    <PopText x={960} y={240} t={t - 2} text="CILIA" size={96} color={CYAN} />
    <Cilia t={t} wave={1} move={1} />
    <Arrow x0={760} y0={400} x1={1160} y1={400} t={t - 6} color={SNOT} bend={0} />
  </g>
);
export const S8: React.FC<ShotProps> = ({ t }) => {
  const k = clamp((t - 2) / 26);
  return (
    <g transform={camT(970, 470, 1.0)}>
      <Schematic t={t + 280} />
      <HeadProfile t={99} dy={-60} neck={false}>
        <path d="M 1110 480 C 1040 500 980 540 990 640 L 990 700" stroke={SNOT} strokeWidth={10} strokeDasharray="1 24" strokeLinecap="round" fill="none" strokeDashoffset={-t * 3} />
        <circle cx={lerp(1110, 990, k)} cy={lerp(480, 690, k)} r={20} fill={SNOT} />
      </HeadProfile>
      <PopText x={960} y={170} t={t - 2} text="TO YOUR THROAT" size={52} color={SNOT} />
    </g>
  );
};
export const S9 = stat({ top: 'EACH HAIR BEATS', to: 10, unit: 'TIMES A SECOND', dur: 10, size: 200, color: CYAN });

// ---------- S10, S11, S16: down the hatch ----------
const Stomach: React.FC<{ t: number; drop: number; melt?: number }> = ({ t, drop, melt = 0 }) => (
  <g>
    <path d="M 900 160 L 900 360 C 900 420 820 430 820 520 C 820 640 940 700 1060 680 C 1160 660 1180 560 1140 480 C 1110 420 1040 440 1000 400 C 980 380 990 300 990 160" fill="none" stroke={SCH.line} strokeWidth={6} />
    <clipPath id="sn-st"><path d="M 826 520 C 826 636 940 694 1060 674 C 1156 654 1174 560 1136 484 L 826 484 Z" /></clipPath>
    <g clipPath="url(#sn-st)">
      <rect x={800} y={560 + Math.sin(t / 5) * 6} width={400} height={200} fill={ACID} opacity={0.55} />
      {Array.from({ length: 8 }).map((_, i) => <circle key={i} cx={860 + rnd(1, i) * 260} cy={660 - ((t * 2 + i * 20) % 100)} r={6} fill={ACID} opacity={0.8} />)}
    </g>
    <g transform={`translate(${lerp(945, 980, drop)} ${lerp(200, 600, easeOut(drop))})`} opacity={1 - melt}>
      <ellipse rx={44} ry={34} fill={SNOT} />
      {kinds.map((k, i) => <Particle key={k} kind={k} x={[-18, 16, -6, 20][i]} y={[-8, -12, 14, 10][i]} s={(0.5 - melt * 0.4)} />)}
    </g>
  </g>
);
export const S10: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 450, 1.0)}>
    <Schematic t={t + 320} />
    <Stomach t={t} drop={clamp((t - 2) / 30)} />
    <PopText x={1090} y={260} t={t - 2} text="GULP" size={80} color={SNOT} rot={8} />
  </g>
);
export const S11: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(980, 540, kf(t, [[0, 1.1], [36, 1.2]]))}>
    <Schematic t={t + 360} />
    <Stomach t={t + 40} drop={1} />
    <PopText x={980} y={330} t={t - 2} text="ACID" size={96} color={ACID} />
  </g>
);
export const S16: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(980, 540, 1.2)}>
    <Schematic t={t + 400} />
    <Stomach t={t + 80} drop={1} melt={easeOut(clamp((t - 2) / 22))} />
    <Stamp x={980} y={330} t={t - 10} text="DESTROYED" size={60} color={ACID} />
  </g>
);

// ---------- S12 / S13 ----------
export const S12 = say({ set: 'kitchen', expr: [[0, 'oops']], look: 0, yaw: 0.05, label: 'EW.', color: SNOT, at: 1, size: 130 });
export const S13 = say({ set: 'kitchen', expr: [[0, 'smug'], [16, 'happy']], look: 0.1, glint: 0.5, glintColor: SNOT, label: 'HEALTHY', color: SNOT, at: 3, size: 104 });
