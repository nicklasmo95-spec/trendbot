"""3D scenes for the Shorts pipeline (visual type `scene3d`).

Claude writes the scene as Three.js code in scenes.js; this module renders it frame by frame in
headless Chromium (Playwright) into transparent PNGs, which make_short.py composites like any
other visual layer. Setup once:  pip install playwright && python -m playwright install chromium
If Playwright wants a different Chromium than the one installed, set SCENE3D_CHROMIUM to a
chrome/chromium executable.
"""
import hashlib
import json
import mimetypes
import os

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 30
BASE = "http://scene3d.local/"


def _hex(c):
    return "#%02x%02x%02x" % tuple(c[:3])


def palette(S):
    """Map a pipeline style to the 3D palette (character colours follow the channel brand)."""
    pal = {
        "accent": _hex(S["accent"]),
        "accent2": _hex(S.get("accent2", S["accent"])),
        "skin": "#f2c29b",
        "hair": "#3b2a20",
        "pants": "#24304f",
    }
    # a style may dress the mascot differently (one look per channel): {"shirt": (r,g,b), "hair": ..., "pants": ...}
    pal.update({k: _hex(v) for k, v in S.get("mascot", {}).items()})
    return pal


def _cache_key(v, dur, W, H, S):
    src = "".join(open(os.path.join(HERE, f), encoding="utf-8").read() for f in ("scenes.js", "runtime.html"))
    blob = json.dumps([v, round(dur, 3), W, H, palette(S), src], sort_keys=True)
    return hashlib.sha1(blob.encode()).hexdigest()[:16]


def prerender(v, dur, W, H, S, cache_dir, fps=FPS, log=print):
    """Render frames 0..ceil(dur*fps) to cache_dir/<key>/NNNN.png; returns that folder (cached)."""
    key = _cache_key(v, dur, W, H, S)
    out = os.path.join(cache_dir, key)
    n = int(dur * fps) + 2
    if os.path.isfile(os.path.join(out, f"{n - 1:04d}.png")):
        return out
    os.makedirs(out, exist_ok=True)
    from playwright.sync_api import sync_playwright

    def serve(route):
        path = os.path.join(HERE, route.request.url[len(BASE):].split("?")[0])
        if not os.path.isfile(path):
            return route.fulfill(status=404)
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        if path.endswith(".js"):
            ctype = "text/javascript"
        route.fulfill(path=path, content_type=ctype)

    args = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("SCENE3D_CHROMIUM") or None, args=args)
        page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route(BASE + "**", serve)
        page.goto(BASE + "runtime.html")
        page.wait_for_function("typeof window.setup === 'function'", timeout=20000)
        page.evaluate("cfg => window.setup(cfg)", {
            "W": W, "H": H, "scene": v["scene"], "params": v.get("params", {}), "palette": palette(S),
            "fov": v.get("fov", 32), "dist": v.get("dist", 20.5)})
        if errors:
            raise RuntimeError("3D scene error: " + "; ".join(errors))
        canvas = page.locator("canvas")
        log(f"  3D: rendering {n} frames of '{v['scene']}'")
        for i in range(n):
            page.evaluate("t => window.renderAt(t)", i / fps)
            canvas.screenshot(path=os.path.join(out, f"{i:04d}.png"), omit_background=True)
        browser.close()
        if errors:
            raise RuntimeError("3D scene error: " + "; ".join(errors))
    return out
