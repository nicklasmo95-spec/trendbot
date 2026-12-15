import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S1")?.b ?? 0;

export const sore = defineEpisode("Sore", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 },
  vertical: true,
  words: words as Word[],
  keys: ["ten", "slow", "sore", "two", "lowering", "stretch", "tiny", "tears", "lactic", "hour", "repair", "one", "three", "skipped", "limped"],
  Screen: hookScreen("TEN SLOW\nSIT-DOWNS", until),
});
