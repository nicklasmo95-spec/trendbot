import React from 'react';
import {
  Hero, Pose, basePose, poseAt, kf, clamp, lerp, easeOut, backOut, LEG_LEN, faceAt, camT, Sparkle, FloatLabel, LOOKS,
  Study, Rooftop, Schematic, SCH, SchLabel, CountUp, DrawOn, Arrow, Glow, rnd, toWorld, ShotProps,
} from '../../engine';
import { CloseUp, PIP } from '../wiw';

// "One sneeze can reach 8 meters. How?" A fact Short in the What If look: Pip is the channel's face in every shot.

const MIST = '#BFEFFF';
const GROUND = 820;

/** A sneeze cloud: droplets fanning out from (x, y) to the right over `k` (0..1), reaching `reach` units. */
const Cloud: React.FC<{ x: number; y: number; k: number; reach?: number; n?: number; seed?: number; o?: number }> = ({ x, y, k, reach = 520, n = 70, seed = 3, o = 1 }) => {
  if (k <= 0) return null;
  return (
    <g opacity={o}>
      <ellipse cx={x + reach * 0.45 * easeOut(k)} cy={y} rx={40 + reach * 0.5 * easeOut(k)} ry={20 + 110 * easeOut(k)} fill={MIST} opacity={0.18 * (1 - k * 0.5)} filter="url(#blur16)" />
      {Array.from({ length: n }).map((_, i) => {
        const d = rnd(seed, i);
        const a = (rnd(seed + 1, i) - 0.5) * 0.9;
        const r = reach * easeOut(k) * (0.25 + 0.75 * d);
        return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.55 + k * k * 40 * d} r={3 + 6 * rnd(seed + 2, i)} fill={MIST} opacity={0.85 * (1 - 0.6 * k * d)} />;
      })}
    </g>
  );
};

/** Pip sneezing: head back on the wind-up, snaps forward at `hit`. */
const sneezePose = (t: number, x: number, scale: number, hit: number): Pose => {
  const p = poseAt(t, [
    { f: 0, p: { x, y: GROUND - LEG_LEN * scale, scale, yaw: 0.45, headTilt: -16, tilt: -8, armL: { a: 40, b: 40 }, armR: { a: 40, b: 40 } } },
    { f: hit - 1, p: { headTilt: -22, tilt: -12 } },
    { f: hit + 2, p: { headTilt: 18, tilt: 14, armL: { a: 20, b: 10 }, armR: { a: 20, b: 10 }, squash: 0.06 }, ease: easeOut },
    { f: hit + 16, p: { headTilt: 6, tilt: 4, squash: 0 } },
  ]);
  return { ...p, ...faceAt(t, [[0, 'oops'], [hit, 'shock'], [hit + 14, 'dizzy']]), blink: t >= hit && t < hit + 6 ? 1 : 0 };
};
const mouthOf = (p: Pose) => toWorld(p, { x: 46, y: -150 });

// ---------- S1: wind-up, ACHOO, the cloud bursts across the rooftop ----------
export const S1: React.FC<ShotProps> = ({ t, len }) => {
  const hit = 8;
  const pose = sneezePose(t, 860, 1.1, hit);
  const m = mouthOf(pose);
  return (
    <g transform={camT(kf(t, [[0, 900], [len, 1010]]), 600, kf(t, [[0, 1.25], [len, 1.12]]))}>
      <Rooftop t={t} sunX={1120} sunY={600} />
      <Hero look={PIP} pose={pose} shadow={0.6} rimId="rimR" />
      <Cloud x={m.x} y={m.y} k={clamp((t - hit) / 40)} reach={560} />
      <FloatLabel x={940} y={470} t={t - hit} text="ACHOO!" size={80} color="#FFE27A" />
    </g>
  );
};

// ---------- S2: "How?" ----------
export const S2: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'worried']]} look={0.5} Set={<g transform="translate(-900 -480) scale(2)"><Rooftop t={t + 40} sunX={1000} sunY={560} /></g>}>
    <FloatLabel x={1120} y={300} t={t - 2} text="?" size={140} color="#FFE27A" />
  </CloseUp>
);

// ---------- S3: MIT's high-speed camera: the cloud along an 8 m ruler (the ruler runs up the frame) ----------
export const S3: React.FC<ShotProps> = ({ t }) => {
  const k = clamp((t - 6) / 34);
  const x0 = 760;
  const yTop = 210;
  const yBot = 740;
  const yAt = (m: number) => lerp(yBot, yTop, m / 8);
  return (
    <g transform={camT(960, 560, 1.0)}>
      <Schematic t={t} />
      <SchLabel x={960} y={110} t={t} text="MIT · HIGH-SPEED CAMERA" size={34} />
      {/* the ruler */}
      <DrawOn d={`M ${x0} ${yBot} L ${x0} ${yTop}`} t={t} dur={10} color={SCH.dim} width={4} />
      {Array.from({ length: 9 }).map((_, i) => (
        <g key={i} opacity={clamp((t - i) / 6)}>
          <line x1={x0 - 14} x2={x0 + 14} y1={yAt(i)} y2={yAt(i)} stroke={SCH.dim} strokeWidth={4} />
          <text x={x0 - 26} y={yAt(i) + 10} textAnchor="end" fontFamily="Fragment Mono" fontSize={26} fill={SCH.dim}>{i}</text>
        </g>
      ))}
      {/* the cloud rises up the ruler */}
      <g transform={`translate(0 0)`}>
        <ellipse cx={960} cy={lerp(yBot, yAt(8), easeOut(k)) + 40} rx={90 + 90 * k} ry={60 + 40 * k} fill={MIST} opacity={0.16} filter="url(#blur16)" />
        {Array.from({ length: 60 }).map((_, i) => {
          const d = rnd(7, i);
          const yy = lerp(yBot, yAt(8 * easeOut(k) * (0.55 + 0.45 * d)), 1);
          return <circle key={i} cx={960 + (rnd(8, i) - 0.5) * (80 + 180 * k)} cy={yy + rnd(9, i) * 60} r={3 + 5 * rnd(10, i)} fill={MIST} opacity={k > 0 ? 0.8 : 0} />;
        })}
      </g>
      <line x1={x0} x2={1200} y1={lerp(yBot, yAt(8), easeOut(k))} y2={lerp(yBot, yAt(8), easeOut(k))} stroke={SCH.live} strokeWidth={4} strokeDasharray="12 10" opacity={k > 0 ? 1 : 0} />
      <CountUp x={1130} y={lerp(yBot, yAt(8), easeOut(k)) - 20} t={t - 6} to={8} dur={34} size={64} suffix=" M" />
    </g>
  );
};

// ---------- S4: the droplets ride a gas cloud ----------
export const S4: React.FC<ShotProps> = ({ t }) => {
  const drift = t * 2.2;
  return (
    <g transform={camT(960, 540, 1.0)}>
      <Schematic t={t + 60} />
      <g transform={`translate(${drift} 0)`}>
        <path d="M 760 600 C 740 520 820 470 880 500 C 900 430 1010 420 1040 490 C 1110 460 1180 520 1160 590 C 1200 640 1140 700 1080 680 C 1040 730 940 730 900 690 C 840 720 760 680 760 600 Z"
          fill={MIST} opacity={0.14} stroke={SCH.line} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-t * 2} />
        {Array.from({ length: 28 }).map((_, i) => (
          <circle key={i} cx={820 + rnd(4, i) * 300 + Math.sin(t / 6 + i) * 8} cy={520 + rnd(5, i) * 170 + Math.cos(t / 7 + i) * 8} r={6 + 6 * rnd(6, i)} fill={SCH.live} opacity={clamp((t - i * 0.4) / 6)} />
        ))}
      </g>
      <SchLabel x={960} y={300} t={t - 2} text="GAS CLOUD" size={52} color={SCH.line} />
      <SchLabel x={960} y={375} t={t - 8} text="+ DROPLETS" size={40} color={SCH.live} />
    </g>
  );
};

// ---------- S5: a tiny tickle in the nose ----------
export const S5: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'neutral'], [6, 'oops']]} look={-0.2} yaw={0.05} Set={<g transform="translate(-900 -480) scale(2)"><Study t={t + 20} id="n5" /></g>}>
    <Sparkle x={1000} y={600} t={t - 2} s={1.2} />
    <Sparkle x={1040} y={570} t={t - 7} s={0.9} />
    <FloatLabel x={1150} y={430} t={t - 4} text="tickle" size={70} color="#FFE27A" />
  </CloseUp>
);

// ---------- S6: the brainstem takes over ----------
export const S6: React.FC<ShotProps> = ({ t }) => {
  const on = clamp((t - 4) / 8);
  const pulse = 0.6 + 0.4 * Math.sin(t / 3) ** 2;
  return (
    <g transform={camT(960, 520, 1.0)}>
      <Schematic t={t + 120} />
      <g transform="translate(960 450) scale(0.8) translate(-960 -450)">
      {/* head in profile */}
      <DrawOn d="M 1050 820 L 1050 720 C 1160 700 1190 640 1170 600 L 1210 560 L 1170 530 C 1200 380 1080 270 950 280 C 800 290 720 400 740 520 C 750 600 800 650 850 680 L 850 820" t={t} dur={14} color={SCH.line} width={5} />
      {/* brain */}
      <path d="M 790 470 C 780 380 860 320 950 320 C 1050 320 1120 380 1110 460 C 1100 520 1030 540 960 530 C 880 540 800 530 790 470 Z" fill="none" stroke={SCH.dim} strokeWidth={4} />
      {/* brainstem */}
      <path d="M 930 520 C 935 570 930 620 925 690" stroke={SCH.live} strokeWidth={22} strokeLinecap="round" fill="none" opacity={on * pulse} style={{ filter: `drop-shadow(0 0 18px ${SCH.glow})` }} />
      <Arrow x0={925} y0={700} x1={925} y1={790} t={t - 10} color={SCH.live} />
      </g>
      <SchLabel x={960} y={150} t={t - 3} text="BRAINSTEM" size={56} color={SCH.live} />
      <SchLabel x={960} y={760} t={t - 14} text="AUTOPILOT" size={36} />
    </g>
  );
};

// ---------- S7: the eyes slam shut ----------
export const S7: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'shock']]} look={0} yaw={0} blink={t >= 3 ? 1 : 0} Set={<g transform="translate(-900 -480) scale(2)"><Study t={t + 60} id="n7" /></g>}>
    <FloatLabel x={960} y={300} t={t - 3} text="SHUT!" size={96} color="#FF8A8A" />
  </CloseUp>
);

// ---------- S14: 16 km/h ----------
export const S14: React.FC<ShotProps> = ({ t }) => (
  <g transform={camT(960, 540, 1.0)}>
    <Schematic t={t + 180} />
    <SchLabel x={960} y={280} t={t} text="ONE STUDY" size={40} />
    <CountUp x={960} y={500} t={t - 1} to={16} dur={14} size={190} />
    <SchLabel x={960} y={600} t={t - 5} text="KM/H" size={60} color={SCH.live} />
    {Array.from({ length: 8 }).map((_, i) => {
      const k = ((t * 0.03 + i / 8) % 1);
      return <line key={i} x1={lerp(700, 1220, k)} x2={lerp(700, 1220, k) + 60} y1={700 + i * 14} y2={700 + i * 14} stroke={MIST} strokeWidth={4} opacity={Math.sin(k * Math.PI) * 0.7} strokeLinecap="round" />;
    })}
  </g>
);

// ---------- S9: not 160: the myth, crossed out ----------
export const S9: React.FC<ShotProps> = ({ t }) => {
  const s = backOut(clamp(t / 7));
  const x = clamp((t - 8) / 6);
  return (
    <g transform={camT(960, 540, 1.0)}>
      <Schematic t={t + 220} />
      <g transform={`translate(960 500) scale(${s})`}>
        <text textAnchor="middle" fontFamily="Fragment Mono" fontSize={190} fill={SCH.dim}>160</text>
        <line x1={-230 * x} x2={230 * x} y1={-60 * x} y2={-20 * x + 10} stroke="#FF4D5E" strokeWidth={18} strokeLinecap="round" />
      </g>
      <g transform={`translate(960 680) rotate(-8) scale(${backOut(clamp((t - 12) / 6))})`}>
        <rect x={-150} y={-56} width={300} height={100} rx={14} fill="none" stroke="#FF4D5E" strokeWidth={8} />
        <text textAnchor="middle" y={22} fontFamily="Bricolage Grotesque" fontWeight={800} fontSize={70} fill="#FF4D5E">MYTH</text>
      </g>
    </g>
  );
};

// ---------- S10: up to 1 in 3 people: three friends on the roof, the middle one lit up ----------
export const S10: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 0.62;
  const base = (x: number): Pose => ({ ...basePose, x, y: GROUND - LEG_LEN * sc, scale: sc, yaw: 0, armL: { a: 12, b: -6 }, armR: { a: 12, b: -6 } });
  const mid = { ...base(960), ...faceAt(t, [[0, 'neutral'], [8, 'shock']]), headTilt: t > 8 ? -10 : 0 } as Pose;
  return (
    <g transform={camT(960, 640, kf(t, [[0, 1.0], [len, 1.06]]))}>
      <Rooftop t={t + 80} sunX={960} sunY={520} />
      <Hero look={LOOKS.mo} pose={{ ...base(780), ...faceAt(t, [[0, 'neutral']]), look: 0.4 }} shadow={0.5} rimId="rimR" />
      <Hero look={LOOKS.sis} pose={{ ...base(1140), ...faceAt(t, [[0, 'neutral']]), look: -0.4 }} shadow={0.5} rimId="rimL" />
      <Glow x={960} y={600} r={220} kind="warm" o={clamp((t - 6) / 8) * 0.8} />
      <Hero look={PIP} pose={mid} shadow={0.5} rimId="rimR" />
      <g transform={`translate(960 330) scale(${backOut(clamp((t - 4) / 7))})`}>
        <text textAnchor="middle" fontFamily="Bricolage Grotesque" fontWeight={800} fontSize={120} fill="#FFE27A" stroke="#1A1230" strokeWidth={14} paintOrder="stroke">1 IN 3</text>
      </g>
    </g>
  );
};

// ---------- S11: he looks up at the bright sun and sneezes ----------
export const S11: React.FC<ShotProps> = ({ t, len }) => {
  const hit = 10;
  const pose = { ...sneezePose(t, 880, 1.0, hit), headTilt: t < hit ? -26 : sneezePose(t, 880, 1.0, hit).headTilt } as Pose;
  const m = mouthOf(pose);
  return (
    <g transform={camT(940, 520, kf(t, [[0, 1.15], [len, 1.25]]))}>
      <Rooftop t={t + 120} sunX={1100} sunY={300} />
      <Glow x={1100} y={300} r={420} kind="warm" o={0.9} />
      <Hero look={PIP} pose={pose} shadow={0.5} rimId="rimR" />
      <Cloud x={m.x} y={m.y} k={clamp((t - hit) / 30)} reach={380} seed={11} />
      <FloatLabel x={960} y={380} t={t - hit} text="ACHOO!" size={76} color="#FFE27A" />
    </g>
  );
};

// ---------- S12: every sunny morning he braces himself (loops into S1's sneeze) ----------
export const S12: React.FC<ShotProps> = ({ t, len }) => {
  const sc = 1.0;
  const pose = poseAt(t, [
    { f: 0, p: { x: 900, y: GROUND - LEG_LEN * sc, scale: sc, yaw: 0.3, look: 0.6, armL: { a: 10, b: -6 }, armR: { a: 10, b: -6 } } },
    { f: 24, p: { y: GROUND - LEG_LEN * sc + 30, tilt: -6, headTilt: -8, armL: { a: 120, b: 60 }, armR: { a: 110, b: 70 }, squash: 0.05, legL: { a: 18, b: -20 }, legR: { a: -18, b: 20 } }, ease: easeOut },
  ]);
  return (
    <g transform={camT(920, kf(t, [[0, 560], [len, 520]]), kf(t, [[0, 1.0], [len, 1.3]]))}>
      <Rooftop t={t + 200} sunX={1080} sunY={kf(t, [[0, 700], [len, 560]])} />
      <Hero look={PIP} pose={{ ...pose, ...faceAt(t, [[0, 'neutral'], [22, 'worried']]) }} shadow={0.5} rimId="rimR" />
    </g>
  );
};

// ---------- S13: punch-in: he can't keep them open ----------
export const S13: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'worried']]} look={0} yaw={-0.1} sc={4.4} blink={1} rim="rimL" Set={<g transform="translate(-700 -480) scale(2)"><Study t={t + 90} id="n13" /></g>}>
    <FloatLabel x={960} y={250} t={t - 2} text="CAN'T!" size={96} color="#FF8A8A" />
  </CloseUp>
);

// ---------- S8: "In one study": Pip leans in, the cloud measured ----------
export const S8: React.FC<ShotProps> = ({ t }) => (
  <CloseUp t={t} expr={[[0, 'neutral'], [10, 'smug']]} look={0.4} yaw={0.25} sc={2.6} Set={<g transform="translate(-900 -480) scale(2)"><Study t={t + 150} id="n8" /></g>}>
    <Cloud x={1080} y={600} k={clamp(t / 40)} reach={260} seed={21} o={0.8} />
    <FloatLabel x={960} y={250} t={t - 2} text="ONE STUDY" size={84} color="#FFE27A" />
  </CloseUp>
);
