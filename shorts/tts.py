"""Voiceover with word timings.

Engine order: edge-tts (natural neural voices, needs internet) -> espeak-ng (offline, robotic).
Each returns (wav_path, duration_s, [(word, start_s, end_s), ...]).
"""
import asyncio
import json
import os
import re
import shutil
import subprocess
import time

SR = 48000


def _ffprobe_duration(path):
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "json", path])
    return float(json.loads(out)["format"]["duration"])


def _to_wav(src, dst):
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", src,
                           "-ac", "1", "-ar", str(SR), dst])


def _estimate_words(text, duration, lead=0.05):
    """Spread words over the clip proportional to their length (fallback timing)."""
    words = text.split()
    weights = [len(re.sub(r"\W", "", w)) + 2 for w in words]
    total = sum(weights) or 1
    span = max(duration - lead * 2, 0.1)
    t, out = lead, []
    for w, k in zip(words, weights):
        d = span * k / total
        out.append((w, t, t + d))
        t += d
    return out


async def _edge(text, voice, rate, mp3_path):
    import edge_tts
    # cloud sessions route traffic through an HTTPS proxy; on a Mac HTTPS_PROXY is unset -> direct
    comm = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary",
                                proxy=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy") or None)
    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 1e7
                words.append((chunk["text"], s, s + chunk["duration"] / 1e7))
    return words


def _split_boundaries(words):
    """edge-tts 7.x sometimes returns several words in one boundary ("In 1964", "part I").
    Split them into single words, sharing the time span by word length."""
    out = []
    for txt, s, e in words:
        parts = txt.split()
        if len(parts) <= 1:
            out.append((txt, s, e))
            continue
        weights = [len(p) + 1 for p in parts]
        tot, t = sum(weights), s
        for p, k in zip(parts, weights):
            d = (e - s) * k / tot
            out.append((p, t, t + d))
            t += d
    return out


def _attach_punctuation(text, words):
    """edge-tts drops punctuation from boundary words; map back to script tokens when counts match."""
    words = _split_boundaries(words)
    tokens = text.split()
    if len(tokens) == len(words):
        return [(tok, s, e) for tok, (_, s, e) in zip(tokens, words)]
    return words


def synth(text, out_base, voice="en-US-AndrewMultilingualNeural", rate="+8%", engine="auto", lang="en"):
    wav = out_base + ".wav"
    if engine in ("auto", "edge"):
        # Microsoft's service sometimes drops a voice or rate-limits briefly: retry, then try similar voices.
        backups = {"en": ["en-US-AndrewNeural", "en-US-GuyNeural", "en-US-ChristopherNeural", "en-US-BrianNeural"],
                   "da": ["da-DK-ChristelNeural"]}.get(lang, [])
        last = None
        offline = False
        for v in [voice] + [b for b in backups if b != voice]:
            if offline:
                break
            # the chosen voice gets more patience: switching voice mid-video sounds worse than waiting
            waits = [3, 6, 12, 20, 30] if v == voice else [2, 4, 6]
            for attempt, wait in enumerate(waits):
                try:
                    mp3 = out_base + ".mp3"
                    words = asyncio.run(_edge(text, v, rate, mp3))
                    _to_wav(mp3, wav)
                    dur = _ffprobe_duration(wav)
                    if not words:
                        words = _estimate_words(text, dur)
                    if v != voice:
                        print(f"  note: used backup voice {v}")
                    return wav, dur, _attach_punctuation(text, words), "edge", v
                except Exception as e:  # network blocked, voice missing, service hiccup
                    last = e
                    print(f"  edge-tts {v} attempt {attempt + 1} failed: {type(e).__name__}")
                    if "Connector" in type(e).__name__ or "DNS" in type(e).__name__:
                        offline = True  # no internet at all: retrying won't help
                        break
                    if attempt < len(waits) - 1:
                        time.sleep(wait)
        if engine == "edge":
            raise RuntimeError(f"edge-tts failed for all voices ({last}). Run: pip install -U edge-tts") from last
        print(f"  edge-tts unavailable ({type(last).__name__}); falling back to espeak-ng")
    if not shutil.which("espeak-ng"):
        raise RuntimeError("No TTS available: install edge-tts (online) or espeak-ng (offline)")
    raw = out_base + ".espeak.wav"
    espeak_voice = {"en": "en-us", "da": "da"}.get(lang, lang)
    speed = 170 if rate.startswith("+") else 160
    subprocess.check_call(["espeak-ng", "-v", espeak_voice, "-s", str(speed), "-w", raw, text])
    _to_wav(raw, wav)
    dur = _ffprobe_duration(wav)
    return wav, dur, _estimate_words(text, dur), "espeak", espeak_voice
