"""Sunday routine without the YouTube API (manual upload in YouTube Studio).

    python shorts/weekly.py status                          # what is approved, uploaded, waiting for views
    python shorts/weekly.py plan [--start 2026-12-07] [--time 17:00] [--order slug1,slug2,...]
                                                            # UPLOAD_PLAN.md: copy-paste sheet for YouTube Studio
    python shorts/weekly.py uploaded <slug> [<slug> ...]    # after uploading in Studio: add to the similarity library
    python shorts/weekly.py views <slug> <views> [likes] [comments] --stayed 24.6 --avg 23
                                                            # views from Studio ~48 h after publishing

<slug> is the file name without extension, e.g. what-happens-if-you-never-sleep.
"""
import argparse
import csv
import datetime as dt
import glob
import json
import os

import similarity

HERE = os.path.dirname(os.path.abspath(__file__))
import chan  # noqa: E402
OUT = chan.OUTPUT
LOG = chan.PERF_LOG
FIELDS = ["slug", "youtube_id", "uploaded_at", "style", "duration_s", "score", "final_score", "verdict",
          "views_48h", "likes_48h", "comments_48h", "stayed_pct", "avg_view_s", "logged_at"]


def load(slug):
    meta_p = os.path.join(OUT, slug + ".json")
    rev_p = os.path.join(OUT, slug + ".review.json")
    meta = json.load(open(meta_p, encoding="utf-8"))
    rev = json.load(open(rev_p, encoding="utf-8")) if os.path.exists(rev_p) else {}
    return meta_p, meta, rev


def videos():
    for p in sorted(glob.glob(os.path.join(OUT, "*.json")), key=os.path.getmtime):
        if p.endswith(".review.json") or os.path.basename(p).startswith("UPLOAD"):
            continue
        m = json.load(open(p, encoding="utf-8"))
        if "file" not in m or m.get("long_form"):
            continue
        slug = os.path.basename(p)[:-5]
        _, _, rev = load(slug)
        yield slug, m, rev


def logged():
    if not os.path.exists(LOG):
        return set()
    return {r["slug"] for r in csv.DictReader(open(LOG, encoding="utf-8")) if r.get("views_48h")}


def cmd_status(_):
    done = logged()
    rows = {"approved, not uploaded": [], "uploaded, waiting for views": [], "needs agent review / fix": []}
    for slug, m, rev in videos():
        if m.get("uploaded_at"):
            if slug not in done:
                rows["uploaded, waiting for views"].append(f"{slug}  (uploaded {m['uploaded_at'][:10]})")
        elif rev.get("final_verdict") == "PUBLISH":
            rows["approved, not uploaded"].append(f"{slug}  (final {rev.get('final_score')})")
        else:
            rows["needs agent review / fix"].append(f"{slug}  ({rev.get('final_verdict') or rev.get('verdict', 'no review')})")
    for k, v in rows.items():
        print(f"\n{k}: {len(v)}")
        for x in v:
            print("  -", x)
    print(f"\nlibrary: {len(similarity.load_library())} videos · performance log: {len(done)} with views")


def cmd_plan(a):
    start = dt.date.fromisoformat(a.start) if a.start else dt.date.today() + dt.timedelta(days=1)
    approved = [(s, m, r) for s, m, r in videos() if not m.get("uploaded_at") and r.get("final_verdict") == "PUBLISH"]
    if not approved:
        print("No approved videos. Run short-reviewer first.")
        return
    if a.order:
        rank = {slug: i for i, slug in enumerate(a.order.split(","))}
        approved.sort(key=lambda x: rank.get(x[0], len(rank)))
    lines = ["# Upload plan - YouTube Studio\n",
             "For each video: Studio → Create → Upload → drag the file → paste title + description → "
             "Visibility: **Schedule** at the date below. Then run `python shorts/weekly.py uploaded <slug>`.\n"]
    for i, (slug, m, r) in enumerate(approved):
        day = start + dt.timedelta(days=i)
        lines += [f"\n## {i + 1}. {day:%a %d %b} kl. {a.time} - `{slug}`\n",
                  f"**File:** `{chan.REL}/output/{slug}.mp4`  ",
                  f"**Score:** {r.get('final_score')} · {r.get('expected_performance', '')}\n",
                  "**Title**\n```\n" + m["title"] + "\n```",
                  "**Description**\n```\n" + m["description"] + "\n```",
                  "**Tags** (Show more → Tags)\n```\n" + ", ".join(m.get("tags", [])) + "\n```"]
    p = os.path.join(OUT, "UPLOAD_PLAN.md")
    open(p, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print(f"{len(approved)} videos planned from {start} → {p}")


def cmd_uploaded(a):
    for slug in a.slugs:
        meta_p, meta, rev = load(slug)
        if rev.get("final_verdict") != "PUBLISH" and not a.force:
            print(f"skip {slug}: verdict is {rev.get('final_verdict')} (use --force if you uploaded it anyway)")
            continue
        fp = rev.get("fingerprint")
        if fp:
            similarity.save_to_library(fp)
        meta["uploaded_at"] = dt.datetime.now().isoformat(timespec="seconds")
        meta.setdefault("youtube_id", "manual")
        json.dump(meta, open(meta_p, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        print(f"✔ {slug} added to library ({len(similarity.load_library())} videos)")


def cmd_views(a):
    meta_p, meta, rev = load(a.slug)
    new = not os.path.exists(LOG)
    rows = [] if new else [{k: r.get(k, "") for k in FIELDS}
                           for r in csv.DictReader(open(LOG, encoding="utf-8")) if r["slug"] != a.slug]
    rows.append({"slug": a.slug, "youtube_id": meta.get("youtube_id", "manual"), "uploaded_at": meta.get("uploaded_at"),
                 "style": meta.get("style"), "duration_s": meta.get("duration_s"), "score": rev.get("score"),
                 "final_score": rev.get("final_score"), "verdict": rev.get("final_verdict"), "views_48h": a.views,
                 "likes_48h": a.likes, "comments_48h": a.comments, "stayed_pct": a.stayed, "avg_view_s": a.avg,
                 "logged_at": dt.datetime.now().isoformat()})
    with open(LOG, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, FIELDS)
        w.writeheader()
        w.writerows(rows)
    if a.stayed is not None and a.stayed < 50:
        print(f"  ⚠ only {a.stayed}% stayed: the first second loses people. Stronger first frame and first line next time.")
    print(f"✔ {a.slug}: {a.views} views logged ({len(rows)} videos in log; agent calibrates from 10)")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("status")
    p = sub.add_parser("plan")
    p.add_argument("--start")
    p.add_argument("--time", default="17:00")
    p.add_argument("--order", help="comma-separated slugs, first = first day")
    p = sub.add_parser("uploaded")
    p.add_argument("slugs", nargs="+")
    p.add_argument("--force", action="store_true")
    p = sub.add_parser("views")
    p.add_argument("slug")
    p.add_argument("views", type=int)
    p.add_argument("likes", type=int, nargs="?", default=0)
    p.add_argument("comments", type=int, nargs="?", default=0)
    p.add_argument("--stayed", type=float, help="'Blev for at se mere' %% (Studio → Engagement)")
    p.add_argument("--avg", type=float, help="average view duration in seconds")
    a = ap.parse_args()
    {"status": cmd_status, "plan": cmd_plan, "uploaded": cmd_uploaded, "views": cmd_views}[a.cmd](a)


if __name__ == "__main__":
    main()
