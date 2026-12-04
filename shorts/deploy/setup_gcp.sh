#!/usr/bin/env bash
# Run ON the Google Cloud VM (Debian/Ubuntu), from the repo root:  bash shorts/deploy/setup_gcp.sh
# Installs the pipeline next to the trading bot without touching it. Jobs run at 03:00 UTC,
# well clear of the trading bot's 00:10 UTC run.
set -euo pipefail
cd "$(dirname "$0")/../.."
REPO="$(pwd)"
sudo apt-get update -q
sudo apt-get install -y -q ffmpeg python3-venv python3-pip git
python3 -m venv .venv-shorts
source .venv-shorts/bin/activate
pip install -q --upgrade pip
pip install -q -r shorts/requirements.txt
CPUS=$(nproc); MEM=$(free -m | awk '/Mem:/{print $2}')
echo "VM: ${CPUS} vCPU, ${MEM} MB RAM"
if [ "$MEM" -lt 1800 ]; then
  echo "Low RAM: adding 2 GB swap and rendering with 1 worker"
  if ! swapon --show | grep -q swapfile; then
    sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
  fi
fi
echo "--- test render (neural voice from the server's internet)"
time python shorts/make_short.py shorts/scripts/example_no_sleep.json --draft --tts edge --out shorts/output --workers 1
python shorts/review_short.py shorts/output/what-happens-if-you-never-sleep.json
[ -f shorts/token.json ] || echo "!! Copy shorts/token.json + client_secret.json from your Mac (see SETUP.md step G4)"
( crontab -l 2>/dev/null | grep -v whatifwire
  echo "0 3 * * * cd $REPO && bash shorts/deploy/daily_server.sh >> shorts/output/server.log 2>&1 # whatifwire"
) | crontab -
echo "Cron installed (03:00 UTC daily). Edit MODE at the top of shorts/deploy/daily_server.sh."
