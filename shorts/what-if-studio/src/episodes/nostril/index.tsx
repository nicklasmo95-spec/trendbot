import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S11, S2, S3, S4, S5, S12, S6, S7, S13, S8, S9, S10 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S1")?.b ?? 0;

export const nostril = defineEpisode("Nostril", {
  timeline: TL,
  shots: { S1, S11, S2, S3, S4, S5, S12, S6, S7, S13, S8, S9, S10 },
  vertical: true,
  words: words as Word[],
  keys: ["one", "two", "nostrils", "finger", "breathe", "nasal", "cycle", "swells", "shrinks", "swap", "airflow", "notice", "left", "lazy"],
  Screen: hookScreen("ONE NOSTRIL\nIS OFF", until),
});
