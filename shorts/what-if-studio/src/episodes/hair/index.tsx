import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S1")?.b ?? 0;

export const hair = defineEpisode("Hair", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10 },
  vertical: true,
  words: words as Word[],
  keys: ["100", "hairs", "bald", "100,000", "two", "seven", "rests", "falls", "clocks", "one", "ten", "resting", "new", "panic", "hairbrush"],
  Screen: hookScreen("100 HAIRS\nA DAY?", until),
});
