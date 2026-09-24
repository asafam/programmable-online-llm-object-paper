# Reviewer 2 (domain + SE/PL), round 3 verification

Snapshot: scratchpad/snapshot3 (commit 6554c4a, 14:55). Nothing edited. LaTeX comments not used as evidence.

## Round-2 items status

| Item | Status | Evidence |
|---|---|---|
| B1 "Released", no URL | NOT FIXED | Four claims, zero links: `pages/0 - abstract.tex:15`; `pages/1 - introduction.tex:31`; `pages/5 - benchmark.tex:8`; `pages/9 - conclusions.tex:4`. `pages/14 - reproducibility.tex:3` has no URL. No versions or seeds. |
| B4 Evaluated-workflow count | NOT FIXED | `pages/1 - introduction.tex:27` "On the evaluated subset"; `pages/9 - conclusions.tex:4-5` "100 workflows ... POLO scores 61.2%"; Limitations silent. Only trace: 120 runs in the coverage table. |
| B5a "error analysis shows" | RESOLVED-BY-DELETION | `pages/7 - results.tex:48` now a descriptive drift sentence. |
| B5b "Section 6 shows writes not repeatable" | FIXED | `pages/3 - paradigm.tex:33` re-pointed to Pass^3. |
| B5c "at any tested budget" | FIXED (but now empty) | `pages/7 - results.tex:42` "no baseline reaches its accuracy at the budget it was run with" says nothing (one budget each). |
| B5d "55.8% after it" | FIXED | intro:27 "6.8 points lower", matches results:47. |
| B5e "token share is small" | FIXED | Clause gone. Residual: `pages/6 - experiments.tex:4` "intended to keep compilation's share of input tokens small" vs results:43 "about half of the cost". |
| B6 Cost numbers | FIXED | Metric defined at results:42 and `appendix/experiment.tex:46`. From printed figures: POLO 0.023 × 7,490 / (0.542 × 3,480) = $0.091; LangGraph 0.004 × (0.362 × 7,525) / (0.159 × 3,492) = $0.020. "$0.09 vs $0.02" and "5×" now derivable. "About half" matches the export's 46%. Single-vote statement (`appendix/results.tex:33`) agrees with `:131-133`. |
| M2 Patch-defect disclosure | NOT FIXED | No mention of the defect, the fix, or whether revision d3058c98 includes it. |
| M3 Memora | NOT FIXED | "performs comparably" abstract:13, conclusion:6 vs results:133-134 "does not establish equivalence" (CI [−19.6, +37.6]). Memora model unstated. Published systems "not included", none named. |
| M4 Abstract overclaims state model | PARTLY | "only where a rule counts over a window" gone from abstract. Remaining: abstract:6 "private"; :8 "discards everything else. No transcript is kept. Handling depends only on..."; intro:19 "private"; :20 "and nothing else". |
| M5 "more modular and easier to modify" | NOT FIXED | results:103 verbatim; no per-topology measurement. |
| M6 Lower-bound rows unmarked | NOT FIXED | Table 1 has no marker; appendix:33 still says lower bounds; conclusion "best of eight". |
| M7 Drift caption / two position tables | NOT FIXED | `appendix/results.tex:138-141` causal caption; :39 disclaims; 62.0 at :50 vs 60.5 at :155 for positions 1–10. |
| M8 Figure 1 | NOT FIXED | Panel 3 still `"limit": 500 → 600` inside state; five "private state" badges; `Payments.paid` mirrors Maya's total; width 1.0. |

Coherence-relevant: B2 now reads "three times" in both results:54 and appendix:64 (appendix edited to match main text; Table 2 unchanged). B3: appendix:9 still "excluded from scoring for every system" with the same coverage table (120 / 7,490 / 3,480).

## Remaining / new issues

### CRITICAL

**C1 (new). Limitations now makes a false fairness claim.** `pages/11 - limitations.tex:8`: "POLO's runtime also gives objects counting tools and a tool that reads another object's state ... These tools are also given to the baselines. We do not measure how much each of these contributes to the gap." Nothing supports "also given to the baselines"; the appendix says the opposite (`appendix/experiment.tex:19`, `llm-object.tex:95`, `6 - experiments.tex:4` "The evaluated runtime also exposes"). It contradicts its own next sentence, and single-agent baselines have no "other object" to read. Fix: "The baselines do not receive these tools. We do not measure how much each contributes to the gap."

**C2. B1 unchanged.** Four "released" claims, no artifact. Fix: anonymous link, or "will be released" ×4 and drop "released as software" from contribution (2).

### MAJOR

- **MJ1. B4 unchanged.** Print the evaluated count once in 4.3 or 5 and in Limitations; workflow column in the coverage table.
- **MJ2. M5 unchanged.** Delete the modularity clause at results:103; appendix:64 still "a subset" with no size.
- **MJ3. M3 unchanged.** Abstract/conclusion → "not distinguishable at n=3"; add the model; name a published Memora system. New hang: `appendix/results.tex:96` "its memory-building cost makes it more expensive overall than the plain transcript" — no number anywhere.
- **MJ4. M2 unchanged.** Two sentences on the patch defect and whether d3058c98 includes the fix.
- **MJ5. M8 unchanged.** Figure 1 contradicts `3 - paradigm.tex:26`. Bottom-left panel shows initial schema `"Maya/conf1": 0, "limit": 500`, i.e. the object copies the rule threshold into a field. Fix: one caption clause, or drop `limit` from the JSON; rename "private state" badges; 0.7–0.8 linewidth.
- **MJ6. Abstract/intro state-model overclaims.** abstract:6 and intro:19 "object-owned"; abstract:8 "(plus a cached plan, Section 3)"; intro:20 drop "and nothing else".

### MINOR

- MN1 results:41 "about 20× more than the cheapest baseline (LangGraph, $0.001)": 0.023/0.001 = 23×, and the cheapest row is OpenClaw. Say "the best baseline".
- MN2 results:42 budget clause is content-free; delete.
- MN3 results:43 "output tokens are more than half the cost" has no printed source.
- MN4 limitations:4 "23× more" unsourced.
- MN5 Grammar: results:47 lowercase start; :96 "also have net negative effects"; :137 "state LLM-objects paradigm  have".
- MN6 Terms: Table 1 "Agents" column, Eq. 2 `Agent_theta`; title hyphenation; "gate-event" never tied to "decisive".
- MN7 ethics:3 "non-programmers"; `burnett2004enduser` uncited.
- MN8 Example drift intro vs Appendix A.
- MN9 Bib `kwa2026metr` year.

## Coherence, state model, objects, Memora, Figure 1, related work, writing

The arc holds and every cross-reference resolves; main text ends on page 9. A reviewer would quote: "performs comparably" vs "does not establish equivalence"; "more modular and easier to modify" with no measurement; Limitations "These tools are also given to the baselines" (C1); the hollow budget clause; no URL behind four "released"; no count behind "the evaluated subset".

State-model overclaims remain only in abstract and intro ("private", "depends only on", "discards everything else", "nothing else"); Section 3 is now honest. Appendix A still says "Illustrative private state" and `llm-object.tex:95` "the strict private-state model illustrated in Appendix A".

Objects framing still inconsistent with the single-object result at title/abstract/contribution/conclusion level; intro:27 states the result plainly.

Memora: unchanged from round 2 on all three counts.

Related work: none of the round-2 list added. Five one-sentence insertions: CoALA; Mem0/A-MEM/LangMem; MetaGPT or CAMEL; AppWorld or τ²-bench; BDI/AgentSpeak. Free wins in bib, uncited: sun2025scaling, subramanian2022information, burnett2004enduser, Backlund2025VendingBenchABA.

Writing: 6.1 cost paragraph now readable and reconciles; leftovers MN1–MN3. Limitations plainer but contains C1. Conclusion fine except "performs comparably" and "best of eight framework baselines".

## Recommendation

**Still major revision; not submission-ready.** Since round 2: pointer problems closed (B5, all five), cost arithmetic fixed (B6), single-vote statement consistent. Not moved: B1, B4, M2, M3, M5, M8; and the Limitations rewrite added a false fairness sentence (C1). All text edits. One-day pass: (1) fix the tools sentence; (2) URL or "will be released" ×4; (3) evaluated count in 4.3 and Limitations; (4) delete the modularity clause; (5) "not distinguishable at n=3" + Memora model; (6) patch-defect sentences; (7) "object-owned", drop "only ... nothing else"; (8) Figure 1 caption clause or remove `limit`, width 0.75.
