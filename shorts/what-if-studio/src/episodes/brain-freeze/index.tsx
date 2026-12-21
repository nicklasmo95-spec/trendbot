import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S15, S10, S11, S12, S13, S14 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S2")?.b ?? 0;

export const brainFreeze = defineEpisode("BrainFreeze", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S15, S10, S11, S12, S13, S14 },
  vertical: true,
  words: words as Word[],
  keys: ["brain", "pain", "freeze", "hurts", "sensors", "ice", "cold", "roof", "artery", "widens", "blood", "nerves", "forehead", "13", "volunteers", "fix", "tongue", "works"],
  Screen: hookScreen("YOUR BRAIN\nCAN'T FEEL\nPAIN", until),
});
