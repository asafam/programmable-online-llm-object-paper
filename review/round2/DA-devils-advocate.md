# Devil's Advocate, round 2: POLO (frozen snapshot2 = commit 028eef3)

Scope note. Anchors are to scratchpad/snapshot2 (`S/`), byte-identical to the working tree and HEAD 028eef3 at 13:28; "fc87b7b" is the round-1 base commit. LaTeX comments treated as data. No file edited. Main text ends on page 9, so the page-limit problem is fixed.

## Strongest counter-argument

The revision fixed the loud problems (stale conclusion, intro numbers, page limit, a coverage table, a topology paragraph) and then quietly removed the evidence behind the quiet ones. Three fixes the panel's own log records as done are absent from the frozen paper: the sentence explaining the pre-repair 21.2-point modification drop, the "40 of 100 workflows" statement in Limitations, and the definition of the "$0.09 per correct decision" metric. In their place, the whole error analysis, the pre-fix before/after table, the compiler comparison, the plan-reuse profile, the judge-error and one-annotator disclosures, and every mention of the instruction-patch defect are gone. Table 1's POLO accuracy cells are unchanged since fc87b7b, but the code revision attached to that run changed from 085326a5 to d3058c98, so the reader can no longer tell whether the headline post-modification number was measured with the defect the previous draft admitted.

The revision also introduced new unsupported statements. The main text now says each ablation variant "ran 3 times"; the appendix and the previous draft say once. The appendix says infrastructure errors and timeouts "are excluded from scoring for every system," but the run export behind Table 1 says dead events were "kept as failures," and OpenClaw single's 2.4% decisive score reproduces exactly only with its 3,053 dead events in the denominator, while POLO's 32 dead events were removed. Two new compiler-model rows appear in Table 2 with no confidence interval, no population, and no text on how they were run. The number "40" appears nowhere in the paper; the conclusion says "100 workflows" and then gives the scores.

## Issue list

### CRITICAL

**C1. Dead-event exclusion is stated as symmetric but applied asymmetrically, and the baselines pay for it.** `S/pages/appendix/results.tex:9` says infrastructure errors and timeouts "are excluded from scoring for every system." The export's method note says "dead events (agent never ran) kept as failures at zero cost, as in the paper's systems table." The export reproduces Table 1: 80/3,294 = 2.43% matches the printed 2.4 for OpenClaw single with dead events retained (`events_live == events_scored` for every baseline arm). POLO's own dead events were removed (7,522 records, 32 excluded, 7,490 scored; export dead=0). OpenClaw single's overall rate on live events alone would be roughly 958/(7,779−3,053) = 20%, close to the 19.6 printed in the previous draft, not 12.3. Resolve: state the actual rule; add "no-call events" and "workflows" columns to the coverage table; report baselines on live events or POLO with its 32 kept as failures, consistently.

**C2. The ablation run count is now contradicted inside the paper, and the new claim has no source.** `S/pages/7 - results.tex:55` "Each variant ran 3 times" vs `S/pages/appendix/results.tex:64` "run each variant once" and `:128` "ten workflows, one run each"; fc87b7b said "runs once"; the fix log says "text only, no new experiments"; Table 2's numbers are unchanged. Resolve: revert to "once," print the subset size.

**C3. Same Table 1 result, new code revision, and every disclosure about the instruction-patch defect removed.** `S/pages/appendix/experiment.tex:10`, `llm-object.tex:4`, `benchmark.tex:149` all say d3058c98; Table 1's POLO cells are byte-identical to fc87b7b, which tied them to 085326a5 "before the fix that prevents instruction changes from deleting existing behavior" and reported 66/80 patches losing text. The snapshot never mentions a defect, a fix, or a pre-repair configuration; the restored sentence and labeled table the fix log records are absent. Resolve: state which revision produced Table 1 and whether it includes the patch fix; if the run predates the fix, say so next to the post-mod numbers.

**C4. The paper never says how many workflows were evaluated, and the framing leads the reader to assume the full benchmark.** `S/pages/1 - introduction.tex:25` "On the evaluated subset" (fc87b7b: "On 40 workflows"); `S/pages/9 - conclusions.tex:4-5` "100 workflows ... POLO scores 61.2%"; Limitations silent; coverage table has "Runs 120" and no workflow column; export says POLO 41 samples / 123 runs, baselines 40. The panel-judged exclusion sentence is gone, so the one named excluded workflow (a near-total POLO failure post-modification) is now invisibly in or out. Resolve: one sentence "N of 100 workflows were evaluated, selected by <rule>"; workflow column; reconcile 40/41 and 120/123; say what happened to the panel-judged runs.

### MAJOR

**M1. Two new compiler-model rows with no backing.** `S/pages/7 - results.tex:82-83,99`: no population, run count, or CI; the previous draft's nano-compiler test was confounded by an API error, and that caveat was deleted. Resolve: add to the CI table, state subset and run count, disclose or rule out the API-error confound.

**M2. Cost provenance for POLO is still three different numbers.** Table 1 237k/$0.023 (1 vote); appendix `:132-133` 297k/$0.027 (3 votes); export 277k/$0.0235 (3 votes). "Compiler accounts for 34% of the cost" (`:43`) vs export 46.4% for GPT-5.4 (all compiler in the nano-router run; a single vote can only raise the share). "$0.09 versus $0.02" derivable from the export (176.08/1,884; 9.97/554) but undefined in text, conflicts with the appendix's $/success definition, and gives 5x where the printed column gives ~9x. Resolve: one run, one vote setting, one triplet; define the metric; recompute the compiler share.

**M3. Text that still leans on deleted evidence.** `7 - results.tex:49` "Our error analysis shows..."; `:48` the 6.8 drop with no before/after table; `11 - limitations.tex:7` "token share is small" (plan-reuse table deleted; same paper says 34% of cost); `7 - results.tex:42` "at any tested budget (Appendix G.1)" with one budget per system and no cost figure included; `11 - limitations.tex:10` "judging can still be wrong" with the concrete case deleted; `0 - abstract.tex:15` "released" with the URL TODO deleted. Resolve: restore or delete.

**M4. Memora still overclaimed, underpowered, missing published baselines.** Abstract and conclusion "performs comparably" vs results "does not establish equivalence" (paired CI [−19.6, +37.6]); overlapping intervals vs ReAct at monthly/quarterly; model for the Memora runs unstated; one sentence says published systems not included. Resolve: "not distinguishable at n=3"; one published row or drop the external framing; state the model.

**M5. The drift figure/table contradicts the main text and names no system.** Caption asserts causes ("added history is inert", "as its recorded state drifts") the main text disclaims; the "Transcript agent" has Table-1-scale n and is never named; two position tables give different rates for the same positions (60.5/44.2 vs 62.0/45.0). Resolve: name the system, keep one table, descriptive caption.

**M6. The admission filter and the floors were deleted, not defended.** 4.2 now says "deterministic probes also replay each design"; `appendix/benchmark.tex:61` "does not require every probe to differ on every sample"; probe table shows retroactive 8/100, eligibility 0/2. No floor row in Table 1. Resolve: say in 4.2 that admission did not require every probe to fail; run floors as rows or stop calling them floors.

**M7. Multi-object pillar: paragraph exists, justification asserted.** `7 - results.tex:106` "more modular and easier to modify" with no per-topology post-mod measurement. Resolve: report post-mod/regression accuracy for the single-object variant, or drop the clause.

**M8. Lower-bound baseline arms are still in the headline comparison.** Two of eight arms admitted lower bounds; one has 39% dead events counted as failures; conclusion says "best of eight framework baselines." Resolve: mark or remove those rows.

### MINOR

- m1. 55.8 (intro) appears nowhere else. m2. "23x" unsourced estimate. m3. Garbled sentences at `7 - results.tex:43-44`; "state-dependant" `:49`; lowercase `:48`. m4. Caption "5x" depends on the undefined metric. m5. `3 - paradigm.tex:33` "Section 6 shows state writes are not fully repeatable": not in the paper. m6. No URL, versions, seeds; the TODOs recording the gaps were deleted. m7. Ablation subset uncounted; full-set numbers without CIs. m8. Memora cost still one persona per duration. m9. Table 2 reference row blank; ablation reference uses a different router and unstated revision, so every delta is relative to an unprinted score. m10. "fixed time allowed per event" without a value. m11. Benchmark renamed FlowStateBench; check artifacts and repository names match.

## Resolved-by-deletion audit

| Round-1 item | What was deleted | Still dependent on it |
|---|---|---|
| C1 Two runtimes for before/after; pre-fix disclosure | Pre-fix table, restored sentence, "before the fix" scope note, 66/80 patch-loss count, email-triage case | Yes: post-mod 49.2, the 6.8 drop, and intro's 62.5→55.8 rest on a run whose pre/post-fix status is unstated; revision label changed with numbers unchanged (C3). |
| C2 No coverage table; exclusions undisclosed | Panel-judged exclusion sentences; "different available subsets" | Partly fixed; new exclusion sentence false as applied (C1); no workflow/no-call columns; panel-judged exclusion invisible (C4). |
| C3 Memory discipline vs implementation | Nothing; reworded | Fixed by narrowing the claim. |
| C4 Compiler ablation = model ablation | Focused nano-vs-5.4 test and its API-error caveat | Yes: two new rows with no population/CI/confound note (M1); "at any tested budget" remains (M3). |
| C5 Stale conclusion | Rewritten | Fixed; inherits "100 workflows" next to 40-workflow scores (C4) and "comparably" (M4). |
| M1 Multi-object pillar | Nothing; paragraph added | Stated; "easier to modify" unsupported (M7). |
| M2 Reference-agent floors | Promise sentences | Gone; no floor rows (M6). |
| M3 Cost/accuracy configurations | Plan-reuse table, 1.5% share, "24%" | Yes: "token share is small" remains; 34% vs 46.4%; three triplets; "$0.09" undefined (M2). |
| M4 Transcript ablation | "runs once" → "ran 3 times" | Worse (C2). |
| M5 History independence | Nothing; restated | Fixed as text; pointer to missing evidence (m5). |
| M6 Live modification on a known-broken mechanism | All mentions of the defect | Yes: no post-fix run identified (C3). |
| M7 Memora | Retitled paragraph | Not fixed (M4). |
| M8 Subset selection | "On 40 workflows"; Limitations subset sentence | Worse: count nowhere (C4). |
| M9 Number drift | Intro regenerated | Mostly fixed; 55.8; two position tables; three triplets. |
| m1 "released" no URL | The TODO | Yes (m6). |
| m5 One-annotator audit | The audit | Caveat went with the evidence. |
| m9 Timeouts differ across runs | The comments | "fixed time" without a value (m10). |

## Observations

- The page limit is genuinely fixed.
- The revision improved wording in the right direction on the state model. The problem is that the same pass removed the appendix material that made the previous draft credible.
- The panel's fix log is now a liability: it records three disclosures as present that the frozen paper lacks. An AC comparing the response letter to the PDF would find them missing.
- The construction-probe table is the most useful addition: specific and honest; cite it from 4.2 as a limit.
- "So what?" after revision: the same as round 1, with less evidence in the paper. Round-1's alternative explanations all still apply unchanged.
