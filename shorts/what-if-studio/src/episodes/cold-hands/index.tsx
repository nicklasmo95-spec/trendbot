import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S14, S5, S6, S7, S15, S8, S9, S10, S11, S17, S12, S13, S18, S19 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const coldHands = defineEpisode("ColdHands", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S14, S5, S6, S7, S15, S8, S9, S10, S11, S17, S12, S13, S18, S19 },
  vertical: true,
  words: words as Word[],
  keys: ["cold", "sacrifices", "fingers", "37", "15", "vessels", "clamp", "organs", "pale", "numb", "heart", "brain", "10", "hunting", "flush", "ice"],
  Screen: hookScreen("WHY DO HANDS\nFREEZE FIRST?", until),
});
