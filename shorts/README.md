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
| `upload_youtube.py` | YouTube Data API-upload, enkelt eller daglig kø med planlagt udgivelse |

## Daglig automatisering (Windows)
Task Scheduler → dagligt kl. 09:00 →
`python C:\path\trendbot\shorts\upload_youtube.py --queue C:\path\output --publish-at 17:00`
Hold 7-14 videoer i køen. Rendering af nye videoer kræver stadig et manuskript (Claude + skillen).
