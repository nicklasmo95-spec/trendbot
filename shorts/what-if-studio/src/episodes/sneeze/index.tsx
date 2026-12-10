import { defineEpisode, Timeline, Word } from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import { makeScreen } from '../wiw';
import { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 } from './shots';

const TL = timeline as Timeline;

export const sneeze = defineEpisode('Sneeze', {
  timeline: TL,
  shots: { S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11, S12 },
  vertical: true,
  words: words as Word[],
  keys: ['sneeze', '8', 'meters', 'how', 'mit', 'cloud', 'tickle', 'brainstem', 'shut', '16', '160', 'myth', '1', '3', 'sunlight', 'brace'],
  Screen: makeScreen(TL, { chip: ['SNEEZE:', '8 M'], chipShots: ['S1', 'S2'], titleShot: '-', lines: ['', '', ''] }),
});
