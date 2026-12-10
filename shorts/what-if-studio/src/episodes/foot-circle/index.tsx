import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S16, S2, S3, S4, S5, S6, S7, S8, S9, S10, S17, S11, S12, S13, S14, S15 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const footCircle = defineEpisode("FootCircle", {
  timeline: TL,
  shots: { S1, S16, S2, S3, S4, S5, S6, S7, S8, S9, S10, S17, S11, S12, S13, S14, S15 },
  vertical: true,
  words: words as Word[],
  keys: ["circle", "right", "foot", "6", "flips", "clockwise", "hand", "switched", "stop", "brain", "same", "side", "direction", "counterclockwise", "fight", "wins", "fail"],
  Screen: hookScreen("TRY THIS:\nFOOT VS HAND", until),
});
