import React from 'react';
import { Schematic, SCH, SchLabel, Arrow, camT, kf, clamp, lerp, easeOut, backOut, rnd, FONT, ShotProps } from '../../engine';
import { say, stat, words, roof, PopText, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "Why your hands freeze first (on purpose)." Fact Short in the What If look.

const INK = '#1A1230';
const SKIN = '#F4EBDD';
const ICE = '#BFEFFF';
const BLOOD = '#FF4D5E';
const WARM = '#FF8A3D';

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

/** Falling snow over the frame. */
const Snow: React.FC<{ t: number; n?: number }> = ({ t, n = 40 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = 600 + rnd(7, i) * 720 + Math.sin(t / 14 + i) * 16;
      const y = ((rnd(3, i) * 900 + t * (2.2 + rnd(5, i) * 1.6)) % 900) + 80;
      return <circle key={i} cx={x} cy={y} r={3 + rnd(9, i) * 4} fill="#FFFFFF" opacity={0.75} />;
    })}
  </g>
);

/** Pip's raised hand in a close-up; cold 0..1 turns it pale and frosty, flush 0..1 turns it pink. */
const PipHand: React.FC<{ t: number; cold?: number; flush?: number; shake?: number; thumb?: boolean }> = ({ t, cold = 0, flush = 0, shake = 0, thumb = false }) => {
  const col = flush > 0 ? `rgb(${255},${Math.round(lerp(235, 190, flush))},${Math.round(lerp(221, 190, flush))})` : `rgb(${Math.round(lerp(244, 214, cold))},${Math.round(lerp(235, 236, cold))},${Math.round(lerp(221, 248, cold))})`;
  const dx = Math.sin(t * 2.3) * 5 * shake;
  return (
    <g opacity={clamp(t / 5)} transform={`translate(${1140 + dx} ${lerp(600, 560, easeOut(clamp(t / 10)))})`}>
      <rect x={-70} y={0} width={140} height={110} rx={40} fill={col} stroke={INK} strokeWidth={6} />
      {thumb ? <rect x={-20} y={-110} width={40} height={120} rx={20} fill={col} stroke={INK} strokeWidth={6} /> :
        [-52, -18, 18, 52].map((x, i) => <rect key={i} x={x - 15} y={-96 + Math.abs(x) * 0.4} width={30} height={104 - Math.abs(x) * 0.4} rx={15} fill={col} stroke={INK} strokeWidth={6} />)}
      {cold > 0.3 ? [[-52, -80], [18, -88], [52, -70]].map(([x, y], i) => <path key={i} d={`M ${x - 10} ${y} l 20 0 M ${x} ${y - 10} l 0 20 M ${x - 7} ${y - 7} l 14 14 M ${x + 7} ${y - 7} l -14 14`} stroke={ICE} strokeWidth={4} opacity={cold} />) : null}
      {flush > 0 ? <ellipse cx={0} cy={-20} rx={110} ry={120} fill={WARM} opacity={0.18 * flush} style={{ filter: `blur(10px)` }} /> : null}
      <rect x={-70} y={100} width={140} height={60} fill="#2A2238" stroke={INK} strokeWidth={6} />
    </g>
  );
};

// ---------- S1 / S2: Pip in the snow ----------
export const S1 = roof({
  x: 940, expr: [[0, 'worried']], zoom: [1.2, 1.28], camY: 640, red: 0,
  keys: Array.from({ length: 16 }).map((_, i) => ({ f: i * 3, p: { armL: { a: 30, b: -110 + (i % 2) * 14 }, armR: { a: 30, b: -110 - (i % 2) * 14 }, x: 940 + (i % 2 ? 4 : -4) } })),
  extra: (t) => <Snow t={t} />,
});
export const S2 = say({
  set: 'night', expr: [[0, 'shock']], look: 0.6, yaw: 0.2,
  extra: (t) => <g><Snow t={t + 40} n={24} /><PipHand t={t} cold={clamp(t / 20)} shake={1} /></g>,
});

// ---------- the body heat map ----------
const Body: React.FC<{ t: number; core?: number; tips?: number; organs?: number; loop?: number }> = ({ t, core = 1, tips = 0, organs = 0, loop = 0 }) => (
  <g transform="translate(960 200) scale(0.78) translate(-960 -200)">
    <defs>
      <radialGradient id="ch-core" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stopColor={WARM} stopOpacity={0.9 * core} />
        <stop offset="100%" stopColor={WARM} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={960} cy={470} rx={170} ry={230} fill="url(#ch-core)" />
    <circle cx={960} cy={220} r={62} fill="none" stroke={SCH.line} strokeWidth={5} />
    <rect x={880} y={295} width={160} height={290} rx={60} fill="none" stroke={SCH.line} strokeWidth={5} />
    <path d="M 885 320 L 790 480 L 770 600 M 1035 320 L 1130 480 L 1150 600" stroke={SCH.line} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M 920 585 L 905 760 M 1000 585 L 1015 760" stroke={SCH.line} strokeWidth={5} fill="none" strokeLinecap="round" />
    {[770, 1150].map((x) => <circle key={x} cx={x} cy={612} r={26} fill={ICE} fillOpacity={0.15 + 0.7 * tips} stroke={ICE} strokeWidth={4} style={{ filter: tips ? `drop-shadow(0 0 ${14 * tips}px ${ICE})` : undefined }} />)}
    {organs > 0 ? (
      <g opacity={organs}>
        <circle cx={960} cy={214} r={36} fill={WARM} style={{ filter: `drop-shadow(0 0 ${18 + 6 * Math.sin(t / 3)}px ${WARM})` }} />
        <path d="M 980 400 c -10 -26 -50 -26 -50 4 c 0 24 30 40 50 56 c 20 -16 50 -32 50 -56 c 0 -30 -40 -30 -50 -4 z" fill={BLOOD} transform={`translate(-20 0) scale(${1 + 0.06 * Math.sin(t / 2.5)})`} style={{ transformOrigin: '960px 420px', filter: `drop-shadow(0 0 18px ${BLOOD})` }} />
      </g>
    ) : null}
    {loop > 0 ? <ellipse cx={960} cy={440} rx={100} ry={150} fill="none" stroke={BLOOD} strokeWidth={8} strokeDasharray="30 22" strokeDashoffset={-t * 6} opacity={loop} /> : null}
  </g>
);
export const S3: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, kf(t, [[0, 1.0], [60, 1.05]]))}>
    <Schematic t={t} />
    <Body t={t} core={clamp((t - 2) / 10)} />
    <PopText x={960} y={418} t={t - 8} text="37°C" size={84} color="#FFFFFF" />
    <SchLabel x={960} y={120} t={t - 2} text="YOUR CORE" size={44} color={WARM} />
  </g>
);
export const S4: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [36, 1.05]]))}>
    <Schematic t={t + 40} />
    <Body t={t} tips={clamp((t - 2) / 10)} />
    <SchLabel x={1108} y={585} t={t - 4} text="FINGERTIPS" size={36} color={ICE} />
  </g>
);
/** A thermometer whose reading falls from 37 to below 15. */
export const S14: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 2) / 22));
  const v = lerp(37, 14, k);
  const top = 150, bot = 530, H = bot - top;
  const lvl = bot - H * (v / 40);
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 80} />
      <rect x={900} y={top} width={60} height={H} rx={30} fill="none" stroke={SCH.line} strokeWidth={6} />
      <circle cx={930} cy={bot + 40} r={50} fill={k > 0.6 ? ICE : WARM} />
      <rect x={914} y={lvl} width={32} height={bot - lvl + 20} fill={k > 0.6 ? ICE : WARM} />
      <text x={1010} y={lvl + 20} fontFamily={FONT.title} fontWeight={800} fontSize={76} fill={k > 0.6 ? ICE : WARM}>{k > 0.97 ? '<15°C' : `${Math.round(v)}°C`}</text>
      <SchLabel x={960} y={100} t={t} text="YOUR FINGERTIPS" size={40} color={ICE} />
    </g>
  );
};

// ---------- S5, S6, S10: the skin vessel clamps, then reopens ----------
const Vessel: React.FC<{ t: number; open: number; warm?: number }> = ({ t, open, warm = 0 }) => {
  const h = lerp(14, 120, open);
  return (
    <g>
      <rect x={660} y={300} width={600} height={60} fill="#F4C9B0" fillOpacity={0.2} />
      <SchLabel x={700} y={290} t={t} text="SKIN" size={30} anchor="start" />
      <path d={`M 660 ${470 - 60} Q 960 ${470 - h / 2 - 4} 1260 ${470 - 60}`} stroke={SCH.line} strokeWidth={6} fill="none" />
      <path d={`M 660 ${470 + 60} Q 960 ${470 + h / 2 + 4} 1260 ${470 + 60}`} stroke={SCH.line} strokeWidth={6} fill="none" />
      {Array.from({ length: 9 }).map((_, i) => {
        const x = 660 + (((t * lerp(1, 8, open)) + i * 70) % 600);
        const squeeze = 1 - Math.sin(((x - 660) / 600) * Math.PI) * (1 - open);
        return <ellipse key={i} cx={x} cy={470} rx={18} ry={Math.max(4, 16 * squeeze)} fill={BLOOD} opacity={0.9} />;
      })}
      {warm > 0 ? <rect x={660} y={300} width={600} height={60} fill={WARM} opacity={0.45 * warm} style={{ filter: `blur(6px)` }} /> : null}
    </g>
  );
};
export const S5: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, 1.0)}>
    <Schematic t={t + 120} />
    <PopText x={960} y={200} t={t - 6} text="CLAMP!" size={96} color={ICE} />
    <Vessel t={t} open={1 - easeOut(clamp((t - 6) / 14))} />
    {[0, 1].map((i) => <Arrow key={i} x0={960} y0={i ? 660 : 290} x1={960} y1={i ? 540 : 400} t={t - 6} color={ICE} bend={0} />)}
  </g>
);
export const S6: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 480, kf(t, [[0, 1.0], [60, 1.06]]))}>
    <Schematic t={t + 160} />
    <Body t={t} tips={1} loop={clamp((t - 2) / 8)} />
    <PopText x={960} y={120} t={t - 6} text="WARM BLOOD STAYS IN" size={46} color={WARM} />
  </g>
);

// ---------- S7, S15, S8 ----------
export const S7 = say({
  set: 'night', expr: [[0, 'worried']], look: 0.6, yaw: 0.2,
  extra: (t) => <g><Snow t={t + 80} n={24} /><PipHand t={20} cold={1} shake={0.6} /><PopText x={960} y={240} t={t - 2} text="PALE" size={100} color={ICE} /></g>,
});
export const S15 = words({ lines: ['NUMB', 'CLUMSY'], colors: [ICE, '#F6EFE3'], sizes: [120, 110] });
export const S8: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 420, kf(t, [[0, 1.0], [60, 1.08]]))}>
    <Schematic t={t + 200} />
    <Body t={t} tips={1} organs={clamp((t - 2) / 8)} />
    <SchLabel x={1054} y={208} t={t - 6} text="BRAIN" size={36} color={WARM} anchor="start" />
    <SchLabel x={960} y={465} t={t - 10} text="HEART" size={34} color={BLOOD} />
    <PopText x={960} y={110} t={t - 14} text="STAY WARM" size={70} color={WARM} />
  </g>
);

// ---------- S9, S10, S11, S17, S12, S13: the hunting reaction ----------
export const S9 = stat({ top: 'AFTER 5 TO', to: 10, unit: 'MINUTES', dur: 10, size: 200, color: YELLOW });
export const S10: React.FC<ShotProps> = ({ t }) => {
  const o = easeOut(clamp((t - 4) / 14));
  return (
    <g transform={camT(960, 480, 1.0)}>
      <Schematic t={t + 240} />
      <PopText x={960} y={200} t={t - 6} text="REOPEN!" size={96} color={WARM} />
      <Vessel t={t} open={o} warm={o} />
    </g>
  );
};
export const S11 = say({ set: 'night', expr: [[0, 'smug']], look: 0.2, label: 'IT HAS A NAME', color: YELLOW, at: 2, size: 72 });
export const S17 = words({ lines: ['HUNTING', 'REACTION'], colors: [WARM, '#F6EFE3'], sizes: [120, 110] });
export const S12 = say({
  set: 'night', expr: [[0, 'happy']], look: 0.6, yaw: 0.2, glint: 0.4, glintColor: WARM,
  extra: (t) => <g><PipHand t={20} flush={easeOut(clamp(t / 14))} /><PopText x={960} y={240} t={t - 4} text="WARM FLUSH" size={84} color={WARM} /></g>,
});
export const S13 = say({
  set: 'night', expr: [[0, 'happy']], look: 0.2, yaw: 0.15,
  extra: (t) => <g><PipHand t={t} flush={0.5} /><Stamp x={960} y={240} t={t - 6} text="SAVED" color="#7CF29A" size={84} /></g>,
});

// ---------- S18 / S19: hands like ice, on purpose (loops to S1) ----------
export const S18 = say({
  set: 'night', expr: [[0, 'worried']], look: 0.6, yaw: 0.2,
  extra: (t) => <g><Snow t={t + 120} n={24} /><PipHand t={20} cold={1} shake={1} /><PopText x={960} y={240} t={t - 2} text="LIKE ICE?" size={92} color={ICE} /></g>,
});
export const S19 = say({ set: 'night', expr: [[0, 'smug']], look: 0.1, label: 'ON PURPOSE', color: YELLOW, at: 2, size: 84, extra: (t) => <Snow t={t + 160} n={20} /> });
