"""Upload a finished Short to YouTube via the YouTube Data API v3 (the direct alternative to Zapier).

One-time setup:
  1. Google Cloud Console -> new project -> enable "YouTube Data API v3".
  2. OAuth consent screen (External, add yourself as test user) -> Credentials -> OAuth client ID
     (Desktop app) -> download JSON as shorts/client_secret.json.
  3. pip install google-api-python-client google-auth-oauthlib
  First run opens a browser to log in; the token is cached in shorts/token.json.

Usage:
  python upload_youtube.py output/my-short.json                 # upload one video (uses its metadata JSON)
  python upload_youtube.py --queue output/ --publish-at 17:00   # daily mode: oldest un-uploaded video,
                                                                  scheduled for 17:00 local time today/tomorrow
NOTE: until Google audits your API project, uploads are forced to PRIVATE. Either apply for the audit
or publish manually in YouTube Studio.
"""
import argparse
import datetime as dt
import glob
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly",
          "https://www.googleapis.com/auth/yt-analytics.readonly"]


def credentials():
    """OAuth login. Log in once on a machine with a browser (your Mac); copy token.json to a server to run headless."""
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow

    tok = os.path.join(HERE, "token.json")
    creds = Credentials.from_authorized_user_file(tok, SCOPES) if os.path.exists(tok) else None
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(os.path.join(HERE, "client_secret.json"), SCOPES)
            creds = flow.run_local_server(port=0)
        with open(tok, "w") as f:
            f.write(creds.to_json())
    return creds


def service(readonly=False):
    from googleapiclient.discovery import build
    return build("youtube", "v3", credentials=credentials())


def review_gate(meta_path):
    """Only videos the short-reviewer agent marked PUBLISH may go out."""
    rp = os.path.splitext(meta_path)[0] + ".review.json"
    if not os.path.exists(rp):
        return False, "no review - run the short-reviewer agent first"
    r = json.load(open(rp, encoding="utf-8"))
    v = r.get("final_verdict")
    if v is None:
        return False, f"only the automatic check exists ({r.get('verdict')}); agent review missing"
    return v == "PUBLISH", f"agent verdict {v} (final {r.get('final_score')})"


def upload(meta_path, publish_at=None, privacy="public", force=False):
    from googleapiclient.http import MediaFileUpload

    ok, why = review_gate(meta_path)
    if not ok and not force:
        raise SystemExit(f"Blocked: {why}. Use --force to override.")
    meta = json.load(open(meta_path, encoding="utf-8"))
    status = {"privacyStatus": privacy, "selfDeclaredMadeForKids": False}
    if publish_at:  # scheduled publishing requires private + publishAt
        status = {"privacyStatus": "private", "publishAt": publish_at, "selfDeclaredMadeForKids": False}
    body = {
        "snippet": {"title": meta["title"], "description": meta["description"], "tags": meta["tags"],
                    "categoryId": "27"},  # 27 = Education
        "status": status,
    }
    req = service().videos().insert(part="snippet,status", body=body,
                                    media_body=MediaFileUpload(meta["file"], chunksize=-1, resumable=True))
    resp = None
    while resp is None:
        _, resp = req.next_chunk()
    meta["youtube_id"] = resp["id"]
    rp = os.path.splitext(meta_path)[0] + ".review.json"
    if os.path.exists(rp):  # what YouTube has seen goes into the similarity library
        import similarity
        fp = json.load(open(rp, encoding="utf-8")).get("fingerprint")
        if fp:
            similarity.save_to_library(fp)
    meta["uploaded_at"] = dt.datetime.now().isoformat(timespec="seconds")
    json.dump(meta, open(meta_path, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"Uploaded: https://youtube.com/shorts/{resp['id']}")


def next_publish_time(hhmm):
    h, m = map(int, hhmm.split(":"))
    now = dt.datetime.now().astimezone()
    t = now.replace(hour=h, minute=m, second=0, microsecond=0)
    if t <= now + dt.timedelta(minutes=15):
        t += dt.timedelta(days=1)
    return t.isoformat()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("meta", nargs="?", help="metadata JSON written by make_short.py")
    ap.add_argument("--queue", help="folder: upload the oldest video not yet uploaded")
    ap.add_argument("--publish-at", help="HH:MM local time to schedule the video")
    ap.add_argument("--privacy", default="public", choices=["public", "unlisted", "private"])
    ap.add_argument("--force", action="store_true", help="skip the review gate")
    ap.add_argument("--batch", type=int, default=1,
                    help="with --queue: upload N approved videos, scheduled one per day at --publish-at")
    ap.add_argument("--auth-only", action="store_true", help="just log in and write token.json")
    a = ap.parse_args()
    if a.auth_only:
        credentials()
        print("token.json written")
        return
    when = next_publish_time(a.publish_at) if a.publish_at else None
    if a.queue:
        pending = [p for p in sorted(glob.glob(os.path.join(a.queue, "*.json")), key=os.path.getmtime)
                   if not p.endswith(".review.json") and "youtube_id" not in json.load(open(p, encoding="utf-8"))
                   and (a.force or review_gate(p)[0])]
        if not pending:
            print("Queue empty - render more videos.")
            return
        if a.batch > 6:  # an upload can cost up to 1,600 of the default 10,000 daily quota units
            print("Capping --batch at 6 (daily API quota). Run again tomorrow for the rest.")
            a.batch = 6
        for i, p in enumerate(pending[:a.batch]):
            day = (dt.datetime.fromisoformat(when) + dt.timedelta(days=i)).isoformat() if when else None
            upload(p, day, a.privacy, a.force)
    elif a.meta:
        upload(a.meta, when, a.privacy, a.force)
    else:
        ap.error("give a metadata JSON or --queue FOLDER")


if __name__ == "__main__":
    main()
