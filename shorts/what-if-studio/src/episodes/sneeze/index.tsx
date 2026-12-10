import React from 'react';
import { defineEpisode, Timeline, Word, FONT, backOut, clamp } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 } from './shots';

const TL0 = timeline as Timeline;
const endS2 = TL0.segments.find((s) => s.shot === 'S2')?.b ?? 0;

// Screen space: the hook's number, big in the sky from frame 0 until the "How?" close-up ends.
const Screen: React.FC<{ f: number }> = ({ f }) => {
  if (f >= endS2) return null;
  const s = f < 2 ? 1 : 1 + 0.06 * Math.sin(Math.min(1, f / 10) * Math.PI);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(540 330) scale(${s * backOut(clamp((f + 6) / 6))})`} fontFamily={FONT.title} fontWeight={800} textAnchor="middle" stroke="#1A1230" strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">
        <text fontSize={150} fill="#FFE27A">8 METERS?</text>
      </g>
    </svg>
  );
};

const TL = timeline as Timeline;

export const sneeze = defineEpisode('Sneeze', {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 },
  vertical: true,
  words: words as Word[],
  keys: ['sneeze', '8', 'meters', 'how', 'mit', 'cloud', 'tickle', 'brainstem', 'shut', '16', '160', 'myth', '1', '3', 'sunlight', 'brace'],
  Screen,
});
