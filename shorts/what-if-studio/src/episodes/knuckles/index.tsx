import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S12, S4, S5, S6, S7, S13, S8, S9, S10, S11 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S1")?.b ?? 0;

export const knuckles = defineEpisode("Knuckles", {
  timeline: TL,
  shots: { S1, S2, S3, S12, S4, S5, S6, S7, S13, S8, S9, S10, S11 },
  vertical: true,
  words: words as Word[],
  keys: ["crack", "knuckle", "pop", "gas", "bubble", "2015", "MRI", "arthritis", "left", "twice", "60", "neither", "Ig", "Nobel"],
  Screen: hookScreen("CRACK ONE\nKNUCKLE. NOW.", until),
});
