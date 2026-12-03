"""Generate channel art for "What If Wire" (@whatifwire) in the deep_dive palette.

    python shorts/brand/make_brand.py
Outputs in shorts/brand/: avatar.png (800x800), banner.png (2560x1440, text inside the 1546x423 safe area),
watermark.png (150x150, transparent), banner_safe_preview.png (banner with safe-area guides).
"""
import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import visuals as V  # noqa: E402
from styles import STYLES  # noqa: E402

S = STYLES["deep_dive"]
NAVY, NAVY2 = S["bg_top"], S["bg_bottom"]
CYAN, PINK, WHITE = S["accent"], S["accent2"], (240, 248, 255)
SS = 2  # supersampling for smooth edges


def gradient(w, h, radial=False):
    img = Image.new("RGB", (w, h))
    d = ImageDraw.Draw(img)
    if radial:
        R = math.hypot(w, h) / 2
        for r in range(int(R), 0, -4):
            k = r / R
            c = tuple(int(V.lerp(NAVY2[i] * 1.25, NAVY[i], k)) for i in range(3))
            d.ellipse([w / 2 - r, h / 2 - r, w / 2 + r, h / 2 + r], fill=c)
    else:
        for y in range(h):
            k = y / h
            d.line([(0, y), (w, y)], fill=tuple(int(V.lerp(NAVY[i], NAVY2[i], k)) for i in range(3)))
    return img


def grid(d, w, h, step, alpha=18):
    for x in range(0, w, step):
        d.line([(x, 0), (x, h)], fill=CYAN + (alpha,), width=2 * SS)
    for y in range(0, h, step):
        d.line([(0, y), (w, y)], fill=CYAN + (alpha,), width=2 * SS)


def trace(d, pts, width, color, node_r):
    d.line(pts, fill=color, width=width, joint="curve")
    x, y = pts[-1]
    d.ellipse([x - node_r, y - node_r, x + node_r, y + node_r], fill=NAVY + (255,), outline=color,
              width=max(2, width // 2))


def mark(size, bg=True):
    """Logo mark: a bold question mark whose dot is a circuit node wired out to the edge."""
    W = size * SS
    img = gradient(W, W, radial=True).convert("RGBA") if bg else Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if bg:
        grid(d, W, W, W // 10, 14)
    lw = int(W * 0.022)
    c = W / 2
    # wires from the dot
    dot = (c, c + W * 0.24)
    for pts in ([dot, (c + W * 0.16, dot[1]), (c + W * 0.27, dot[1] - W * 0.11), (c + W * 0.36, dot[1] - W * 0.11)],
                [dot, (c - W * 0.16, dot[1]), (c - W * 0.27, dot[1] - W * 0.11), (c - W * 0.36, dot[1] - W * 0.11)],
                [dot, (c, dot[1] + W * 0.12)]):
        trace(d, pts, lw, CYAN + (255,), lw * 1.3)
    # glow + glyph
    glow = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    f = V.font(int(W * 0.62))
    gd.text((c, c - W * 0.06), "?", font=f, fill=CYAN + (200,), anchor="mm")
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(W * 0.03)))
    d.text((c, c - W * 0.06), "?", font=f, fill=WHITE + (255,), anchor="mm")
    # cover the glyph's own dot with the node
    r = W * 0.06
    bbox = d.textbbox((c, c - W * 0.06), "?", font=f, anchor="mm")
    dot_y = bbox[3] - r * 0.95
    d.ellipse([c - r * 1.25, dot_y - r * 1.25, c + r * 1.25, dot_y + r * 1.25], fill=NAVY + (255,))
    d.ellipse([c - r, dot_y - r, c + r, dot_y + r], fill=PINK + (255,), outline=WHITE + (255,), width=lw // 2)
    return img.resize((size, size), Image.LANCZOS), dot_y / SS


def avatar():
    img, _ = mark(800)
    img.convert("RGB").save(os.path.join(HERE, "avatar.png"))
    wm, _ = mark(150, bg=False)
    wm.save(os.path.join(HERE, "watermark.png"))


def banner():
    Wb, Hb = 2560 * SS, 1440 * SS
    img = gradient(Wb, Hb).convert("RGBA")
    d = ImageDraw.Draw(img)
    grid(d, Wb, Hb, 80 * SS, 16)
    rnd = random.Random(4)
    # circuit traces outside the safe area
    for _ in range(26):
        side = rnd.choice([-1, 1])
        y = rnd.randrange(100, 1340) * SS
        x0 = (0 if side < 0 else 2560) * SS
        x1 = (rnd.randrange(150, 470) if side < 0 else 2560 - rnd.randrange(150, 470)) * SS
        y1 = y + rnd.choice([-1, 1]) * rnd.randrange(30, 120) * SS
        x2 = x1 + side * rnd.randrange(40, 120) * SS  # bend outward, never into the safe area
        col = (CYAN if rnd.random() < 0.75 else PINK) + (rnd.randrange(60, 160),)
        trace(d, [(x0, y), (x1, y), (x2, y1)], 5 * SS, col, 9 * SS)
    # icons in the outer (desktop/TV) area
    for name, x, y, r, col in [("brain", 300, 300, 120, CYAN), ("heart", 2260, 330, 100, PINK),
                               ("clock", 2280, 1110, 110, CYAN), ("globe", 290, 1120, 115, CYAN)]:
        layer = Image.new("RGBA", (Wb, Hb), (0, 0, 0, 0))
        V.draw_icon(ImageDraw.Draw(layer), name, x * SS, y * SS, r * SS,
                    dict(S, line=10 * SS), 0.8, col)
        img.alpha_composite(Image.blend(Image.new("RGBA", (Wb, Hb), (0, 0, 0, 0)), layer, 0.55))
    # safe area: 1546x423 centred -> x 507-2053, y 508-931
    m, _ = mark(330)
    img.alpha_composite(m.resize((330 * SS, 330 * SS), Image.LANCZOS).convert("RGBA"),
                        (int(540 * SS), int(555 * SS)))
    ring = ImageDraw.Draw(img)
    ring.rounded_rectangle([540 * SS, 555 * SS, 870 * SS, 885 * SS], radius=60 * SS, outline=CYAN + (255,),
                           width=4 * SS)
    tx = 920 * SS
    ring.text((tx, 640 * SS), "WHAT IF WIRE", font=V.font(132 * SS), fill=WHITE + (255,), anchor="lm")
    ring.text((tx + 4 * SS, 770 * SS), "Science, the human body & “what if…” in 60 seconds",
              font=V.font(38 * SS, "bold"), fill=(200, 225, 245, 255), anchor="lm")
    pill_w = V.font(36 * SS, "bold").getlength("NEW SHORT EVERY DAY") + 60 * SS
    ring.rounded_rectangle([tx, 830 * SS, tx + pill_w, 900 * SS], radius=35 * SS, fill=PINK + (255,))
    ring.text((tx + pill_w / 2, 866 * SS), "NEW SHORT EVERY DAY", font=V.font(36 * SS, "bold"),
              fill=WHITE + (255,), anchor="mm")
    out = img.resize((2560, 1440), Image.LANCZOS).convert("RGB")
    out.save(os.path.join(HERE, "banner.png"), optimize=True)
    prev = out.copy()
    pd = ImageDraw.Draw(prev)
    pd.rectangle([507, 508, 2053, 931], outline=(255, 255, 0), width=4)
    pd.text((515, 470), "safe area (all devices) 1546x423", fill=(255, 255, 0), font=V.font(30, "bold"))
    prev.save(os.path.join(HERE, "banner_safe_preview.png"))


if __name__ == "__main__":
    avatar()
    banner()
    print("brand assets written to", HERE)
