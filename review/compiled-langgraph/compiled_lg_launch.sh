#!/usr/bin/env bash
# Compiler-matched LangGraph single: 40 samples x 3 runs, one process per (sample, run).
#
# Same recipe as the milestone `langgraph_single` cell (scripts/milestone_cell.sh):
# azure gpt-5-nano, default reasoning effort (low), Gemini judge with one vote,
# input data/sessions_wip/v47_first40.jsonl. The only change is --system-prompt-dir:
# the system prompt is the GPT-5.4-compiled one from scripts/compile_single_prompt.py.
#
# Usage: MAXPROC=20 scripts/compiled_lg_launch.sh
set -uo pipefail
cd "$(dirname "$0")/.."

ROOT="outputs/COMPILED_LG_v47_40x3"
OUT="$ROOT/langgraph_single_compiled"
IN="data/sessions_wip/v47_first40.jsonl"
PROMPTS="$ROOT/compiled_prompts"
MAXPROC=${MAXPROC:-20}
mkdir -p "$OUT"
export PYTHONUNBUFFERED=1

{
  echo "started : $(date +%Y-%m-%dT%H:%M:%S%z)"
  echo "code    : $(git rev-parse HEAD)$(git diff --quiet -- src scripts || echo ' (+uncommitted src/scripts changes)')"
  echo "input   : $(shasum -a 256 "$IN" | cut -c1-16)  $IN"
  echo "prompts : $PROMPTS ($(ls "$PROMPTS"/*.md | wc -l | tr -d ' ') compiled)"
  echo "maxproc : $MAXPROC"
} > "$ROOT/LAUNCH.txt"

.venv/bin/python -c "
import json
for l in open('$IN'):
    print(json.loads(l)['sample_id'])
" | while read -r sid; do
  for k in 0 1 2; do echo "$sid $k"; done
done | xargs -P "$MAXPROC" -n 2 sh -c '
  sid="$0"; k="$1"; out="'"$OUT"'/$sid.run$k.jsonl"
  # Skip a run that already finished (its summary line is written last).
  if [ -s "$out" ] && grep -q "\"samples_scored\"" "$out" 2>/dev/null; then exit 0; fi
  rm -f "$out"
  .venv/bin/python -u -m src.data.evaluate_langgraph -i "'"$IN"'" --tc "$sid" --runs 1 \
    --judge-model gemini-3.1-pro-preview --judge-votes 1 \
    --model gpt-5-nano --provider azure \
    --system-prompt-dir "'"$PROMPTS"'" -o "$out" > "'"$OUT"'/$sid.run$k.log" 2>&1
'
echo "finished: $(date +%Y-%m-%dT%H:%M:%S%z)" >> "$ROOT/LAUNCH.txt"
