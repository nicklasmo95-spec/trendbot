"""Pull real views for uploaded Shorts and log them next to the QA score.

    python track_performance.py --folder output/

For every <slug>.json with a youtube_id that is >= 48 h old and not yet logged, fetches views/likes/comments
and appends to performance_log.csv. After ~10 rows the review agent compares new videos against your own
channel's real numbers instead of guessing. Needs the youtube.readonly scope (first run asks to log in again).
"""
import argparse
import csv
import datetime as dt
import glob
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(HERE, "performance_log.csv")
FIELDS = ["slug", "youtube_id", "uploaded_at", "style", "duration_s", "score", "final_score", "verdict",
          "views_48h", "likes_48h", "comments_48h", "logged_at"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--folder", default=os.path.join(HERE, "output"))
    ap.add_argument("--min-hours", type=float, default=48)
    a = ap.parse_args()

    from upload_youtube import service
    yt = service(readonly=True)
    done = set()
    if os.path.exists(LOG):
        done = {r["youtube_id"] for r in csv.DictReader(open(LOG, encoding="utf-8"))}
    new = not os.path.exists(LOG)
    with open(LOG, "a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, FIELDS)
        if new:
            w.writeheader()
        for p in glob.glob(os.path.join(a.folder, "*.json")):
            if p.endswith(".review.json"):
                continue
            m = json.load(open(p, encoding="utf-8"))
            vid = m.get("youtube_id")
            if not vid or vid in done:
                continue
            age = dt.datetime.now() - dt.datetime.fromisoformat(m["uploaded_at"])
            if age.total_seconds() < a.min_hours * 3600:
                continue
            st = yt.videos().list(part="statistics", id=vid).execute()["items"][0]["statistics"]
            rv = {}
            rp = os.path.splitext(p)[0] + ".review.json"
            if os.path.exists(rp):
                rv = json.load(open(rp, encoding="utf-8"))
            w.writerow({"slug": os.path.basename(p)[:-5], "youtube_id": vid, "uploaded_at": m["uploaded_at"],
                        "style": m.get("style"), "duration_s": m.get("duration_s"), "score": rv.get("score"),
                        "final_score": rv.get("final_score"), "verdict": rv.get("final_verdict"),
                        "views_48h": st.get("viewCount"), "likes_48h": st.get("likeCount"),
                        "comments_48h": st.get("commentCount"), "logged_at": dt.datetime.now().isoformat()})
            print(f"logged {vid}: {st.get('viewCount')} views")


if __name__ == "__main__":
    main()
