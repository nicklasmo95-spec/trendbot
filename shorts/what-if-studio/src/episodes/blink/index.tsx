import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S14, S15, S4, S5, S6, S7, S16, S8, S9, S10, S11, S12, S13, S17 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const blink = defineEpisode("Blink", {
  timeline: TL,
  shots: { S1, S2, S3, S14, S15, S4, S5, S6, S7, S16, S8, S9, S10, S11, S12, S13, S17 },
  vertical: true,
  words: words as Word[],
  keys: ["blind", "hour", "blink", "15", "20", "minute", "10%", "shut", "black", "brain", "fills", "gap", "screens", "half", "dries", "blinking"],
  Screen: hookScreen("1 HOUR BLIND\nEVERY DAY?", until),
});
