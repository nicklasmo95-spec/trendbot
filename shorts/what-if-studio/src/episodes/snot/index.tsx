import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S6, S14, S7, S15, S8, S9, S10, S11, S16, S12, S13 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const snot = defineEpisode("Snot", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S14, S7, S15, S8, S9, S10, S11, S16, S12, S13 },
  vertical: true,
  words: words as Word[],
  keys: ["1", "liter", "snot", "nose", "sinuses", "trap", "dust", "pollen", "bacteria", "viruses", "cilia", "throat", "10", "swallow", "acid", "healthy"],
  Screen: hookScreen("HOW MUCH SNOT\nDO YOU SWALLOW?", until),
});
