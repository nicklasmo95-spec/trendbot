#!/usr/bin/env bash
# Daily 09:15 job on the Mac: pull real views (performance_log.csv) and print YPP progress to shorts/output/daily.log.
# Run once from the repo root:  bash shorts/deploy/install_launchd.sh      Remove:  launchctl unload ~/Library/LaunchAgents/com.whatifwire.daily.plist
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
PL=~/Library/LaunchAgents/com.whatifwire.daily.plist
mkdir -p ~/Library/LaunchAgents "$REPO/shorts/output"
cat > "$PL" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>com.whatifwire.daily</string>
  <key>ProgramArguments</key><array>
    <string>/bin/bash</string><string>-lc</string>
    <string>cd "$REPO" &amp;&amp; source .venv/bin/activate &amp;&amp; python shorts/track_performance.py &amp;&amp; python shorts/monetization.py</string>
  </array>
  <key>StartCalendarInterval</key><dict><key>Hour</key><integer>9</integer><key>Minute</key><integer>15</integer></dict>
  <key>StandardOutPath</key><string>$REPO/shorts/output/daily.log</string>
  <key>StandardErrorPath</key><string>$REPO/shorts/output/daily.log</string>
</dict></plist>
PLIST
launchctl unload "$PL" 2>/dev/null || true
launchctl load "$PL"
echo "Installed. Runs daily 09:15 (or at next wake if the Mac was asleep). Log: shorts/output/daily.log"
