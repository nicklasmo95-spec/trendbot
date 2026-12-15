"""Fixed script rules for What If Wire (one source of truth for make_short.py and review_short.py).

1. Length: 55-90 words in total (about 22-35 s). Channel data, Dec 2026: viewers leave mid-video, so aim for 60-70.
2. Hook: first sentence max 12 words, opens directly on the most extreme consequence or a concrete number.
3. No repeated points, no "follow for more"-style CTA. The last line is a half sentence that runs
   straight into the first words of the video (seamless loop).
4. A clear visual change at least every 2.5 s, no static scenes, no repeated stock icons.
   (The renderer adds zoom beats automatically; review_short.py measures it on the video.)
5. Captions: chunks of max 3 words, numbers and keywords coloured (make_short.py).

python shorts/rules.py <script.json> [...]   -> prints violations, exit 1 on errors.
"""
import json
import re
import sys

MIN_WORDS, MAX_WORDS = 55, 90
HOOK_MAX_WORDS = 12
BEAT_S = 2.5
CAPTION_MAX_WORDS = 3

BANNED_OPENERS = re.compile(
    r"^\s*(what happens if|what would happen|what if|did you know|have you ever|ever wondered|imagine|"
    r"here'?s|in this video|today|so,?|okay|ok,?|hey|let'?s|this is|there is|there are|you won'?t believe)\b", re.I)
CTA = re.compile(r"\b(follow|subscribe|like (and|&)|like this|comment|share this|save this|part 2|"
                 r"link in bio|turn on notifications)\b", re.I)
NUM_WORDS = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen "
             "sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred "
             "thousand million billion trillion half double triple").split()
NUMBER = re.compile(r"(\d|\b(" + "|".join(NUM_WORDS) + r")(-\w+)?\b|%)", re.I)
STOP = set("""a an the and or but if of to in on at by for with from as is are was were be been being it its it's
this that these those you your you're i i'm my me we our they their them he his she her who what when where why how
not no yes so than then there here just only also very really can can't could would should will won't do does did
don't doesn't didn't have has had all any some more most much many one into out up down over about after before
again still even ever every""".split())
STOCK_ICONS = {"question", "warning", "clock", "brain", "heart", "eye"}  # fine once, never twice in one video


def words(text):
    return [w for w in re.split(r"\s+", text.strip()) if re.search(r"\w", w)]


def content(text):
    return {re.sub(r"[^\w]", "", w.lower()) for w in words(text)} - STOP - {""}


def first_sentence(text):
    m = re.match(r"(.+?[.!?])(\s|$)", text.strip())
    return m.group(1) if m else text.strip()


def sentences(spec):
    out = []
    for sc in spec.get("scenes", []):
        out += [s for s in re.split(r"(?<=[.!?])\s+", sc["text"].strip()) if s]
    return out


def is_keyword(word, scene_keywords):
    w = re.sub(r"[^\w%-]", "", word.lower())
    return bool(NUMBER.search(word)) or (w and w in scene_keywords)


def scene_keywords(scene):
    """Keywords for caption colouring: explicit `keywords`, else non-stopwords from the visual's on-screen text."""
    if scene.get("keywords"):
        return {k.lower() for k in scene["keywords"]}
    v = scene.get("visual", {})
    txt = " ".join(str(v.get(k, "")) for k in ("headline", "label", "title", "sub"))
    return {w for w in content(txt) if len(w) >= 4}


STATIC_HOOKS = {"idea", "think", "point", "shrug", "sleep", "peek"}


def vkey(v):
    """Visual identity for variety checks: 3D scenes differ by scene/action, clips by grammar."""
    if v.get("type") == "scene3d":
        return f"scene3d:{v.get('scene')}:{v.get('params', {}).get('action', '')}"
    if v.get("type") == "clip":
        return f"clip:{v.get('grammar')}"
    return v.get("type")


def icons_used(spec):
    out = []
    for sc in spec.get("scenes", []):
        v = sc.get("visual", {})
        if v.get("icon"):
            out.append(v["icon"])
        if v.get("type") == "xray":
            out.append("xray:" + v.get("organ", ""))
    return out


def check(spec):
    """Returns (errors, warnings, info)."""
    err, warn = [], []
    scenes = spec.get("scenes", [])
    if not scenes:
        return ["no scenes"], [], {}
    full = " ".join(s["text"] for s in scenes)
    n = len(words(full))
    # 1. length
    if not MIN_WORDS <= n <= MAX_WORDS:
        err.append(f"Rule 1: {n} words - must be {MIN_WORDS}-{MAX_WORDS}")
    # 2. hook
    hook = first_sentence(scenes[0]["text"])
    hw = len(words(hook))
    if hw > HOOK_MAX_WORDS:
        err.append(f"Rule 2: hook is {hw} words - max {HOOK_MAX_WORDS}: '{hook}'")
    if BANNED_OPENERS.search(hook):
        err.append(f"Rule 2: hook opens with a warm-up phrase - start on the extreme consequence or the number: '{hook}'")
    if hook.rstrip().endswith("?") and not NUMBER.search(hook):
        warn.append("Rule 2: question hook without a number - a concrete claim usually holds better")
    if not NUMBER.search(" ".join(words(hook)[:6])):
        warn.append("Rule 2: no number in the first 6 words - make sure the hook opens on the most extreme consequence")
    # 3. repetition, CTA, loop
    sents = sentences(spec)
    for i in range(len(sents)):
        for j in range(i + 1, len(sents)):
            a, b = content(sents[i]), content(sents[j])
            if len(a) >= 3 and len(b) >= 3:
                jac = len(a & b) / len(a | b)
                if jac >= 0.5:
                    err.append(f"Rule 3: sentences repeat the same point ({jac:.0%} overlap): '{sents[i]}' / '{sents[j]}'")
    if CTA.search(full):
        err.append(f"Rule 3: CTA found ('{CTA.search(full).group(0)}') - end on a loop line instead")
    last = scenes[-1]["text"].strip()
    if re.search(r"[.!?…]$", last):
        err.append(f"Rule 3: last line must be a half sentence without end punctuation (seamless loop): '{last[-50:]}'")
    loop = f"...{' '.join(words(last)[-6:])} | {' '.join(words(scenes[0]['text'])[:6])}..."
    # 4. visuals
    icons = icons_used(spec)
    dup = sorted({i for i in icons if icons.count(i) > 1})
    if dup:
        err.append(f"Rule 4: icon/organ used more than once: {', '.join(dup)}")
    types = [vkey(s.get("visual", {})) for s in scenes]
    for k in range(len(types) - 2):
        if types[k] == types[k + 1] == types[k + 2]:
            err.append(f"Rule 4: three '{types[k]}' scenes in a row (scenes {k + 1}-{k + 3})")
            break
    for k, s in enumerate(scenes):
        sw = len(words(s["text"]))
        if sw > 16:
            warn.append(f"Rule 4: scene {k + 1} has {sw} words (~{sw / 2.8:.1f}s) - split it for a new visual sooner")
    stock = [i for i in icons if i in STOCK_ICONS]
    if len(stock) > 2:
        warn.append(f"Rule 4: {len(stock)} stock icons ({', '.join(stock)}) - prefer counters, bars, maps, 3D")
    if scenes[0].get("visual", {}).get("type") != "scene3d":
        warn.append("3D hook: scene 1 should be a `scene3d` hook with the mascot (see scene3d/scenes.js)")
    # data (performance_log, Dec 2026): static "thinking" hooks lose the swipe - brain-20% `idea` hook kept 15%,
    # physical body-in-trouble hooks (hold_breath, hiccup) kept ~50%. Frame 0 must show something happening TO the body.
    a0 = scenes[0].get("visual", {}).get("params", {}).get("action", "")
    if scenes[0].get("visual", {}).get("scene") == "figure" and a0 in STATIC_HOOKS:
        err.append(f"Hook visual: '{a0}' is a static pose - scene 1 needs a physical action on the body "
                   f"(e.g. hold_breath, sneeze, freeze, shiver, grow, shock, laugh)")
    # 5. keywords present
    kw = sum(1 for s in scenes for w in words(s["text"]) if is_keyword(w, scene_keywords(s)))
    if kw < 4:
        warn.append(f"Rule 5: only {kw} highlighted words - add numbers or `keywords` per scene")
    return err, warn, {"words": n, "hook_words": hw, "loop": loop, "highlighted": kw}


def main():
    bad = 0
    for p in sys.argv[1:]:
        spec = json.load(open(p, encoding="utf-8"))
        e, w, info = check_whatif(spec) if "science" in spec and "beat" in (spec.get("script") or [{}])[0] else check(spec)
        print(f"{'FAIL' if e else 'OK  '} {p}  ({info.get('words')} words, hook {info.get('hook_words')}, "
              f"{info.get('highlighted')} highlights)\n     loop: {info.get('loop')}")
        for x in e:
            print("  ERROR", x)
        for x in w:
            print("  warn ", x)
        bad += bool(e)
    sys.exit(1 if bad else 0)


# ---------------------------------------------------------------- What If format (Remotion, .claude/skills/what-if-animation)
WI_MIN_WORDS, WI_MAX_WORDS = 45, 70


def check_whatif(ep):
    """Rules for a What If episode (episode.json): the genre's own shape, not the 3D format's 75-90 words.
    Returns (errors, warnings, info)."""
    err, warn = [], []
    beats = ep.get("script", [])
    if not beats:
        return ["no script"], [], {}
    full = " ".join(b["text"] for b in beats)
    n = len(words(full))
    if not WI_MIN_WORDS <= n <= WI_MAX_WORDS:
        err.append(f"What If rule 1: {n} words - must be {WI_MIN_WORDS}-{WI_MAX_WORDS}")
    hw = len(words(first_sentence(beats[0]["text"])))
    if hw > HOOK_MAX_WORDS:
        err.append(f"What If rule 2: hook is {hw} words - max {HOOK_MAX_WORDS}")
    if not any(re.search(r"^what if you", b["text"].strip(), re.I) or re.search(r"\bwhat if you\b", b["text"], re.I) for b in beats):
        err.append("What If rule 3: the premise line 'What if you ...?' is missing")
    if re.search(r"[.!?]$", beats[-1]["text"].strip()):
        err.append("What If rule 4: the last line must be a half sentence (loop ending)")
    if not ep.get("science"):
        err.append("What If rule 5: the turn's fact needs a 'science' entry with its source")
    return err, warn, {"words": n, "hook_words": hw}


if __name__ == "__main__":
    main()
