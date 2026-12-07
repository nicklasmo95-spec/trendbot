"""Programmatic 2D scene drawing with Pillow. No stock footage.

Every visual is a function draw_<type>(d, layer, spec, t, dur, S) that draws onto an RGBA layer.
  d     ImageDraw for the layer
  spec  the scene's "visual" dict from the script JSON
  t     seconds since scene start, dur = scene length
  S     style dict (styles.py)
"""
import math
import os
import random
from functools import lru_cache

from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
CX, CY = W // 2, 720  # centre of the visual zone (captions live lower, around y=1300)

_FD = os.path.join(os.path.dirname(os.path.abspath(__file__)), "fonts")  # bundled Inter (SIL OFL), same look everywhere
FONT_FILES = {
    "black": [os.path.join(_FD, "Inter-Black.otf"), os.path.join(_FD, "Inter-ExtraBold.otf"),"/usr/share/fonts/opentype/inter/Inter-Black.otf",
              "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
              "C:/Windows/Fonts/arialbd.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"],
    "bold": [os.path.join(_FD, "Inter-Bold.otf"),"/usr/share/fonts/opentype/inter/Inter-Bold.otf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
             "C:/Windows/Fonts/arialbd.ttf", "/System/Library/Fonts/Supplemental/Arial Bold.ttf"],
}


@lru_cache(maxsize=256)
def font(size, weight="black"):
    for path in FONT_FILES.get(weight, FONT_FILES["bold"]):
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


# ---------- easing ----------
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))


def ease_out(x):
    x = clamp(x)
    return 1 - (1 - x) ** 3


def ease_back(x):
    x = clamp(x)
    c1, c3 = 1.70158, 2.70158
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def lerp(a, b, k):
    return a + (b - a) * k


# ---------- backgrounds ----------
def make_background(S, seed=1):
    img = Image.new("RGB", (W, H))
    top, bot = S["bg_top"], S["bg_bottom"]
    px = ImageDraw.Draw(img)
    for y in range(H):
        k = y / (H - 1)
        px.line([(0, y), (W, y)], fill=tuple(int(lerp(top[i], bot[i], k)) for i in range(3)))
    d = ImageDraw.Draw(img, "RGBA")
    if S.get("grid"):
        a = S["accent"]
        for x in range(0, W, 90):
            d.line([(x, 0), (x, H)], fill=a + (18,), width=2)
        for y in range(0, H, 90):
            d.line([(0, y), (W, y)], fill=a + (18,), width=2)
    if S.get("paper"):
        rnd = random.Random(seed)
        for _ in range(2500):  # paper fibres
            x, y = rnd.randrange(W), rnd.randrange(H)
            L = rnd.randrange(4, 18)
            ang = rnd.random() * math.pi
            shade = rnd.choice([(0, 0, 0, 10), (255, 255, 255, 18)])
            d.line([(x, y), (x + L * math.cos(ang), y + L * math.sin(ang))], fill=shade, width=1)
    # vignette
    vig = Image.new("L", (W, H), 0)
    ImageDraw.Draw(vig).ellipse([-300, -200, W + 300, H + 200], fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(220))
    dark = Image.new("RGB", (W, H), (0, 0, 0))
    img = Image.composite(img, Image.blend(img, dark, 0.55), vig)
    return img


# ---------- primitives ----------
def text_center(d, xy, txt, size, fill, stroke=0, stroke_fill=None, weight="black"):
    f = font(size, weight)
    d.text(xy, txt, font=f, fill=fill, anchor="mm", stroke_width=stroke, stroke_fill=stroke_fill)


def wrap(txt, size, max_w, weight="black"):
    f = font(size, weight)
    words, lines, cur = txt.split(), [], ""
    for w in words:
        test = (cur + " " + w).strip()
        if f.getlength(test) <= max_w or not cur:
            cur = test
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def fit_text(txt, max_w, max_lines, start=150, weight="black"):
    size = start
    while size > 40:
        lines = wrap(txt, size, max_w, weight)
        if len(lines) <= max_lines:
            return lines, size
        size -= 6
    return wrap(txt, size, max_w, weight), size


def label(d, txt, y, S, size=64, alpha=255):
    if not txt:
        return
    lines, size = fit_text(txt.upper(), 900, 2, size, "bold")
    for i, ln in enumerate(lines):
        text_center(d, (CX, y + i * size * 1.15), ln, size, S["fg"] + (alpha,), weight="bold")


def heart(d, cx, cy, r, fill, outline, w):
    pts = []
    for i in range(80):
        a = i / 80 * 2 * math.pi
        x = 16 * math.sin(a) ** 3
        y = -(13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))
        pts.append((cx + x * r / 17, cy + y * r / 17))
    d.polygon(pts, fill=fill, outline=outline, width=w)


def brain(d, cx, cy, r, fill, outline, w):
    for dx, dy, rr in [(-0.45, -0.2, 0.55), (0.45, -0.2, 0.55), (-0.5, 0.3, 0.48), (0.5, 0.3, 0.48),
                       (0, -0.45, 0.5), (0, 0.25, 0.5)]:
        x, y, q = cx + dx * r, cy + dy * r, rr * r
        d.ellipse([x - q, y - q * 0.85, x + q, y + q * 0.85], fill=fill)
    d.ellipse([cx - r * 1.05, cy - r * 0.95, cx + r * 1.05, cy + r * 0.9], outline=outline, width=w)
    d.line([(cx, cy - r * 0.9), (cx, cy + r * 0.8)], fill=outline, width=w)
    for side in (-1, 1):
        for k in (-0.4, 0.1, 0.5):
            x0 = cx + side * r * 0.15
            d.arc([x0 + (side < 0) * -r * 0.7, cy + k * r - r * 0.2,
                   x0 + (side > 0) * r * 0.7, cy + k * r + r * 0.2],
                  200 if side < 0 else -20, 340 if side < 0 else 160, fill=outline, width=max(3, w // 2))
    d.line([(cx - r * 0.1, cy + r * 0.85), (cx + r * 0.15, cy + r * 1.3)], fill=outline, width=w)


def lungs(d, cx, cy, r, fill, outline, w):
    d.line([(cx, cy - r * 1.1), (cx, cy - r * 0.2)], fill=outline, width=w)
    for s in (-1, 1):
        d.line([(cx, cy - r * 0.2), (cx + s * r * 0.35, cy + r * 0.05)], fill=outline, width=w)
        box = [cx + s * r * 0.15 - (r * 0.75 if s < 0 else 0), cy - r * 0.8,
               cx + s * r * 0.15 + (r * 0.75 if s > 0 else 0), cy + r * 0.9]
        box = [min(box[0], box[2]), box[1], max(box[0], box[2]), box[3]]
        d.rounded_rectangle(box, radius=int(r * 0.35), fill=fill, outline=outline, width=w)


def skull(d, cx, cy, r, fill, outline, w):
    d.ellipse([cx - r, cy - r, cx + r, cy + r * 0.8], fill=fill, outline=outline, width=w)
    d.rounded_rectangle([cx - r * 0.55, cy + r * 0.5, cx + r * 0.55, cy + r * 1.1], radius=12,
                        fill=fill, outline=outline, width=w)
    for s in (-1, 1):
        d.ellipse([cx + s * r * 0.42 - r * 0.25, cy - r * 0.05, cx + s * r * 0.42 + r * 0.25, cy + r * 0.4],
                  fill=outline)
    d.polygon([(cx, cy + r * 0.4), (cx - r * 0.1, cy + r * 0.6), (cx + r * 0.1, cy + r * 0.6)], fill=outline)
    for k in (-0.3, -0.1, 0.1, 0.3):
        d.line([(cx + k * r, cy + r * 0.8), (cx + k * r, cy + r * 1.1)], fill=outline, width=max(3, w // 2))


def clock(d, cx, cy, r, fill, outline, w, t=0.0):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=outline, width=w)
    for i in range(12):
        a = i / 12 * 2 * math.pi
        d.line([(cx + math.sin(a) * r * 0.8, cy - math.cos(a) * r * 0.8),
                (cx + math.sin(a) * r * 0.92, cy - math.cos(a) * r * 0.92)], fill=outline, width=max(3, w // 2))
    for L, speed in ((0.5, 0.4), (0.75, 4.0)):
        a = t * speed
        d.line([(cx, cy), (cx + math.sin(a) * r * L, cy - math.cos(a) * r * L)], fill=outline, width=w)


def globe(d, cx, cy, r, fill, outline, w, t=0.0):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=outline, width=w)
    for k in range(-2, 3):
        ph = (k / 3 + t * 0.15) % 1.333 - 0.666
        rx = abs(math.sin(ph * math.pi * 0.75)) * r
        d.ellipse([cx - rx, cy - r, cx + rx, cy + r], outline=outline, width=max(3, w // 2))
    for k in (-0.5, 0, 0.5):
        y = cy + k * r
        hw = math.sqrt(max(r * r - (k * r) ** 2, 0))
        d.line([(cx - hw, y), (cx + hw, y)], fill=outline, width=max(3, w // 2))


def eye(d, cx, cy, r, fill, outline, w, t=0.0):
    up = [(cx - r + 2 * r * i / 40, cy - r * 0.62 * math.sin(math.pi * i / 40)) for i in range(41)]
    lo = [(cx + r - 2 * r * i / 40, cy + r * 0.62 * math.sin(math.pi * i / 40)) for i in range(41)]
    d.polygon(up + lo, fill=fill, outline=outline, width=w)
    blink = 1 - max(0.0, math.sin(t * 2.5)) ** 40  # occasional blink
    look = math.sin(t * 1.5) * r * 0.2
    ir = r * 0.36
    d.ellipse([cx + look - ir, cy - ir * blink, cx + look + ir, cy + ir * blink], fill=outline)
    d.ellipse([cx + look - ir * 0.35, cy - ir * 0.55 * blink, cx + look, cy - ir * 0.2 * blink], fill=fill)


def warning(d, cx, cy, r, fill, outline, w):
    d.polygon([(cx, cy - r), (cx + r * 1.05, cy + r * 0.8), (cx - r * 1.05, cy + r * 0.8)],
              fill=fill, outline=outline, width=w)
    text_center(d, (cx, cy + r * 0.15), "!", int(r * 1.1), outline)


def moon(d, cx, cy, r, fill, outline, w):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=outline, width=w)
    d.ellipse([cx - r * 0.35, cy - r * 1.05, cx + r * 1.3, cy + r * 0.6], fill=(0, 0, 0, 0))


def magnifier(d, cx, cy, r, fill, outline, w):
    d.ellipse([cx - r * 0.75, cy - r * 0.85, cx + r * 0.55, cy + r * 0.45], fill=fill, outline=outline, width=w)
    d.line([(cx + r * 0.4, cy + r * 0.3), (cx + r, cy + r)], fill=outline, width=int(w * 2))


def question(d, cx, cy, r, fill, outline, w):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill, outline=outline, width=w)
    text_center(d, (cx, cy), "?", int(r * 1.3), outline)


ICONS = {"heart": heart, "brain": brain, "lungs": lungs, "skull": skull, "clock": clock, "globe": globe,
         "eye": eye, "warning": warning, "moon": moon, "magnifier": magnifier, "question": question}
ANIMATED_ICONS = {"clock", "globe", "eye"}


def draw_icon(d, name, cx, cy, r, S, t=0.0, color=None):
    fn = ICONS.get(name, question)
    col = color or S["accent"]
    fill = col + (70,)
    outline = col + (255,)
    if name in ANIMATED_ICONS:
        fn(d, cx, cy, r, fill, outline, S["line"], t)
    else:
        fn(d, cx, cy, r, fill, outline, S["line"])


# ---------- visual types ----------
def draw_title(d, layer, v, t, dur, S):
    k = ease_back(t / 0.45)
    y = CY
    if v.get("icon"):
        r = 170 * clamp(ease_back(t / 0.5), 0, 1.2)
        draw_icon(d, v["icon"], CX, CY - 330, max(r, 1), S, t)
        y = CY + 120
    lines, size = fit_text(v.get("headline", "").upper(), 940, 3, 150)
    size = max(int(size * clamp(lerp(0.6, 1.0, k), 0.5, 1.1)), 10)
    for i, ln in enumerate(lines):
        yy = y + (i - (len(lines) - 1) / 2) * size * 1.08
        col = S["accent"] if i == len(lines) - 1 and len(lines) > 1 else S["fg"]
        text_center(d, (CX, yy), ln, size, col + (255,), stroke=6, stroke_fill=(0, 0, 0, 120))
    if v.get("sub"):
        label(d, v["sub"], y + len(lines) * size * 0.6 + 60, S, 52, int(255 * clamp((t - 0.4) / 0.4)))


def draw_counter(d, layer, v, t, dur, S):
    a, b = float(v.get("from", 0)), float(v.get("to", 100))
    k = ease_out(t / max(dur * 0.7, 0.3))
    val = lerp(a, b, k)
    dec = int(v.get("decimals", 0))
    txt = f"{v.get('prefix', '')}{val:,.{dec}f}{v.get('suffix', '')}"
    r = 330
    d.ellipse([CX - r, CY - r, CX + r, CY + r], outline=S["fg"] + (40,), width=24)
    d.arc([CX - r, CY - r, CX + r, CY + r], -90, -90 + 360 * k, fill=S["accent"] + (255,), width=24)
    size = 190 if len(txt) <= 5 else max(80, int(190 * 5 / len(txt)))
    text_center(d, (CX, CY - 10), txt, size, S["fg"] + (255,))
    label(d, v.get("label"), CY + r + 90, S, 60)


def draw_icon_scene(d, layer, v, t, dur, S):
    k = ease_back(t / 0.5)
    pulse = 1 + 0.04 * math.sin(t * 6) if v.get("pulse", True) else 1
    r = 260 * k * pulse
    bob = math.sin(t * 2.2) * 12
    draw_icon(d, v.get("icon", "question"), CX, CY - 40 + bob, max(r, 1), S, t)
    label(d, v.get("label"), CY + 340, S, 66, int(255 * clamp((t - 0.3) / 0.3)))


def draw_bars(d, layer, v, t, dur, S):
    items = v.get("items", [])[:5]
    if not items:
        return
    mx = max(float(i["value"]) for i in items) or 1
    n = len(items)
    bw = min(170, 760 // n)
    gap = (820 - bw * n) / max(n - 1, 1)
    base = CY + 330
    left = CX - 450  # 90..910: clear of the Shorts action rail on the right
    for i, it in enumerate(items):
        k = ease_out((t - 0.15 * i) / 0.8)
        h = 560 * float(it["value"]) / mx * k
        x0 = left + i * (bw + gap)
        col = S["accent2"] if it.get("highlight") else S["accent"]
        d.rounded_rectangle([x0, base - h, x0 + bw, base], radius=18, fill=col + (230,))
        if k > 0.05:
            text_center(d, (x0 + bw / 2, base - h - 45), str(it.get("display", it["value"])), 54,
                        S["fg"] + (int(255 * k),))
        slot = min(bw + gap - 16, 320)
        lines, size = fit_text(str(it.get("label", "")).upper(), slot, 2, 40, "bold")
        lx = clamp(x0 + bw / 2, 40 + slot / 2, W - 140 - slot / 2)
        for j, ln in enumerate(lines):
            text_center(d, (lx, base + 50 + j * size * 1.15), ln, size, S["fg"] + (255,), weight="bold")
    d.line([(left - 20, base), (left + 840, base)], fill=S["fg"] + (200,), width=6)
    if v.get("title"):
        # One line if it fits (shrinks to 40 px); a longer title grows upwards, so its last line never
        # reaches the value label above the tallest bar (~CY-300).
        lines, size = fit_text(v["title"].upper(), 900, 1, 60, "bold")
        for j, ln in enumerate(lines):
            yy = CY - 360 - (len(lines) - 1 - j) * size * 1.15
            text_center(d, (CX, yy), ln, size, S["fg"] + (255,), weight="bold")


def draw_list(d, layer, v, t, dur, S):
    items = v.get("items", [])[:5]
    n = max(len(items), 1)
    step = (dur * 0.8) / n
    y0 = CY - (n - 1) * 85
    if v.get("title"):
        label(d, v["title"], y0 - 170, S, 64)
    size = min([fit_text(it, 720, 1, 76, "bold")[1] for it in items] or [76])  # same size for every item
    for i, it in enumerate(items):
        k = ease_back((t - i * step) / 0.35)
        if k <= 0:
            continue
        y = y0 + i * 170
        a = int(255 * clamp(k))
        x = lerp(70, 130, clamp(k, 0, 1.05))
        d.ellipse([x, y - 38, x + 76, y + 38], fill=S["accent"] + (a,))
        text_center(d, (x + 38, y), str(i + 1), 46, S["bg_top"] + (a,))
        d.text((x + 110, y), it, font=font(size, "bold"), fill=S["fg"] + (a,), anchor="lm")


def _stick(d, x, y, scale, pose, t, col, w):
    s = scale
    sw = math.sin(t * 9)
    head = (x, y - 420 * s)
    neck, hip = (x, y - 360 * s), (x, y - 190 * s)
    if pose == "run":
        arms = [(-60 * sw, 40), (60 * sw, 40)]
        legs = [(-70 * sw, 0), (70 * sw, 0)]
    elif pose == "celebrate":
        arms = [(-80, -110 - 10 * sw), (80, -110 + 10 * sw)]
        legs = [(-45, 0), (45, 0)]
    elif pose == "scared":
        arms = [(-50 + 6 * sw, -100), (50 - 6 * sw, -100)]
        legs = [(-60, 0), (60, 0)]
        head = (x + 6 * sw, head[1])
    elif pose == "think":
        arms = [(-60, 50), (25, -110)]
        legs = [(-35, 0), (35, 0)]
    elif pose == "fall":
        ang = clamp(t / 0.8) * 1.3
        c, s_ = math.cos(ang), math.sin(ang)
        sx = x - 420 * s * s_ / 2  # move the pivot left as it tips, so head and feet stay inside the frame
        rot = lambda p: (sx + (p[0] - x) * c - (p[1] - y) * s_, y + (p[0] - x) * s_ + (p[1] - y) * c)
        _stick_raw(d, [head, neck, hip], s, [(-70, 30), (70, 30)], [(-50, 0), (50, 0)], col, w, rot)
        return
    else:  # stand / idle
        arms = [(-55, 70 + 5 * sw), (55, 70 - 5 * sw)]
        legs = [(-40, 0), (40, 0)]
    _stick_raw(d, [head, neck, hip], s, arms, legs, col, w, lambda p: p)


def _stick_raw(d, body, s, arms, legs, col, w, tf):
    """Points are built upright, then mapped through tf (identity, or a rotation for 'fall')."""
    head, neck, hip = body
    hr = 55 * s
    hc = tf(head)
    d.ellipse([hc[0] - hr, hc[1] - hr, hc[0] + hr, hc[1] + hr], outline=col, width=w)
    d.line([tf(neck), tf(hip)], fill=col, width=w)
    shoulder = (lerp(neck[0], hip[0], 0.15), lerp(neck[1], hip[1], 0.15))
    for ax, ay in arms:
        d.line([tf(shoulder), tf((shoulder[0] + ax * s, shoulder[1] + ay * s))], fill=col, width=w)
    for lx, _ in legs:
        d.line([tf(hip), tf((hip[0] + lx * s, hip[1] + 190 * s))], fill=col, width=w)


def draw_stick(d, layer, v, t, dur, S):
    pose = v.get("pose", "stand")
    k = ease_back(t / 0.4)
    x = CX
    if pose == "run":
        x = CX + math.sin(t * 1.2) * 60
        for i in range(6):  # speed lines
            yy = CY + 40 + i * 50
            off = (t * 900 + i * 170) % 1200
            d.line([(W - off, yy), (W - off + 120, yy)], fill=S["fg"] + (90,), width=6)
    ground = CY + 300
    d.line([(80, ground + 4), (W - 80, ground + 4)], fill=S["fg"] + (255,), width=S["line"])
    _stick(d, x, ground, 1.3 * clamp(k, 0.01, 1.1), pose, t, S["fg"] + (255,), S["line"])
    if v.get("bubble"):
        bk = ease_back((t - 0.3) / 0.4)
        if bk > 0:
            bx, by = CX + 190, CY - 470
            lines, size = fit_text(v["bubble"], 480, 3, 58, "bold")
            hgt = len(lines) * size * 1.2 + 60
            d.rounded_rectangle([bx - 280, by - hgt / 2, bx + 280, by + hgt / 2], radius=40,
                                fill=(255, 255, 255, int(240 * clamp(bk))), outline=S["fg"] + (255,), width=6)
            d.polygon([(bx - 150, by + hgt / 2 - 4), (bx - 210, by + hgt / 2 + 70), (bx - 90, by + hgt / 2 - 4)],
                      fill=(255, 255, 255, 240))
            for i, ln in enumerate(lines):
                text_center(d, (bx, by + (i - (len(lines) - 1) / 2) * size * 1.2), ln, size, (20, 20, 20, 255),
                            weight="bold")
    if v.get("icon"):
        draw_icon(d, v["icon"], CX - 300, CY - 300, 90 * clamp(k), S, t, S["accent"])
    label(d, v.get("label"), ground + 90, S, 58)


def _blob(cx, cy, r, seed, n=40):
    rnd = random.Random(seed)
    coef = [(rnd.uniform(0.05, 0.22), rnd.randint(2, 6), rnd.uniform(0, 6.28)) for _ in range(4)]
    pts = []
    for i in range(n):
        a = i / n * 2 * math.pi
        rr = r * (1 + sum(c * math.sin(f * a + p) for c, f, p in coef))
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a) * 0.8))
    return pts


def draw_map(d, layer, v, t, dur, S):
    box = (90, CY - 400, W - 90, CY + 380)
    sea = S["accent"] + (70,)
    d.rounded_rectangle(box, radius=30, fill=sea, outline=S["fg"] + (255,), width=6)
    seed = v.get("seed", 7)
    rnd = random.Random(seed)
    for i in range(v.get("landmasses", 3)):
        cx = rnd.uniform(box[0] + 180, box[2] - 180)
        cy = rnd.uniform(box[1] + 180, box[3] - 180)
        d.polygon(_blob(cx, cy, rnd.uniform(120, 220), seed + i), fill=S["bg_bottom"] + (255,),
                  outline=S["fg"] + (255,), width=5)
    pts = [(lerp(box[0], box[2], p[0]), lerp(box[1], box[3], p[1])) for p in v.get("points", [])]
    names = v.get("names", [])
    # dashed route drawn progressively
    if len(pts) > 1:
        k = ease_out((t - 0.4) / max(dur * 0.6, 0.5))
        segs = len(pts) - 1
        for i in range(segs):
            sk = clamp(k * segs - i)
            if sk <= 0:
                break
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]
            L = math.hypot(x1 - x0, y1 - y0)
            nd = int(L / 30)
            for j in range(int(nd * sk)):
                if j % 2 == 0:
                    a, b = j / nd, (j + 1) / nd
                    d.line([(lerp(x0, x1, a), lerp(y0, y1, a)), (lerp(x0, x1, b), lerp(y0, y1, b))],
                           fill=S["accent2"] + (255,), width=10)
    for i, (x, y) in enumerate(pts):
        pk = ease_back((t - 0.2 - i * 0.35) / 0.35)
        if pk <= 0:
            continue
        drop = (1 - clamp(pk)) * -120
        r = 30 * clamp(pk, 0, 1.2)
        d.ellipse([x - r, y - r * 2.2 + drop, x + r, y - r * 0.2 + drop], fill=S["accent2"] + (255,),
                  outline=(255, 255, 255, 255), width=4)
        d.polygon([(x - r * 0.7, y - r * 0.8 + drop), (x + r * 0.7, y - r * 0.8 + drop), (x, y + drop)],
                  fill=S["accent2"] + (255,))
        if i < len(names):
            f = font(40, "bold")
            tw = f.getlength(names[i].upper())
            d.rounded_rectangle([x - tw / 2 - 16, y + 18, x + tw / 2 + 16, y + 78], radius=12,
                                fill=(255, 255, 255, 230))
            d.text((x, y + 48), names[i].upper(), font=f, fill=(30, 30, 30, 255), anchor="mm")
    # compass
    cx, cy = box[2] - 80, box[1] + 90
    d.polygon([(cx, cy - 50), (cx + 16, cy), (cx, cy + 50), (cx - 16, cy)], fill=S["fg"] + (255,))
    text_center(d, (cx, cy - 75), "N", 34, S["fg"] + (255,))
    label(d, v.get("label"), box[3] + 70, S, 56)


ORGANS = {"brain": (0, -330, 70), "heart": (25, -95, 55), "lungs": (0, -100, 85),
          "stomach": (30, 20, 55), "eye": (0, -340, 40)}


def draw_xray(d, layer, v, t, dur, S):
    col = S["fg"] + (220,)
    w = S["line"]
    sx, sy = CX, CY + 80
    # silhouette
    d.ellipse([sx - 90, sy - 470, sx + 90, sy - 270], outline=col, width=w)
    d.rounded_rectangle([sx - 170, sy - 250, sx + 170, sy + 150], radius=70, outline=col, width=w)
    for s in (-1, 1):
        d.line([(sx + s * 170, sy - 210), (sx + s * 250, sy + 120)], fill=col, width=w * 3 // 2)
        d.line([(sx + s * 80, sy + 150), (sx + s * 95, sy + 420)], fill=col, width=w * 3 // 2)
    # ribs + spine
    for i in range(6):
        yy = sy - 200 + i * 45
        d.arc([sx - 140, yy - 25, sx + 140, yy + 45], 200, 340, fill=S["fg"] + (70,), width=5)
    d.line([(sx, sy - 260), (sx, sy + 150)], fill=S["fg"] + (90,), width=8)
    # scan line
    scan = sy - 480 + ((t * 600) % 950)
    d.line([(sx - 300, scan), (sx + 300, scan)], fill=S["accent"] + (160,), width=6)
    organ = v.get("organ", "heart")
    ox, oy, orr = ORGANS.get(organ, ORGANS["heart"])
    pulse = 1 + 0.12 * max(0, math.sin(t * 7))
    k = ease_back((t - 0.3) / 0.5)
    if k > 0:
        r = orr * pulse * clamp(k, 0, 1.2)
        icon = "lungs" if organ == "lungs" else ("brain" if organ == "brain" else
                                                 ("eye" if organ == "eye" else "heart"))
        if organ == "stomach":
            d.ellipse([sx + ox - r, sy + oy - r * 0.7, sx + ox + r, sy + oy + r * 0.7],
                      fill=S["accent2"] + (180,), outline=S["accent2"] + (255,), width=w)
        else:
            draw_icon(d, icon, sx + ox, sy + oy, max(r, 1), S, t, S["accent2"])
        # callout
        lx = sx + 330
        d.line([(sx + ox + r, sy + oy), (lx, sy + oy - 80)], fill=S["accent"] + (255,), width=5)
        if v.get("label"):
            lines, size = fit_text(v["label"].upper(), 300, 3, 46, "bold")
            for i, ln in enumerate(lines):
                d.text((lx - 120, sy + oy - 130 - (len(lines) - 1 - i) * size * 1.1), ln, font=font(size, "bold"),
                       fill=S["accent"] + (255,), anchor="lm")


def draw_scene3d(d, layer, v, t, dur, S):
    """Pre-rendered Three.js frames (see scene3d/) + optional 2D headline on top (crisp brand font)."""
    import glob
    folder = v.get("_frames")
    if folder:
        files = v.setdefault("_files", sorted(glob.glob(os.path.join(folder, "*.png"))))
        if files:
            fr = Image.open(files[min(max(int((t - v.get("_t0", 0)) * 30), 0), len(files) - 1)]).convert("RGBA")
            layer.alpha_composite(fr, (0, int(v.get("y_offset", 120))))
    if v.get("headline"):
        lines, size = fit_text(v["headline"].upper(), 960, 2, 130)
        for i, ln in enumerate(lines):
            yy = 330 + i * size * 1.05
            col = S["accent"] if i == len(lines) - 1 and len(lines) > 1 else S["fg"]
            text_center(d, (CX, yy), ln, size, col + (255,), stroke=8, stroke_fill=(0, 0, 0, 170))


def draw_two_dot(d, layer, v, t, dur, S):
    """Blind-spot test the viewer can try on the phone: a cross on the left, a dot on the right.
    v: {"hide_dot": bool, "label": str, "sub": str}. With hide_dot the dot fades out, as it does in the eye."""
    y = CY - 40
    k = ease_out(t / 0.4)
    a = int(255 * k)
    cx, dx, arm = 230, 830, 46
    d.line([(cx - arm, y), (cx + arm, y)], fill=S["fg"] + (a,), width=14)
    d.line([(cx, y - arm), (cx, y + arm)], fill=S["fg"] + (a,), width=14)
    dot_a = a if not v.get("hide_dot") else int(255 * (1 - clamp((t - 0.6) / 0.8)))
    if dot_a > 0:
        d.ellipse([dx - 44, y - 44, dx + 44, y + 44], fill=S["accent2"] + (dot_a,))
    if v.get("sub"):
        label(d, v["sub"], y - 260, S, 56, a)
    if v.get("label"):
        label(d, v["label"], y + 200, S, 64, a)


def draw_clip(d, layer, v, t, dur, S):
    """Full-frame explainer clip from the huashu-art-motion engine (see motionclips.py)."""
    import glob
    folder = v.get("_frames")
    if not folder:
        return draw_title(d, layer, {"headline": " ".join(str(q.get("text", "")) for q in v.get("cues", [])[:1])}, t, dur, S)
    files = v.setdefault("_files", sorted(glob.glob(os.path.join(folder, "[0-9]*.png"))))
    if files:
        fr = Image.open(files[min(max(int((t - v.get("_t0", 0)) * 30), 0), len(files) - 1)]).convert("RGBA")
        layer.paste(fr, (0, 0))


VISUALS = {"clip": draw_clip, "two_dot": draw_two_dot, "scene3d": draw_scene3d, "title": draw_title, "counter": draw_counter, "icon": draw_icon_scene, "bars": draw_bars,
           "list": draw_list, "stick": draw_stick, "map": draw_map, "xray": draw_xray}


def render_visual(v, t, dur, S):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    VISUALS.get(v.get("type", "title"), draw_title)(d, layer, v, t, dur, S)
    return layer
