import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { makeScreen } from '../wiw';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 } from './shots';

const TL = timeline as Timeline;

export const totalRecall = defineEpisode('TotalRecall', {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14 },
  vertical: true,
  words: words as Word[],
  keys: ['once', 'remember', 'page', 'test', 'full', 'marks', 'mean', 'forget', 'genius', 'real', 'jill', 'price', 'fourteen', 'burden', 'single'],
  Screen: makeScreen(TL, { chip: ['MEMORY:', '100%'], chipShots: ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8'], titleShot: 'S9', lines: ['WHAT IF YOU', 'NEVER', 'FORGOT?'] }),
});
