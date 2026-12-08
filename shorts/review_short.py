"""Automated QA + performance heuristic for a rendered Short.

    python review_short.py output/<slug>.json            # metadata JSON written by make_short.py
    python review_short.py output/<slug>.json --quiet    # only the verdict line

Writes:
  <slug>.review.json   scores, checks, verdict (read by upload_youtube.py as the publish gate)
  <slug>.review.md     human-readable report
  <slug>.sheet.png     contact sheet of key frames (hook frames + every 5 s) for visual review

Scoring (raw 130 points, reported as /100): Hook 25 · Pacing 25 · Technical 20 · Visual 15 · Metadata 15 ·
Originality 20 (similarity.py: too close to earlier videos = monetisation risk) · Monetisation readiness 10.
Verdict: PUBLISH >= 80, FIX 65-79, REJECT < 65 or any hard fail.
The performance tier is a heuristic until performance_log.csv has >= 10 uploads; then it is calibrated
against your own channel's real views (see track_performance.py).
"""
import argparse
import csv
import json
import os
import re
import statistics
import subprocess

import glob

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import rules as R
import similarity as SIM

HERE = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(HERE, "performance_log.csv")
CTA = re.compile(r"\b(follow|subscribe|comment|part 2|like this|like and|hit like|save this|følg|abonnér|kommentér)\b", re.I)
HOOK_TRIGGERS = re.compile(r"\?|\b\d|\byou\b|\byour\b|\bwhat if\b|\bnever\b|\bwhy\b|\bdu\b|\bdin\b|\bhvad\b", re.I)


def ff(args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args], capture_output=True, text=True).stderr


def probe(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries",
                                   "stream=codec_type,width,height,r_frame_rate:format=duration",
                                   "-of", "json", path])
    j = json.loads(out)
    v = next((s for s in j["streams"] if s["codec_type"] == "video"), {})
    a = next((s for s in j["streams"] if s["codec_type"] == "audio"), None)
    num, den = map(int, v.get("r_frame_rate", "0/1").split("/"))
    return {"w": v.get("width"), "h": v.get("height"), "fps": num / max(den, 1),
            "duration": float(j["format"]["duration"]), "has_audio": a is not None}


def loudness(path):
    vals = re.findall(r"I:\s+(-?[\d.]+) LUFS", ff(["-i", path, "-af", "ebur128", "-f", "null", "-"]))
    return float(vals[-1]) if vals else None  # last match = integrated summary


def first_sound(path):
    """Seconds of silence at the very start (voice should start almost immediately)."""
    log = ff(["-i", path, "-t", "5", "-af", "silencedetect=n=-35dB:d=0.15", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    if starts and starts[0] <= 0.05 and ends:
        return ends[0]
    return 0.0


def black_frames(path):
    return len(re.findall(r"black_start", ff(["-i", path, "-vf", "blackdetect=d=0.3:pix_th=0.08",
                                                  "-an", "-f", "null", "-"])))


def frames_lowres(path, fps=10, w=108, h=192):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={fps},scale={w}:{h}",
                          "-pix_fmt", "gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)


def motion_stats(fr, fps=10):
    diffs = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    static = diffs < 0.6
    longest = cur = 0
    for s in static:
        cur = cur + 1 if s else 0
        longest = max(longest, cur)
    return {"longest_static_s": longest / fps, "mean_motion": float(diffs.mean())}


def longest_without_change(fr, fps=10, thr=4.0):
    """Rule 4: longest stretch (s) in which the picture never clearly changes, ignoring the caption band and
    the progress bar (captions changing alone does not count as a visual change)."""
    h = fr.shape[1]
    mask = np.ones(fr.shape[1:], bool)
    mask[: int(h * 0.02)] = False
    mask[int(h * 0.61): int(h * 0.75)] = False
    f = fr[:, mask]
    longest, i, n = 0.0, 0, len(f)
    while i < n - 1:
        j = i + 1
        while j < n and np.abs(f[j] - f[i]).mean() < thr:
            j += 1
        longest = max(longest, (j - i) / fps)
        i = j
    return longest


def ui_zone_clutter(fr):
    """Share of frames with busy detail where the Shorts UI sits (bottom band + right action rail)."""
    def busy(region):
        gx = np.abs(np.diff(region, axis=2)).mean(axis=(1, 2))
        return gx
    h, w = fr.shape[1:]
    bottom = busy(fr[:, int(h * 0.83):, :])
    right = busy(fr[:, int(h * 0.42):int(h * 0.80), int(w * 0.9):])
    base = busy(fr[:, int(h * 0.02):int(h * 0.08), int(w * 0.1):int(w * 0.9)])  # quiet top band
    thr = np.median(base) * 2.5 + 2.0
    return float(np.mean(bottom > thr)), float(np.mean(right > thr))


def contact_sheet(path, duration, out):
    times = [0.3, 1.5, 3.0] + [t for t in np.arange(5, duration, 5)]
    thumbs = []
    for t in times[:15]:
        tmp = out + f".{t:.1f}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1",
                        "-vf", "scale=216:384", tmp])
        if os.path.exists(tmp):
            im = Image.open(tmp).convert("RGB")
            d = ImageDraw.Draw(im)
            d.rectangle([0, 0, 70, 26], fill=(0, 0, 0))
            d.text((6, 6), f"{t:.1f}s", fill=(255, 255, 0), font=ImageFont.load_default(16))
            thumbs.append(im)
            os.remove(tmp)
    cols = 5
    sheet = Image.new("RGB", (216 * cols, 384 * ((len(thumbs) + cols - 1) // cols)), (20, 20, 20))
    for i, th in enumerate(thumbs):
        sheet.paste(th, ((i % cols) * 216, (i // cols) * 384))
    sheet.save(out)


def band(value, lo, hi, soft):
    """1.0 inside [lo, hi], linearly down to 0 at `soft` outside."""
    if lo <= value <= hi:
        return 1.0
    dist = lo - value if value < lo else value - hi
    return max(0.0, 1 - dist / soft)


def calibrate(score):
    if not os.path.exists(LOG):
        return None
    rows = [r for r in csv.DictReader(open(LOG, encoding="utf-8")) if r.get("views_48h")]
    if len(rows) < 10:
        return {"n": len(rows)}
    near = [int(r["views_48h"]) for r in rows if abs(float(r["score"]) - score) <= 7]
    allv = [int(r["views_48h"]) for r in rows]
    return {"n": len(rows), "similar_n": len(near),
            "similar_median_views_48h": int(statistics.median(near)) if near else None,
            "channel_median_views_48h": int(statistics.median(allv))}


def review(meta_path):
    meta = json.load(open(meta_path, encoding="utf-8"))
    video = meta["file"]
    script = json.load(open(meta["script"], encoding="utf-8")) if os.path.exists(meta.get("script", "")) else {}
    scenes = meta.get("scenes", [])
    p = probe(video)
    checks, hard = [], []

    def add(cat, name, pts, max_pts, detail):
        checks.append({"category": cat, "check": name, "points": round(pts, 1), "max": max_pts, "detail": detail})

    # ---------- hard fails ----------
    if (p["w"], p["h"]) != (1080, 1920):
        hard.append(f"Resolution {p['w']}x{p['h']} (must be 1080x1920)")
    if not p["has_audio"]:
        hard.append("No audio track")
    if p["duration"] > 180:
        hard.append(f"{p['duration']:.0f}s is longer than the 3-minute Shorts limit")
    if "espeak" in meta.get("tts_engine", []):
        hard.append("Robotic espeak voice - re-render with edge-tts (internet required)")

    # ---------- hook (25) ----------
    first = scenes[0] if scenes else {"text": "", "dur": 99}
    fw = len(first["text"].split())
    add("Hook", "Hook length", 8 * band(fw, 4, 12, 8), 8, f"{fw} words in first line (ideal 4-12)")
    add("Hook", "Hook duration", 6 * band(first["dur"], 1.0, 3.5, 2.5), 6, f"{first['dur']:.1f}s (ideal <= 3.5s)")
    trig = len(HOOK_TRIGGERS.findall(first["text"]))
    add("Hook", "Curiosity trigger", min(trig, 2) * 3, 6, f"{trig} triggers (question / number / 'you' / 'what if')")
    fr0 = frames_lowres(video, fps=10)
    # "ink": share of pixels far from the frame's background tone (text, icons) - grids and grain don't count
    edge = lambda f: float((np.abs(f - np.median(f)) > 70).mean())
    e0, e_mid = edge(fr0[0]), float(np.median([edge(f) for f in fr0[::10]]))
    ratio = e0 / e_mid if e_mid else 0
    add("Hook", "Full first frame", 6 * band(ratio, 1.0, 10, 0.6), 6,
        f"frame 0 has {ratio:.0%} of a normal frame's detail (empty first frame = swiped in the feed)")
    if ratio < 0.65:
        hard.append("First frame is nearly empty - the hook must be on screen at frame 0")
    silence = first_sound(video)
    add("Hook", "Instant start", 5 * band(silence, 0, 0.4, 0.8), 5, f"{silence:.2f}s silence before voice")

    # ---------- pacing / retention (25) ----------
    words = meta.get("words") or sum(len(s["text"].split()) for s in scenes)
    wps = words / p["duration"]
    add("Pacing", "Words per second", 8 * band(wps, 2.5, 3.4, 1.0), 8, f"{wps:.2f} w/s (ideal 2.5-3.4)")
    add("Pacing", "Length", 6 * band(p["duration"], 25, 58, 30), 6, f"{p['duration']:.1f}s (ideal 25-58s)")
    durs = [s["dur"] for s in scenes] or [p["duration"]]
    mx = max(durs)
    add("Pacing", "Scene length", 6 * band(mx, 1, 7, 5), 6, f"longest scene {mx:.1f}s (ideal <= 7s)")
    last = scenes[-1]["text"] if scenes else ""
    loop_ok = not CTA.search(last) and not re.search(r"[.!?]$", last.strip())
    add("Pacing", "Seamless loop ending", 5 if loop_ok else 0, 5, f"last line: '{last[-60:]}' (half sentence, no CTA)")
    # fixed script rules (shorts/rules.py): any break is a hard fail
    if script:
        # a What If episode (episode.json) has its own rules; everything else uses the 3D format's
        r_err, r_warn, _ = R.check_whatif(script) if meta.get("style") == "whatif_2d" else R.check(script)
        hard += r_err

    # ---------- technical (20) ----------
    lufs = loudness(video)
    add("Technical", "Loudness", 7 * band(lufs if lufs is not None else -99, -16, -11, 6), 7,
        f"{lufs} LUFS (target -14 +/- 2)")
    add("Technical", "Frame rate", 4 if p["fps"] >= 29.9 else 1, 4, f"{p['fps']:.0f} fps")
    nb = black_frames(video)
    add("Technical", "No black frames", 4 if nb == 0 else 0, 4, f"{nb} black segments")
    fmt_ok = (p["w"], p["h"]) == (1080, 1920) and p["has_audio"]
    add("Technical", "Format", 5 if fmt_ok else 0, 5, f"{p['w']}x{p['h']}, audio={p['has_audio']}")

    # ---------- visual (15) ----------
    fr = frames_lowres(video)
    mo = motion_stats(fr)
    add("Visual", "No static stretches", 5 * band(mo["longest_static_s"], 0, 1.5, 2.5), 5,
        f"longest still {mo['longest_static_s']:.1f}s")
    gap = longest_without_change(fr)
    add("Visual", "Visual change every 2.5 s", 5 * band(gap, 0, R.BEAT_S, 1.0), 5,
        f"longest stretch without a clear visual change: {gap:.1f}s (max {R.BEAT_S}s)")
    if gap > R.BEAT_S + 0.5:
        hard.append(f"Rule 4: {gap:.1f}s without a clear visual change (max {R.BEAT_S}s)")
    types = ([R.vkey(sc.get("visual", {})) for sc in script["scenes"]] if script.get("scenes")
             else [s.get("type") for s in scenes])
    variety = len(set(types))
    repeats = max((len(list(g)) for g in _runs(types)), default=0)
    add("Visual", "Scene variety", 5 * min(variety / 4, 1) * (1 if repeats < 3 else 0.5), 5,
        f"{variety} visual types, max {repeats} identical in a row")
    bot, right = ui_zone_clutter(fr)
    add("Visual", "Shorts UI safe zones", 5 * (1 - max(bot, right)), 5,
        f"busy bottom band {bot:.0%} of frames, right rail {right:.0%}")

    # ---------- metadata / SEO (15) ----------
    yt_title = meta.get("title", "")
    desc = meta.get("description", "")
    tags = meta.get("tags", [])
    add("Metadata", "Title length", 4 * band(len(yt_title), 20, 60, 30), 4, f"{len(yt_title)} chars (ideal 20-60)")
    has_shorts = "#shorts" in (yt_title + " " + desc).lower()
    add("Metadata", "#Shorts tag", 2 if has_shorts else 0, 2, str(has_shorts))
    hashtags = len(re.findall(r"#\w+", desc))
    add("Metadata", "Hashtags", 3 * band(hashtags, 3, 5, 4), 3, f"{hashtags} in description (ideal 3-5)")
    add("Metadata", "Tags", 3 * band(len(tags), 5, 15, 5), 3, f"{len(tags)} tags")
    sources = bool(re.search(r"source|kilde|\(\d{4}\)", desc, re.I))
    add("Metadata", "Sources cited", 3 if sources else 0, 3, str(sources))

    # ---------- originality (20) - repetitive channels lose monetisation ----------
    fp = SIM.fingerprint(meta, script) if script else None
    sim = {"compared_with": 0, "flags": [], "hard": [], "originality": 1.0, "closest": {}}
    if fp:
        lib = SIM.load_library()
        known = {x["slug"] for x in lib}
        folder = os.path.dirname(os.path.abspath(meta_path))
        for rp in glob.glob(os.path.join(folder, "*.review.json")):  # approved but not yet uploaded
            other = json.load(open(rp, encoding="utf-8"))
            ofp = other.get("fingerprint")
            if ofp and ofp["slug"] not in known and other.get("final_verdict") == "PUBLISH":
                lib.append(ofp)
        sim = SIM.compare(fp, lib)
        hard += sim["hard"]
    add("Originality", "Different from earlier videos", 12 * sim["originality"], 12,
        f"compared with {sim['compared_with']}; " + ("; ".join(sim["flags"]) or "no close matches"))
    fat = sim.get("fatigue", {})
    worst_fat = max([fat.get(k, 0) for k in ("same_hook", "same_cta", "same_structure")] + [0])
    add("Originality", "No template fatigue", 8 * band(worst_fat, 0, 2, 3), 8,
        f"hook/cta/structure repeats in last {fat.get('window', 0)}: {fat.get('same_hook', 0)}/"
        f"{fat.get('same_cta', 0)}/{fat.get('same_structure', 0)}")

    # ---------- monetisation readiness (10) ----------
    ch = json.load(open(os.path.join(HERE, "channel.json"), encoding="utf-8"))
    niche_ok = meta.get("style") in ch["styles"]
    add("Monetisation", "Fits channel niche", 4 if niche_ok else 0, 4,
        f"style '{meta.get('style')}' (channel styles: {', '.join(ch['styles'])})")
    lang_ok = script.get("lang", "en") == ch["lang"]
    add("Monetisation", "Channel language", 2 if lang_ok else 0, 2, f"{script.get('lang', 'en')} vs {ch['lang']}")
    human = len(re.findall(r"\b(I|I'm|I've|[Mm]y|[Ww]e|[Oo]ur|[Jj]eg|[Vv]i)\b", " ".join(s["text"] for s in scenes)))
    add("Monetisation", "Own angle / commentary", min(human, 2) * 2, 4,
        f"{human} first-person lines (an own voice or opinion is the best defence against 'inauthentic content')")

    raw = sum(c["points"] for c in checks)
    score = round(raw / sum(c["max"] for c in checks) * 100, 1)
    verdict = "REJECT" if hard else ("PUBLISH" if score >= 80 else "FIX" if score >= 65 else "REJECT")
    tier = ("High" if score >= 88 else "Medium" if score >= 78 else "Low")
    cats = {}
    for c in checks:
        k = cats.setdefault(c["category"], [0, 0])
        k[0] += c["points"]
        k[1] += c["max"]

    base = os.path.splitext(meta_path)[0]
    contact_sheet(video, p["duration"], base + ".sheet.png")
    result = {
        "video": video, "score": score, "verdict": verdict, "hard_fails": hard,
        "performance_tier": tier, "calibration": calibrate(score),
        "categories": {k: f"{v[0]:.1f}/{v[1]}" for k, v in cats.items()},
        "checks": checks, "probe": p, "lufs": lufs, "motion": mo,
        "fixes": [f"{c['check']}: {c['detail']}" for c in checks if c["points"] < c["max"] * 0.7],
        "contact_sheet": base + ".sheet.png",
        "agent_adjustment": 0, "agent_notes": "",
        "similarity": sim, "fingerprint": fp,
    }
    json.dump(result, open(base + ".review.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    with open(base + ".review.md", "w", encoding="utf-8") as f:
        f.write(f"# QA: {meta.get('title')}\n\n**Score {score}/100 - {verdict}** - performance tier: {tier}\n\n")
        if hard:
            f.write("## Hard fails\n" + "".join(f"- {h}\n" for h in hard) + "\n")
        f.write("| Category | Score |\n|---|---|\n" + "".join(f"| {k} | {v} |\n" for k, v in result["categories"].items()))
        f.write("\n| Check | Points | Detail |\n|---|---|---|\n")
        f.write("".join(f"| {c['check']} | {c['points']}/{c['max']} | {c['detail']} |\n" for c in checks))
        if sim["flags"]:
            f.write("\n## Similarity flags\n" + "".join(f"- {x}\n" for x in sim["flags"]))
        if result["fixes"]:
            f.write("\n## Fix list\n" + "".join(f"- {x}\n" for x in result["fixes"]))
    return result


def _runs(seq):
    out, cur = [], []
    for x in seq:
        if cur and cur[-1] != x:
            out.append(cur)
            cur = []
        cur.append(x)
    if cur:
        out.append(cur)
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("meta")
    ap.add_argument("--quiet", action="store_true")
    a = ap.parse_args()
    r = review(a.meta)
    print(f"{r['verdict']}  score={r['score']}  tier={r['performance_tier']}  hard_fails={len(r['hard_fails'])}")
    if not a.quiet:
        for k, v in r["categories"].items():
            print(f"  {k:<10} {v}")
        for x in r["hard_fails"]:
            print("  HARD FAIL:", x)
        for x in r["fixes"]:
            print("  fix:", x)
