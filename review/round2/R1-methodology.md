# Reviewer 1 (Methodology) — Round-2 verification of "POLO: Live Natural Language Programming with LLM Objects"

Snapshot: scratchpad/snapshot2 frozen at 13:28 on 2026-09-24. Read-only. LaTeX comments treated as untrusted and not used as evidence. Note: `main.tex:81` defines `\benchmarkName` as **FlowStateBench**, not LiveWorkflowBench.

What checks out: every Table 1 baseline accuracy / token / $-per-event cell matches `artifacts/cost-per-decisive-success.json` to rounding; the `$/success` column equals `$/event ÷ overall pass rate` for every row; the coverage table's event and decisive-event counts match the export exactly; the ablation CIs in Table 9 match Table 2's prose; no dangling `\ref`; main text ends on page 9; the 21.2-vs-6.8 before/after contradiction, "498 cases", "37 points", "46.4%", "2.4×" and the stale conclusion are all gone; "reference agents" is now consistently "deterministic construction probes" in 4.2 (`pages/5 - benchmark.tex:17`) and the appendix (`pages/appendix/benchmark.tex:46-58`); output tokens are ~52% of POLO spend at the pricing implied by the export, so "more than half" (`pages/7 - results.tex:44`) holds.

## Round-1 items status

| Item | Status | Evidence |
|---|---|---|
| C1 Headline numbers disagree across sections | FIXED (one residual) | Intro `pages/1 - introduction.tex:25` = 61.2/54.2, 36.2/15.9, −22.9, 62.5→55.8; results `pages/7 - results.tex:12-13,26,28,93` agree; conclusion `pages/9 - conclusions.tex:5-6` agrees. Pre-fix appendix table removed. Residual: 55.8 appears only in the intro; results `:48` gives 62.5 / 49.2 / 64.7 / "6.8 points lower", never 55.8, and no table has it. |
| C2 Coverage unmatched and unreported | PARTLY | Coverage table added `pages/appendix/results.tex:11-31` (runs, events, decisive events). Missing: a workflows column (export: OpenClaw multi 36 samples, POLO 41) and a dead/no-call column (export: OpenClaw single 3,053 dead of 7,779). And the dead-event rule stated at `:9` contradicts the export (see New CRITICAL 1). |
| C3 Selective exclusion of panel-judged runs | RESOLVED-BY-DELETION, but replaced by an inconsistency | Exclusion sentence gone; `:9` now says "All its scored events were judged by Gemini" and "120" runs. But the same paragraph's 7,522/32/7,490 and the table's 3,480 decisive are the export's figures for **123 runs / 41 samples**. 120 runs cannot produce 7,490 events that the 123-run export produces. Which workflows are in Table 1 is still unknown. |
| C4 Reference-agent floors promised, never reported | RESOLVED-BY-DELETION | Promise removed from `pages/5 - benchmark.tex:17,28`; nothing now depends on floors. |
| C5 Reproducibility artifacts absent | NOT FIXED (worse) | TODOs deleted, nothing added. "Released" stated four times: `pages/0 - abstract.tex:15`, `pages/1 - introduction.tex:29`, `pages/5 - benchmark.tex:8`, `pages/9 - conclusions.tex:4`. `pages/14 - reproducibility.tex:3` has no URL. No framework versions, no temperature/sampling settings, no seeds except one generator seed. Revision `d3058c98` cited three times with no repository. |
| M1 Model and tool confound | PARTLY | Disclosed in `pages/6 - experiments.tex:4` and `pages/11 - limitations.tex:7`. Two new rows "Compiler on GPT-5.4-mini / GPT-5-nano" in Table 2 (`pages/7 - results.tex:82-83`) are the first direct evidence, but they have no setup description, no population, and no CI (see New MAJOR 3). No baseline was run with GPT-5.4. |
| M2 Ablation design | NOT FIXED (worse) | `pages/7 - results.tex:55` "Each variant ran 3 times" vs `pages/appendix/results.tex:64` "run each variant once". The ablation subset size now appears nowhere in visible text — `:64` says only "a subset of the workflows". Reference arm's absolute scores still unprinted. Router mismatch is now disclosed (`:64`). |
| M3 Single-object result | FIXED | Paragraph `pages/7 - results.tex:104-107`; intro `:25`; CI in `pages/appendix/results.tex:81`. |
| M4 Two recorder configurations in one row | NOT FIXED (new wrinkle) | `pages/appendix/results.tex:33`: accuracy from three votes, tokens/cost from one; `:132` still says the single call "is the reported configuration". Three different three-vote figures now exist: `:132-133` 297k/24.9k/$0.027; export 277k/23.4k/$0.0235; Table 1 prints the single-vote 237k/19.6k/$0.023 next to three-vote accuracy. |
| M5 Cost paragraph arithmetic | PARTLY | "9.5×" sentence removed. But "24%" became "34% of the cost" (`pages/7 - results.tex:43`) — still not derivable: export gives GPT-5.4 46.4% of spend; rescaling to the single-vote total gives ~47%. "$0.09 versus $0.02" (`:42`) is still undefined in the snapshot. Paragraph also has broken grammar (`:43-44`). |
| M6 Judge validation | NOT FIXED | No agreement study; the failure-only error audit was deleted, so there is now no judge check at all. |
| M7 Memora | PARTLY | FAMA defined (`pages/6 - experiments.tex:17`); in-house baselines named; claim softened. Still missing: the model used for Memora runs, the CI method for n=3. |
| M8 Position analyses on undeclared populations | PARTLY | Main text now cites one table (`tab:results:decay-vs-ceiling`). But `tab:results:gate-position` remains with different values and seven buckets; n falls 668→240 at 41–50 unexplained; the "transcript agent" is still not identified. |
| Minor: 40 of 100 evaluated, selection rule | NOT FIXED (worse) | The number 40 no longer appears anywhere. Intro `:25` says "On the evaluated subset"; conclusion `:4` says "100 workflows" in the sentence before "61.2%", reading as full coverage. |
| Minor: Pass³ / decisive defined | FIXED | `pages/6 - experiments.tex:7`, `pages/5 - benchmark.tex:28`. |
| Minor: TODO comments | RESOLVED-BY-DELETION | None remain; the promised content was not supplied (see C5). |
| Minor: "0.000" cost cells; minimal-vs-low without CI; Letta version | NOT FIXED | |

## New issues

### CRITICAL

**N1. The dead-event scoring rule stated in the appendix is contradicted by the run export, and appears to have been applied to POLO only.** `pages/appendix/results.tex:9`: "Infrastructure errors and timeouts, in which a system never produced an agent call, are excluded from scoring for every system." The export's method note says the opposite: "dead events (agent never ran) kept as failures at zero cost, as in the paper's systems table." Counts: POLO `events_dead = 0` (its 32 errors were dropped: 7,522 → 7,490); baselines keep theirs — OpenClaw single 3,053 dead of 7,779 scored (39.2%), Letta multi 321, CrewAI multi 147, OpenClaw multi 108. Table 1's OpenClaw single 12.3% = 958/7,779; with the exclusion the paper claims, it would be 958/4,726 = 20.3%. The "lower bound" disclosure at `:33` covers Letta/CrewAI multi only, not OpenClaw single. Fix: either re-score every baseline with dead events excluded (and state the new denominators), or change `:9` to say dead events are counted as failures for baselines and give the per-system dead counts as a column.

**N2. Ablation run count contradicts itself, and the ablation population is no longer stated anywhere.** `pages/7 - results.tex:55` "Each variant ran 3 times"; `pages/appendix/results.tex:64` "The ablations run each variant once". Table 2's caption says "on the same events" but the two compiler-model rows (`pages/7 - results.tex:82-83`) have no entry in the CI table, no setup paragraph, and no population. Fix: state runs, number of workflows and events per row, print the full-POLO reference arm's absolute scores, add CI rows or mark the compiler-model rows as single-run and unpaired.

### MAJOR

**N3. Claim whose evidence was deleted.** `pages/7 - results.tex:49`: "Our error analysis shows this drift is associated with weak model performance." No error analysis exists in the snapshot. Fix: delete the sentence or restore the analysis.

**N4. Evaluated-workflow count and POLO run count.** Nowhere states how many of the 100 workflows were evaluated. The export shows POLO on 41 samples / 123 runs and OpenClaw multi on 36 samples / 102 runs; the coverage table says POLO 120 runs and has no workflows column. Fix: add a workflows column, state "N of 100 evaluated" and the selection rule, and reconcile 120 vs 123.

**N5. Table 1 caption "5× the cost per correct state-dependent decision" vs the table's own `$/success` column (0.037 vs 0.004 ≈ 9×).** The 5× is whole-run spend ÷ decisive passes (176.08/1,884 = 0.093; 9.97/554 = 0.018; ratio 5.2), a metric defined nowhere, different from the printed column and from the export's `usd_per_correct_event` (0.043 vs 0.008). Fix: define the metric next to `$/success`, or change the caption to the 9× the table shows.

**N6. "The compiler accounts for 34% of the cost" (`pages/7 - results.tex:43`) is not reproducible** (export: 46.4%; was 24% in round 1). Fix: compute from the run behind Table 1 and state which run.

**N7. Recorder-configuration mismatch persists with three inconsistent three-vote figures** (see M4). Fix: report accuracy and cost from the same run.

**N8. Reproducibility.** "Released" ×4, no URL, no versions, no sampling settings.

### MINOR

- `pages/11 - limitations.tex:4` "a GPT-5.4 executor would cost about 23x more" is a price estimate, not a run; say so ("at list prices").
- `pages/7 - results.tex:41` calls LangGraph single "the cheapest baseline"; Table 1 bolds OpenClaw (0.000) as cheapest.
- Table 1 decisive 54.2 vs export 1,884/3,480 = 54.1 (consistent with N4: different run set).
- 55.8 (intro `:25`) appears in no table and not in results prose.
- Memora model never stated; CI method for n=3 not stated.
- Two position-series tables remain with different bucket counts and values; n=240 at 41–50 unexplained; "transcript agent" unidentified.
- Cost-paragraph grammar, `pages/7 - results.tex:43-44` ("The compiler, accounts for 34% of the cost, runs on GPT-5.4. Though it is cached and reused for every event, so a strong model in this seat costs are fenced."); "state-dependant" `:49`; lowercase sentence start `:48`.
- `pages/appendix/experiment.tex:35` "The ablations use Gemini" — model version unstated.
- Full-set no-compiler numbers (`pages/appendix/results.tex:64`: −38.2 / −33.5 / −35.1) have no CI and no run count.

## Recommendation: Major revision

The mechanical round-1 defects are largely fixed: one set of headline numbers, a rewritten conclusion, a coverage table, the single-object result stated plainly, and the reference-agent promise removed cleanly. The core transcript-vs-folded-state ablation (−22.9, CI 1.7–42.8) still stands. But the revision introduced a scoring-rule statement that the paper's own export contradicts and that appears to exclude infrastructure failures for POLO only (N1), a 3-run-vs-1-run contradiction in the ablation with the population now unstated (N2), and retained claims whose evidence was deleted (N3), while "released" still has no URL (N8) and the cost paragraph's central figures remain non-derivable (N5–N7). What would move this to Minor: (1) correct the dead-event sentence or re-score baselines under the same exclusion, with per-system dead counts; (2) fix 3→1, print the ablation subset size and the reference arm's absolute scores, and document or drop the compiler-model rows; (3) delete or re-source the error-analysis sentence and the 34%; (4) state the evaluated-workflow count and reconcile 120/123 runs; (5) define the "$0.09" metric or change the caption to match the column; (6) the URL with pinned versions.
