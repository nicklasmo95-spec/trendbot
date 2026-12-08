import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { makeScreen } from '../wiw';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 } from './shots';

const TL = timeline as Timeline;

export const noSleep = defineEpisode('NoSleep', {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13 },
  vertical: true,
  words: words as Word[],
  keys: ['midnight', 'awake', 'book', 'homework', 'sunrise', 'tired', 'sleep', 'eight', 'real', 'bad', 'mice', 'sixty', 'percent', 'waste', 'junk'],
  Screen: makeScreen(TL, { chip: ['SLEEP:', 'NEVER'], chipShots: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'], titleShot: 'S8', lines: ['WHAT IF YOU', 'NEVER', 'SLEPT?'] }),
});
