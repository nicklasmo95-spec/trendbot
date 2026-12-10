import React from 'react';
import { Schematic, SCH, SchLabel, camT, kf, clamp, lerp, easeOut, backOut, FONT, ShotProps } from '../../engine';
import { say, words, PopText, YELLOW, ORANGE, CYAN, RED } from '../factkit';

// "You go blind for almost an hour every day." Fact Short in the What If look.

const INK = '#1A1230';

/** One blink (0 -> 1 -> 0) centred on frame c, about 6 frames long. */
const blinkAt = (t: number, ...cs: number[]) => Math.max(0, ...cs.map((c) => 1 - Math.abs(t - c) / 3));

/** A schematic eye that closes by k (0 open, 1 shut). */
const Eye: React.FC<{ x: number; y: number; k: number; s?: number; color?: string }> = ({ x, y, k, s = 1, color = SCH.line }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M -120 0 Q 0 ${-90 * (1 - k)} 120 0 Q 0 ${90 * (1 - k) + 4} -120 0 Z`} fill={SCH.ground} stroke={color} strokeWidth={6} />
    {k < 0.85 ? <circle r={40 * (1 - k * 0.6)} fill={CYAN} opacity={0.85} /> : null}
    {k < 0.85 ? <circle r={18 * (1 - k * 0.6)} fill={INK} /> : null}
  </g>
);

// ---------- S1, S2: blind every day ----------
export const S1 = say({ set: 'study', expr: [[0, 'neutral']], look: 0, yaw: 0.05, blink: (t) => blinkAt(t, 16, 40) });
export const S2 = say({
  set: 'night', expr: [[0, 'neutral']], look: 0, yaw: 0.05, blink: (t) => blinkAt(t, 6, 18),
  extra: (t) => <rect x={0} y={0} width={1920} height={1080} fill="#000" opacity={Math.max(blinkAt(t, 6), blinkAt(t, 18)) * 0.92} />,
});

// ---------- S3, S14, S15: how often ----------
export const S3 = say({ set: 'study', expr: [[0, 'neutral']], look: 0.2, label: 'BLINK', color: CYAN, at: 1, size: 110, blink: (t) => blinkAt(t, 4, 12, 20) });
export const S14 = words({ top: 'YOU BLINK', lines: ['15–20', 'TIMES'], colors: [CYAN, '#F6EFE3'], sizes: [170, 90] });
export const S15: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, 1.0)}>
    <Schematic t={t + 40} />
    <circle cx={960} cy={470} r={200} fill="none" stroke={SCH.line} strokeWidth={6} />
    {Array.from({ length: 18 }).map((_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return <circle key={i} cx={960 + Math.sin(a) * 200} cy={470 - Math.cos(a) * 200} r={12} fill={CYAN} opacity={clamp((t * 0.6 - i) / 2)} />;
    })}
    <line x1={960} y1={470} x2={960 + Math.sin(t * 0.21) * 170} y2={470 - Math.cos(t * 0.21) * 170} stroke={YELLOW} strokeWidth={8} strokeLinecap="round" />
    <PopText x={960} y={200} t={t - 1} text="EVERY MINUTE" size={76} color={YELLOW} />
  </g>
);

// ---------- S4, S5: 5 to 10% of the day ----------
export const S4: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 6) / 24));
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 80} />
      <SchLabel x={960} y={300} t={t} text="YOUR WAKING DAY" size={44} color={YELLOW} />
      <rect x={690} y={400} width={540} height={110} rx={20} fill={YELLOW} opacity={0.85} />
      <rect x={1230 - 540 * 0.08 * k} y={400} width={540 * 0.08 * k} height={110} fill="#05060C" stroke={SCH.line} strokeWidth={3} />
      <rect x={690} y={400} width={540} height={110} rx={20} fill="none" stroke={SCH.line} strokeWidth={6} />
      <PopText x={960} y={640} t={t - 20} text="5–10% SHUT" size={84} color="#FFFFFF" />
    </g>
  );
};
export const S5 = say({ set: 'study', expr: [[0, 'neutral']], look: 0, yaw: 0.05, blink: () => 1, label: 'EYES SHUT', color: CYAN, at: 2, size: 92 });

// ---------- S6, S7, S16, S8: why it never goes black ----------
export const S6 = say({ set: 'study', expr: [[0, 'worried']], look: -0.5, yaw: -0.1, label: 'WHY NOT BLACK?', color: '#F6EFE3', at: 2, size: 60 });
const Dial: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const a = lerp(120, -120, k);
  return (
    <g transform="translate(960 520)">
      <circle r={150} fill={SCH.ground} stroke={SCH.line} strokeWidth={6} />
      {Array.from({ length: 9 }).map((_, i) => {
        const b = ((lerp(-120, 120, i / 8) - 90) * Math.PI) / 180;
        return <line key={i} x1={Math.cos(b) * 170} y1={Math.sin(b) * 170} x2={Math.cos(b) * 196} y2={Math.sin(b) * 196} stroke={SCH.dim} strokeWidth={5} />;
      })}
      <line x1={0} y1={0} x2={Math.cos(((a - 90) * Math.PI) / 180) * 120} y2={Math.sin(((a - 90) * Math.PI) / 180) * 120} stroke={YELLOW} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${YELLOW})` }} />
      <circle r={22} fill={YELLOW} />
    </g>
  );
};
export const S7: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 470, kf(t, [[0, 1.0], [45, 1.05]]))}>
    <Schematic t={t + 120} />
    <Dial t={t} k={easeOut(clamp((t - 4) / 20))} />
    <PopText x={960} y={240} t={t - 2} text="VISION: DOWN" size={70} color={YELLOW} />
  </g>
);
export const S16: React.FC<ShotProps> = ({ t }) => {
  const k = Math.sin(clamp(t / 30) * Math.PI);
  return (
    <g transform={camT(960, 470, 1.04)}>
      <Schematic t={t + 160} />
      <Eye x={960} y={470} k={k} s={1.5} />
      <PopText x={960} y={240} t={t - 2} text="EACH BLINK" size={84} color={CYAN} />
    </g>
  );
};
export const S8: React.FC<ShotProps> = ({ t }) => {
  const fill = easeOut(clamp((t - 10) / 14));
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 200} />
      {Array.from({ length: 5 }).map((_, i) => {
        const x = 720 + i * 120;
        const gap = i === 2;
        return (
          <g key={i}>
            <rect x={x - 50} y={400} width={100} height={140} rx={10} fill={gap ? '#05060C' : '#2A4466'} stroke={SCH.line} strokeWidth={4} />
            {!gap || fill > 0 ? <g opacity={gap ? fill : 1}><circle cx={x} cy={450} r={22} fill={YELLOW} /><rect x={x - 40} y={490} width={80} height={30} rx={8} fill="#7CC36A" /></g> : null}
          </g>
        );
      })}
      {fill > 0 ? <rect x={900} y={390} width={120} height={160} rx={14} fill="none" stroke={CYAN} strokeWidth={6} opacity={fill} style={{ filter: `drop-shadow(0 0 14px ${CYAN})` }} /> : null}
      <PopText x={960} y={240} t={t - 2} text="FILLS THE GAP" size={74} color={CYAN} />
    </g>
  );
};

// ---------- S9 - S11: screens ----------
const Phone: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x} ${y}) rotate(-10)`}>
    <ellipse cx={-120} cy={-40} rx={180} ry={140} fill={CYAN} opacity={0.12 + 0.03 * Math.sin(t / 3)} />
    <rect x={-60} y={-110} width={120} height={220} rx={18} fill="#22324C" stroke={INK} strokeWidth={7} />
    <rect x={-48} y={-92} width={96} height={170} rx={8} fill={CYAN} opacity={0.75} />
  </g>
);
export const S9 = say({ set: 'bedroom', expr: [[0, 'neutral']], look: 0.6, yaw: 0.2, blink: () => 0, glint: 0.6, glintColor: CYAN, label: 'SCREENS', color: CYAN, at: 2, size: 96, extra: (t) => <Phone x={1150} y={720} t={t} /> });
export const S10: React.FC<ShotProps> = ({ t }) => {
  const k = easeOut(clamp((t - 2) / 16));
  const v = lerp(18, 7, k);
  return (
    <g transform={camT(960, 470, 1.0)}>
      <Schematic t={t + 240} />
      <SchLabel x={960} y={230} t={t} text="BLINKS PER MINUTE" size={42} color={CYAN} />
      <rect x={820} y={640 - v * 18} width={120} height={v * 18} rx={10} fill={CYAN} opacity={0.4} stroke={CYAN} strokeWidth={3} strokeDasharray={k > 0 ? '8 8' : undefined} />
      <rect x={980} y={640 - v * 18} width={120} height={v * 18} rx={10} fill={k > 0.5 ? RED : CYAN} />
      <line x1={760} x2={1160} y1={640} y2={640} stroke={SCH.line} strokeWidth={5} />
      <SchLabel x={880} y={690} t={t} text="NORMAL" size={30} />
      <SchLabel x={1040} y={690} t={t} text="SCREEN" size={30} color={RED} />
      <PopText x={960} y={330} t={t - 12} text="– HALF" size={84} color={RED} />
    </g>
  );
};
export const S11 = say({
  set: 'bedroom', expr: [[0, 'tired']], look: 0.3, red: 0.4, label: 'DRY EYES', color: RED, at: 2, size: 96,
  extra: (t) => <Phone x={1150} y={720} t={t} />,
});

// ---------- S12, S13, S17 (loops to S1) ----------
export const S12 = say({ set: 'study', expr: [[0, 'smug']], look: 0.3, label: 'NEVER NOTICED', color: YELLOW, at: 2, size: 64 });
export const S13 = say({ set: 'study', expr: [[0, 'neutral'], [30, 'smug']], look: 0, yaw: 0.05, blink: (t) => blinkAt(t, 14, 44), label: 'STILL BLINKING', color: CYAN, at: 2, size: 62 });
export const S17 = say({ set: 'study', expr: [[0, 'happy']], look: 0, glint: 0.5, glintColor: CYAN, label: "THAT'S WHY", color: YELLOW, at: 2, size: 90 });
