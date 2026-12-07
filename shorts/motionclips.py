"""Explainer motion clips (visual type `clip`) via the vendored huashu-art-motion clip engine (shorts/clipengine, MIT).

A scene like
    {"type": "clip", "grammar": "y5_kinetic_type",
     "cues": [{"at_frac": 0.1, "kind": "number", "text": "hiccups in one lifetime", "data": {"value": 430, "suffix": " million"}}]}
is turned into a 1080x1920 spec, rendered by clipengine/render.py (Playwright + Chromium) to an mp4 exactly as long as
the scene, and split into PNG frames that visuals.draw_clip pastes full-frame. Captions are drawn on top by make_short.

Grammars that work in portrait (tested): y5_kinetic_type (big numbers / claims), t3_finance_chart (bar/line charts with
a source line), y3_whiteboard (pen draws a small diagram), t1_3b1b (math-style transforms).
Cue timing: `at` in seconds from scene start, or `at_frac` (0-1 of the scene) - use at_frac, the voice length is only
known after TTS. See the cue kinds per grammar in clipengine/clips/<grammar>.js (header comment).
"""
import hashlib
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.join(HERE, "clipengine")
SAFE = {"top": 140, "bottom": 640}  # keep the clip's content above our captions (y~1300) and the Shorts UI


def _hex(c):
    return "#%02x%02x%02x" % tuple(int(x) for x in c[:3])


def _mix(a, b, k):
    return tuple(a[i] * (1 - k) + b[i] * k for i in range(3))


def theme(S):
    """Channel palette as a clipengine theme (6 keys), so clips look like the rest of the video."""
    bg = S.get("bg_top", (10, 16, 40))
    return {"bg": _hex(bg), "surface": _hex(S.get("bg_bottom", _mix(bg, (255, 255, 255), 0.1))),
            "ink": _hex(S["fg"]), "sub": _hex(_mix(S["fg"], bg, 0.35)),
            "accent": _hex(S["accent"]), "accent2": _hex(S.get("accent2", S["accent"]))}


def build_spec(v, dur, S, fps=30):
    cues = []
    for q in v.get("cues", []):
        q = dict(q)
        if "at_frac" in q:
            q["at"] = round(float(q.pop("at_frac")) * dur, 3)
        q["at"] = min(max(float(q.get("at", 0)), 0.0), max(dur - 0.2, 0.0))
        cues.append(q)
    spec = {"grammar": v["grammar"], "duration": round(dur, 3), "fps": fps, "width": 1080, "height": 1920,
            "safe": dict(SAFE, **v.get("safe", {})), "theme": v.get("theme") or theme(S), "cues": cues}
    if v.get("data"):
        spec["data"] = v["data"]
    if v.get("finish"):
        spec["finish"] = v["finish"]
    return spec


def prerender(v, dur, S, cache_dir, fps=30, log=print):
    spec = build_spec(v, dur, S, fps)
    upstream = open(os.path.join(ENGINE, "UPSTREAM_COMMIT")).read().strip()
    key = hashlib.sha1(json.dumps([spec, upstream], sort_keys=True).encode()).hexdigest()[:16]
    out = os.path.join(cache_dir, key)
    n = int(dur * fps)
    if os.path.isdir(out) and len([f for f in os.listdir(out) if f.endswith(".png")]) >= n:
        return out
    os.makedirs(out, exist_ok=True)
    sp, mp4 = os.path.join(out, "spec.json"), os.path.join(out, "clip.mp4")
    json.dump(spec, open(sp, "w", encoding="utf-8"), ensure_ascii=False)
    log(f"  clip: rendering {v['grammar']} ({dur:.1f}s)")
    r = subprocess.run([sys.executable, "render.py", "--spec", sp, "--out", mp4, "--fps", str(fps)],
                       cwd=ENGINE, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(mp4):
        raise RuntimeError(f"clip render failed ({v['grammar']}):\n{(r.stdout + r.stderr)[-1500:]}")
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-vf", f"fps={fps}",
                           os.path.join(out, "%04d.png")])
    return out
