import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S6, S7, S14, S8, S15, S9, S10, S11, S12, S13 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const yawn = defineEpisode("Yawn", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S14, S8, S15, S9, S10, S11, S12, S13 },
  vertical: true,
  words: words as Word[],
  keys: ["half", "yawn", "55%", "5", "minutes", "word", "babies", "womb", "11", "cool", "brain", "dogs", "owners", "know", "three", "promise"],
  Screen: hookScreen("HALF OF YOU\nWILL YAWN", until),
});
