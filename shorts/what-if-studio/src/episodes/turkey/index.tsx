import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S14, S4, S5, S6, S7, S8, S15, S9, S10, S16, S11, S12, S17, S13, S18 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const turkey = defineEpisode("Turkey", {
  timeline: TL,
  shots: { S1, S2, S3, S14, S4, S5, S6, S7, S8, S15, S9, S10, S16, S11, S12, S17, S13, S18 },
  vertical: true,
  words: words as Word[],
  keys: ["turkey", "crash", "tryptophan", "chicken", "soybeans", "double", "sandwich", "size", "3,000", "calories", "sugar", "alcohol", "rest", "digest", "warm", "eyelids", "blame"],
  Screen: hookScreen("IS IT REALLY\nTHE TURKEY?", until),
});
