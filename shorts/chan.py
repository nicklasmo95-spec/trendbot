"""Which channel the pipeline works on. One repo, several YouTube channels.

    SHORTS_CHANNEL=unknownworld python shorts/make_short.py ...     # The Unknown & Unsolved World
    python shorts/make_short.py ...                                  # default: What If Wire (old paths)

The default channel keeps its files where they always were (shorts/channel.json, shorts/library.jsonl, ...).
Every other channel lives in shorts/channels/<id>/ with the same file names, so copy-history, view logs,
login token, scripts and output never mix between channels. Code, styles, fonts and 3D scenes are shared.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT = "whatifwire"
ID = os.environ.get("SHORTS_CHANNEL", DEFAULT).strip() or DEFAULT
ROOT = HERE if ID == DEFAULT else os.path.join(HERE, "channels", ID)
if not os.path.isfile(os.path.join(ROOT, "channel.json")):
    raise SystemExit(f"Unknown channel '{ID}': {ROOT}/channel.json is missing")


def path(*parts):
    return os.path.join(ROOT, *parts)


CHANNEL_JSON = path("channel.json")
LIBRARY = path("library.jsonl")
PERF_LOG = path("performance_log.csv")
OUTPUT = path("output")
SCRIPTS = path("scripts")
TOKEN = path("token.json")                       # one login per YouTube channel
CLIENT_SECRET = os.path.join(HERE, "client_secret.json")  # one Google Cloud project for all channels
REL = os.path.relpath(ROOT, os.path.dirname(HERE))  # e.g. "shorts" or "shorts/channels/unknownworld"


def info():
    return json.load(open(CHANNEL_JSON, encoding="utf-8"))
