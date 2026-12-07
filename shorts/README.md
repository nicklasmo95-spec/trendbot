# Faceless Shorts Generator

Script-JSON → færdig vertikal YouTube Short (1080x1920, 30 fps) med 2D-kodeanimation, voiceover,
lydeffekter og ord-synkroniserede undertekster. Ingen stock-footage, ingen betalte API'er.

Claude-skillen ligger i `.claude/skills/faceless-shorts-generator/SKILL.md` — skriv `/faceless-shorts-generator <emne>`.

**Opsætning trin for trin: se [`SETUP.md`](SETUP.md).**

## Installation (kort)
```bash
pip install -r shorts/requirements.txt
# ffmpeg skal være på PATH (Mac: brew install ffmpeg)
# valgfri offline-fallback-stemme: espeak-ng
```

## Brug
```bash
python shorts/make_short.py shorts/scripts/example_no_sleep.json --preview   # hurtigt kontaktark (PNG)
python shorts/make_short.py shorts/scripts/example_no_sleep.json --out shorts/output
python shorts/upload_youtube.py shorts/output/what-happens-if-you-never-sleep.json
```

| Fil | Hvad |
|---|---|
| `make_short.py` | Tidslinje, lydmix, frame-rendering (multiprocess), ffmpeg-eksport, metadata-JSON |
| `visuals.py` | 8 scenetyper (title, counter, icon, bars, list, stick, map, xray) + 11 ikoner |
| `styles.py` | 5 stilarter: deep_dive, night_file, inside_out, stick_story, paper_atlas |
| `tts.py` | edge-tts (neural stemme, ord-tidsstempler) → fallback espeak-ng (offline) |
| `review_short.py` | Automatisk QA: hook, tempo, loudness, sorte frames, stillestående scener, Shorts-UI-zoner, SEO → score + kontaktark |
| `.claude/agents/short-reviewer.md` | QA-agent: teknik (50%) + indholdsbedømmelse (50%) → PUBLISH/FIX/REJECT + forventet performance |
| `upload_youtube.py` | YouTube Data API-upload, enkelt eller daglig kø; blokerer alt der ikke er PUBLISH |
| `track_performance.py` | Henter visninger efter 48 t → `performance_log.csv` → kalibrerer agentens forventninger |
| `similarity.py` | Sammenligner nye videoer med alle tidligere (tekst, emne, hook, scener, frames, afslutning) → stopper gentagelser |
| `weekly.py` | Søndagsrutine uden API: status, upload-plan til Studio, markér uploadet, log visninger |
| `monetization.py` | Fremskridt mod YPP + indtægtsestimat |
| `compile_long.py` | Samler godkendte Shorts til én 16:9-video med kapitler (lange videoer betaler langt mere pr. visning) |
| `channel.json` | Kanalens niche (stilarter, sprog) som QA'en tjekker mod |
| `deploy/` | `setup_mac.sh`, `install_launchd.sh`, `setup_gcp.sh`, `daily_server.sh` |
| `brand/` | Kanal "What If Wire": avatar, banner, vandmærke, kanaltekst (`make_brand.py` genskaber dem) |

## Flere kanaler
Én pipeline, flere YouTube-kanaler. Vælg kanal med `SHORTS_CHANNEL` foran kommandoen:

| Kanal | `SHORTS_CHANNEL` | Mappe | Stilarter |
|---|---|---|---|
| What If Wire | *(ingen, standard)* | `shorts/` | deep_dive, inside_out |
| The Unknown & Unsolved World | `unknownworld` | `shorts/channels/unknownworld/` | stick_figure (`/stick-figure`) |

```bash
export SHORTS_CHANNEL=unknownworld
python shorts/stickfig/build.py shorts/channels/unknownworld/reels/lake-nyos-one-night
python shorts/weekly.py status
```
Hver kanal har sin egen `channel.json`, `CHANNEL.md`, `scripts/`, `output/`, `library.jsonl` (kopi-tjek), `performance_log.csv` og `token.json` (YouTube-login). Koden, stilarterne og 3D-maskotten er fælles; maskotten får kanalens tøj via `mascot` i stilen. Ny kanal: lav `shorts/channels/<id>/channel.json` (se `chan.py`).

## Stick-figure-reels (`/stick-figure`)
`stickfig/` er stick-figure-motoren fra [claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills) (MIT, upstream-commit i `stickfig/UPSTREAM_COMMIT`), koblet på vores pipeline: edge-tts-stemme med ordtider, `rules.py`, samme metadata-JSON som `make_short.py` (så QA, kopi-tjek og upload virker), egne mystery-rekvisitter (`stickfig/web/props.js`) og et roligt mystery-underlægningsspor (`stickfig/sound.py`). En video er en mappe med `script.json`, håndskrevet `shots.js` og `cues.json`. Opskrift: `.claude/skills/stick-figure/SKILL.md`.
Kræver Node.js og `cd shorts/stickfig && npm install` (Playwright til Node).

## Flow
idé → manuskript + faktatjek → `make_short.py` → `short-reviewer` (FIX-loop) → `upload_youtube.py --queue` → `track_performance.py`

## Automatisering
Mac: `upload_youtube.py --queue shorts/output --publish-at 17:00 --batch 6` planlægger en uge frem. Server: `deploy/daily_server.sh` (se SETUP.md, del D).

## 3D-scener (test)
Visual-typen `scene3d` renderer en Three.js-scene (`scene3d/scenes.js`) frame for frame i headless Chromium og lægger den ind som et lag med en skarp 2D-overskrift ovenpå. Rammerne caches i `output/.scene3d/`. Eksempel: `scripts/tests/hiccups_3d_hook.json` (scene 1 i 3D, resten 2D).
Kræver `pip install playwright` og `python -m playwright install chromium`. Hvis Playwright vil have en anden Chromium, så sæt `SCENE3D_CHROMIUM=/sti/til/chrome`.
Tid: ca. 0,2-0,3 sek pr. frame, så en hook-scene på 3 sek tager ca. 20-30 sek.

## Explainer-klip (huashu-art-motion)
Visual-typen `clip` bruger klip-motoren fra [huashu-art-motion](https://github.com/alchaincyf/huashu-art-motion) (MIT, kopieret til `clipengine/`, upstream-commit i `clipengine/UPSTREAM_COMMIT`). `motionclips.py` laver en 1080x1920-spec i kanalens farver, renderer den i headless Chromium og lægger rammerne ind som en fuldskærmsscene. Captions tegnes ovenpå. Tid: ca. 10-20 sek pr. klip.
Kræver det samme som 3D-scenerne (`playwright` + Chromium; `SCENE3D_CHROMIUM` bruges også her).
