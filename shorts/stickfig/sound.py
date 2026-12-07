"""Sound for stick-figure reels: SFX and a quiet mystery underscore, all synthesised in code, plus the final mix.
SFX functions are vendored from artemnovitckii/claude-animation-skills (MIT, stick-figure/audio.py);
the mystery underscore and mix() are ours. Times are seconds of the voiceover.

cues.json in a reel folder: [[seconds, "name", gain], ...] with name one of SFX below.
"""
import numpy as np
import soundfile as sf
from scipy import signal

SR = 44100
rng = np.random.default_rng(3)


def T(n): return np.arange(n) / SR
def place(buf, x, at, g=1.0):
    i = int(at * SR); j = min(len(buf), i + len(x))
    if i < 0 or i >= len(buf): return
    buf[i:j] += x[:j - i] * g
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)


# ---------------- SFX (upstream) ----------------
def whoosh(dur=.35, up=True):
    n = int(dur * SR); x = rng.standard_normal(n); t = T(n)
    lo, hi = bp(x, 250, 1200), bp(x, 1500, 6000); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return (lo * (1 - k) + hi * k) * e * 1.6
def thud(f0=70, dur=.35, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    x += lp(rng.standard_normal(n), 900) * np.exp(-t * 40) * .6
    return x * g
def clang(f0=520, dur=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for k, (r, a, d) in enumerate([(1, 1, 5), (2.76, .6, 7), (5.4, .4, 10), (8.9, .25, 14), (1.5, .5, 6)]):
        x += a * np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t * d)
    x += hp(rng.standard_normal(n), 2000) * np.exp(-t * 60) * .8
    return x * .5 + thud(90, dur, .7)[:n]
def pluck(f, dur=.5, bright=.5):
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = bright * buf[i % p] + (1 - bright) * .5 * (buf[i % p] + buf[(i + 1) % p]) * .996 if False else .5 * (buf[i % p] + buf[(i + 1) % p]) * .995
    return out
def chime(f=1760, dur=.8):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def sparkle_sfx():
    out = np.zeros(int(.7 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out
def tick(): n = int(.04 * SR); t = T(n); return hp(rng.standard_normal(n), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * .4
def pop(f=600):
    n = int(.12 * SR); t = T(n); fr = f * (1 + 2 * t * 10); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40)
def boing(f=220, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def tweet():
    out = np.zeros(int(1.2 * SR))
    for i in range(4):
        n = int(.1 * SR); t = T(n); fr = 3200 + 900 * np.sin(2 * np.pi * 30 * t)
        place(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .1) * .25, i * .25)
    return out
def scribble(dur=.18):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 1500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / dur) * .5
def riser(dur=2.8):
    n = int(dur * SR); t = T(n); f = 200 * (2 ** (t / dur * 2.5))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(rng.standard_normal(n), 800, 5000) * .3 * (t / dur)
    return x * (t / dur) ** 2
def waves(dur):
    n = int(dur * SR); t = T(n); x = lp(rng.standard_normal(n), 700, 2)
    return x * (0.5 + .5 * np.sin(2 * np.pi * t / 4.5) ** 2) * .5
def heartbeat():
    out = np.zeros(int(.8 * SR)); place(out, thud(55, .3, .8), 0); place(out, thud(50, .3, .6), .22); return out


# ---------------- ours ----------------
def hiss(dur=1.5):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 300, 2500) * np.sin(np.pi * t / dur) ** 2 * .6
def rumble(dur=2.0):
    n = int(dur * SR); t = T(n); return lp(rng.standard_normal(n), 120, 2) * np.sin(np.pi * t / dur) * 3.0
def bubble():
    n = int(.15 * SR); t = T(n); f = 500 * (1 + t * 12); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * .6
def moo():
    n = int(.9 * SR); t = T(n); f = 120 + 25 * np.sin(np.pi * t / .9)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); return lp(x, 700) * np.sin(np.pi * t / .9) * .4
def low_hit():
    return thud(45, .9, 1.0) + lp(rng.standard_normal(int(.9 * SR)), 200) * np.exp(-T(int(.9 * SR)) * 6) * .5


SFX = {"whoosh": lambda: whoosh(.36), "whoosh_down": lambda: whoosh(.5, False), "thud": lambda: thud(65, .4),
       "low_hit": low_hit, "clang": lambda: clang(480), "chime": lambda: chime(1320, 1.0), "sparkle": sparkle_sfx,
       "tick": tick, "pop": lambda: pop(600), "boing": lambda: boing(260, .4), "scribble": scribble,
       "riser": lambda: riser(2.4), "heartbeat": heartbeat, "hiss": hiss, "rumble": rumble, "bubble": bubble,
       "moo": moo, "waves": lambda: waves(4)}


# ---------------- mystery underscore: low pad + sparse plucks in D minor ----------------
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def pad(ms, dur):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.004, 0, .005):
            ph = np.cumsum(midi(m) * (1 + d) * (1 + .003 * np.sin(2 * np.pi * 5 * t))) / SR; x += 2 * (ph % 1) - 1
    return lp(x / (len(ms) * 3), 900) * np.minimum(1, t / .8) * np.minimum(1, (dur - t) / .8)
def bell(m, dur=1.6):
    n = int(dur * SR); t = T(n); f = midi(m)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 2.5) * np.minimum(1, t / .002) * .4


def mystery_music(dur):
    out = np.zeros(int((dur + 2) * SR))
    prog = [(50, 57, 62, 65), (46, 53, 58, 62), (48, 55, 60, 63), (45, 52, 57, 61)]   # Dm Bb Cm A
    bar = 60 / 84 * 4
    mel = [74, 77, 76, 72, 74, 69, 70, 73]
    t, k = 0.0, 0
    while t < dur:
        place(out, pad(prog[k % 4], bar + .8), t, .5)
        place(out, bell(prog[k % 4][0] - 12, 2.0), t, .5)
        place(out, bell(mel[(2 * k) % 8], 1.4), t + bar * .5, .22)
        place(out, bell(mel[(2 * k + 1) % 8], 1.4), t + bar * .75, .18)
        t += bar; k += 1
    return lp(out, 5000)


def mix(vo_path, out_path, dur, whips=(), cues=()):
    N = int((dur + .1) * SR)
    vo, vsr = sf.read(vo_path)
    if vo.ndim > 1: vo = vo.mean(1)
    vo = hp(signal.resample_poly(vo, SR, vsr), 90)
    env = lp(np.abs(signal.hilbert(vo)), 20)
    vo = vo * np.where(env > .15, (.15 / np.maximum(env, 1e-6)) ** .4, 1.0)
    vo = vo / (np.max(np.abs(vo)) + 1e-9) * .9
    VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
    sfx = np.zeros(N)
    for w in whips: place(sfx, whoosh(.36), w - .22, .35)
    for at, name, g in cues: place(sfx, SFX[name](), at, g)
    music = mystery_music(dur)[:N]; music = np.pad(music, (0, N - len(music)))
    duck = 1 - .55 * np.clip(lp(np.abs(VO), 6) / .05, 0, 1)
    m = VO + music * .2 * duck + sfx * .7
    fl = int(.5 * SR); m[-fl:] *= np.linspace(1, 0, fl)
    m = m / (np.max(np.abs(m)) + 1e-9) * .89
    sf.write(out_path, np.stack([m, m], 1), SR)
