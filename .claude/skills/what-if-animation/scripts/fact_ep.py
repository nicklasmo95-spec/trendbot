"""WhatIfWire: start a fact Short in the What If look ("style": "fact_2d") from a weekly 3D script.

python <skill>/scripts/fact_ep.py <weekly-script.json> <slug> <Id> plan.json      (run from the studio folder)

plan.json: {"edit": [{"shot": "S1", "at": "f:0", "size": "medium", "set": "rooftop", "note": "...", "sfx": "pop"}, ...],
            "keys": [...caption keywords...], "hook": "8 METERS?", "hook_until": "S2"}
Writes src/episodes/<slug>/episode.json (script, sources and YouTube text from the weekly script, the library sound set),
then run voice.py, write shots.tsx (from ../factkit), run gen index with --index.
"""
import json, pathlib, sys

STUDIO = pathlib.Path.cwd()
SHORTS = STUDIO.parent

src_path, slug, ep_id, plan_path = sys.argv[1:5]
src = json.load(open(src_path))
plan = json.load(open(plan_path))

# the sound set: library clips only (no ElevenLabs key); prompt + length must match the library to hit the cache
clips = {}
for f in (STUDIO / 'src' / 'episodes').glob('*/episode.json'):
    clips.update(json.load(open(f)).get('sound', {}).get('clips', {}))

events = [["S1", "roof_wind", 0.04, "onset"]]
for e in plan['edit']:
    if e.get('sfx'):
        name, gain = (e["sfx"], 0.12) if isinstance(e['sfx'], str) else e['sfx']
        events.append([f"{e['shot']}+{e.get('sfx_at', 2)}", name, gain] + (["peak"] if name in ('title_boom',) else []))
used = sorted({ev[1] for ev in events} | {'music'})

desc = src['youtube']['description']
ep = {
    'id': ep_id, 'slug': slug, 'topic': src['title'], 'title': ['', ''], 'format': 'vertical', 'style': 'fact_2d',
    'source_script': str(pathlib.Path(src_path).resolve().relative_to(SHORTS.resolve())),
    'voice': {'engine': 'edge'},
    'gaps': {'word': 0.12, 'comma': 0.35, 'sentence': 0.55, 'question': 0.6},
    'script': [{'beat': f'line {i + 1}', 'text': s['text']} for i, s in enumerate(src['scenes'])],
    'science': [{'claim': src['title'], 'source': desc.split('Sources: ')[1].split('\n')[0] if 'Sources: ' in desc else ''}],
    'youtube': src['youtube'],
    'shots': [{'id': e['shot'], 'size': e.get('size', ''), 'set': e.get('set', ''), 'key': 14, 'note': e.get('note', '')} for e in plan['edit']],
    'edit': [{'shot': e['shot'], 'at': e['at']} for e in plan['edit']],
    'fx': plan.get('fx', []),
    'tail': 0.6,
    'sound': {'clips': {k: clips[k] for k in used}, 'events': events, 'music': {'clip': 'music'}, 'levels': {'sfx_lu': -7, 'music_lu': -13}},
}
d = STUDIO / 'src' / 'episodes' / slug
d.mkdir(parents=True, exist_ok=True)
json.dump(ep, open(d / 'episode.json', 'w'), indent=1, ensure_ascii=False)

ids = [e['shot'] for e in plan['edit']]
uniq = list(dict.fromkeys(ids))
name = ''.join(w if i == 0 else w.title() for i, w in enumerate(slug.split('-')))
hook = plan.get('hook')
index = f"""import {{ defineEpisode, Timeline, Word }} from '../../engine';
import timeline from './timeline.json';
import words from './words.json';
import {{ hookScreen }} from '../factkit';
import {{ {', '.join(uniq)} }} from './shots';

const TL = timeline as Timeline;
const until = () => TL.segments.find((s) => s.shot === {json.dumps(plan.get('hook_until', 'S2'))})?.b ?? 0;

export const {name} = defineEpisode({json.dumps(ep_id)}, {{
  timeline: TL,
  shots: {{ {', '.join(uniq)} }},
  vertical: true,
  words: words as Word[],
  keys: {json.dumps(plan.get('keys', []))},
  {'Screen: hookScreen(' + json.dumps(hook) + ', until),' if hook else ''}
}});
"""
open(d / 'index.tsx', 'w').write(index)
if not (d / 'shots.tsx').exists():  # stub until the real shots are written, so other renders still bundle
    open(d / 'shots.tsx', 'w').write(''.join(f'export const {s} = () => null;\n' for s in uniq))
reg = STUDIO / 'src' / 'episodes' / 'index.ts'
r = reg.read_text()
if f"from './{slug}'" not in r:
    r = f"import {{ {name} }} from './{slug}';\n" + r
    r = r.replace('];', f', {name}];', 1) if 'EPISODES = [' in r else r
    reg.write_text(r)
print(f'wrote {d}/episode.json and index.tsx ({len(uniq)} shots); registered {name}')
