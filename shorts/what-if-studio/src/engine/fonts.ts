import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import { STUDIO } from '../studio.config';

// Three faces: a heavy display face for the title card, a mono for on-screen readouts (timers, labels, chips),
// and a handwriting face for chalk and notes. The Google faces load at render time (they need a connection);
// a local title face from studio.config.ts loads from public/ and works offline.

// WhatIfWire: the faces are self-hosted in public/fonts/ (SIL OFL, fetched from Google Fonts once), so renders need
// no connection to Google at render time.
loadFont({ family: 'Bricolage Grotesque', url: staticFile('fonts/BricolageGrotesque-var.woff2'), weight: '200 800' });
loadFont({ family: 'Fragment Mono', url: staticFile('fonts/FragmentMono-400.woff2'), weight: '400' });
loadFont({ family: 'Kalam', url: staticFile('fonts/Kalam-400.woff2'), weight: '400' });
loadFont({ family: 'Kalam', url: staticFile('fonts/Kalam-700.woff2'), weight: '700' });
if (STUDIO.titleFont) loadFont({ family: STUDIO.titleFont.family, url: staticFile(STUDIO.titleFont.file), weight: STUDIO.titleFont.weight });

export const FONT = {
  title: STUDIO.titleFont ? STUDIO.titleFont.family : 'Bricolage Grotesque',
  ui: 'Fragment Mono',
  hand: 'Kalam',
};
