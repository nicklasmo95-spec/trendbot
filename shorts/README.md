# Faceless Shorts Generator

Script-JSON → færdig vertikal YouTube Short (1080x1920, 30 fps) med 2D-kodeanimation, voiceover,
lydeffekter og ord-synkroniserede undertekster. Ingen stock-footage, ingen betalte API'er.

Claude-skillen ligger i `.claude/skills/faceless-shorts-generator/SKILL.md` — skriv `/faceless-shorts-generator <emne>`.

## Installation (din PC)
```bash
pip install -r shorts/requirements.txt
# ffmpeg skal være på PATH (Windows: winget install ffmpeg)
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
| `brand/` | Kanal "What If Wire": avatar, banner, vandmærke, kanaltekst (`make_brand.py` genskaber dem) |

## Flow
idé → manuskript + faktatjek → `make_short.py` → `short-reviewer` (FIX-loop) → `upload_youtube.py --queue` → `track_performance.py`

## Daglig automatisering (Windows)
Task Scheduler → dagligt kl. 09:00 →
`python C:\path\trendbot\shorts\upload_youtube.py --queue C:\path\output --publish-at 17:00`
Hold 7-14 videoer i køen. Rendering af nye videoer kræver stadig et manuskript (Claude + skillen).
