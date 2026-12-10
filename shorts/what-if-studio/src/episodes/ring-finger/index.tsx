import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S14, S10, S11, S15, S12, S13 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const ringFinger = defineEpisode("RingFinger", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S14, S10, S11, S15, S12, S13 },
  vertical: true,
  words: words as Word[],
  keys: ["ring", "stuck", "table", "middle", "thumb", "index", "pinky", "budge", "muscle", "forearm", "bands", "tendons", "bonus", "escape", "other"],
  Screen: hookScreen("CAN YOU LIFT\nYOUR RING FINGER?", until),
});
