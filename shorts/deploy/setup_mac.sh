#!/usr/bin/env bash
# One-time Mac setup for the Shorts pipeline. Run from the repo root:  bash shorts/deploy/setup_mac.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
command -v brew >/dev/null || { echo "Install Homebrew first: https://brew.sh"; exit 1; }
brew install python@3.12 ffmpeg git
python3.12 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -U -r shorts/requirements.txt
python -m playwright install chromium   # headless browser for 3D scenes (scene3d)
echo "--- test: render the example with the real neural voice"
python shorts/make_short.py shorts/scripts/example_no_sleep.json --draft --tts edge --out shorts/output
python shorts/review_short.py shorts/output/what-happens-if-you-never-sleep.json
echo
echo "OK. Open shorts/output/what-happens-if-you-never-sleep.mp4 and check the voice."
echo "Next: put client_secret.json in shorts/ and run:  python shorts/upload_youtube.py --auth-only"
