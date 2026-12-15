import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S14, S5, S6, S7, S12, S8, S13, S9, S10, S11 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S1")?.b ?? 0;

export const candle = defineEpisode("Candle", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S14, S5, S6, S7, S12, S8, S13, S9, S10, S11 },
  vertical: true,
  words: words as Word[],
  keys: ["candle", "2.6", "kilometers", "48", "2015", "stars", "faintest", "limit", "darkness", "handful", "light", "city", "pollution", "dark"],
  Screen: hookScreen("HOW FAR\nCAN YOU SEE\nA CANDLE?", until),
});
