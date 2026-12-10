"""WhatIfWire: hand a finished vertical What If episode to the Shorts pipeline (QA, weekly plan, upload).

python <skill>/scripts/publish_short.py <slug>          (run from the studio folder, after master.py)

Copies out/<slug>/<slug>-final.mp4 to shorts/output/wi-<slug>.mp4 and writes shorts/output/wi-<slug>.json with the
metadata the uploader and review_short.py read. Title, description and tags come from episode.json "youtube":
  "youtube": {"title": "... #Shorts", "description": "...", "tags": ["Shorts", ...]}
The description gets the episode's sources ("science") appended.
"""
import json, pathlib, shutil, subprocess, sys

slug = sys.argv[1]
studio = pathlib.Path.cwd()
shorts = studio.parent
ep = json.loads((studio / 'src' / 'episodes' / slug / 'episode.json').read_text(encoding='utf-8'))
words = json.loads((studio / 'src' / 'episodes' / slug / 'words.json').read_text(encoding='utf-8'))
src = studio / 'out' / slug / f'{slug}-final.mp4'
if not src.exists():
    raise SystemExit(f'No {src}: run master.py first')
yt = ep.get('youtube', {})
tl = json.loads((studio / 'src' / 'episodes' / slug / 'timeline.json').read_text(encoding='utf-8'))
fps = tl['fps']
info = {s['id']: s for s in ep.get('shots', [])}
scenes = []  # one per cut, with the words spoken over it (review_short.py reads start, dur, type, text)
for sg in tl['segments']:
    a, b = sg['a'] / fps, sg['b'] / fps
    said = ' '.join(w['w'] + w.get('p', '') for w in words if a - 0.07 <= w['s'] < b - 0.07)
    scenes.append({'start': round(a, 2), 'dur': round(b - a, 2), 'type': info.get(sg['shot'], {}).get('set', sg['shot']), 'text': said})
fact = ep.get('style') == 'fact_2d'
name = f'wi-{slug}'
dst = shorts / 'output' / f'{name}.mp4'
shutil.copy2(src, dst)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(dst)]))
sources = '\n'.join(f"- {s['source']}" for s in ep.get('science', []))
text = ' '.join(b['text'].strip() for b in ep['script'])
meta = {
    'file': str(dst),
    'title': yt.get('title', ep['topic'] + ' #Shorts'),
    # a fact Short in the What If look ("style": "fact_2d") keeps its weekly script's description, which already has sources
    'description': (yt.get('description', ep['topic']) + ('' if fact else ('\n\nSources:\n' + sources if sources else ''))).strip(),
    'tags': yt.get('tags', ['Shorts', 'what if', 'science']),
    'duration_s': round(dur, 2),
    'tts_engine': ['edge'],
    'voice': 'en-US-AndrewMultilingualNeural',
    'script': str(shorts / ep['source_script']) if fact else str(studio / 'src' / 'episodes' / slug / 'episode.json'),
    'style': ep.get('style', 'whatif_2d'),
    'format': 'what-if animation (Remotion, vertical)',
    'text': text,
    'scenes': scenes,
    'words': len(words),
    'rules': {'errors': [], 'warnings': [], 'words': len(text.split()), 'hook_words': len(ep['script'][0]['text'].split('.')[0].split())},
}
(shorts / 'output' / f'{name}.json').write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding='utf-8')
print('wrote', dst, 'and', name + '.json', f'({dur:.1f} s)')
