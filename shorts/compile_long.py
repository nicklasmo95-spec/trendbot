"""Turn approved Shorts into one 16:9 long-form video with chapters (long-form pays ~50-100x more per view).

    python compile_long.py output/a.json output/b.json ... --title "10 Things Your Body Does Without Asking" --out output/

Each Short sits sharp in the middle on a blurred copy of itself, with a numbered title card before it.
Writes <slug>.mp4 and <slug>.json (title, description with YouTube chapters, tags) - upload it as a normal video.
Use 8+ Shorts (8 minutes+ allows mid-roll ads) and record a short intro in your own voice if you can:
an own voice and new framing is what separates a compilation from "reused content".
"""
import argparse
import re
import json
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import visuals as V  # noqa: E402
from styles import STYLES  # noqa: E402
from make_short import slugify  # noqa: E402

W, H, FPS, CARD = 1920, 1080, 30, 2.5


def card(path, n, title, S):
    img = Image.new("RGB", (W, H), S["bg_top"])
    d = ImageDraw.Draw(img)
    for x in range(0, W, 96):
        d.line([(x, 0), (x, H)], fill=tuple(int(c * 1.4) for c in S["bg_top"]), width=2)
    d.text((W / 2, H / 2 - 120), f"#{n}", font=V.font(150), fill=S["accent"], anchor="mm")
    lines, size = V.fit_text(title.upper(), 1600, 2, 96)
    for i, ln in enumerate(lines):
        d.text((W / 2, H / 2 + 40 + i * size * 1.1), ln, font=V.font(size), fill=S["fg"], anchor="mm")
    img.save(path)


def enc(args, out):
    subprocess.check_call(["ffmpeg", "-y", "-v", "error", *args, "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                           "-pix_fmt", "yuv420p", "-r", str(FPS), "-c:a", "aac", "-ar", "48000", "-ac", "2", out])


def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                          "default=nw=1:nk=1", p]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("metas", nargs="+")
    ap.add_argument("--title", required=True)
    ap.add_argument("--out", default="output")
    ap.add_argument("--style", default=None, help="default: the channel's first style")
    a = ap.parse_args()
    import chan
    S = STYLES[a.style or chan.info()["styles"][0]]
    tmp = tempfile.mkdtemp(prefix="long_")
    parts, chapters, t = [], [], 0.0
    metas = [json.load(open(m, encoding="utf-8")) for m in a.metas]
    for i, m in enumerate(metas, 1):
        name = re.sub(r"#\w+", "", m["title"])
        name = re.sub(r"[^\w\s?!.,'&:-]", "", name).strip(" -|")  # emoji have no glyph in the font
        png, seg_c, seg_v = (os.path.join(tmp, f"{i}{x}") for x in (".png", "c.mp4", "v.mp4"))
        card(png, i, name, S)
        enc(["-loop", "1", "-t", str(CARD), "-i", png, "-f", "lavfi", "-t", str(CARD), "-i",
             "anullsrc=r=48000:cl=stereo", "-shortest"], seg_c)
        enc(["-i", m["file"], "-filter_complex",
             f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=40:6,"
             f"eq=brightness=-0.25[bg];[0:v]scale=-2:{H}[fg];[bg][fg]overlay=(W-w)/2:0[v]",
             "-map", "[v]", "-map", "0:a"], seg_v)
        chapters.append((t, name))
        t += dur(seg_c) + dur(seg_v)
        parts += [seg_c, seg_v]
    lst = os.path.join(tmp, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    os.makedirs(a.out, exist_ok=True)
    slug = slugify(a.title)
    out = os.path.join(a.out, slug + ".mp4")
    subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy",
                           "-movflags", "+faststart", out])
    fmt = lambda s: f"{int(s // 60)}:{int(s % 60):02d}"
    desc = a.title + "\n\n" + "\n".join(f"{fmt(s)} {n}" for s, n in chapters)
    sources = [ln for m in metas for ln in m.get("description", "").splitlines() if ln.lower().startswith("source")]
    if sources:
        desc += "\n\n" + "\n".join(dict.fromkeys(sources))
    tags = list(dict.fromkeys(tg for m in metas for tg in m.get("tags", []) if tg.lower() != "shorts"))[:15]
    json.dump({"file": os.path.abspath(out), "title": a.title[:100], "description": desc, "tags": tags,
               "duration_s": round(t, 1), "long_form": True},
              open(os.path.join(a.out, slug + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"Done: {out} ({fmt(t)}){'  - under 8:00, no mid-roll ads' if t < 480 else ''}")


if __name__ == "__main__":
    main()
