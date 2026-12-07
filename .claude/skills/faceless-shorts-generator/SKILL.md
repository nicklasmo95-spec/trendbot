---
name: faceless-shorts-generator
description: Skaber komplette "faceless" YouTube Shorts (manuskript, visuel shotlist, 2D-kodeanimationer, voiceover og ord-synkroniserede undertekster) og kan automatisere daglig upload til YouTube. Brug ved /faceless-shorts, eller når brugeren beder om en Short/video.
---

# Faceless YouTube Shorts Generator

Pipelinen ligger i `shorts/` (se `shorts/README.md`). Én video = én script-JSON i kanalens `scripts/`.

## Trin 0: Vælg kanal (altid først)
| Kanal | Sæt i hver kommando | Kanalmappe (`<K>`) | Stilarter |
|---|---|---|---|
| What If Wire (videnskab/krop) | *(intet)* | `shorts/` | deep_dive, inside_out |
| The Unknown & Unsolved World (mysterier, steder, mærkelig historie) | `SHORTS_CHANNEL=unknownworld` | `shorts/channels/unknownworld/` | stick_figure — **brug skillen `/stick-figure`** til produktionen (Trin 2 her gælder ikke) |

Spørg, hvis det ikke fremgår af emnet. Alle stier nedenfor (`shorts/scripts/`, `shorts/output/`, `shorts/library.jsonl`, `shorts/performance_log.csv`, `shorts/channel.json`, `shorts/brand/CHANNEL.md`) betyder **kanalens** mappe `<K>` (for unknownworld ligger CHANNEL.md direkte i `<K>`). Læs `<K>/CHANNEL.md` før emnevalg: den viser, hvad der allerede er lavet, og hvad der har virket.
Unknown World-regler oveni: hook'en er et konkret sted, navn eller dødstal (aldrig "mystery"/"glitch" alene), og YouTube-titlen skal give mening uden emoji. Manuskriptreglerne (Trin 1) gælder også for stick-figure-videoerne.

## Trin 1: Planlægning & faktatjek
1. Hvis brugeren ikke har valgt stil, foreslå én ud fra emnet (nøglen i parentes er `style` i JSON):
   - **Dark Atlas** (`dark_atlas`): forbudte/forbandede steder og tabt historie med kort.
   - **Deep Dive** (`deep_dive`): "Hvad sker der hvis..." videnskab og krop.
   - **Night File** (`night_file`): uløste mysterier og true crime.
   - **Inside Out** (`inside_out`): flade 2D røntgen-/anatomiforklaringer.
   - **Stick Story** (`stick_story`): tændstikmand-overlevelse ("Hvad ville du gøre?").
   - **Paper Atlas** (`paper_atlas`): historie med papir-udklip og kort.
2. Skriv manuskriptet efter de **faste regler** (håndhæves af `shorts/rules.py`; `make_short.py` nægter at rendere, og `review_short.py` giver hard fail ved brud):
   1. **Længde: 75-90 ord** i alt (ca. 30-35 sek).
   2. **Hook: første sætning maks. 12 ord**, og den starter direkte på den mest ekstreme konsekvens eller et konkret tal ("One man hiccuped nonstop for 68 years."). Ingen opvarmning ("What happens if", "Did you know", "Imagine", "Here's", "So"). Ingen "…". Scene 1 viser hook'en i fuld størrelse fra første billede.
   3. **Ingen gentagne pointer** (hver sætning skal sige noget nyt). **Ingen CTA** ("follow for more", "comment", "save this", "subscribe"). Sidste scene er en **halv sætning uden slutpunktum**, der grammatisk løber direkte ind i videoens første ord (seamless loop). Eksempel: slut "…and doctors still can't explain how" → start "One man hiccuped nonstop for 68 years." Læs sidste linje + første sætning højt: det skal være én korrekt sætning.
   4. **Visuelt skift mindst hvert 2,5 sek.** Renderen lægger selv zoom og spotlys hvert 2,2 sek, men skriv korte scener (maks. ca. 16 ord), og veksl mellem visual-typer (aldrig 3 ens i træk). **Samme ikon/organ må kun bruges én gang pr. video**, og brug standardikoner (question, warning, clock, brain, heart, eye) sparsomt. Foretræk counter, bars, map, stick og scene3d.
   5. **Undertekster:** maks. 3 ord ad gangen (automatisk). Tal farves automatisk. Angiv 1-3 `keywords` pr. scene (de vigtigste ord), så de også farves.
   Tjek altid med `python shorts/rules.py shorts/scripts/<slug>.json`, før du viser planen. Behold én "jeg"-linje (egen mening), fordi den beskytter indtjeningen.
   - Mål: mindst 70 % "Blev for at se mere" i Studio. Under 50 % betyder, at hook'en eller første billede ikke virker.
3. Shotlist: én scene pr. sætning/beat. Vælg for hver scene en `visual`-type:
   `title` (headline, icon, sub) · `counter` (from, to, prefix, suffix, decimals, label) ·
   `icon` (icon, label) · `bars` (title, items[{label, value, display, highlight}]) ·
   `list` (title, items[]) · `stick` (pose: stand|run|think|fall|celebrate|scared, bubble, icon, label) ·
   `map` (points[[x,y] 0-1], names[], seed, label) · `xray` (organ: brain|heart|lungs|stomach|eye, label).
   `scene3d` (scene, params, headline): 3D-maskotten (Three.js), renderet i headless Chromium. **Fast regel: scene 1 i hver video er en `scene3d`-hook.** Scener i `shorts/scene3d/scenes.js`: `hiccup` (params every) og `figure` med `params.action` = `heartbeat` | `hold_breath` | `peek` | `xray` | `stomach` | `idea` og `params.word` (kort lydord/tal ved figuren, fx "THUMP", "206"). Vælg den handling, der passer til emnet; mangler der en, så tilføj en ny gren i `figure` (frame 0 skal vise handlingen på sit højeste). Første gang på en ny Mac: `python -m playwright install chromium`.
   `clip` (grammar, cues[{at_frac, kind, text, sub, data}], data): animerede explainer-klip fra huashu-art-motion (`shorts/clipengine`, MIT), fuld skærm i kanalens farver. Brug 1-3 pr. video til at bryde skabelonen (QA advarer om ens opbygning). Testede grammatikker: `y5_kinetic_type` (store tal/påstande: kinds `number` data{value,suffix}, `point` text/sub/data{label,key}, `highlight` data{word}), `t3_finance_chart` (søjler/linjer med kilde: data{title, unit, source, chart:"bar", series[{label,value}], highlight{index,text,sub}}, kinds `bar` data{index}, `highlight`), `y3_whiteboard` (pen tegner: `title`, `point`, `draw` data{icon}, `highlight`). Brug `at_frac` (0-1 af scenen), ikke sekunder. Eksempel: `shorts/scripts/tests/hiccups_motion.json`. Kunststilene (Van Gogh m.fl.) i upstream-repoet er bevidst ikke taget med.
   Ikoner: heart, brain, lungs, skull, clock, globe, eye, warning, moon, magnifier, question.
4. Faktatjek hver påstand (brug websøgning). Markér usikre påstande og omformulér dem. Kildeangivelse i YouTube-beskrivelsen.
5. Vis manuskript + shotlist + faktatjek som en tabel, og spørg: *"Skal jeg bygge videoen ud fra denne plan? (Svar 'Ja' for at starte)"*

## Trin 2: Produktion (når brugeren svarer Ja)
1. Gem planen som `shorts/scripts/<slug>.json` i samme format som `shorts/scripts/example_no_sleep.json`
   (title, style, lang, voice, rate, scenes[{text, visual, keywords}], youtube{title, description, tags}).
   - Engelsk stemme: `en-US-AndrewMultilingualNeural` (standard; reserve: `en-US-AndrewNeural`). Dansk: `da-DK-JeppeNeural`, `"lang": "da"`.
   - YouTube-titel ≤ 100 tegn, inkl. `#Shorts`; 3-5 hashtags i beskrivelsen.
2. Hurtig kontrol: `python shorts/make_short.py shorts/scripts/<slug>.json --preview` → se PNG-kontaktarket og ret overlap.
3. Render: `python shorts/make_short.py shorts/scripts/<slug>.json --out <mappe>`
   - Output: `<slug>.mp4` (1080x1920, 30 fps, H.264/AAC) + `<slug>.json` (upload-metadata).
   - Undertekster er ord-synkroniserede og centreret (y≈1300) med highlight på det aktuelle ord.
   - Hvis log siger `TTS: espeak`, var edge-tts ikke tilgængelig (intet internet) — stemmen er robotagtig. Sig det til brugeren; upload ikke en espeak-version.
   - Over 60 sek → forkort manuskriptet og render igen.

## Trin 2b: QA-test (obligatorisk før upload)
1. Kald subagenten **`short-reviewer`** med stien til `<slug>.json`. Den kører `shorts/review_short.py`, ser key frames, bedømmer indholdet og skriver `final_verdict` i `<slug>.review.json`.
2. **FIX** → ret script-JSON efter agentens rettelser, render igen, review igen (maks. 2 runder). **REJECT** → dropp emnet eller skriv et nyt hook.
3. Vis brugeren: verdict, final score, forventet performance og top-3 rettelser.
`upload_youtube.py` nægter at uploade uden `final_verdict: PUBLISH`.

## Trin 3: Ny stil fra screenshots
1. Analysér farvepalet, stregtykkelse, baggrund, typografi og animationsrytme i de uploadede billeder.
2. Tilføj en ny nøgle i `STYLES` i `shorts/styles.py` (samme felter som de eksisterende).
3. Hvis stilen kræver en ny figur/ikon, tilføj en tegnefunktion i `shorts/visuals.py` (`ICONS` eller `VISUALS`). Design en **original** figur — kopiér aldrig beskyttede figurer.
4. Tilføj stilen til listen i Trin 1 i denne fil, og lav en `--preview` for at vise den.

## Trin 4: Publicering & automatisering
Standard er **manuel upload i YouTube Studio** via søndagsrutinen nedenfor. API-vejene herunder er kun relevante, hvis brugeren senere sætter Google API op:
- Kanal: se `<K>/channel.json` og `CHANNEL.md`. Hold dig til kanalens to stilarter de første 30 videoer. Hver kanal har sit eget YouTube-login (`<K>/token.json`): log ind med den rigtige kanal første gang.
- **Direkte (anbefalet):** `python shorts/upload_youtube.py <slug>.json` eller daglig kø:
  `python shorts/upload_youtube.py --queue <mappe> --publish-at 17:00` med `--batch 6` (planlægger en uge frem; se `shorts/SETUP.md`).
- **Zapier + Google Drive:** render med `--out` = Google Drive-synkmappen (fx `Videos to backup`). Hvis Google Drive- og Zapier YouTube-connectors er tilsluttet sessionen: find filen, hent delbart link, og kald Zapier YouTube "Upload Video" med titel/beskrivelse/tags fra `<slug>.json`. Er connectors ikke tilsluttet, sig det — lad være med at lade som om uploaden er sket.
- **Læring:** kør `python shorts/track_performance.py` dagligt. Efter 10 uploads kalibrerer `short-reviewer` sine forventninger mod kanalens egne visningstal.

## Autonom tilstand (server, `MODE=auto`)
Når prompten siger "autonomous mode": spring bekræftelsen i Trin 1.5 over, men
- vælg et emne i nichen (`shorts/channel.json`), som ikke findes i `shorts/library.jsonl` (tjek titler og topic-ord),
- variér hook-åbning, scenerækkefølge og afslutning i forhold til de seneste 5 videoer,
- faktatjek med websøgning og drop påstande, du ikke kan finde en kilde til,
- gem kun script-JSON i `shorts/scripts/queue/`. Rendering, review og upload klarer `daily_server.sh`.

## Indtjening
- `python shorts/monetization.py` viser fremskridt mod YPP (500/3M og 1.000/10M Shorts-visninger på 90 dage).
- Hver 8.-10. godkendte Short: foreslå en lang samlevideo med `python shorts/compile_long.py <metas> --title "..."` (8+ min).

## Søndagsrutine (manuel upload, ingen API) — standard
Når brugeren skriver "søndag", "ugens videoer" eller lignende, så kør i denne rækkefølge:
1. Hvis `shorts/token.json` findes: kør `python shorts/track_performance.py` (henter 48-timerstal for alle videoer på kanalen). Spørg kun brugeren om tal for videoer, den ikke kunne logge, og om "Blev for at se mere", hvis kolonnen `stayed_pct` er tom. Ellers: `python shorts/weekly.py status`. For hver video under "uploaded, waiting for views": spørg brugeren om visninger, likes og kommentarer fra YouTube Studio (Analytics → video → de første 48 timer), og log dem med `python shorts/weekly.py views <slug> <views> <likes> <comments> --stayed <"Blev for at se mere" %> --avg <gns. visningsvarighed i sek>`. "Blev for at se mere" er det vigtigste Shorts-tal: sammenlign hooks på det.
2. Kort læring: hvis loggen har ≥ 5 videoer, vis de 2 bedste og de 2 dårligste og hvad de har til fælles (emne, hook, længde). Brug det ved emnevalget.
3. Lav 7 nye Shorts (Trin 1-2b). Hvert manuskript skal godkendes af brugeren, og hver video skal have PUBLISH fra `short-reviewer`.
4. `python shorts/weekly.py plan --start <mandag>` → åbn `shorts/output/UPLOAD_PLAN.md` for brugeren (`open`). Brugeren uploader og planlægger i YouTube Studio.
5. Når brugeren siger, at det er uploadet: `python shorts/weekly.py uploaded <slug> ...` (lægger videoerne i kopi-tjekkets historik).
6. `git add shorts/library.jsonl shorts/performance_log.csv && git commit -m "Uge <n>" && git push`. Kopi-historikken (`library.jsonl`) ligger i repoet, så Mac og cloud-sessioner deler den. Kør altid `git pull` før en ny uge.
Hver 8.-10. upload: foreslå en lang samlevideo (`compile_long.py`). Ved milepæle: `python shorts/monetization.py --subs <n> --shorts-views-90d <n>` med tal fra Studio.
