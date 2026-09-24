# Ablation third-run handoff

The author is running a third repetition per ablation arm concurrently. Do not state that three repetitions are complete until the output is available and matched to the existing two-run experiment.

## Current sources

- The published two-run result is `programmable-online-llm-objects/outputs/ablations/_published/ablation_results_20260923.json`: 8 samples, 2 runs per arm, 954 events shared across arms, 382 gate events, one Gemini judge vote. This result has different accuracy deltas from the current manuscript table.
- The current manuscript Table 2 and its paired intervals use a separate 10-sample, one-run analysis. See `pages/7 - results.tex` (`tab:results:ablations`) and `pages/appendix/results.tex` (`tab:results:ablation-ci`). Do not relabel those numbers as three-run results.

## Intervals currently printed in the manuscript

Paired 95% confidence intervals in percentage points, resampling workflows (2,000 draws):

| Change | Overall | Decisive | Non-decisive |
| --- | ---: | ---: | ---: |
| Transcript instead of folded state | −23.4 to −0.7 | −42.8 to −1.7 | −17.6 to +6.5 |
| No compiler | −42.0 to −12.7 | −54.2 to −13.2 | −38.1 to −7.7 |
| Verifier disabled | −38.1 to −6.5 | −55.5 to −10.6 | −34.5 to +0.5 |
| Single object | −12.2 to +21.2 | −9.8 to +30.9 | −16.4 to +18.5 |
| Bare ReAct | −35.8 to −2.4 | −61.6 to −12.8 | −25.2 to +6.0 |
| Single-pass execution | −39.2 to −8.0 | −61.2 to −15.3 | −31.0 to +0.7 |

These are **not** intervals for the published 8-sample, two-run result. Its JSON supplies paired aggregate and per-sample overall counts, but not the per-sample gate splits needed to reproduce the decisive intervals above.

## When the third repetition finishes

1. Record its output directory and confirm the same 8 samples, code/configuration, model seats, judging rule, and event IDs as the published two-run result. Check each ablation arm, not just the reference.
2. Recompute the common-event population, absolute scores, paired deltas, costs, and workflow-resampled confidence intervals from all three repetitions. Do not combine them with the separate 10-sample, one-run table.
3. Replace Table 2 and its appendix interval table from the recomputed data; then update the abstract, introduction, results prose, conclusion, captions, and setup text that cite ablation deltas or run counts.
4. State “three runs per arm” only after step 1 confirms that every reported arm has three completed runs.
