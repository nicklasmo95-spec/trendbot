import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { clamp, lerp } from './anim';
import { KitDefs } from './kit';
import { SetDefs } from './light';

// The episode engine. An episode is a set of shots plus a timeline (written by scripts/plan.py from the voice's word
// timings). Each shot is a pure function of its own clock t, so the edit can cut back to a shot, hold it, or play it
// backwards: a segment just says which stretch of the shot's clock it shows.

export type Seg = {
  shot: string; // shot id (S1, S2...)
  a: number; // first global frame
  b: number; // first frame after it
  t0: number; // the shot's clock at a
  t1: number; // the shot's clock at b (smaller than t0 when the segment plays backwards)
  look?: string; // a named power look (rewind, freeze...) the episode defines: grade + overlay while it runs
  line?: string; // the words spoken over it (for the storyboard)
};
export type ShotInfo = { id: string; size: string; key: number; len: number; first: number; line?: string; note?: string };
export type Fx = { f: number; kind: 'flash' | 'shake'; color?: string; o?: number; len?: number; amp?: number };
export type Timeline = {
  slug: string;
  title: string;
  fps: number;
  total: number;
  segments: Seg[];
  shots: ShotInfo[];
  fx: Fx[];
  audio: { voice?: string; sfx?: string; music?: string; voiceVol?: number; sfxVol?: number; musicVol?: number };
};

/** What every shot receives: its own clock t, how long its clock runs (len), and the global frame f. */
export type ShotProps = { t: number; len: number; f: number };
export type ShotMap = Record<string, React.FC<ShotProps>>;

/** A power look: a CSS grade on the picture and an overlay on top while segments with this look run. */
export type LookDef = {
  grade?: (lv: number) => string;
  jitter?: number; // sideways picture jitter in px at full strength
  Overlay?: React.FC<{ f: number; lv: number; p: number; n: number }>; // p: progress through this run, n: which run (0, 1, 2...)
};

const segAt = (tl: Timeline, f: number) => tl.segments.find((s) => f >= s.a && f < s.b) ?? tl.segments[tl.segments.length - 1];
const clockAt = (s: Seg, f: number) => (s.t1 - s.t0 === s.b - s.a ? s.t0 + (f - s.a) : lerp(s.t0, s.t1, (f - s.a) / (s.b - s.a)));

/** Runs of neighbouring segments sharing a look, so a look spanning two shots doesn't blink at the cut. */
const lookRuns = (tl: Timeline) => {
  const runs: { look: string; a: number; b: number; n: number }[] = [];
  const count: Record<string, number> = {};
  for (const s of tl.segments) {
    if (!s.look) continue;
    const last = runs[runs.length - 1];
    if (last && last.look === s.look && last.b === s.a) last.b = s.b;
    else {
      runs.push({ look: s.look, a: s.a, b: s.b, n: count[s.look] ?? 0 });
      count[s.look] = (count[s.look] ?? 0) + 1;
    }
  }
  return runs;
};

const fxAt = (tl: Timeline, f: number) => {
  let flash: { color: string; o: number } | null = null;
  let x = 0;
  let y = 0;
  for (const e of tl.fx) {
    if (e.kind === 'flash') {
      if (f === e.f) flash = { color: e.color ?? '#FFFFFF', o: e.o ?? 0.85 };
      else if (f === e.f + 1) flash = { color: e.color ?? '#FFFFFF', o: (e.o ?? 0.85) * 0.35 };
    } else if (e.kind === 'shake') {
      const len = e.len ?? 8;
      const amp = e.amp ?? 12;
      if (f >= e.f && f < e.f + len) {
        const k = amp * (1 - (f - e.f) / len);
        x += Math.sin(f * 2.9) * k;
        y += Math.cos(f * 3.7) * k * 0.7;
      }
    }
  }
  return { flash, x, y };
};

/** Vignette and a fine grain that changes on twos, to take the vector edge off (the genre's finish). */
const Grade: React.FC<{ f: number; grain: boolean; vignette: boolean; W?: number; H?: number }> = ({ f, grain, vignette, W = 1920, H = 1080 }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    <defs>
      <radialGradient id="epVig" cx="50%" cy="50%" r="75%">
        <stop offset="55%" stopColor="#000" stopOpacity={0} />
        <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
      </radialGradient>
      <filter id="epGrain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(f / 2) % 97} />
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.06 0" />
      </filter>
    </defs>
    {vignette ? <rect width={W} height={H} fill="url(#epVig)" /> : null}
    {grain ? <rect width={W} height={H} filter="url(#epGrain)" /> : null}
  </svg>
);

/** One shot drawn in the shared defs (filters, gradients), in a 1920 x 1080 world. */
// WhatIfWire vertical mode: the frame is 1080 x 1920 and shows a 9:16 window (607.5 x 1080 world units) round the
// world point the shot's camera centres (camT puts it at 960, 540), so every shot stays sharp vector art at full height.
export const VW = (1080 * 1080) / 1920;
export const ShotFrame: React.FC<{ children: React.ReactNode; vertical?: boolean }> = ({ children, vertical }) => (
  <svg width={vertical ? 1080 : 1920} height={vertical ? 1920 : 1080} viewBox={vertical ? `${960 - VW / 2} 0 ${VW} 1080` : '0 0 1920 1080'}>
    <KitDefs />
    <SetDefs />
    {children}
  </svg>
);

export type Word = { w: string; s: number; e: number; p?: string };
export type EpisodeProps = {
  timeline: Timeline; shots: ShotMap; looks?: Record<string, LookDef>; grain?: boolean; vignette?: boolean; bg?: string;
  vertical?: boolean; // WhatIfWire: 1080 x 1920 Short
  words?: Word[]; // WhatIfWire: word-synced captions (words.json); keywords listed in `keys` light up orange
  keys?: string[];
  Screen?: React.FC<{ f: number; fps: number }>; // WhatIfWire: drawn in screen space (1080 x 1920) over the picture: titles, chips
};

/** WhatIfWire: big word-synced captions in the lower third, three words at a time, the spoken word pops. */
export const Captions: React.FC<{ f: number; fps: number; words: Word[]; keys?: string[]; y?: number }> = ({ f, fps, words, keys = [], y = 1450 }) => {
  const t = f / fps;
  // the first phrase is up from frame 0 (the hook must read before the voice starts)
  let i = t < (words[0]?.s ?? 0) ? 0 : words.findIndex((w, k) => t >= w.s - 0.05 && t < (words[k + 1]?.s ?? w.e + 0.6) - 0.05);
  if (i < 0) return null;
  // phrases: up to 3 words, and a new phrase after any punctuation, so a caption never straddles two sentences
  let g0 = 0;
  for (let k = 0, n = 0; k <= i; k++) {
    if (k > 0 && (n >= 3 || /[.,!?;:]/.test(words[k - 1].p ?? ''))) { g0 = k; n = 0; }
    n++;
  }
  let g1 = g0;
  while (g1 < words.length && g1 - g0 < 3 && (g1 === g0 || !/[.,!?;:]/.test(words[g1 - 1].p ?? ''))) g1++;
  const group = words.slice(g0, g1);
  const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  // shrink a long phrase to fit 980 px (about 0.66 em per capital in this face at weight 800)
  const est = group.reduce((n, w) => n + w.w.length + 1, -1) * 0.66 * 100;
  const k = Math.min(1, 980 / est);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <text x={540} y={y} textAnchor="middle" fontFamily="Bricolage Grotesque" fontWeight={800} fontSize={88} stroke="#120C1E" strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">
        {group.map((w, j) => {
          const on = g0 + j === i;
          const key = keys.includes(norm(w.w));
          return (
            <tspan key={j} fill={key ? '#FF8A3D' : on ? '#FFFFFF' : '#F6EFE3'} fontSize={(on ? 100 : 84) * k} opacity={g0 + j <= i ? 1 : 0.45}>
              {(j ? ' ' : '') + w.w.toUpperCase()}
            </tspan>
          );
        })}
      </text>
    </svg>
  );
};

export const Episode: React.FC<EpisodeProps> = ({ timeline: tl, shots, looks = {}, grain = true, vignette = true, bg = '#0E0C1E', vertical, words, keys, Screen }) => {
  const W = vertical ? 1080 : 1920;
  const H = vertical ? 1920 : 1080;
  const f = useCurrentFrame();
  const seg = segAt(tl, f);
  const Shot = shots[seg.shot];
  const info = tl.shots.find((s) => s.id === seg.shot);
  const run = lookRuns(tl).find((r) => f >= r.a && f < r.b);
  const def = run ? looks[run.look] : undefined;
  const lv = run ? Math.min(clamp((f - run.a + 1) / 2), clamp((run.b - f) / 2)) : 0;
  const jitter = def?.jitter && lv > 0 ? Math.sin(f * 13.7) * def.jitter * lv : 0;
  const { flash, x, y } = fxAt(tl, f);
  const A = tl.audio;
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <AbsoluteFill style={{ transform: `translate(${x + jitter}px, ${y}px) scale(${x || y ? 1.02 : 1})`, filter: def?.grade && lv > 0 ? def.grade(lv) : undefined }}>
        <ShotFrame vertical={vertical}>{Shot ? <Shot t={clockAt(seg, f)} len={info?.len ?? seg.b - seg.a} f={f} /> : null}</ShotFrame>
      </AbsoluteFill>
      <Grade f={f} grain={grain} vignette={vignette} W={W} H={H} />
      {def?.Overlay && run ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, opacity: lv }}>
          <def.Overlay f={f} lv={lv} p={clamp((f - run.a) / (run.b - run.a))} n={run.n} />
        </svg>
      ) : null}
      {Screen ? <AbsoluteFill><Screen f={f} fps={tl.fps} /></AbsoluteFill> : null}
      {vertical && words ? <Captions f={f} fps={tl.fps} words={words} keys={keys} /> : null}
      {flash ? <AbsoluteFill style={{ backgroundColor: flash.color, opacity: flash.o }} /> : null}
      {A.voice ? <Audio src={staticFile(A.voice)} volume={A.voiceVol ?? 1} /> : null}
      {A.sfx ? <Audio src={staticFile(A.sfx)} volume={A.sfxVol ?? 1} /> : null}
      {A.music ? <Audio src={staticFile(A.music)} volume={A.musicVol ?? 1} /> : null}
    </AbsoluteFill>
  );
};

/** The storyboard: frame i is shot i at its key frame, no audio, no look. Render it with scripts/stills.mjs. */
export const Board: React.FC<{ timeline: Timeline; shots: ShotMap; grain?: boolean; vignette?: boolean; bg?: string; vertical?: boolean }> = ({ timeline: tl, shots, grain = true, vignette = true, bg = '#0E0C1E', vertical }) => {
  const f = useCurrentFrame();
  const info = tl.shots[Math.min(f, tl.shots.length - 1)];
  const Shot = shots[info.id];
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <ShotFrame vertical={vertical}>{Shot ? <Shot t={info.key} len={info.len} f={info.first + info.key} /> : null}</ShotFrame>
      <Grade f={info.key} grain={grain} vignette={vignette} W={vertical ? 1080 : 1920} H={vertical ? 1920 : 1080} />
    </AbsoluteFill>
  );
};

/** Bundle an episode for the registry: the main composition and its storyboard. */
export const defineEpisode = (id: string, p: EpisodeProps) => ({
  id,
  total: p.timeline.total,
  shotCount: p.timeline.shots.length,
  vertical: !!p.vertical,
  Main: () => <Episode {...p} />,
  Board: () => <Board timeline={p.timeline} shots={p.shots} grain={p.grain} vignette={p.vignette} bg={p.bg} vertical={p.vertical} />,
});
export type EpisodeDef = ReturnType<typeof defineEpisode>;
