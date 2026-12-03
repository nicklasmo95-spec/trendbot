"""Where is the channel on the road to money?

    python monetization.py              # live numbers from YouTube (needs the OAuth login from upload_youtube.py)
    python monetization.py --subs 420 --shorts-views-90d 1800000   # offline: type your numbers from YouTube Studio

Prints progress toward both YouTube Partner Program tiers, the pace needed, and a revenue estimate per stream.
Thresholds and RPM ranges are written below so you can update them when YouTube changes them.
"""
import argparse
import datetime as dt

# YouTube Partner Program (check youtube.com/creators if numbers look off - YouTube changes these)
TIERS = {
    "Tier 1 (fan funding: memberships, Super Thanks, Shopping)": {"subs": 500, "shorts_views_90d": 3_000_000,
                                                                   "uploads_90d": 3},
    "Tier 2 (full YPP: ad revenue share)": {"subs": 1_000, "shorts_views_90d": 10_000_000},
}
# Revenue per 1,000 views, USD. Shorts share a pooled ad pot, so RPM is low; long-form science/education is far higher.
RPM = {"shorts": (0.03, 0.10), "long_form_education": (3.0, 8.0)}


def live_numbers():
    import upload_youtube as U
    creds = U.credentials()
    from googleapiclient.discovery import build
    yt = build("youtube", "v3", credentials=creds)
    ch = yt.channels().list(part="statistics,snippet", mine=True).execute()["items"][0]
    subs = int(ch["statistics"].get("subscriberCount", 0))
    yta = build("youtubeAnalytics", "v2", credentials=creds)
    end = dt.date.today()
    start = end - dt.timedelta(days=90)
    rows = yta.reports().query(ids="channel==MINE", startDate=start.isoformat(), endDate=end.isoformat(),
                               metrics="views", dimensions="creatorContentType").execute().get("rows", [])
    by_type = {r[0]: int(r[1]) for r in rows}
    return ch["snippet"]["title"], subs, by_type.get("SHORTS", 0), by_type.get("VIDEO_ON_DEMAND", 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--subs", type=int)
    ap.add_argument("--shorts-views-90d", type=int)
    ap.add_argument("--long-views-90d", type=int, default=0)
    a = ap.parse_args()
    if a.subs is None:
        name, subs, sv, lv = live_numbers()
    else:
        name, subs, sv, lv = "(manual)", a.subs, a.shorts_views_90d or 0, a.long_views_90d
    print(f"\n{name}: {subs:,} subscribers - {sv:,} Shorts views / 90 d - {lv:,} long-form views / 90 d\n")
    for tier, req in TIERS.items():
        s_pct = min(subs / req["subs"], 1)
        v_pct = min(sv / req["shorts_views_90d"], 1)
        ok = s_pct >= 1 and v_pct >= 1
        print(f"{'✔' if ok else '…'} {tier}")
        print(f"    subscribers {subs:,}/{req['subs']:,} ({s_pct:.0%})   Shorts views {sv:,}/{req['shorts_views_90d']:,}"
              f" ({v_pct:.0%})")
        if not ok:
            print(f"    pace needed: {max(req['shorts_views_90d'] - sv, 0) / 90:,.0f} more Shorts views per day "
                  f"(rolling 90-day window)")
    lo, hi = RPM["shorts"]
    print(f"\nShorts ad revenue at this volume (once in YPP): ${sv / 1000 * lo:,.0f}-${sv / 1000 * hi:,.0f} per 90 d")
    lo, hi = RPM["long_form_education"]
    print(f"One 8-10 min compilation at 50,000 views would pay: ${50 * lo:,.0f}-${50 * hi:,.0f}"
          f"  (long-form RPM ${lo:.0f}-{hi:.0f} vs Shorts ${RPM['shorts'][0]:.2f}-{RPM['shorts'][1]:.2f})")
    print("\nWhat moves the needle, in order:")
    print("  1. Hit rate, not volume: 1 Short at 1M views beats 100 at 10k. Make more of what performance_log.csv says works.")
    print("  2. Long-form compilations (compile_long.py): Shorts get you subscribers, long-form pays the bills.")
    print("  3. Off-YouTube income needs no YPP: affiliate link in the channel profile, a sponsor at ~10k subs.")


if __name__ == "__main__":
    main()
