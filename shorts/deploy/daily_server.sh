#!/usr/bin/env bash
# Daily server job. MODE=track   : pull views + YPP progress only (start here)
#                   MODE=publish : also render + review + schedule anything new in shorts/scripts/queue/
#                   MODE=auto    : also let Claude Code write tomorrow's script first (needs `claude` logged in)
# Other channel: SHORTS_CHANNEL=unknownworld MODE=publish bash shorts/deploy/daily_server.sh
MODE="${MODE:-track}"
set -uo pipefail
cd "$(dirname "$0")/../.."
source .venv-shorts/bin/activate
echo "=== $(date -u) mode=$MODE channel=${SHORTS_CHANNEL:-whatifwire}"
git pull -q --ff-only || echo "git pull failed - continuing with local copy"
D=$(python -c "import sys; sys.path.insert(0, 'shorts'); import chan; print(chan.REL)")   # channel folder
AT=$(python -c "import sys; sys.path.insert(0, 'shorts'); import chan; print(chan.info().get('publish_time', '17:00'))")

if [ "$MODE" = "auto" ]; then
  # Claude writes ONE new script into shorts/scripts/queue/ following the skill, without asking for confirmation.
  claude -p "Use the faceless-shorts-generator skill in autonomous mode: pick a new on-niche topic that is not in \
$D/library.jsonl and $D/CHANNEL.md, write and fact-check the script, save it to $D/scripts/queue/<slug>.json. Do not render." \
    --permission-mode acceptEdits --allowedTools "Read,Write,Glob,Grep,WebSearch,WebFetch" || echo "claude step failed"
fi

if [ "$MODE" = "publish" ] || [ "$MODE" = "auto" ]; then
  mkdir -p $D/scripts/queue $D/scripts/done
  for s in $D/scripts/queue/*.json; do
    [ -e "$s" ] || break
    slug=$(basename "$s" .json)
    python shorts/make_short.py "$s" --tts edge --out $D/output --workers "$(nproc)" || continue
    meta=$(ls -t $D/output/*.json | grep -v -e review -e daily | head -1)
    python shorts/review_short.py "$meta" --quiet
    # agent verdict (content + originality) - needs Claude Code on the server
    claude -p "Run the short-reviewer agent on $meta and write its verdict." \
      --permission-mode acceptEdits --allowedTools "Bash,Read,Write,Glob,Grep,WebSearch,Agent" || echo "review agent failed"
    mv "$s" $D/scripts/done/
  done
  python shorts/upload_youtube.py --queue $D/output --publish-at "$AT" || true
fi

python shorts/track_performance.py || true
python shorts/monetization.py || true
git add $D/library.jsonl $D/performance_log.csv 2>/dev/null && \
  git commit -qm "Daily Shorts stats $(date -u +%F)" && git push -q || true
