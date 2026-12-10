import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S15, S5, S16, S6, S7, S8, S9, S10, S17, S11, S12, S13, S14, S18 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const taller = defineEpisode("Taller", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S15, S5, S16, S6, S7, S8, S9, S10, S17, S11, S12, S13, S14, S18 },
  vertical: true,
  words: words as Word[],
  keys: ["1", "centimeter", "taller", "morning", "where", "spine", "23", "discs", "water", "gravity", "shrink", "night", "soak", "astronauts", "3%", "space", "5", "spacesuits", "breakfast", "contest"],
  Screen: hookScreen("1 CM TALLER?", until),
});
