# Round-2 review: "POLO: Live Natural Language Programming with LLM Objects"

Date: 2026-09-24, 13:28 snapshot (commit 028eef3, working tree identical). Benchmark is now named FlowStateBench in the source. Three seats: Methodology (R1), Domain + Perspective (R2), Devil's Advocate (DA). Reports: `review/round2/`. Read-only; nothing in the paper was changed by the panel.

## Decision: MAJOR REVISION (all three seats)

**Round 1 fixes that landed and hold:** conclusion rewritten from the tables; intro numbers match Table 1; page limit met (main text ends on page 9); coverage table added; single-object result stated in the ablations; Section 3 admits the cached plan and the unenforced privacy rule; fold, decisive, Pass³, FAMA, stages defined; LangGraph/CrewAI citations fixed; agent-oriented-programming lineage added; the reference-agent wording is now consistent between 4.2 and the appendix (deterministic construction probes, with a probe table the DA calls the best addition). The transcript-vs-folded-state ablation still stands as the paper's core result.

**Why still major:** the same revision pass that fixed the visible problems deleted the appendix evidence behind the quiet ones and introduced new contradictions. Several items the round-1 fix log recorded as done are no longer in the paper. Two of those removals were author decisions made after the fix log was written (the evaluated-workflow count, and the dead-event sentence); the panel flags them as a reviewer would, and the call remains the authors'.

## Blocking (3/3 seats unless noted)

**B1. "Released" four times, no URL.** Abstract, intro contribution (2), benchmark section, conclusion, reproducibility statement. No framework versions, seeds, or sampling settings. The TODO that recorded the gap was deleted rather than filled. Fix: anonymous repository link with pinned versions, or change "released" to "will be released" and drop "released as software" from contribution (2).

**B2. Ablation run count contradicts itself.** Results 6.2 says "Each variant ran 3 times"; Appendix G.2 says "run each variant once"; Table 2's numbers are unchanged from round 1 and the CI method is the single-run one. The ablation subset size (8 to 10 workflows) is stated nowhere in visible text. Fix: revert to "once"; print the subset size, run count, and the full-POLO reference arm's absolute scores.

**B3. Dead-event rule stated as symmetric, applied asymmetrically.** [R1, DA] Appendix G.1 now says infrastructure errors and timeouts "are excluded from scoring for every system." The run export says dead events were kept as failures, and Table 1 reproduces only under that rule: OpenClaw single 958/7,779 = 12.3% (and 80/3,294 = 2.4% decisive) with its 3,053 dead events in the denominator, while POLO's 32 dead events were removed (7,522 → 7,490). Either the sentence or the table is wrong. A related table-cell error: the coverage table prints 120 runs for POLO next to 7,490 scored events and 3,480 decisive events, but those event counts are the export's figures for 123 runs over 41 workflows; 120 runs cannot produce them. Fix: state the actual rule; correct the run count or the event counts; re-score baselines on live events or count POLO's 32 as failures; add no-call and workflow columns to the coverage table.

**B4. Evaluated-workflow count is nowhere.** Intro says "the evaluated subset"; conclusion says "100 workflows" in the sentence before the scores; Limitations is silent; coverage table has no workflow column. Fix: one sentence with N of 100 and the selection rule (author decision; see B3 for the 120-vs-123 run count).

**B5. Claims pointing at deleted or absent evidence.**
- "Our error analysis shows this drift is associated with weak model performance" (6.1): no error analysis exists.
- "Section 6 shows that state writes are not fully repeatable" (3.1): Section 6 shows Pass³ only.
- "no baseline reaches its accuracy at any tested budget (Appendix G.1)": one budget per system was tested; G.1 has no cost figure.
- "55.8% after it" (intro): printed nowhere else; Table 1's post-mod is 49.2.
- "so its token share is small" (Limitations): the plan-reuse table was deleted; the same paper says the compiler is 34% of cost.
Fix: restore the evidence or delete the sentence, for each.

**B6. Cost numbers not derivable.** "34% of the cost" from the compiler (export: 46.4% for GPT-5.4, and a single recorder vote can only raise it); "$0.09 versus $0.02" undefined (it is total spend / correct decisive events; the appendix defines $/success differently); Table 1 caption says 5× while the printed $/success column gives 9×; three token/cost triplets for POLO (Table 1 237k/$0.023 one vote; appendix 297k/$0.027 three votes; export 277k/$0.0235 three votes). Fix: one run, one vote setting, one triplet; define the per-correct-decisive metric next to $/success, or change the caption to 9×; recompute the compiler share.

## Major

**M1. New compiler-model rows in Table 2 (GPT-5.4-mini −26.7, nano −50.0) with no population, run count, CI, or setup text.** [R1, DA] The round-1 nano-compiler test had an API-error confound; that caveat was deleted with it. Fix: add to the CI table, state subset and runs, address the confound.

**M2. The instruction-patch defect disappeared.** [DA, R2] Round 1 disclosed that 66 of 80 patches lost text and that the fix came after the run. Table 1's POLO cells are byte-identical to round 1 but the cited code revision changed (085326a5 → d3058c98). Fix: state which revision produced Table 1 and whether it includes the patch fix, next to the post-mod numbers.

**M3. Memora.** [3/3] Abstract and conclusion say "performs comparably"; results say the test cannot distinguish them (paired CI [−19.6, +37.6], n=3). Model for the Memora runs unstated; published Memora baselines absent (round 1 noted LangMem's quarterly 11.0 exceeds POLO's 8.2/10.0). Fix: "not distinguishable at n=3"; state the model; one published row or drop the external-benchmark framing.

**M4. Abstract still overclaims the state model.** [R2] "private" with no caveat; "dated entries only where a rule counts over a window ... nothing else" vs the schema prompt's "ONE stream per countable rule." Fix: "object-owned"; drop "only" and "nothing else."

**M5. Single-object paragraph asserts "more modular and easier to modify"** with no per-topology measurement. [R2, DA] Fix: drop the clause or report post-mod accuracy for the single-object variant.

**M6. Lower-bound baseline arms in the headline comparison.** [DA] Letta multi and CrewAI multi are admitted lower bounds in the appendix; OpenClaw single has 39% dead events. Conclusion says "best of eight framework baselines." Fix: mark the rows in Table 1.

**M7. Drift figure caption asserts causes the main text disclaims, names no system, and a second position table gives different rates.** [R1, DA] Fix: name the system, keep one table, descriptive caption.

**M8. Figure 1 shows the rule change inside state (`limit: 500 → 600`) while Section 3 says a modification changes the definition.** [R2] Figure is back to full width. Fix the figure or explain.

## Minor (see reports)

"23× more" in Limitations is a list-price estimate, say so; garbled sentences in the cost paragraph ("costs are fenced", "model RL trainings"), "state-dependant", lowercase sentence start; "cheapest baseline" is OpenClaw by the table, not LangGraph; "0.000" cost cells; "a fixed time allowed per event" without the value; Memora cost still one persona per duration; related-work gaps unchanged (MetaGPT/CAMEL/ChatDev, CoALA, Mem0/A-MEM, AppWorld/τ²-bench, BDI); uncited bib entries that would help (sun2025scaling, subramanian2022information, burnett2004enduser); title "LLM Objects" vs "LLM-objects"; ethics statement still says "non-programmers"; kwa2026metr year.

## Devil's Advocate CRITICAL adjudication

| DA item | Verdict |
|---|---|
| C1 asymmetric dead-event rule | Validated by the export arithmetic (R1 independently reached the same numbers). B3. |
| C2 "ran 3 times" | Validated; the appendix and the previous draft say once. B2. |
| C3 patch-defect disclosure removed, revision label changed | Validated as a traceability defect; whether Table 1 is pre- or post-fix is unknown to the panel. M2. |
| C4 evaluated count nowhere | Validated. B4. Author decision noted. |

## Note on the round-1 fix log

`review/2026-09-24-panel-review.md` ("Fixes applied") records three items that later edits removed: the pre-repair sentence in 6.1 and the labeled appendix table; "40 of 100" in Limitations; the $0.09 metric definition. Treat that log as of its timestamp, not as a description of the current paper. Do not reuse it in a response letter without checking each line against the PDF.
