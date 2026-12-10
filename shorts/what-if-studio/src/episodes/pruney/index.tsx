import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S14, S4, S5, S6, S7, S15, S8, S16, S9, S10, S17, S18, S11, S19, S12, S13 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S1")?.b ?? 0;

export const pruney = defineEpisode("Pruney", {
  timeline: TL,
  shots: { S1, S2, S3, S14, S4, S5, S6, S7, S15, S8, S16, S9, S10, S17, S18, S11, S19, S12, S13 },
  vertical: true,
  words: words as Word[],
  keys: ["5", "minutes", "wrinkle", "purpose", "skin", "nerves", "blood", "shrink", "1935", "cut", "tire", "treads", "water", "12%", "2014", "difference", "clever", "wet"],
  Screen: hookScreen("WHY DO FINGERS\nWRINKLE?", until),
});
