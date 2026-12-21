"""Build a stick-figure reel (look from artemnovitckii/claude-animation-skills /stick-figure, MIT) inside our pipeline.

A reel is a folder, normally <channel>/reels/<slug>/:
    script.json   same format as every other Short (title, style, voice, scenes[{text, visual{type:"stickfig", shot}}], youtube)
    shots.js      the shot list: SHOTS.push({start, end, tr: 'whip'|'cut', draw(ctx, lt, t)}) in seconds of the voiceover
    cues.json     optional sound effects: [[seconds, "name", gain], ...] (names: shorts/stickfig/sound.py SFX)
    props.js      optional extra drawing functions for this reel only

    python shorts/stickfig/build.py <reel> --voice           # 1. voice + word times (prints when each line starts)
    python shorts/stickfig/build.py <reel> --stills 1,4.5    # 2. check single frames -> <build>/stills/
    python shorts/stickfig/build.py <reel>                   # 3. full video -> <channel>/output/<slug>.mp4 + .json

The video ends up exactly where make_short.py puts its videos, with the same metadata JSON, so review_short.py,
short-reviewer, weekly.py, similarity.py and upload_youtube.py work unchanged. Run with the channel's SHORTS_CHANNEL.
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
SHORTS = os.path.dirname(HERE)
sys.path.insert(0, SHORTS)
sys.path.insert(0, HERE)
import chan  # noqa: E402
import rules as R  # noqa: E402
from tts import synth  # noqa: E402

FPS = 30
WEB_FILES = ["lib.js", "chars.js", "env.js", "props.js", "main.js"]


def node_env():
    env = dict(os.environ)
    nm = os.path.join(HERE, "node_modules")
    if os.path.isdir(nm):
        env["NODE_PATH"] = nm + os.pathsep + env.get("NODE_PATH", "")
    return env


def load_spec(reel):
    spec = json.load(open(os.path.join(reel, "script.json"), encoding="utf-8"))
    slug = spec.get("slug") or os.path.basename(os.path.normpath(reel))
    return spec, slug


def build_dir(slug):
    d = os.path.join(chan.OUTPUT, ".stickfig", slug)
    os.makedirs(d, exist_ok=True)
    return d


# ---------- 1. voice + word times ----------
def voice(reel, spec, bd, force=False):
    lines = [s["text"] for s in spec["scenes"]]
    text = " ".join(lines)
    key = hashlib.sha1(json.dumps([text, spec.get("voice"), spec.get("rate")]).encode()).hexdigest()[:12]
    words_path = os.path.join(reel, "words.json")
    vo = os.path.join(bd, "vo.wav")
    if not force and os.path.isfile(words_path) and os.path.isfile(vo):
        cached = json.load(open(words_path, encoding="utf-8"))
        if cached.get("key") == key:
            line_of = [li for li, L in enumerate(lines) for _ in L.split()]  # scenes may have been re-split
            for i, w in enumerate(cached["words"]):
                w["line"] = line_of[min(i, len(line_of) - 1)]
            return cached
    wav, dur, words, engine, v = synth(text, os.path.join(bd, "vo_raw"), voice=spec.get("voice", "en-US-AndrewMultilingualNeural"),
                                       rate=spec.get("rate", "+6%"), lang=spec.get("lang", "en"))
    shutil.copy(wav, vo)
    # map every TTS word to its script line (the line index = scene index)
    line_of = [li for li, L in enumerate(lines) for _ in L.split()]
    if len(words) != len(line_of):
        print(f"  note: TTS gave {len(words)} words for {len(line_of)} script words - lines are matched by order")
    out = []
    for i, (w, s, e) in enumerate(words):
        out.append({"w": w, "s": round(s, 3), "e": round(e, 3), "line": line_of[min(i, len(line_of) - 1)]})
    data = {"key": key, "engine": engine, "voice": v, "duration": round(dur, 3), "words": out}
    json.dump(data, open(words_path, "w", encoding="utf-8"), indent=1)
    return data


def line_times(data, n_lines):
    starts = [None] * n_lines
    for w in data["words"]:
        if starts[w["line"]] is None:
            starts[w["line"]] = w["s"]
    return starts


# ---------- 2. web folder ----------
def stage_web(reel, bd, data):
    web = os.path.join(bd, "web")
    if os.path.isdir(web):
        shutil.rmtree(web)
    shutil.copytree(os.path.join(HERE, "web"), web)
    scripts = WEB_FILES[:]
    if os.path.isfile(os.path.join(reel, "props.js")):
        shutil.copy(os.path.join(reel, "props.js"), os.path.join(web, "reel_props.js"))
        scripts.insert(-1, "reel_props.js")
    shutil.copy(os.path.join(reel, "shots.js"), os.path.join(web, "shots.js"))
    scripts.insert(-1, "words.js")
    scripts.insert(-1, "shots.js")
    with open(os.path.join(web, "words.js"), "w", encoding="utf-8") as f:
        f.write("const WORDS=" + json.dumps(data["words"]) + ";\nwindow.WARP=null;\nwindow.CASE_NO=" + json.dumps(json.load(open(os.path.join(reel, "script.json"), encoding="utf-8")).get("case")) + ";\n")
    tags = "".join(f'<script src="{s}"></script>' for s in scripts)
    with open(os.path.join(web, "index.html"), "w", encoding="utf-8") as f:
        f.write('<!doctype html><html><head><meta charset="utf-8"><style>'
                "@font-face{font-family:Poppins;font-weight:700;src:url(fonts/Poppins-Bold.ttf)}"
                "@font-face{font-family:Lora;font-weight:400 700;src:url(fonts/Lora-Variable.ttf)}"
                'body{margin:0;background:#000}</style></head><body><canvas id="c"></canvas>' + tags + "</body></html>")


def node(bd, *args, capture=False):
    cmd = ["node", os.path.join(HERE, "render.js"), *args]
    r = subprocess.run(cmd, cwd=bd, env=node_env(), capture_output=True, text=True)
    errs = [l for l in r.stdout.splitlines() if l.startswith("[err]")]
    if r.returncode != 0 or errs:
        sys.exit("render.js failed:\n" + (r.stdout + r.stderr)[-3000:])
    return r.stdout


def spans(bd):
    out = node(bd, "spans")
    return json.loads(out.split("SPANS ", 1)[1].splitlines()[0])


# ---------- 3. full build ----------
def render_video(bd, info, workers):
    seg = os.path.join(bd, "seg")
    if os.path.isdir(seg):
        shutil.rmtree(seg)
    os.makedirs(seg)
    n = len(info["spans"])
    groups = [",".join(str(i) for i in range(w, n, workers)) for w in range(workers)]
    with ThreadPoolExecutor(workers) as ex:
        list(ex.map(lambda ids: node(bd, "segments", ids), [g for g in groups if g]))
    parts = [os.path.join(seg, f"shot_{i:02d}.mp4") for i in range(n)]
    missing = [p for p in parts if not os.path.isfile(p)]
    if missing:
        sys.exit(f"shots failed to render: {missing}")
    with open(os.path.join(seg, "list.txt"), "w") as f:
        f.writelines(f"file '{p}'\n" for p in parts)
    silent = os.path.join(bd, "silent.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", os.path.join(seg, "list.txt"),
                    "-c", "copy", silent], check=True)
    return silent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("reel")
    ap.add_argument("--voice", action="store_true", help="only make the voice and print line start times")
    ap.add_argument("--new-voice", action="store_true", help="re-record the voice even if the text is unchanged")
    ap.add_argument("--stills", help="comma-separated seconds, e.g. 0,2.5,7")
    ap.add_argument("--workers", type=int, default=min(6, os.cpu_count() or 4))
    ap.add_argument("--audio-only", action="store_true", help="remix the sound, reuse the last picture")
    a = ap.parse_args()

    reel = os.path.abspath(a.reel)
    spec, slug = load_spec(reel)
    errs, warns, rinfo = R.check(spec)
    for e in errs:
        print("  RULE ERROR:", e)
    for w in warns:
        print("  rule warning:", w)
    if errs and not a.voice:
        sys.exit("Fix the script first (shorts/rules.py).")
    bd = build_dir(slug)
    data = voice(reel, spec, bd, force=a.new_voice)
    starts = line_times(data, len(spec["scenes"]))
    print(f"Voice: {data['duration']:.2f}s ({data['engine']}, {data['voice']})")
    for i, (s, sc) in enumerate(zip(starts, spec["scenes"])):
        print(f"  line {i + 1:2d} @ {s:6.2f}s  {sc['text']}")
    if a.voice:
        print(f"Words: {os.path.join(reel, 'words.json')}")
        return

    stage_web(reel, bd, data)
    info = spans(bd)
    end = info["spans"][-1][1]
    if end < data["duration"] + 0.3:
        sys.exit(f"shots.js ends at {end:.2f}s but the voice runs to {data['duration']:.2f}s: let the last shot end at about {data['duration'] + 0.6:.1f}s")
    if a.stills:
        node(bd, "stills", a.stills)
        print("Stills:", os.path.join(bd, "stills"))
        return

    dur = info["total"] / FPS
    whips = [s[1] for s, tr in zip(info["spans"], info["tr"]) if tr == "whip"][:-1]
    cues = json.load(open(os.path.join(reel, "cues.json"))) if os.path.isfile(os.path.join(reel, "cues.json")) else []
    import sound
    mixwav = os.path.join(bd, "mix.wav")
    sound.mix(os.path.join(bd, "vo.wav"), mixwav, dur, whips=whips, cues=[tuple(c) for c in cues])
    silent = os.path.join(bd, "silent.mp4")
    if not (a.audio_only and os.path.isfile(silent)):
        print(f"Rendering {len(info['spans'])} shots ({info['total']} frames) with {a.workers} workers")
        silent = render_video(bd, info, a.workers)
    os.makedirs(chan.OUTPUT, exist_ok=True)
    mp4 = os.path.join(chan.OUTPUT, f"{slug}.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", mixwav, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-af", "alimiter=limit=0.8:attack=2:release=60,loudnorm=I=-14:TP=-1.5:LRA=9",
                    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", mp4], check=True)

    # scene timing for QA: a scene runs from its line's first word to the next line's first word
    bounds = starts + [dur]
    yt = spec.get("youtube", {})
    meta = {
        "file": mp4,
        "title": yt.get("title", spec["title"])[:100],
        "description": yt.get("description", ""),
        "tags": yt.get("tags", []),
        "duration_s": round(dur, 2),
        "tts_engine": [data["engine"]],
        "voice": data["voice"],
        "script": os.path.join(reel, "script.json"),
        "style": spec.get("style", "stick_figure"),
        "renderer": "stickfig",
        "scenes": [{"start": round(0 if i == 0 else bounds[i], 2), "dur": round(bounds[i + 1] - (0 if i == 0 else bounds[i]), 2),
                    "type": sc.get("visual", {}).get("type", "stickfig"), "text": sc["text"]}
                   for i, sc in enumerate(spec["scenes"])],
        "words": len(data["words"]),
        "rules": {"errors": errs, "warnings": warns, **rinfo},
    }
    with open(os.path.join(chan.OUTPUT, f"{slug}.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print("Done:", mp4)


if __name__ == "__main__":
    main()
