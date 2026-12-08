import React from 'react';
import { defineEpisode, Timeline, Word, FONT, UI, backOut, clamp } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 } from './shots';

const TL = timeline as Timeline;
const shotAt = (f: number) => TL.segments.find((s) => f >= s.a && f < s.b)?.shot;
const firstFrame = (id: string) => TL.segments.find((s) => s.shot === id)?.a ?? 0;

// Screen space (1080 x 1920): a PAIN: OFF chip through the three demos, and the title over the rooftop.
const Screen: React.FC<{ f: number }> = ({ f }) => {
  const shot = shotAt(f) ?? '';
  const demo = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'].includes(shot);
  const tt = f - firstFrame('S7');
  const pop = (d: number) => backOut(clamp((tt - d) / 9));
  const blink = Math.floor(f / 6) % 2 ? 1 : 0.55;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      {demo ? (
        <g transform="translate(540 250)">
          <rect x={-210} y={-50} width={430} height={100} rx={50} fill={UI.pill} opacity={0.6} />
          <circle cx={-165} cy={0} r={14} fill={UI.bad} opacity={blink} />
          <text x={20} y={17} textAnchor="middle" fontFamily={FONT.ui} fontSize={48} fill={UI.text} letterSpacing={6}>
            PAIN: <tspan fill={UI.live}>OFF</tspan>
          </text>
        </g>
      ) : null}
      {shot === 'S7' ? (
        <g fontFamily={FONT.title} textAnchor="middle" stroke="#1A1230" paintOrder="stroke" strokeLinejoin="round">
          <g transform={`translate(540 300) scale(${pop(2)})`}>
            <text fontWeight={600} fontSize={70} letterSpacing={4} fill="#F6EFE3" strokeWidth={10}>WHAT IF YOU COULD</text>
          </g>
          <g transform={`translate(540 440) scale(${pop(5)})`}>
            <text fontWeight={800} fontSize={124} fill={C_OR} strokeWidth={16}>SWITCH OFF</text>
          </g>
          <g transform={`translate(540 600) scale(${pop(8) * (tt > 20 && tt < 32 ? 1 + 0.12 * Math.sin(((tt - 20) / 12) * Math.PI) : 1)})`}>
            <text fontWeight={800} fontSize={150} fill="#FFE27A" strokeWidth={16}>PAIN?</text>
          </g>
        </g>
      ) : null}
    </svg>
  );
};
const C_OR = '#FF8A3D';

export const painOff = defineEpisode('PainOff', {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 },
  vertical: true,
  words: words as Word[],
  keys: ['toe', 'nothing', 'burning', 'pan', 'staircase', 'laughing', 'pain', 'real', 'gene', 'six', 'tongues', 'lips', 'never'],
  Screen,
});
