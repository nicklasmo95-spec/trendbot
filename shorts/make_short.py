"""Build a finished 1080x1920 faceless Short from a script JSON.

    python make_short.py scripts/example_no_sleep.json --out output/
    python make_short.py scripts/x.json --out "C:/Users/me/Desktop/Videos to backup" --tts edge

Pipeline: per-scene TTS (word timings) -> numpy audio mix (+whoosh SFX, drone) ->
Pillow frame renderer (multiprocess) -> ffmpeg H.264/AAC mp4 + metadata JSON for upload.
"""
import argparse
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import wave
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from styles import DEFAULT_STYLE, STYLES  # noqa: E402
from tts import SR, synth  # noqa: E402
import visuals as V  # noqa: E402
import rules as R  # noqa: E402

FPS = 30
GAP = 0.12        # silence between scenes
TAIL = 0.7        # hold at the end
CAPTION_Y = 1300  # caption centre (above Shorts UI at the bottom)
BEAT = 2.2        # rule 4: a clear visual change at least every 2.5 s -> zoom beat every 2.2 s inside a scene
LOOP_TAIL = 0.15  # rule 3: a loop ending cuts straight back to the hook (no long hold)

# ---------------- audio ----------------


def read_wav(path):
    with wave.open(path) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    return a


def whoosh(sec=0.35):
    n = int(SR * sec)
    noise = np.random.default_rng(3).standard_normal(n).astype(np.float32)
    # crude band-pass sweep: moving-average low-pass with changing window
    out = np.zeros(n, np.float32)
    cs = np.cumsum(np.insert(noise, 0, 0))
    for i in range(n):
        k = int(lerp(40, 4, i / n))
        lo = max(i - k, 0)
        out[i] = (cs[i + 1] - cs[lo]) / (i + 1 - lo)
    env = np.sin(np.linspace(0, math.pi, n)) ** 2
    return out * env * 0.5


def hit(sec=0.6):
    t = np.linspace(0, sec, int(SR * sec), dtype=np.float32)
    f = 90 * np.exp(-t * 6) + 40
    return np.sin(2 * math.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 0.6


def lerp(a, b, k):
    return a + (b - a) * k


def build_audio(scene_audio, total, style, out_path):
    mix = np.zeros(int(total * SR) + SR, np.float32)
    for i, (wav, start) in enumerate(scene_audio):
        a = read_wav(wav)
        s = int(start * SR)
        mix[s:s + len(a)] += a
        sfx = hit() if i == 0 else whoosh()
        mix[s:s + len(sfx)] += sfx * 0.35
    # quiet drone bed, style-tinted
    base = {"night_file": 55, "inside_out": 82, "deep_dive": 65, "stick_story": 110, "paper_atlas": 73}.get(style, 65)
    t = np.arange(len(mix), dtype=np.float32) / SR
    drone = (np.sin(2 * math.pi * base * t) + 0.5 * np.sin(2 * math.pi * base * 1.5 * t)) * 0.025
    drone *= np.clip(t / 1.5, 0, 1) * np.clip((total - t) / 1.0, 0, 1)
    mix += drone
    peak = np.max(np.abs(mix)) or 1
    mix = mix / peak * 0.89
    with wave.open(out_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix[:int(total * SR)] * 32767).astype(np.int16).tobytes())


# ---------------- captions ----------------


def chunk_words(words, max_words=R.CAPTION_MAX_WORDS):
    """Group word timings into 1-3 word caption chunks, breaking on punctuation."""
    chunks, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= max_words or re.search(r"[.,!?;:]$", w[0]):
            chunks.append(cur)
            cur = []
    if cur:
        chunks.append(cur)
    return chunks


def draw_captions(img, chunks, t, S):
    active = None
    for ch in chunks:
        if (ch[0][1] - 0.05 <= t or ch is chunks[0]) and t <= ch[-1][2] + 0.15:
            active = ch
    if not active:
        return
    d = ImageDraw.Draw(img, "RGBA")
    words = [re.sub(r"[^\w'%$€£\-+.,!?]", "", w[0]).upper().strip() for w in active]
    base = 96
    f = V.font(base)
    space = f.getlength(" ") * 1.8 + max(6, base // 10)  # leave room for the outline stroke
    kw_scale = [1.06 if len(w) > 3 and w[3] else 1.0 for w in active]
    widths = [f.getlength(w) * k * 1.1 for w, k in zip(words, kw_scale)]  # room for the pop + keyword size
    total = sum(widths) + space * (len(words) - 1)
    scale = min(1.0, 840 / total)  # keep clear of the right-hand action rail if total else 1
    x = V.CX - total * scale / 2
    cur_i = max([i for i, w in enumerate(active) if w[1] <= t] or [0])
    # rule 5: numbers and keywords always in the keyword colour, the spoken word pops (and is coloured if plain)
    kw_col = S["accent2"] if S["accent2"] != S["caption_hl"] else S["accent"]
    for i, (w_txt, wd, w) in enumerate(zip(words, widths, active)):
        ws, key = w[1], len(w) > 3 and w[3]
        current = i == cur_i
        pop = 1 + 0.10 * (1 - V.ease_out((t - ws) / 0.12)) if current else 1
        size = int(base * scale * pop * (1.06 if key else 1))
        col = kw_col if key else S["caption_hl"] if current else S["caption_fg"]
        cx = x + wd * scale / 2
        d.text((cx, CAPTION_Y), w_txt, font=V.font(size), fill=col + (255,), anchor="mm",
               stroke_width=max(6, size // 10), stroke_fill=S["caption_stroke"] + (255,))
        x += (wd + space) * scale


# ---------------- frames ----------------

_G = {}


def _init(job):
    _G.update(job)
    S = job["S"]
    _G["bg"] = V.make_background(S, seed=len(job["title"]))
    # beat spotlight: an accent glow behind the visual that switches on/off on every beat (rule 4)
    yy, xx = np.mgrid[0:V.H, 0:V.W]
    r = np.sqrt(((xx - V.CX) / 620.0) ** 2 + ((yy - 760) / 760.0) ** 2)
    glow = np.clip(1 - r, 0, 1) ** 1.6 * 0.38
    bg = np.asarray(_G["bg"].convert("RGB"), np.float32)
    acc = np.array(S["accent"], np.float32)
    _G["bg_spot"] = Image.fromarray((bg * (1 - glow[..., None]) + acc * glow[..., None]).astype(np.uint8)).convert(
        _G["bg"].mode)
    rng = np.random.default_rng(1)
    _G["grain"] = [rng.integers(0, 255, (V.H // 2, V.W // 2), dtype=np.uint8) for _ in range(6)] \
        if S.get("grain") else None


def render_frame(fi):
    S, scenes = _G["S"], _G["scenes"]
    t = fi / FPS
    # current scene
    sc = scenes[0]
    for s in scenes:
        if t >= s["start"]:
            sc = s
    lt = t - sc["start"]
    nb = int(lt // BEAT)
    tgt = lambda b: 0.09 * (b % 2)
    k_b = V.ease_out((lt - nb * BEAT) / 0.22) if nb else 1
    spot = (nb % 2) * k_b + ((nb - 1) % 2) * (1 - k_b) if nb else 0.0
    img = Image.blend(_G["bg"], _G["bg_spot"], spot) if spot > 0.01 else _G["bg"].copy()
    first = sc is scenes[0]
    # The first frame is what the Shorts feed shows while people scroll: the hook must be fully
    # on screen at frame 0, so scene 1 skips its intro animation (no fade, no pop-in).
    vt = lt + 0.8 if first else lt
    layer = V.render_visual(sc["visual"], vt, sc["dur"], S)
    # rule 4 - no static scenes: slow camera push all the time + a punch-in zoom every BEAT seconds
    # beats alternate punch-in / pull-back (+ spotlight above), so long scenes never hit a zoom ceiling
    z = 1 + 0.008 * min(lt, 7) + tgt(nb - 1) + (tgt(nb) - tgt(nb - 1)) * k_b if nb else 1 + 0.008 * lt
    if z > 1.001:
        ax, ay = V.CX, 1150  # anchor low: the visual grows upward and never into the caption band
        layer = layer.transform((V.W, V.H), Image.AFFINE, (1 / z, 0, ax - ax / z, 0, 1 / z, ay - ay / z),
                                resample=Image.BILINEAR)
    # entrance: fade + slide up (not for the opening scene)
    k = 1.0 if first else V.ease_out(lt / 0.25)
    if k < 1:
        a = np.array(layer)
        a[..., 3] = (a[..., 3] * k).astype(np.uint8)
        layer = Image.fromarray(a)
    dy = int((1 - k) * 70)
    # drop shadow (cut-paper look on paper styles, soft depth elsewhere)
    bbox = layer.getbbox()
    if bbox:
        off = (7, 9) if S.get("paper") else (0, 10)
        pad = 30
        bx = (max(bbox[0] - pad, 0), max(bbox[1] - pad, 0), min(bbox[2] + pad, V.W), min(bbox[3] + pad, V.H))
        alpha = layer.crop(bx).split()[3].filter(ImageFilter.GaussianBlur(8 if S.get("paper") else 14))
        shadow = Image.new("RGBA", alpha.size, (0, 0, 0, 0))
        shadow.putalpha(alpha.point(lambda p: int(p * 0.33)))
        img.paste(shadow, (bx[0] + off[0], bx[1] + off[1] + dy), shadow)
    img.paste(layer, (0, dy), layer)
    d = ImageDraw.Draw(img, "RGBA")
    # night file stamp
    if S.get("stamp"):
        st = Image.new("RGBA", (400, 110), (0, 0, 0, 0))
        sd = ImageDraw.Draw(st)
        sd.rounded_rectangle([5, 5, 395, 105], radius=10, outline=S["accent"] + (200,), width=7)
        sd.text((200, 55), f"{S['stamp']} #{_G['case_no']}", font=V.font(42), fill=S["accent"] + (200,),
                anchor="mm")
        st = st.rotate(-6, expand=True, resample=Image.BICUBIC)
        img.paste(st, (40, 1500), st)
    # scanlines
    if S.get("scanlines"):
        for y in range(0, V.H, 6):
            d.line([(0, y), (V.W, y)], fill=(0, 0, 0, 35), width=2)
    draw_captions(img, _G["chunks"], t, S)
    # progress bar (retention cue)
    p = t / _G["total"]
    d.rectangle([0, 0, V.W * p, 12], fill=S["accent"] + (255,))
    if _G["grain"] is not None:
        g = Image.fromarray(_G["grain"][fi % 6]).resize((V.W, V.H)).convert("RGB")
        img = Image.blend(img, g, S["grain"] * 0.6)
    if S.get("flicker"):
        f = 1 - 0.06 * (math.sin(fi * 1.7) * math.sin(fi * 0.37) > 0.6)
        if f < 1:
            img = Image.eval(img, lambda v: int(v * f))
    return img.convert("RGB").tobytes()


# ---------------- main ----------------


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60] or "short"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "output"))
    ap.add_argument("--tts", default="auto", choices=["auto", "edge", "espeak"])
    ap.add_argument("--workers", type=int, default=os.cpu_count() or 2)
    ap.add_argument("--preview", action="store_true", help="only render a PNG contact sheet, no video")
    ap.add_argument("--draft", action="store_true", help="render even if the script breaks the fixed rules")
    args = ap.parse_args()

    spec = json.load(open(args.script, encoding="utf-8"))
    errs, warns, info = R.check(spec)
    for w in warns:
        print("  rule warning:", w)
    if errs:
        print("Script breaks the fixed rules (shorts/rules.py):")
        for e in errs:
            print("  -", e)
        if not args.draft:
            sys.exit("Fix the script (or use --draft for a test render).")
    style = spec.get("style", DEFAULT_STYLE)
    S = STYLES[style]
    os.makedirs(args.out, exist_ok=True)
    slug = slugify(spec.get("slug") or spec["title"])
    tmp = tempfile.mkdtemp(prefix="short_")

    # 1) voice per scene -> timeline. One voice per video: if Microsoft forces a backup voice on any
    #    scene, redo every scene with that backup so the voice never changes mid-video.
    voice = spec.get("voice", "en-US-AndrewMultilingualNeural")
    while True:
        t, scenes, all_words, scene_audio, engines, switched = 0.0, [], [], [], set(), None
        for i, sc in enumerate(spec["scenes"]):
            print(f"TTS {i + 1}/{len(spec['scenes'])}: {sc['text'][:60]}")
            wav, dur, words, eng, used = synth(sc["text"], os.path.join(tmp, f"s{i}"), voice=voice,
                                               rate=spec.get("rate", "+8%"), engine=args.tts,
                                               lang=spec.get("lang", "en"))
            if eng == "edge" and used != voice:
                switched = used
                break
            engines.add(eng)
            scene_audio.append((wav, t))
            kws = R.scene_keywords(sc)
            all_words += [(w, t + s, t + e, R.is_keyword(w, kws)) for w, s, e in words]
            last = i == len(spec["scenes"]) - 1
            loop = last and not re.search(r"[.!?]$", sc["text"].strip())
            d = dur + GAP + ((LOOP_TAIL if loop else TAIL) if last else 0)
            scenes.append({"start": t, "dur": d, "visual": sc.get("visual", {"type": "title", "headline": sc["text"]})})
            t += d
        if not switched:
            break
        print(f"  voice {voice} unavailable: re-doing all scenes with {switched} so the voice stays the same")
        voice = switched
    total = t
    # 3D scenes: render their frames once up front (cached in output/.scene3d by content hash)
    for i, s in enumerate(scenes):
        if s["visual"].get("type") == "scene3d":
            import scene3d
            s["visual"] = dict(s["visual"])
            s["visual"]["_t0"] = 0.8 if i == 0 else 0.0  # render_frame adds 0.8 s to scene 1; undo it here
            s["visual"]["_frames"] = scene3d.prerender(
                s["visual"], s["dur"], V.W, V.H - int(s["visual"].get("y_offset", 120)),
                S, os.path.join(args.out, ".scene3d"))
        elif s["visual"].get("type") == "clip":
            import motionclips
            s["visual"] = dict(s["visual"])
            s["visual"]["_t0"] = 0.8 if i == 0 else 0.0
            s["visual"]["_frames"] = motionclips.prerender(s["visual"], s["dur"], S, os.path.join(args.out, ".clips"))
    print(f"Duration {total:.1f}s  (TTS: {', '.join(engines)}, voice: {voice})")
    if total > 60:
        print("WARNING: over 60s - cut the script or YouTube may not treat it as a Short.")

    job = {"S": S, "scenes": scenes, "chunks": chunk_words(all_words), "total": total,
           "title": spec["title"], "case_no": spec.get("case_no", 1 + len(spec["title"]) % 97)}

    if args.preview:
        _init(job)
        thumbs = []
        for s in scenes:
            fi = int((s["start"] + min(s["dur"] * 0.6, 2.0)) * FPS)
            thumbs.append(Image.frombytes("RGB", (V.W, V.H), render_frame(fi)).resize((270, 480)))
        sheet = Image.new("RGB", (270 * min(len(thumbs), 6), 480 * math.ceil(len(thumbs) / 6)))
        for i, th in enumerate(thumbs):
            sheet.paste(th, ((i % 6) * 270, (i // 6) * 480))
        p = os.path.join(args.out, f"{slug}_preview.png")
        sheet.save(p)
        print("Preview:", p)
        return

    # 2) audio
    audio = os.path.join(tmp, "mix.wav")
    build_audio(scene_audio, total, style, audio)

    # 3) frames -> ffmpeg
    mp4 = os.path.join(args.out, f"{slug}.mp4")
    n = int(total * FPS)
    ff = subprocess.Popen([
        "ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{V.W}x{V.H}",
        "-r", str(FPS), "-i", "-", "-i", audio, "-c:v", "libx264", "-preset", "medium", "-crf", "20",
        "-pix_fmt", "yuv420p", "-af", "loudnorm=I=-13:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", mp4],
        stdin=subprocess.PIPE)
    with Pool(args.workers, initializer=_init, initargs=(job,)) as pool:
        for i, buf in enumerate(pool.imap(render_frame, range(n), chunksize=8)):
            ff.stdin.write(buf)
            if i % (FPS * 5) == 0:
                print(f"  frame {i}/{n}")
    ff.stdin.close()
    if ff.wait() != 0:
        sys.exit("ffmpeg failed")

    # 4) upload metadata next to the video
    yt = spec.get("youtube", {})
    meta = {
        "file": os.path.abspath(mp4),
        "title": yt.get("title", spec["title"])[:100],
        "description": yt.get("description", ""),
        "tags": yt.get("tags", []),
        "duration_s": round(total, 2),
        "tts_engine": sorted(engines),
        "voice": voice,
        "script": os.path.abspath(args.script),
        "style": style,
        "scenes": [{"start": round(s["start"], 2), "dur": round(s["dur"], 2), "type": s["visual"].get("type"),
                    "text": sc["text"]} for s, sc in zip(scenes, spec["scenes"])],
        "words": len(all_words),
        "rules": {"errors": errs, "warnings": warns, **info},
    }
    with open(os.path.join(args.out, f"{slug}.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
    print("Done:", mp4)


if __name__ == "__main__":
    main()
