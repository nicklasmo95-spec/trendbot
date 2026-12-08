# Procedural stand-in for the Poly Haven HDRI: equirect sky with a warm sun, written as flat (non-RLE) Radiance .hdr + sky jpg.
import argparse, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(description="Write a procedural equirect sky as .hdr and .jpg")
ap.add_argument("hdr"); ap.add_argument("jpg"); ap.add_argument("--w", type=int, default=2048)
a = ap.parse_args()
W = a.w; H = W // 2
v = (np.arange(H) + .5) / H; u = (np.arange(W) + .5) / W
el = (0.5 - v)[:, None] * np.pi; az = (u[None, :] - .5) * 2 * np.pi
zen = np.array([.25, .45, .95]); hor = np.array([.85, .9, 1.0]); gnd = np.array([.35, .3, .25])
t = np.clip(el / (np.pi / 2), 0, 1)[..., None]
sky = hor + (zen - hor) * t ** .6
sky = np.where(el[..., None] >= 0, sky, gnd * .6 + (hor - gnd * .6) * np.exp(el[..., None] * 8))
sky = sky * np.ones((1, W, 1))
# soft clouds
rng = np.random.default_rng(3); n = np.zeros((H, W))
for s in (8, 16, 32, 64):
    g = rng.random((s // 2 + 1, s + 1)); g = np.array(Image.fromarray((g * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)) / 255
    n += g / s ** .5
n = (n - n.min()) / (n.max() - n.min()); c = np.clip((n - .55) * 4, 0, 1) * (el > .03) * np.clip(1 - t[..., 0] * 1.2, 0, 1)
sky = sky * (1 - c[..., None] * .5) + c[..., None] * np.array([1, .98, .95])
# sun
sun_az, sun_el = 0.6, 0.45
d = np.arccos(np.clip(np.sin(el) * np.sin(sun_el) + np.cos(el) * np.cos(sun_el) * np.cos(az - sun_az), -1, 1))
hdr = sky * .8 + (np.exp(-(d / .02) ** 2) * 400 + np.exp(-(d / .25) ** 2) * 1.5)[..., None] * np.array([1, .9, .75])
def rgbe(x):
    m = x.max(-1); m = np.maximum(m, 1e-32); e = np.ceil(np.log2(m)); sc = 2.0 ** e
    o = np.zeros(x.shape[:-1] + (4,), np.uint8); o[..., :3] = np.clip(x / sc[..., None] * 256, 0, 255).astype(np.uint8)
    o[..., 3] = np.clip(e + 128, 0, 255).astype(np.uint8); o[m < 1e-30] = 0; return o
with open(a.hdr, "wb") as f:
    f.write(f"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y {H} +X {W}\n".encode()); f.write(rgbe(hdr.astype(np.float64)).tobytes())
top = sky[: H // 2]; img = (np.clip(top / (1 + top) * 1.9, 0, 1) ** (1 / 1.1) * 255).astype(np.uint8)
Image.fromarray(img).resize((4096, 1024)).save(a.jpg, quality=92)
