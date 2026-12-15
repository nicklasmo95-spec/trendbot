import React from 'react';
import {
  Hero, Pose, basePose, poseAt, kf, clamp, lerp, easeOut, backOut, LEG_LEN, faceAt, camT, FloatLabel, Sparkle, Expr,
  Study, Rooftop, Kitchen, Bedroom, Classroom, Schematic, SCH, SchLabel, CountUp, FONT,
} from '../engine';
import { CloseUp, PIP } from './wiw';

// WhatIfWire fact Shorts in the What If look ("style": "fact_2d"): Pip is the face of every video.
// Shot factories, so an episode is mostly a list: say (close-up + label), stat (a big number), words (a big claim),
// roof (Pip full body on the rooftop). World is 1920 x 1080; the vertical frame shows x 960 +-300 at zoom 1, and the
// captions sit at world y ~790+, so keep text between y 110 and 740.

type FC = React.FC<{ t: number; len: number; f: number }>;
export type SetName = 'roof' | 'study' | 'kitchen' | 'bedroom' | 'classroom' | 'night';
export const YELLOW = '#FFE27A';
export const ORANGE = '#FF8A3D';
export const RED = '#FF8A8A';
export const CYAN = '#8FF0FF';
export const GROUND = 820;

/** A set, scaled up for a soft (blurred) close-up background. */
export const SoftSet: React.FC<{ name: SetName; t: number; red?: number }> = ({ name, t, red = 0 }) => {
  switch (name) {
    case 'roof': return <g transform="translate(-900 -480) scale(2)"><Rooftop t={t} sunX={1000} sunY={560} red={red} /></g>;
    case 'kitchen': return <g transform="translate(-900 -480) scale(2)"><Kitchen t={t} id="fkk" red={red} /></g>;
    case 'bedroom': return <g transform="translate(-900 -480) scale(2)"><Bedroom t={t} id="fkb" /></g>;
    case 'classroom': return <g transform="translate(-700 -300) scale(2)"><Classroom t={t} id="fkc" /></g>;
    case 'night': return <g transform="translate(-900 -480) scale(2)"><Study t={t} id="fkn" night /></g>;
    default: return <g transform="translate(-900 -480) scale(2)"><Study t={t} id="fks" /></g>;
  }
};

/** Close-up of Pip over a soft set, with an optional pop label above his head. */
export const say = (o: {
  set: SetName; expr: [number, Expr][]; label?: string; color?: string; at?: number; size?: number; look?: number; yaw?: number; sc?: number;
  blink?: (t: number) => number | undefined; glint?: number; glintColor?: string; red?: number; rim?: string; extra?: (t: number) => React.ReactNode;
}): FC => ({ t }) => (
  <CloseUp t={t} expr={o.expr} look={o.look ?? 0.1} yaw={o.yaw ?? 0.15} sc={o.sc ?? 3.4} blink={o.blink?.(t)} glint={o.glint} glintColor={o.glintColor} rim={o.rim}
    Set={<SoftSet name={o.set} t={t + 40} red={o.red} />}>
    {o.extra?.(t)}
    {o.label ? <PopText x={960} y={240} t={t - (o.at ?? 2)} text={o.label} color={o.color ?? YELLOW} size={o.size ?? 92} /> : null}
  </CloseUp>
);

/** Text that pops in and stays (FloatLabel fades after a second; this one holds for the whole shot). */
export const PopText: React.FC<{ x: number; y: number; t: number; text: string; color?: string; size?: number; rot?: number }> = ({ x, y, t, text, color = YELLOW, size = 92, rot = 0 }) => {
  if (t < 0) return null;
  // never wider than the frame, even with the pop overshoot and a slow camera zoom (QA: brain-freeze, snot, candle)
  size = Math.min(size, 780 / Math.max(1, text.length));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${backOut(clamp(t / 7))})`}>
      <text textAnchor="middle" fontFamily={FONT.title} fontWeight={800} fontSize={size} fill={color} stroke="#1A1230" strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">{text}</text>
    </g>
  );
};

/** A big number counting up on the blue schematic, with a small line above and a unit below. */
export const stat = (o: { top?: string; to: number; decimals?: number; prefix?: string; suffix?: string; unit?: string; sub?: string; at?: number; dur?: number; size?: number; color?: string }): FC => ({ t }) => {
  const at = o.at ?? 1;
  const fmt = (v: number) => (o.prefix ?? '') + (o.decimals ? v.toFixed(o.decimals) : Math.round(v).toLocaleString('en-US'));
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [90, 1.04]]))}>
      <Schematic t={t + 300} />
      {o.top ? <SchLabel x={960} y={250} t={t} text={o.top} size={40} /> : null}
      <CountUp x={960} y={500} t={t - at} to={o.to} dur={o.dur ?? 16} size={o.size ?? 180} suffix={o.suffix ?? ''} format={fmt} color={o.color ?? SCH.live} />
      {o.unit ? <SchLabel x={960} y={600} t={t - at - 4} text={o.unit} size={56} color={SCH.live} /> : null}
      {o.sub ? <SchLabel x={960} y={690} t={t - at - 10} text={o.sub} size={34} /> : null}
    </g>
  );
};

/** One or two big lines popping in on the schematic (a claim, a name), optionally crossed out or stamped. */
export const words = (o: { lines: string[]; colors?: string[]; sizes?: number[]; stamp?: string; stampColor?: string; cross?: boolean; top?: string }): FC => ({ t }) => {
  const n = o.lines.length;
  const y0 = 470 - (n - 1) * 70;
  return (
    <g transform={camT(960, 540, kf(t, [[0, 1.0], [90, 1.04]]))}>
      <Schematic t={t + 340} />
      {o.top ? <SchLabel x={960} y={230} t={t} text={o.top} size={38} /> : null}
      {o.lines.map((l, i) => (
        <PopText key={i} x={960} y={y0 + i * 140} t={t - 1 - i * 5} text={l} color={o.colors?.[i] ?? (i ? ORANGE : '#F6EFE3')} size={o.sizes?.[i] ?? 104} />
      ))}
      {o.cross ? <line x1={960 - 240 * clamp((t - 10) / 6)} x2={960 + 240 * clamp((t - 10) / 6)} y1={y0 - 20} y2={y0 - 50} stroke="#FF4D5E" strokeWidth={16} strokeLinecap="round" /> : null}
      {o.stamp ? (
        <g transform={`translate(960 ${y0 + n * 140 + 40}) rotate(-8) scale(${backOut(clamp((t - 12) / 6))})`}>
          <rect x={-170} y={-56} width={340} height={100} rx={14} fill="none" stroke={o.stampColor ?? '#FF4D5E'} strokeWidth={8} />
          <text textAnchor="middle" y={22} fontFamily={FONT.title} fontWeight={800} fontSize={66} fill={o.stampColor ?? '#FF4D5E'}>{o.stamp}</text>
        </g>
      ) : null}
    </g>
  );
};

/** Rooftop camera height: never lower than what keeps Pip's feet (GROUND) above the captions (screen y ~1330) at the widest zoom used. */
export const roofCamY = (camY: number | undefined, z0: number, z1: number) => Math.max(camY ?? 560, GROUND - 208 / Math.max(z0, z1));
/** World y that lands at screen y ~330 (the headline row) for a rooftop camera. */
export const roofTextY = (camY: number, z: number) => camY - 354 / z;

/** Pip full body on the rooftop at dusk. keys are poseAt keys (x, scale and y are filled in), extra draws on top. */
export const roof = (o: {
  keys?: { f: number; p: Partial<Pose>; ease?: (t: number) => number }[]; expr: [number, Expr][]; scale?: number; x?: number; label?: string; color?: string; at?: number;
  sunX?: number; sunY?: number; red?: number | ((t: number) => number); zoom?: [number, number]; camY?: number; extra?: (t: number, pose: Pose) => React.ReactNode; glint?: number; glintColor?: string; blink?: (t: number) => number | undefined;
}): FC => ({ t, len }) => {
  const sc = o.scale ?? 1;
  const x = o.x ?? 960;
  const keys = [{ f: 0, p: { x, y: GROUND - LEG_LEN * sc, scale: sc, yaw: 0.15, armL: { a: 12, b: -6 }, armR: { a: 12, b: -6 } } as Partial<Pose> }, ...(o.keys ?? [])];
  const p0 = poseAt(t, keys);
  const fa = faceAt(t, o.expr);
  const b = o.blink?.(t);
  const pose = { ...p0, ...fa, ...(b !== undefined ? { blink: b } : {}), ...(o.glint ? { glint: o.glint, glintColor: o.glintColor } : {}) } as Pose;
  const red = typeof o.red === 'function' ? o.red(t) : o.red ?? 0;
  const [z0, z1] = o.zoom ?? [1.1, 1.18];
  const camY = roofCamY(o.camY, z0, z1);
  return (
    <g transform={camT(x, camY, kf(t, [[0, z0], [len, z1]]))}>
      <Rooftop t={t + 60} sunX={o.sunX ?? x + 140} sunY={o.sunY ?? 560} red={red} low={260} />
      <Hero look={PIP} pose={pose} shadow={0.5} rimId={red > 0.5 ? 'rimRed' : 'rimR'} />
      {o.extra?.(t, pose)}
      {o.label ? <PopText x={x} y={roofTextY(camY, Math.min(z0, z1))} t={t - (o.at ?? 2)} text={o.label} color={o.color ?? YELLOW} size={92} /> : null}
    </g>
  );
};

/** Screen-space hook text (1080 x 1920) shown from frame 0 until frame `until`: the hook's number or question, big. */
export const hookScreen = (text: string, until: () => number, color = YELLOW, size = 140): React.FC<{ f: number }> => ({ f }) => {
  if (f >= until()) return null;
  // fit the longest line inside the frame (about 0.62 em per character, 960 px usable at the 1.05 pop)
  size = Math.min(size, 920 / (0.62 * Math.max(...text.split('\n').map((l) => l.length))));
  const s = 1 + 0.05 * Math.sin(Math.min(1, f / 10) * Math.PI);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(540 330) scale(${s})`} fontFamily={FONT.title} fontWeight={800} textAnchor="middle" stroke="#1A1230" strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">
        {text.split('\n').map((l, i) => <text key={i} y={i * size * 1.05} fontSize={size} fill={color}>{l}</text>)}
      </g>
    </svg>
  );
};

export { Sparkle, FloatLabel, lerp, clamp, easeOut, kf, backOut, basePose };

/** A head in profile (facing right) drawn as a line on the schematic, with the brain inside. s scales about (960, 450). */
export const HeadProfile: React.FC<{ t: number; s?: number; brain?: string; brainFill?: number; children?: React.ReactNode; dy?: number; neck?: boolean }> = ({ t, s = 0.85, brain = SCH.dim, brainFill = 0, children, dy = 0, neck = true }) => (
  <g transform={`translate(960 ${450 + dy}) scale(${s}) translate(-960 -450)`}>
    <path d={`${neck ? 'M 1050 820 L 1050 720' : 'M 1050 720'} C 1160 700 1190 640 1170 600 L 1210 560 L 1170 530 C 1200 380 1080 270 950 280 C 800 290 720 400 740 520 C 750 600 800 650 850 680${neck ? ' L 850 820' : ''}`} stroke={SCH.line} strokeWidth={5} fill="none" strokeDasharray={1600} strokeDashoffset={1600 * (1 - clamp(t / 14))} />
    <path d="M 790 470 C 780 380 860 320 950 320 C 1050 320 1120 380 1110 460 C 1100 520 1030 540 960 530 C 880 540 800 530 790 470 Z" fill={brain} fillOpacity={brainFill} stroke={brain} strokeWidth={4} />
    {children}
  </g>
);

// ---------- shared props for the fact Shorts (week 2026-12-28 on) ----------
const KINK = '#1A1230';
/** A rubber stamp that slams in (world coordinates). */
export const Stamp: React.FC<{ x: number; y: number; t: number; text: string; color?: string; size?: number; rot?: number }> = ({ x, y, t, text, color = '#FF4D5E', size = 64, rot = -8 }) => {
  if (t < 0) return null;
  const w = text.length * size * 0.62 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${lerp(1.6, 1, backOut(clamp(t / 6)))})`} opacity={clamp(t / 3)}>
      <rect x={-w / 2} y={-size * 0.85} width={w} height={size * 1.45} rx={14} fill="rgba(20,10,30,0.35)" stroke={color} strokeWidth={8} />
      <text textAnchor="middle" y={size * 0.33} fontFamily={FONT.title} fontWeight={800} fontSize={size} fill={color}>{text}</text>
    </g>
  );
};
/** Pip's raised hand beside his face in a `say` close-up: fades in at its final height (never slides through the captions). */
export const RaisedHand: React.FC<{ t: number; skin?: string; glow?: number; fist?: boolean; tilt?: number }> = ({ t, skin = '#F4EBDD', glow = 0, fist = false, tilt = 0 }) => (
  <g opacity={clamp(t / 5)} transform={`translate(1140 ${lerp(600, 560, easeOut(clamp(t / 10)))}) rotate(${tilt})`}>
    {glow > 0 ? <ellipse cx={0} cy={-10} rx={130} ry={150} fill="#BFF7FF" opacity={0.25 * glow} style={{ filter: 'blur(14px)' }} /> : null}
    <rect x={-70} y={0} width={140} height={110} rx={40} fill={skin} stroke={KINK} strokeWidth={6} />
    {fist ? <rect x={-70} y={-40} width={140} height={60} rx={28} fill={skin} stroke={KINK} strokeWidth={6} />
      : [-52, -18, 18, 52].map((x, i) => <rect key={i} x={x - 15} y={-96 + Math.abs(x) * 0.4} width={30} height={104 - Math.abs(x) * 0.4} rx={15} fill={skin} stroke={KINK} strokeWidth={6} />)}
    <rect x={-70} y={100} width={140} height={60} fill="#2A2238" stroke={KINK} strokeWidth={6} />
  </g>
);
/** Two bars side by side on the schematic, growing in; base at y, max height h. */
export const Bars: React.FC<{ t: number; a: number; b: number; la: string; lb: string; ca?: string; cb?: string; y?: number; h?: number; at?: number }> = ({ t, a, b, la, lb, ca = '#8FF0FF', cb = '#FF8A3D', y = 600, h = 300, at = 2 }) => {
  const k = easeOut(clamp((t - at) / 12));
  const m = Math.max(a, b);
  return (
    <g>
      <line x1={740} x2={1180} y1={y} y2={y} stroke={SCH.line} strokeWidth={5} />
      <rect x={800} y={y - Math.max(6, h * (a / m)) * k} width={130} height={Math.max(6, h * (a / m)) * k} rx={10} fill={ca} />
      <rect x={990} y={y - Math.max(6, h * (b / m)) * k} width={130} height={Math.max(6, h * (b / m)) * k} rx={10} fill={cb} />
      <SchLabel x={865} y={y + 44} t={t - at} text={la} size={30} color={ca} />
      <SchLabel x={1055} y={y + 44} t={t - at} text={lb} size={30} color={cb} />
    </g>
  );
};
/** A line-drawn hand on the schematic (palm down, fingers up), knuckle dots optional. */
export const SchHand: React.FC<{ x: number; y: number; t: number; s?: number; color?: string; dots?: string; mirror?: boolean }> = ({ x, y, t, s = 1, color = SCH.line, dots, mirror = false }) => {
  const d = clamp(t / 12);
  return (
    <g transform={`translate(${x} ${y}) scale(${mirror ? -s : s} ${s})`} opacity={clamp(t / 4)}>
      <rect x={-75} y={0} width={150} height={150} rx={40} fill="none" stroke={color} strokeWidth={6} strokeDasharray={600} strokeDashoffset={600 * (1 - d)} />
      {[-52, -18, 18, 52].map((fx, i) => (
        <g key={i}>
          <rect x={fx - 15} y={-120 + Math.abs(fx) * 0.5} width={30} height={124 - Math.abs(fx) * 0.5} rx={15} fill="none" stroke={color} strokeWidth={5} opacity={d} />
          {dots ? <circle cx={fx} cy={8} r={11} fill={dots} opacity={d} /> : null}
        </g>
      ))}
      <rect x={-120} y={40} width={30} height={80} rx={15} fill="none" stroke={color} strokeWidth={5} opacity={d} transform="rotate(-30 -105 80)" />
    </g>
  );
};
