#!/usr/bin/env bash
# Daily server job. MODE=track   : pull views + YPP progress only (start here)
#                   MODE=publish : also render + review + schedule anything new in shorts/scripts/queue/
#                   MODE=auto    : also let Claude Code write tomorrow's script first (needs `claude` logged in)
MODE="${MODE:-track}"
set -uo pipefail
cd "$(dirname "$0")/../.."
source .venv-shorts/bin/activate
echo "=== $(date -u) mode=$MODE"
git pull -q --ff-only || echo "git pull failed - continuing with local copy"

if [ "$MODE" = "auto" ]; then
  # Claude writes ONE new script into shorts/scripts/queue/ following the skill, without asking for confirmation.
  claude -p "Use the faceless-shorts-generator skill in autonomous mode: pick a new on-niche topic that is not in \
shorts/library.jsonl, write and fact-check the script, save it to shorts/scripts/queue/<slug>.json. Do not render." \
    --permission-mode acceptEdits --allowedTools "Read,Write,Glob,Grep,WebSearch,WebFetch" || echo "claude step failed"
fi

if [ "$MODE" = "publish" ] || [ "$MODE" = "auto" ]; then
  mkdir -p shorts/scripts/queue shorts/scripts/done
  for s in shorts/scripts/queue/*.json; do
    [ -e "$s" ] || break
    slug=$(basename "$s" .json)
    python shorts/make_short.py "$s" --tts edge --out shorts/output --workers "$(nproc)" || continue
    meta=$(ls -t shorts/output/*.json | grep -v -e review -e daily | head -1)
    python shorts/review_short.py "$meta" --quiet
    # agent verdict (content + originality) - needs Claude Code on the server
    claude -p "Run the short-reviewer agent on $meta and write its verdict." \
      --permission-mode acceptEdits --allowedTools "Bash,Read,Write,Glob,Grep,WebSearch,Agent" || echo "review agent failed"
    mv "$s" shorts/scripts/done/
  done
  python shorts/upload_youtube.py --queue shorts/output --publish-at 17:00 || true
fi

python shorts/track_performance.py || true
python shorts/monetization.py || true
git add shorts/library.jsonl shorts/performance_log.csv 2>/dev/null && \
  git commit -qm "Daily Shorts stats $(date -u +%F)" && git push -q || true
