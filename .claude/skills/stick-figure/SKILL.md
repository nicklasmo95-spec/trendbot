---
name: stick-figure
description: Laver en stick-figure-Short (9:16, 30-40 sek) i /stick-figure-stilen fra artemnovitckii/claude-animation-skills, bygget ind i vores Shorts-pipeline (regler, edge-tts-stemme, QA, kopi-tjek, upload). Standardformat for The Unknown & Unsolved World. Brug ved /stick-figure, eller når brugeren beder om en stick-figure-/stickman-video.
---

# /stick-figure

Motoren ligger i `shorts/stickfig/` (MIT, upstream-commit i `UPSTREAM_COMMIT`). Én video = én mappe `<K>/reels/<slug>/`:
- `script.json`: samme format som alle andre Shorts (title, style `"stick_figure"`, voice, rate, slug, youtube, scenes). Hver scene har `"visual": {"type": "stickfig", "shot": "<unikt navn>"}`, så variationsreglen kan se, at skuddene er forskellige.
- `shots.js`: skudlisten. `SHOTS.push({start, end, tr: 'whip'|'cut', draw(ctx, lt, t)})` i sekunder af voiceoveren; `lt` = tid inde i skuddet.
- `cues.json` (valgfri): lydeffekter `[[sek, "navn", gain], ...]`. Navne: `shorts/stickfig/sound.py` → `SFX` (whoosh, thud, low_hit, rumble, hiss, bubble, pop, tick, chime, heartbeat, scribble, riser, moo, ...). Whooshes på `whip`-overgange lægges ind automatisk.
- `props.js` (valgfri): ekstra tegnefunktioner kun til denne video.

Kanal: The Unknown & Unsolved World → `SHORTS_CHANNEL=unknownworld`, `<K>` = `shorts/channels/unknownworld`. Læs `<K>/CHANNEL.md` før emnevalg.
Eksempel: `shorts/channels/unknownworld/reels/lake-nyos-one-night/`. Start altid derfra.

## Trin
1. **Manuskript + faktatjek** efter de faste regler i `faceless-shorts-generator` (75-90 ord, hook ≤ 12 ord der starter på tal/sted/konsekvens, ingen CTA, sidste linje er en halv sætning der løber ind i første ord, én "jeg"-linje). Upstream-skillens 110-120 ord og "what if"-hook gælder **ikke**: vores regler er målt på kanalens tal. Split hook'en i to scener, hvis den tager over 3,5 sek at sige (fx tal udtalt langt). Vis manuskript + skudplan + kilder, og spørg: *"Skal jeg bygge videoen ud fra denne plan? (Svar 'Ja' for at starte)"*
2. **Stemme:** `SHORTS_CHANNEL=unknownworld python shorts/stickfig/build.py <reel> --voice` → skriver `words.json` og printer, hvornår hver linje starter. Time skuddene efter ordenes tider i `words.json`.
3. **Skud:** skriv `shots.js`. 9-12 skud, de fleste 2-4 sek, ny idé = nyt skud, og noget nyt (pop, tag, kamerabevægelse, fald) mindst hvert 2,5 sek. Frame 0 skal vise hook'en fuldt (stort tal/billede, intet fade-in). Det sidste skud slutter ca. 0,6 sek efter stemmen.
   - Hold ansigter og vigtige ting ude af caption-båndet (y ca. 1250-1420) og inde i safe area (x 100-980, y 220-1500). Højre kant (x > 900) skal være rolig: YouTubes knapper ligger der.
   - Byggeklodser: `lib.js` (kf, ease, shapes, text), `chars.js` (`drawStick`; hat `'fedora'` er kanalens fortæller), `env.js` (himmel, sol, skyer, hav, skibe), `props.js` (`NARRATOR`, `LOCAL(cols)`, `C`, `handheld`, `nightSky`, `drawMoon`, `drawHills`, `drawLake`, `drawHut`, `drawCow`, `gasCloud`, `bubbles`, `drawPipe`, `mapCard` (Afrika), `drawPin`, `tag`, `bigNumber`, `cross`, `darkVignette`, `flashFrame`). Definér ikke `C`, `handheld`, `walkLegs`, `walkArms` igen i `shots.js`, de findes allerede.
   - Mangler et sted/en rekvisit: tilføj den i `shorts/stickfig/web/props.js`, hvis den kan genbruges, ellers i reel'ens `props.js`. Tegn originalt, aldrig kendte figurer eller logoer.
   - Kanalens maskotter (fra dec 2026, erstatter `NARRATOR` til nye videoer):
     - **Professor Dust** er fortælleren: `drawProfessor(ctx, {x, y, s, t, mood, props, flip, arms, bob, lean})`, hvor `mood` er `'warm'|'grave'|'wow'|'smug'|'scared'` og `props` er `'book'|'candle'|'both'|'none'`. Brug `'grave'` til dødsfald og mørke sager og `'wow'` til tal-afsløringer. Han er med i hook'en og i loop-linjen.
     - **Mr. Question** er logo og hjørne-cameo: `qCameo(ctx, t, k, mood, side)` med `k` 0→1 som ind-animation. Han står nederst i venstre hjørne (`side` -1, standard), fordi YouTubes knapper ligger i højre side, og hans fødder står oven på undertekstbåndet. Brug ham højst 1-2 gange pr. video, som reaktion på twistet. Enkeltfigur: `drawQMark(ctx, x, y, s, t, mood, {flip, noLegs, noArms, noBlink})`, hvor `mood` er `'calm'|'wow'|'suspicious'|'scared'`.
     - `drawStick` har to nye kroge: `headBack(ctx,hx,hy,hr)` tegnes bag hovedet (hår) og `headFront(ctx,hx,hy,hr)` oven på ansigtet (briller, overskæg).
4. **Stills:** `... build.py <reel> --stills 0,2,4.5,...` (et par sek inde i hvert skud) → saml dem til et kontaktark og se efter overlap med captions, figurer uden for billedet og tekst der kolliderer. Ret før fuld render.
5. **Lyd:** skriv `cues.json` mod ordtiderne (et slag på tallet i hook'en, et rumlen ved klimaks, osv.). Lyden sidder under stemmen.
6. **Byg:** `... build.py <reel>` → `<K>/output/<slug>.mp4` + `<slug>.json` (ca. 1-2 min). `--audio-only` remixer kun lyden.
7. **QA:** `SHORTS_CHANNEL=unknownworld python shorts/review_short.py <K>/output/<slug>.json`, derefter `short-reviewer`-agenten. Kun `PUBLISH` må uploades. Upload, søndagsrutine og `weekly.py` virker som for alle andre Shorts (`SHORTS_CHANNEL=unknownworld` foran).

## Opsætning (første gang på en ny maskine)
`pip install -r shorts/requirements.txt` (scipy, soundfile), Node.js 18+, og `cd shorts/stickfig && npm install && npx playwright install chromium`. Hvis den Chromium allerede findes et andet sted: `export SCENE3D_CHROMIUM=/sti/til/chrome`.
