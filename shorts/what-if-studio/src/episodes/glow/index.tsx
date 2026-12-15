import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { hookScreen } from '../factkit';
import { S1, S2, S3, S4, S13, S5, S6, S7, S8, S9, S10, S11, S12 } from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === "S1")?.b ?? 0;

export const glow = defineEpisode("Glow", {
  timeline: TL,
  shots: { S1, S2, S3, S4, S13, S5, S6, S7, S8, S9, S10, S11, S12 },
  vertical: true,
  words: words as Word[],
  keys: ["glows", "1,000", "faint", "2009", "darkness", "faces", "cells", "light", "energy", "4", "pitch-black", "nothing", "weak"],
  Screen: hookScreen("YOU GLOW\nIN THE DARK", until),
});
