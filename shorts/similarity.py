"""Catch videos that look too much like the channel's earlier videos.

YouTube can refuse or remove monetisation for "inauthentic" (mass-produced, repetitive) content, so every
new Short is compared with all earlier ones on six axes:

  text      word 3-gram overlap of the narration           (copy-paste scripts)
  topic     overlap of the content words                   (same subject again)
  hook      same opening words as recent hooks              (one hook template for everything)
  structure same sequence of scene types / icons           (one visual template for everything)
  frames    perceptual hash of key frames                   (videos that look identical)
  cta       same closing line                               (identical outro every time)

Fingerprints are stored in shorts/library.jsonl (commit it, so the Mac and the server share history).
"""
import json
import os
import re
import subprocess

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
import chan  # noqa: E402
LIB = chan.LIBRARY
STOP = set("""a an the and or but if of to in on at for with from by as is are was were be been being it its this
that these those you your we our they their he his she her i me my so just than then there here what when where
which who whom why how not no do does did can could would should will shall may might must have has had into out
up down over under about after before again more most very also too only own same such some any each few all both
other off once until while because through during against between above below til og i at en et det der de den
som er var har hvis hvad du din dit man""".split())

LIMITS = {  # similarity to the closest earlier video that triggers a flag
    "text": 0.30, "topic": 0.55, "structure": 0.85, "frames": 0.90,
}


def _words(s):
    return re.findall(r"[a-zæøå0-9']+", s.lower())


def _shingles(words, n=3):
    return {" ".join(words[i:i + n]) for i in range(len(words) - n + 1)}


def jaccard(a, b):
    a, b = set(a), set(b)
    return len(a & b) / len(a | b) if a and b else 0.0


def seq_similarity(a, b):
    """1 - normalised Levenshtein distance between two token sequences."""
    if not a or not b:
        return 0.0
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (x != y))
    return 1 - d[-1] / max(len(a), len(b))


def dhash(img, size=8):
    g = np.asarray(img.convert("L").resize((size + 1, size)), dtype=np.int16)
    return "".join("1" if v else "0" for v in (g[:, 1:] > g[:, :-1]).flatten())


def frame_hashes(video, duration):
    out = []
    for frac in (0.02, 0.25, 0.5, 0.75):
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{duration * frac:.2f}", "-i", video, "-frames:v", "1",
                            "-vf", "scale=90:160", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True)
        if len(r.stdout) == 90 * 160 * 3:
            out.append(dhash(Image.frombytes("RGB", (90, 160), r.stdout)))
    return out


def hash_similarity(h1, h2):
    pairs = [(a, b) for a, b in zip(h1, h2) if a and b]
    if not pairs:
        return 0.0
    return float(np.mean([1 - sum(x != y for x, y in zip(a, b)) / len(a) for a, b in pairs]))


def fingerprint(meta, script):
    scenes = script.get("scenes", [])
    text = " ".join(s["text"] for s in scenes)
    words = _words(text)
    first = _words(scenes[0]["text"]) if scenes else []
    last = scenes[-1]["text"] if scenes else ""
    return {
        "slug": os.path.basename(meta["file"])[:-4],
        "title": meta.get("title", ""),
        "style": script.get("style"),
        "shingles": sorted(_shingles(words)),
        "topic": sorted({w for w in words if len(w) > 4 and w not in STOP}),
        "hook_open": " ".join(first[:3]),
        "structure": [s.get("visual", {}).get("type", "?") + ":" + str(s.get("visual", {}).get("icon") or s.get("visual", {}).get("shot") or
                                                                       s.get("visual", {}).get("pose") or
                                                                       s.get("visual", {}).get("params", {}).get("action") or
                                                                       s.get("visual", {}).get("grammar") or "")
                      for s in scenes],
        "cta": " ".join(_words(re.split(r"(?<=[.!?])\s+", last.strip())[-1])) if last else "",
        "frames": frame_hashes(meta["file"], meta.get("duration_s", 30)),
    }


def load_library():
    if not os.path.exists(LIB):
        return []
    return [json.loads(line) for line in open(LIB, encoding="utf-8") if line.strip()]


def save_to_library(fp):
    lib = [x for x in load_library() if x["slug"] != fp["slug"]]
    lib.append(fp)
    with open(LIB, "w", encoding="utf-8") as f:
        for x in lib:
            f.write(json.dumps(x, ensure_ascii=False) + "\n")


def compare(fp, library=None):
    lib = [x for x in (library if library is not None else load_library()) if x["slug"] != fp["slug"]]
    report = {"compared_with": len(lib), "closest": {}, "flags": [], "hard": [], "originality": 1.0}
    if not lib:
        return report
    best = {}
    for x in lib:
        sims = {
            "text": jaccard(fp["shingles"], x["shingles"]),
            "topic": jaccard(fp["topic"], x["topic"]),
            "structure": seq_similarity(fp["structure"], x["structure"]),
            "frames": hash_similarity(fp["frames"], x["frames"]),
        }
        for k, v in sims.items():
            if v > best.get(k, (0, ""))[0]:
                best[k] = (v, x["slug"])
    report["closest"] = {k: {"similarity": round(v, 2), "video": s} for k, (v, s) in best.items()}
    for k, lim in LIMITS.items():
        v, s = best.get(k, (0, ""))
        if v >= lim:
            report["flags"].append(f"{k}: {v:.0%} like '{s}' (limit {lim:.0%})")
    if best.get("text", (0,))[0] >= 0.5:
        report["hard"].append(f"Near-duplicate script of '{best['text'][1]}' ({best['text'][0]:.0%} identical phrasing)")
    if best.get("topic", (0,))[0] >= 0.7:
        report["hard"].append(f"Same topic as '{best['topic'][1]}' ({best['topic'][0]:.0%} word overlap)")

    # channel-level template fatigue over the last 10 videos
    recent = lib[-10:]
    same_hook = sum(1 for x in recent if fp["hook_open"] and x["hook_open"] == fp["hook_open"])
    same_cta = sum(1 for x in recent if fp["cta"] and x["cta"] == fp["cta"])
    same_struct = sum(1 for x in recent if seq_similarity(fp["structure"], x["structure"]) >= 0.8)
    if same_hook >= 3:
        report["flags"].append(f"hook: opens with '{fp['hook_open']}' like {same_hook} of the last {len(recent)}")
    if same_cta >= 3:
        report["flags"].append(f"cta: same closing line as {same_cta} of the last {len(recent)}")
    if same_struct >= 3:
        report["flags"].append(f"template: same scene sequence as {same_struct} of the last {len(recent)}")
    report["fatigue"] = {"same_hook": same_hook, "same_cta": same_cta, "same_structure": same_struct,
                         "window": len(recent)}

    # 1.0 = fully original, 0 = copy
    worst = max([best.get(k, (0,))[0] / lim for k, lim in LIMITS.items()] + [0])
    fatigue = max(same_hook, same_cta, same_struct) / 5
    report["originality"] = round(max(0.0, 1 - max(worst - 0.5, 0) - max(fatigue - 0.2, 0)), 2)
    return report


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description="Compare one video with the library, or list the library.")
    ap.add_argument("meta", nargs="?")
    a = ap.parse_args()
    if not a.meta:
        for x in load_library():
            print(x["slug"], "|", x["hook_open"], "|", " ".join(x["structure"]))
    else:
        m = json.load(open(a.meta, encoding="utf-8"))
        fp = fingerprint(m, json.load(open(m["script"], encoding="utf-8")))
        print(json.dumps(compare(fp), indent=2, ensure_ascii=False))
