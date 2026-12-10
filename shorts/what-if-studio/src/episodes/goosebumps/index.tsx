import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S14, S11, S12, S13, S15 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const goosebumps = defineEpisode("Goosebumps", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S14, S11, S12, S13, S15 },
  vertical: true,
  words: words as Word[],
  keys: ["goosebumps", "fur", "lost", "hair", "muscle", "root", "cold", "scared", "stand", "warm", "bigger", "bumps", "2020", "harvard", "stem", "mice", "music", "chorus"],
  Screen: hookScreen("FUR YOU\nLOST?", until),
});
