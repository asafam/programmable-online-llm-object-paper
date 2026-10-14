# Compiler-matched LangGraph baseline (2026-09-30)

LangGraph single, with the system prompt's "Workflow Steps" section rewritten once per
workflow by GPT-5.4 (no reasoning effort, as POLO's compiler seat) into an explicit
procedure. Reference data and tool lists are kept verbatim. Everything else is the
milestone `langgraph_single` recipe: azure gpt-5-nano (reasoning low), one Gemini
3.1 Pro judge vote, `data/sessions_wip/v47_first40.jsonl` (sha f9bc47c1...), 40 x 3.

Code: programmable-online-llm-objects @ a649d39c plus `evaluator_flag.diff`
(`--system-prompt-dir`), `compile_single_prompt.py`, `compiled_lg_launch.sh`
(uncommitted there). Raw per-run output: `outputs/COMPILED_LG_v47_40x3/` in that repo.

Scoring: `scripts/milestone_report.py` on a root holding the published
`langgraph_single` cell and the new cell (`report.txt`); paired deltas with a
2,000-draw workflow bootstrap from `paired_delta.py` (`paired_delta.json`).

| Arm | Overall | Decisive | Pass^3 | $/event (agent + compile) |
|---|---:|---:|---:|---:|
| LangGraph single | 36.3 | 16.0 | 19.5 | 0.0013 |
| LangGraph single, GPT-5.4-compiled prompt | 31.5 | 9.6 | 20.7 | 0.0019 |
| Paired delta [95% CI] | -4.8 [-8.4, -1.1] | -6.4 [-12.1, -0.9] | | |

150 compiled-arm events (2.0%) hit the 600 s per-event limit and are excluded as infra
(original: 8). Scoring all 150 as passes still gives 32.9 overall / 11.9 decisive.
The first launch stalled when the Mac slept (LAUNCH.first.txt); unfinished runs were
discarded and rerun from scratch under `caffeinate -i`.
