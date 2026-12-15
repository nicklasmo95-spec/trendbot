import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S14, S6, S11, S7, S8, S9, S12, S10, S13 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S1")?.b ?? 0;

export const champagne = defineEpisode("Champagne", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S14, S6, S11, S7, S8, S9, S12, S10, S13 },
  vertical: true,
  words: words as Word[],
  keys: ["twelve", "fizzy", "flat", "bubbles", "2003", "England", "both", "five", "third", "reaction", "worse", "gas", "stomach", "gut", "faster", "sipping", "slowly"],
  Screen: hookScreen("WHY DOES\nCHAMPAGNE\nHIT FASTER?", until),
});
