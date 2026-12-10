import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S16, S5, S6, S7, S8, S9, S10, S11, S12, S13, S17, S14, S15 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const tickle = defineEpisode("Tickle", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S16, S5, S6, S7, S8, S9, S10, S11, S12, S13, S17, S14, S15 },
  vertical: true,
  words: words as Word[],
  keys: ["brain", "cancels", "tickles", "cerebellum", "predicts", "zero", "surprise", "full", "1999", "robot", "delay", "0.2", "ticklish", "eyes", "nothing"],
  Screen: hookScreen("WHY CAN'T YOU\nTICKLE YOURSELF?", until),
});
