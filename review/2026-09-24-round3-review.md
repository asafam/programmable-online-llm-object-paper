# Round-3 review: "POLO: Live Natural Language Programming with LLM Objects" (FlowStateBench)

Snapshot: commit 6554c4a, 14:55. Seats: Methodology (R1), Domain + Perspective (R2), Devil's Advocate (DA). Reports in `review/round3/`. Read-only.

## Decision: MAJOR REVISION (all three seats)

**Fixed since round 2:** the five dangling sentences (B5); the per-correct-decisive cost metric is defined and reproduces (B6, partly); "34%" corrected to "about half"; the ablation text no longer contradicts itself; main text still on nine pages; every cross-reference resolves.

**The pattern all three seats name:** Tables 1, 2, the CI table, and the coverage table are byte-identical to round 2 and to round 1. Since round 2, four sentences describing how those tables were produced changed, with no number changing:

1. Table 1's vote setting: "accuracy with three votes, cost with one" became "all from one single-vote run." The run export in the repo (`recorder_votes_reported_as: 3`, 277k tokens, $0.0235) has exactly Table 1's event and pass counts but not its token or cost cells (237k, $0.023). [3/3]
2. Ablation run count: "once" became "three times" in both places; Table 2 and its CIs did not change. [3/3]
3. Ablation router: "GPT-5.4, differs from Table 1" became "GPT-5-nano," and the disclosure sentence was deleted. [R1, DA]
4. Limitations: "These tools are also given to the baselines" was added. Nothing in the paper supports it; the appendix describes the tools in POLO's executor prompt only, and the next sentence contradicts it. [3/3]

A reviewer who opens the export sees 1 is false and 4 is unsupported. Until the provenance text matches the numbers, no headline number can be traced to a run.

## Blocking

- **B1 (unchanged, 3/3).** "Released" four times, no URL, no versions, no seeds.
- **B2/N1 (3/3).** Table 1 provenance: state which run produced each column, or re-report all POLO columns from one run. Item 1 above.
- **B3/N2 (R1, DA).** Dead-event rule stated as symmetric, applied asymmetrically; coverage table 120 runs vs export 123 / 41 workflows; OpenClaw single scored on 7,779 events including 3,053 dead. Unchanged.
- **B4 (3/3).** Evaluated-workflow count appears nowhere; conclusion says "100 workflows" before the scores. Author decision; flagged as a reviewer would.
- **N3 (3/3).** The new Limitations sentence "These tools are also given to the baselines" must be deleted or documented.
- **N4 (R1, DA).** Ablation run count and router: state what actually produced Table 2; if repeated runs happened, the deltas and CIs should have changed; if the router was GPT-5.4, restore the disclosure.

## Major

- **M1.** Compiler-model rows in Table 2 still have no population, run count, CI, or setup text. [R1, DA]
- **M2.** Instruction-patch defect undisclosed; d3058c98 cited with no word on whether it includes the fix. [3/3]
- **M3.** Memora: "performs comparably" in abstract and conclusion vs "does not establish equivalence" in results; model unstated; published baselines absent. New: weekly cells changed (55.1±7.3, 47.4±8.1) but the paired CI [−19.6, +37.6] did not. [3/3]
- **M4.** Abstract "private", "discards everything else. No transcript is kept", intro "nothing else" vs streams, counting tools, Memora arms keeping dated entries. [R2, DA]
- **M5.** "more modular and easier to modify" asserted with no measurement; intro says "at least as well ... at lower cost" while results say "neither is clearly better." [3/3]
- **M6.** Lower-bound baseline rows unmarked in Table 1; "best of eight framework baselines." [3/3]
- **M7.** Drift caption asserts causes; two position tables disagree; transcript agent unnamed. [R1, DA, R2]
- **M8.** Figure 1 still shows the rule change inside state; full width. [R2, R1]
- **N-cost.** Caption 5× is a metric with no printed column while the printed $/success column shows 9×; "$0.02" is not recoverable from printed cells (needs the export's totals); "cheapest baseline" is OpenClaw by the table; "about 20×" is 17×. [3/3]

## Minor

"23×" is a list-price estimate, say so; grammar at results:47, :96, :137 and intro:12 "not messages history"; "fixed time allowed per event" without the value; Memora cost still one persona; Appendix A "Illustrative private state" and llm-object "strict private-state model illustrated in Appendix A"; ethics "non-programmers"; related-work additions (CoALA, Mem0/A-MEM/LangMem, MetaGPT or CAMEL, AppWorld or τ²-bench, BDI); uncited bib entries (sun2025scaling, subramanian2022information, burnett2004enduser, Vending-Bench); kwa2026metr year.

## Devil's Advocate CRITICAL adjudication

| DA item | Verdict |
|---|---|
| N1 provenance sentence contradicted by the export | Validated; R1 independently found the same (B2/N1). |
| C1 dead-event rule | Validated, unchanged from round 2. |
| C3 patch defect / revision label | Validated as traceability defect (M2). |
| C4 evaluated count | Validated (B4); author decision noted. |
| C2 "three times" reworded, nothing else moved | Validated (N4). |
| B1 URL | Validated. |

## Note

Two of the four provenance edits (single vote; baselines get the tools) reflect statements the authors made to the editor between rounds. The panel's finding is not that the statements are wrong in fact; it is that the artifact checked into the repo says otherwise, and the paper must agree with its own artifact or replace it. The shortest path: regenerate the export from the run that actually produced Table 1 (single vote) and print that run's token and cost cells; delete the baselines-tools sentence unless the baselines' configs show those tools.
