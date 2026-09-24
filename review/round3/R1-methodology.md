# Reviewer 1 (Methodology) — Round-3 verification (snapshot3 = commit 6554c4a)

Read-only. LaTeX comments not used as evidence. Main text ends on page 9; zero `??`; no undefined references.

**Short version.** The textual fixes landed: the five dangling sentences are gone, the per-correct-decisive cost metric is defined and reproduces ($0.09 / $0.02 / 5×), "34%" became "about half" (consistent with the export's 46–47%). But the four data tables (Table 1, Table 2, Table 9 CIs, coverage table) are byte-identical to round 2, while four sentences that say *how* those tables were produced changed: (a) Table 1's accuracy is now said to come from the single-vote run (round 2 said three votes; the export says three), (b) the ablation went from "once" to "three times", (c) the ablation router went from GPT-5.4 (with a disclosed mismatch) to GPT-5-nano (disclosure deleted), (d) Limitations now says the baselines also get POLO's counting/shared-state tools (nothing supports this). None of these text changes came with any new number.

## Round-2 items status

| Item | Status | Evidence |
|---|---|---|
| B1 "Released" ×4, no URL | NOT FIXED | abstract:15, intro:31, benchmark:8, conclusion:4; reproducibility:3 no link/versions/seeds. |
| B2 Ablation run count | PARTLY (text agrees; evidence unchanged; a disclosure removed) | results:54 and appendix:64 "three times" (was "once"). Table 2 and Table 9 identical to snapshot2. Subset size still "a subset". Full-POLO row blank. Same sentence changed router GPT-5.4 → nano and deleted "This router differs from the GPT-5-nano router in Table 1." |
| B3 Dead-event rule | NOT FIXED | appendix:9 unchanged. Coverage table unchanged: POLO 120 runs next to 7,490/3,480 (export 123 runs / 41 samples); OpenClaw single 7,779 = export scored incl. 3,053 dead. |
| B4 Evaluated count | NOT FIXED | intro:27 "the evaluated subset"; conclusion:4 "100 workflows" before the scores. |
| B5a–e dangling sentences | FIXED / RESOLVED-BY-DELETION | All five gone or re-pointed; B5e replaced by a new unsupported claim (N3). |
| B6 Cost numbers | PARTLY | Metric defined (results:42, appendix/experiment:46); $0.09/$0.02/5× reproduce; "about half" consistent. Still three POLO triplets: Table 1 237k/$0.023; appendix three-vote 297k/$0.027; export 277k/$0.0235 (3 votes). |
| M1 Compiler-model rows | NOT FIXED | No CI rows, no setup text. |
| M2 Patch defect | NOT FIXED | No "patch" anywhere; d3058c98 cited with no statement about the fix. |
| M3 Memora | NOT FIXED + N5 | "performs comparably" in abstract/conclusion; model unstated; weekly cells changed, paired CI not. |
| M4 Abstract state model | PARTLY | abstract:8 rephrased; :6 "private"; intro:20 "nothing else". |
| M5 modularity clause | NOT FIXED | results:103. |
| M6 Lower-bound rows | NOT FIXED | Table 1 unmarked; conclusion "best of eight". |
| M7 Drift caption / two tables | NOT FIXED | Identical to snapshot2. |
| M8 Figure 1 | NOT FIXED | Artifact identical; caption wording only. |

## Number cross-check

Consistent everywhere: 61.2 / 54.2 / 36.2 / 15.9 / 22.9 (1.7–42.8) / 6.8 (1.0–12.7) / 62.5 / 49.2 / 64.7 / 39.1 / −36.2 / −38.2, −33.5, −35.1 / 1.7× / 3.4×. Baseline cells match the export; $/success = $/event ÷ pass rate for every row.

Mismatches: (1) Table 1 decisive 54.2 vs export 1,884/3,480 = 54.1 — same event counts, different claimed vote setting. (2) Export $/event 0.02351 → 0.024; Table 1 prints 0.023. (3) Coverage 120 runs vs export 123 / 41 samples. (4) Three token/cost triplets. (5) Memora weekly cells changed (56.1±13.3 → 55.1±7.3; 47.1±15.3 → 47.4±8.1) but paired CI [−19.6, +37.6] unchanged (centre 9.0 = old difference; new difference 7.7). (6) "about 20× more than the cheapest baseline (LangGraph, $0.001)": 17.3×, and OpenClaw is cheapest. (7) Intro:27 "at least as well ... at lower cost" vs results:103 "neither is clearly better". (8) Caption 5× is a metric with no printed column.

## New or remaining issues

### CRITICAL

**N1. Table 1's provenance sentence was reversed without any number changing.** appendix:33 now says accuracy, tokens and cost "all come from the same run, with a single state-recording call per write"; round 2 said three votes for accuracy, one for cost. The export (`recorder_votes_reported_as: 3`) has exactly the coverage table's 7,490 / 3,480 / 1,884 but 277k tokens and $0.0235, not Table 1's 237k / $0.023. So accuracy and coverage trace to the three-vote run and token/cost to a one-vote run. Fix: state which run produced each column, or re-report all POLO columns from one run.

**N2. Dead-event rule (B3) unchanged and contradicted by the export.** Fix: state the actual rule; add dead/no-call and workflows columns; correct 120 → 123 or the event counts.

### MAJOR

**N3. New unsupported claim in Limitations.** limitations:8 "These tools are also given to the baselines." Nothing supports it; appendix/experiment:19 and llm-object:95 describe the tools in POLO's executor prompt only; appendix/experiment:8 says all systems share the mock workflow tools, which are different. Contradicts the next sentence. Fix: delete or document.

**N4. Ablation description changed two facts, numbers did not.** "once" → "three times"; router GPT-5.4 → nano with the mismatch disclosure deleted; Table 2 and Table 9 identical. Fix: state runs, subset, router, full-POLO scores from the run that produced Table 2; if the router was GPT-5.4, restore the disclosure.

**N5. Memora table edited, prose not.** Recompute the paired CI; state the CI method for n=3; state the model.

**N6. Unchanged from round 2:** B1, B4, M2, M6, M7.

### MINOR

"cheapest baseline" is OpenClaw; "about 20×" is 17.3×; caption 5× has no printed column; "about half" not printed anywhere; "23×" without "at list prices"; grammar at results:47, :96, :137; intro:27 overstates results:103; "The ablations use Gemini" version unstated.

## Recommendation: Major revision

What improved is real but textual. What blocks acceptance is a pattern: since round 2 every data table is byte-identical, yet four sentences describing how those tables were made changed (vote setting, run count, router, baselines' tool access), and one edit removed a previously disclosed confound. The paper's own export contradicts N1 and N2. Until the provenance text matches the numbers (one run per column, stated vote setting, stated router, stated subset size, actual dead-event rule, 123 vs 120 runs), a reader cannot tell which run any headline number comes from. Add the repository link and the evaluated-workflow count, and this becomes a minor-revision paper.
