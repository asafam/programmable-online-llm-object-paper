# Devil's Advocate, round 3 (snapshot3 = commit 6554c4a, 14:55)

## Strongest counter-argument

Round 2 closed items by deleting evidence. Round 3 closes them by rewording how the experiments were run, while every number stays fixed. Three statements about run setup flipped direction in the diff, and no table, interval, or score changed with them: the ablation run count ("once" became "three times" in both main text and appendix), the ablation router ("GPT-5.4 for compilation and routing, differs from Table 1's router" became "GPT-5-nano for routing"), and the origin of Table 1's POLO cells ("accuracy measured with three recorder votes, tokens reported for one" became "accuracy, tokens and cost all come from the same run with a single call"). The last one is contradicted by an artifact inside the snapshot: `artifacts/cost-per-decisive-success.json` records the run behind 54.2% / 7,490 events with `recorder_votes_reported_as: 3` and 277k input tokens per event, while Table 1 prints 237k, the figure the drift appendix attributes to a separate ten-workflow, single-run test. Table 1's accuracy cell and token cell cannot come from one run, and the new sentence saying they do is false on the paper's own data.

The four round-2 CRITICALs are otherwise untouched: the dead-event rule is still stated as symmetric while every printed baseline decisive rate reproduces only with dead events kept as failures (OpenClaw single: 3,053 dead of 7,779); the code revision is still d3058c98 with no word about the instruction-patch defect; the evaluated-workflow count (40 baseline, 41 POLO per the artifact) still appears nowhere, and the conclusion still says "100 workflows" in the sentence before the scores. "Released" still has no URL. A new fairness claim in Limitations, "These tools are also given to the baselines," has no support anywhere in the appendix and reverses the previous draft's admission that the comparison does not isolate those tools.

What survives is one within-runtime ablation (folded state vs transcript, −22.9 points, CI 1.7 to 42.8) on a subset of unstated size, and the paper's own numbers show the GPT-5.4 compiler matters more than the state.

## Issue list

### CRITICAL

**N1. Table 1's provenance sentence is contradicted by the paper's own artifact.** `pages/appendix/results.tex:33`: "accuracy, input tokens, and cost all come from the same run, with a single state-recording call per write." JSON `lnl_gemini1`: `events_scored: 7490`, `passed: 1884` (= 54.1% decisive, matching Table 1), `input_tokens_per_event: 277297`, `recorder_votes_reported_as: 3`. `pages/appendix/results.tex:128-133`: the 237k/19.6k/$0.023 figures come from "ten workflows, one run each." Table 1 prints 237k/$0.023 next to 61.2/54.2. Resolve: print the 277k/23.4k/$0.0235 triplet of the scored run in Table 1, or re-score the single-call run and print its accuracy; state the vote count once.

**C1 (round 2) still open. Dead-event rule stated as symmetric, applied asymmetrically.** `pages/appendix/results.tex:9` unchanged. JSON method: "dead events kept as failures." `openclaw_single`: 7,779 scored, 3,053 dead, 80 passed → 2.43% = Table 1's 2.4. POLO: dead 0 after 32 removed. All nine decisive rates reproduce only with dead events in the denominator. Coverage table still 120 runs for POLO; JSON 123 / 41. Resolve: state the real rule; add no-call and workflow columns; one rule for all.

**C3 (round 2) still open.** d3058c98 cited three times; no mention of the patch defect or which side of the fix Table 1 sits on. Post-mod 49.2 and the 6.8 drop rest on it.

**C4 (round 2) still open.** Evaluated count nowhere; conclusion "100 workflows ... 61.2%".

**C2 (round 2): reworded in both places; nothing else moved.** results:54 and appendix:64 now "three times"; Table 2, the CI table, and the full-set numbers are byte-identical to round 2; the drift experiment still says "one run each." In the same sentence the ablation router changed from GPT-5.4 to GPT-5-nano and "This router differs from the GPT-5-nano router in Table 1" was deleted, with no number change; the Limitations parenthetical "(and routes with it in the ablations)" was also deleted. Subset size still unprinted though results:55 promises "the configuration and evaluated workflows." Resolve: state the true run count, router, subset; if runs were repeated, CIs and deltas should have changed.

**B1 untouched.** "Released" ×3+, no URL.

### MAJOR

**N2. New unsupported fairness claim.** `pages/11 - limitations.tex:8`: "These tools are also given to the baselines." Only description of these tools is POLO's executor prompt (`appendix/experiment.tex:19`); the baseline memory paragraph lists no tools. Reverses the previous draft's admission with no evidence added.

**N3. Cost story: two ratios for one comparison.** Caption "5×" (per correct decisive decision, now defined) vs the only printed cost-per-success column, $/success 0.037 vs 0.004 ≈ 9×. Nothing tells the reader the denominators differ. $0.02 is not recoverable from printed cells (0.001 × 7,525 / 555 = $0.014 → ~7×); only the JSON ($9.97/554) gives 5×. $0.09 uses the JSON's $176.08 (3-vote run); Table 1's 0.023 × 7,490 = $172. "Cheapest baseline (LangGraph, $0.001)": OpenClaw prints 0.000. "About half" for the compiler matches the JSON's 46.4% (fixed). Resolve: add a per-correct-decisive column or both ratios in the caption; print baseline $/event to three decimals or give totals.

**M1 open.** Two compiler-model rows with no population, run count, or CI; the CI table has six rows, not eight; the rows carry the caption's headline "The compiler matters most."

**M4 open, and the Memora table changed without explanation.** Weekly cells 56.1±13.3 → 55.1±7.3 and 47.1±15.3 → 47.4±8.1, intervals halved, but the paired CI [−19.6, +37.6] unchanged. Abstract and conclusion still "performs comparably"; model unstated; published baselines absent.

**Abstract moved the wrong way on the state model.** abstract:8 "discards everything else. No transcript is kept." vs experiments:14 "Both retain raw dated entries", llm-object:28 "ONE stream per countable rule", experiment:19 counting tools. Intro:20 still "nothing else."

**M5, M6, M7, M8 open** (drift caption causal and unnamed system; admission filter; "more modular and easier to modify"; lower-bound rows unmarked and "best of eight").

### MINOR

results:47 lowercase start; :96 "also have net negative effects"; :234 "paradigm  have"; intro:12 "not messages history"; "about 23×" unsourced; "fixed time allowed per event" without value; Memora cost one persona; "about 20×" is 17.7× from JSON, 23× from cells. Page limit fine.

## Round-2 audit

| Item | Status | What changed | Still dependent? |
|---|---|---|---|
| C1 dead-event rule | Open | Nothing | Yes |
| C2 "ran 3 times" | Open, made consistent by rewording | Appendix "once" → "three times"; router GPT-5.4 → nano; no table/CI change | Yes |
| C3 patch defect / revision | Open | Nothing | Yes |
| C4 workflow count | Open | Nothing | Yes |
| M1 compiler rows | Open | Comment vaguened | Yes |
| M2 cost provenance | Worse | "34%" → "about half" (fixed); three triplets → one sentence asserting one run (contradicted by JSON); $0.09 defined (fixed) | Yes: Table 1 token cell vs accuracy cell |
| M3 dangling text | Mostly closed by deletion | five sentences fixed | "judging can still be wrong" and "released" remain |
| M4 Memora | Open | Weekly cells changed, paired CI not | Abstract/conclusion still "comparably" |
| M5–M8, B1 | Open | Nothing | — |
| m4 caption 5× | Partly | Metric defined | Two ratios shown without saying they differ |

## Observations

- Genuine improvements: 55.8 removed; "at the budget it was run with"; Pass³ reference; "about half"; the per-correct-decisive definition. The Limitations rewrite reads more honestly about the compiler model.
- The pattern to name: the numbers in Tables 1 and 2 have not changed since round 1; only the sentences describing how they were produced have, twice, in opposite directions.
- Scope: a reader takes "100 workflows" from the conclusion, sees 120 runs in the coverage table, and infers roughly the full benchmark. The artifact says 40.
- "So what?": Table 2 says the GPT-5.4 compiler (−36.2 decisive when removed; −50.0 with a nano compiler) matters more than folded state (−22.9, CI 1.7 to 42.8); a single object beats the multi-object program; self-authored state is indistinguishable from hand-authored. The durable result is one within-runtime memory ablation on a subset of unstated size.
