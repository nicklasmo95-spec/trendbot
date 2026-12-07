"""Pull 48-hour numbers for every Short on your channel from YouTube (works with manual uploads in Studio).

    python shorts/track_performance.py            # log every video that is >= 48 h old and not logged yet
    python shorts/track_performance.py --dry-run  # only print what it would log

How it works: lists the uploads of the channel you logged in with, matches each video to its script in
shorts/scripts/ by the YouTube title, and logs views, likes, comments, average view duration and an estimate of
"Stayed to watch" (engaged views / views) for the first 48 hours into performance_log.csv (same columns as
`weekly.py views`). Rows you already typed in by hand are left alone.

Login: needs shorts/client_secret.json (Google Cloud, Desktop OAuth client) - see SETUP.md B2. The first run opens
a browser: pick your Google account, then the **What If Wire** channel. Afterwards shorts/token.json is reused.
Note: YouTube Analytics lags 1-2 days, so a video counts from 72 h after publishing by default.
"""
import argparse
import csv
import datetime as dt
import glob
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
LOG = os.path.join(HERE, "performance_log.csv")
FIELDS = ["slug", "youtube_id", "uploaded_at", "style", "duration_s", "score", "final_score", "verdict",
          "views_48h", "likes_48h", "comments_48h", "stayed_pct", "avg_view_s", "logged_at"]


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:60] or "short"


def norm(t):
    return re.sub(r"[^a-z0-9]+", " ", re.sub(r"#\w+", "", t.lower())).strip()


def scripts_by_title():
    out = {}
    for p in glob.glob(os.path.join(HERE, "scripts", "**", "*.json"), recursive=True):
        try:
            s = json.load(open(p, encoding="utf-8"))
        except (OSError, ValueError):
            continue
        title = s.get("youtube", {}).get("title")
        if title and "/tests/" not in p.replace(os.sep, "/"):
            out[norm(title)] = {"slug": slugify(s.get("slug") or s["title"]), "style": s.get("style"), "path": p}
    return out


def review_for(slug):
    rp = os.path.join(HERE, "output", slug + ".review.json")
    return json.load(open(rp, encoding="utf-8")) if os.path.exists(rp) else {}


def channel_uploads(yt):
    ch = yt.channels().list(part="contentDetails,snippet", mine=True).execute()["items"][0]
    print(f"Channel: {ch['snippet']['title']}")
    pl = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    vids, tok = [], None
    while True:
        r = yt.playlistItems().list(part="contentDetails,snippet", playlistId=pl, maxResults=50, pageToken=tok).execute()
        for it in r["items"]:
            vids.append({"id": it["contentDetails"]["videoId"], "title": it["snippet"]["title"],
                         "published": it["contentDetails"].get("videoPublishedAt")})
        tok = r.get("nextPageToken")
        if not tok:
            return vids


def analytics_48h(ya, vid, published):
    day0 = published.date()
    end = day0 + dt.timedelta(days=1)  # day of publishing + next day ~= first 48 h (Analytics is per calendar day)
    base = dict(ids="channel==MINE", startDate=day0.isoformat(), endDate=end.isoformat(), filters=f"video=={vid}")
    try:
        r = ya.reports().query(metrics="views,engagedViews,averageViewDuration,likes,comments", **base).execute()
        cols = [c["name"] for c in r["columnHeaders"]]
        row = dict(zip(cols, r["rows"][0])) if r.get("rows") else {}
    except Exception:  # older API projects without engagedViews
        r = ya.reports().query(metrics="views,averageViewDuration,likes,comments", **base).execute()
        cols = [c["name"] for c in r["columnHeaders"]]
        row = dict(zip(cols, r["rows"][0])) if r.get("rows") else {}
    return row


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--min-hours", type=float, default=72, help="only videos at least this old (Analytics lags)")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    from googleapiclient.discovery import build
    from upload_youtube import credentials
    creds = credentials()
    yt, ya = build("youtube", "v3", credentials=creds), build("youtubeAnalytics", "v2", credentials=creds)

    rows = [{k: r.get(k, "") for k in FIELDS} for r in csv.DictReader(open(LOG, encoding="utf-8"))] \
        if os.path.exists(LOG) else []
    have = {r["slug"] for r in rows} | {r["youtube_id"] for r in rows}
    scripts = scripts_by_title()
    now = dt.datetime.now(dt.timezone.utc)
    added = 0
    for v in channel_uploads(yt):
        if not v["published"]:
            continue
        pub = dt.datetime.fromisoformat(v["published"].replace("Z", "+00:00"))
        sc = scripts.get(norm(v["title"]))
        slug = sc["slug"] if sc else slugify(v["title"])
        if v["id"] in have or slug in have:
            continue
        if (now - pub).total_seconds() < a.min_hours * 3600:
            print(f"  wait  {v['title'][:50]} ({(now - pub).total_seconds() / 3600:.0f} h old)")
            continue
        m = analytics_48h(ya, v["id"], pub)
        views = int(m.get("views", 0) or 0)
        stayed = round(100 * float(m["engagedViews"]) / views, 1) if views and m.get("engagedViews") is not None else ""
        det = yt.videos().list(part="contentDetails", id=v["id"]).execute()["items"][0]["contentDetails"]
        mm = re.match(r"PT(?:(\d+)M)?(?:(\d+)S)?", det["duration"])
        dur = int(mm.group(1) or 0) * 60 + int(mm.group(2) or 0) if mm else ""
        rv = review_for(slug)
        row = {"slug": slug, "youtube_id": v["id"], "uploaded_at": pub.isoformat(timespec="seconds"),
               "style": sc["style"] if sc else "", "duration_s": dur, "score": rv.get("score", ""),
               "final_score": rv.get("final_score", ""), "verdict": rv.get("final_verdict", ""),
               "views_48h": views, "likes_48h": int(m.get("likes", 0) or 0), "comments_48h": int(m.get("comments", 0) or 0),
               "stayed_pct": stayed, "avg_view_s": round(float(m.get("averageViewDuration", 0) or 0), 1),
               "logged_at": dt.datetime.now().isoformat(timespec="seconds")}
        print(f"  log   {slug}: {views} views, stayed ~{stayed}%, avg {row['avg_view_s']}s"
              + ("" if sc else "  (no matching script - title changed in Studio?)"))
        rows.append(row)
        added += 1
    if a.dry_run or not added:
        print(f"{added} new video(s){' (dry run, nothing written)' if a.dry_run and added else ''}")
        return
    with open(LOG, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, FIELDS)
        w.writeheader()
        w.writerows(rows)
    print(f"✔ {added} video(s) logged -> performance_log.csv ({len(rows)} in total). Commit and push it.")


if __name__ == "__main__":
    main()
