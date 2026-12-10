import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S6, S7, S16, S8, S17, S9, S10, S11, S12, S13, S14, S15 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const stomach = defineEpisode("Stomach", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S16, S8, S17, S9, S10, S11, S12, S13, S14, S15 },
  vertical: true,
  words: words as Word[],
  keys: ["growl", "hunger", "cleaning", "empty", "wave", "90", "minutes", "migrating", "motor", "complex", "leftover", "bacteria", "gas", "fluid", "drum", "chores", "snack", "meals"],
  Screen: hookScreen("WHY DOES YOUR\nSTOMACH GROWL?", until),
});
