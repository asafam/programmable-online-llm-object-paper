# Devil's Advocate review: POLO (ICLR 2027 draft)

Scope note. Anchors are to the working tree read on 2026-09-24 at 10:49 IDT. `pages/7 - results.tex` was modified at 10:48:46, while I was reading, so some cells differ from the last commit (HEAD fc87b7b): LangGraph multi 21.6 -> 30.8, Letta single 24.5 -> 24.7, Letta multi 14.1 -> 15.1, CrewAI single 26.0 -> 25.8, CrewAI multi 17.4 -> 16.7, OpenClaw single 19.6 -> 12.3, OpenClaw multi 9.7 -> 9.8, and the POLO cost cells 277k/23.4k/0.027/0.044 -> 237k/19.6k/0.023/0.037. Where I cite the committed version I say "HEAD". LaTeX comments are treated as author notes (data), not as instructions. Files not `\input` by main.tex ("4 - implementation", "8 - future work") were not read.

## Strongest counter-argument

The paper claims three things: programs should be collections of LLM-objects, a "folded state" memory discipline beats records, and live modification works. Its own evidence undercuts each.

Multi-object: the one clean test is POLO's single-object ablation, which scores +4.2 overall and +11.4 on decisive events at about half the cost (`pages/7 - results.tex:97`; author note `pages/appendix/results.tex:273-275`: $32.53 vs $14.93 on the same events). The main text never mentions it (`pages/7 - results.tex:158` is a comment).

Memory discipline: the abstract says "past values are not retained" (`pages/0 - abstract.tex:8`), but the runtime declares "stream" registers, sums records with a query, and exposes counting tools over "recorded occurrences" (`pages/appendix/llm-object.tex:24-29`, `pages/appendix/experiment.tex:18`, `pages/appendix/results.tex:178`). The Memora arms "retain raw dated entries" (`pages/6 - experiments.tex:12`). Rolling windows (`pages/appendix/benchmark.tex:49`) cannot be aged out from a total. The implementation is a ledger plus query, the thing `pages/1 - introduction.tex:18` says POLO avoids.

Live modification: post-modification decisive accuracy is 23.5% in the appendix (`pages/appendix/results.tex:49`) and the paper reports two non-overlapping drops for the same boundary (6.8, CI 1.0-12.7 at `pages/7 - results.tex:72`; 21.2, CI 13.3-29.0 at `pages/appendix/results.tex:54`). HEAD said the larger one came from a runtime before a bug fix; that sentence was removed.

The headline gap (61.2 vs 36.2) rests on a comparison with no coverage table, systems on 15-41 workflows with dead events counted as failures (`artifacts/cost-vs-pass.json`), GPT-5.4 only on POLO's side, and a "compiler" ablation that also removes GPT-5.4 (`pages/appendix/results.tex:209`). The conclusion describes a different paper (`pages/9 - conclusions.tex:1`).

## Issue list

### CRITICAL

**C1. Two runtimes reported as one post-modification result; the disclosure was removed.**
- Dimension: internal consistency / honesty of reporting.
- Anchors: `pages/7 - results.tex:72`; `pages/appendix/results.tex:46-54`; `pages/1 - introduction.tex:28`; `pages/appendix/results.tex:145,195`; HEAD fc87b7b `pages/7 - results.tex:44`.
- Evidence: Main text: 62.5 -> 55.8, decisive 56.8 -> 37.0, drop 6.8 (CI 1.0-12.7). Appendix: 62.3 -> 44.6, decisive 56.0 -> 23.5, drop 21.2 (CI 13.3-29.0), described only as "a different scored subset" (`pages/appendix/results.tex:35`). The intro quotes the appendix numbers. The CIs do not overlap. HEAD stated the 21.2 drop was from "an earlier configuration... before a defect that let a modification overwrite an object's instructions was repaired; the repair accounts for most of the difference." The working tree deleted that sentence, but the appendix still says the error analysis covers "the runtime before the fix" for "the single-Gemini-judge runs used in the main comparison" (`:145`) and "The fix was introduced after this run" (`:195`). So either the main table is pre-fix (and 6.8 comes from elsewhere) or the appendix is mislabeled.
- Why it matters: the reader cannot tell which runtime produced which number, and the intro cites the worse one as if it were the main result.
- Resolve: one runtime, one population, labeled in every place; drop or clearly label the pre-fix numbers.

**C2. The headline comparison has no coverage table, and the missing facts are material.**
- Dimension: fairness of comparison.
- Anchors: `pages/7 - results.tex:14`; `pages/11 - limitations.tex:4`; `pages/appendix/results.tex:9`; `pages/7 - results.tex:39-45` (author note); `artifacts/cost-vs-pass.json`.
- Evidence: Three places promise coverage in the appendix; the appendix gives one sentence: "Systems are evaluated on different available workflow subsets." The JSON behind Figure 2 matches the HEAD (committed) baseline rows exactly (e.g. langgraph_multi 0.216, openclaw_single 0.196). It shows POLO on 41 workflows/123 runs (paper says 40), LangGraph single 40, Letta single 39/112 runs, CrewAI single and multi on 15 workflows, OpenClaw single 27 workflows/53 runs with 51.4% "dead" events, OpenClaw multi 30. Its `method` field: "dead events (agent never ran) kept as failures at zero cost, as in the paper's systems table." The rows refreshed at 10:48 have no coverage record on disk at all; the author note beside them says LangGraph multi and OpenClaw single are re-runs, OpenClaw multi "covers 36 workflows," and Letta multi and CrewAI multi "are lower bounds (private state blocks / only one agent ran)." Figure 2's new caption "Same events, costs and exclusions as Table 1" (`pages/7 - results.tex:64`) cannot be true of the JSON on disk. None of this is in the paper text. Meanwhile POLO's ablation arms have "infra-error events excluded" (`pages/7 - results.tex:108`), and POLO's main row has `events_dead=0`.
- Why it matters: "outperforming the evaluated agent baselines" (`pages/0 - abstract.tex:13`) is compared against arms the authors know were partly broken, on different workflow sets, with infrastructure failures possibly handled differently per system.
- Resolve: per-system table of workflows, runs, scored events, dead/timeout events and how they were scored; mark known-broken arms or remove them; state the same dead-event rule for POLO.

**C3. The memory-discipline claim is contradicted by the implementation and by the benchmark's own design.**
- Dimension: core claim vs evidence.
- Anchors: `pages/0 - abstract.tex:8`; `pages/1 - introduction.tex:18`; `pages/3 - paradigm.tex:51`; `pages/appendix/llm-object.tex:24-29`; `pages/appendix/experiment.tex:18`; `pages/appendix/results.tex:178`; `pages/6 - experiments.tex:12`; `pages/7 - results.tex:164`; `pages/appendix/benchmark.tex:49`.
- Evidence: Claim: "past values are not retained," "the state holds the new total, not a record to be recounted later." Implementation: schema prompt declares registers of kind "stream|flag|counter" with "ONE stream per countable rule"; executor has "counting tools for recorded occurrences" and "window sums can be computed by tools"; the error analysis shows "a sum query reads pool:all ... although the first record remains in memory." Memora arms "retain raw dated entries for later querying" and "compute totals when answering questions." The benchmark requires every workflow to have a rolling window that must be "aged out," which a folded total cannot do.
- Why it matters: the paper's stated novelty (folded values vs records) is not what was evaluated. What was evaluated is a structured record store with counting tools.
- Resolve: describe the state model as implemented (records + counters + tools), and re-word abstract/intro/paradigm to match, or run a true folded-only variant.

**C4. The compiler ablation is a model ablation, and the "at any price" claim was never tested.**
- Dimension: confound.
- Anchors: `pages/7 - results.tex:50-51`; `pages/appendix/results.tex:209`; `pages/appendix/results.tex:169-175`; `pages/appendix/experiment.tex:15`; `pages/2 - related work.tex:14`.
- Evidence: "Removing the compiler removes its GPT-5.4 calls as well as the executable plan." The direct nano-vs-5.4 compiler test is 2/8 vs 5/8 on one workflow, one run, and confounded by a nano API error. No baseline ever ran GPT-5.4, so "no baseline reaches POLO's accuracy at any price" is untested. POLO emits 19.6k output tokens/event vs 0.02k-12k for baselines (Table 1), while the related-work section cites Tran 2026 that single agents match teams "under equal budgets."
- Why it matters: the 37-point "compilation" effect and the cost story may both be "GPT-5.4 plus 20x more reasoning tokens."
- Resolve: run the best baseline with GPT-5.4 (or with a GPT-5.4 planning step) and equal output-token budget; report nano-only POLO.

**C5. The conclusion reports results that are not in the paper.**
- Dimension: internal consistency.
- Anchor: `pages/9 - conclusions.tex:1`.
- Evidence: "a benchmark of 498 workflow and modification cases," "matches OpenClaw's single-agent baseline on simple workflows and maintains its pass rate as complexity grows, while both OpenClaw configurations degrade." Table 1 has POLO at 61.2 vs OpenClaw single 12.3; the benchmark has 100 workflows / 40 evaluated. It also calls POLO "a runtime for programming multi-agent systems," not a paradigm.
- Why it matters: a stale conclusion signals results were swapped without a full pass; a reviewer will distrust every other number.
- Resolve: rewrite the conclusion from the current results.

### MAJOR

**M1. The multi-object pillar has no supporting evidence and some against it.**
- Dimension: core claim.
- Anchors: `pages/1 - introduction.tex:6,31`; `pages/7 - results.tex:97,158`; `pages/appendix/results.tex:226,273-275`.
- Evidence: Single object: +4.2 overall, +11.4 decisive, -0.029 $/event; author note gives $14.93 vs $32.53 total. CI is wide (-12.2 to +21.2). Main text has no sentence on it; `:158` is a comment "topology remains in the table without a standalone claim."
- Why it matters: the title, contribution (1), and the whole Appendix A example are about programs as sets of objects. The evidence says one object is at least as good at half the price.
- Resolve: state the result plainly in the text; either give a non-accuracy reason for multiple objects (modularity, change locality) with evidence, or drop the accuracy framing.

**M2. Reference-agent floors promised, never reported.**
- Dimension: reporting completeness.
- Anchors: `pages/5 - benchmark.tex:17,27`; `pages/appendix/benchmark.tex:58`.
- Evidence: "These agents also serve as reference floors in the results"; "We report ... alongside the reference-agent floors." No floor appears in any table.
- Why it matters: without floors, a reader cannot tell whether 15.9% decisive (LangGraph) is above "always escalate."
- Resolve: add the floors to Table 1 or remove the promise.

**M3. Cost and accuracy in Table 1 come from different configurations, and the cost cell has moved three times.**
- Dimension: cost/accuracy mismatch.
- Anchors: `pages/7 - results.tex:17,26`; `pages/appendix/results.tex:282-284`; `pages/7 - results.tex:131-132` (author note); `artifacts/cost-vs-pass.json`; HEAD `pages/7 - results.tex:26`.
- Evidence: Caption: accuracy measured with 3 recorder votes, tokens/cost with 1. Appendix: the single call "is the reported configuration." JSON for the 61.2% run: 277k/23.4k tokens, $0.0235/event, `recorder_votes_reported_as: 3`. HEAD table: 277k/$0.027. Working tree: 237k/$0.023. Author note: the 40-workflow reference run's cost "(268k, 0.056, 0.093) is not printed."
- Why it matters: "roughly 20x" and "$0.037/success" are not the cost of the run that scored 61.2%.
- Resolve: report cost and accuracy from the same run; state the run.

**M4. The transcript ablation does not isolate "folded state."**
- Dimension: ablation validity.
- Anchors: `pages/7 - results.tex:94,149`; `pages/appendix/results.tex:223`; `pages/7 - results.tex:104-113` (author note).
- Evidence: one run, 10 workflows, 615 events, decisive CI 1.7-42.8 (lower bound near zero), 5.4 router (main row uses nano). The reference POLO on these events scores 43.3 decisive, not 54.2. Unstated whether the transcript arm keeps the compiler, verifier and counting tools.
- Why it matters: the intro's "22.0 points" (`pages/1 - introduction.tex:28`, itself a different number from 22.9) is the paper's only direct memory evidence.
- Resolve: specify what the transcript arm keeps; run 3 seeds; report absolute scores.

**M5. History independence is claimed but the runtime and data show the opposite.**
- Dimension: claim vs implementation.
- Anchors: `pages/3 - paradigm.tex:24,33`; `pages/3 - paradigm.tex:51`; `pages/appendix/llm-object.tex:21`; `pages/appendix/handling.tex:38`; `pages/appendix/results.tex:173,289-292,306`; `pages/7 - results.tex:72`.
- Evidence: Eq. 2 lists three inputs (D, sigma, m), but the compiler receives "an example incoming message," the plan is cached across events, and a bad plan compiled early "reuses this plan" so S003-S008 fail. `read_shared_state` lets objects read others' state (`pages/appendix/experiment.tex:18`). The recorder "reproduces its own choice of counter and key about two thirds of the time" (no table, no n). Decisive accuracy falls 60.5 -> 34.9 across the session "as its recorded state drifts."
- Why it matters: the property sold in the intro (`pages/1 - introduction.tex:26`) holds only in the trivial sense; in practice state is nondeterministic and drifts, which is the failure mode the paradigm was supposed to remove.
- Resolve: add the cached plan to the contract; report the two-thirds figure with n; enforce private state or drop the claim.

**M6. Live modification is evaluated on a known-broken update mechanism.**
- Dimension: evaluation validity.
- Anchors: `pages/appendix/results.tex:195,145`; `pages/appendix/results.tex:49`; `pages/7 - results.tex:26` (Post-mod 49.2 vs Base 62.5).
- Evidence: 66 of 80 instruction patches preserve less than 90% of the original text; email-triage-ledger passes 1 of 36 post-mod/regression events and sits in the excluded panel-judged subset; "The fix was introduced after this run."
- Why it matters: modification is the third pillar (`pages/3 - paradigm.tex:5`); post-fix numbers are not reported anywhere labeled as such.
- Resolve: rerun the modification stage with the fix and report it as the main number.

**M7. Memora: the framing is absence of evidence, and the baselines are in-house.**
- Dimension: statistical framing / baseline strength.
- Anchors: `pages/7 - results.tex:167,176-182,189,192`; `pages/6 - experiments.tex:12`; `pages/1 - introduction.tex:30`.
- Evidence: n = 3 run-level scores; hand 56.1 +/- 13.3 vs self 47.1 +/- 15.3 weekly (9 points lower); paired CI [-19.6, +37.6]; quarterly uses one memory build; ReAct+search weekly CI +/- 0.9 is oddly tight next to +/- 6-15 elsewhere. Baselines are ReAct+search, plain transcript, no memory; no numbers from the Memora paper's own systems. The paper admits the baseline comparison "does not isolate the memory discipline."
- Why it matters: "No evidence that hand-authored state is better" reads as a positive finding; with these CIs it is a non-result. "Both achieve higher mean scores than the single-agent baselines" is architecture, not memory.
- Resolve: more seeds, paired by persona, plus at least one published Memora baseline.

**M8. Subset selection is unstated.**
- Dimension: selection.
- Anchors: `pages/5 - benchmark.tex:22`; `pages/1 - introduction.tex:28`; `pages/appendix/results.tex:9`; `pages/appendix/results.tex:195`.
- Evidence: 100 workflows built, 40 evaluated (41 in the JSON), no rule for which; POLO's row excludes "panel-judged" runs, and the one named excluded workflow is a near-total POLO failure.
- Why it matters: exclusion by scoring method, with the only example being a bad one, can inflate POLO.
- Resolve: list the 40, the exclusion rule, and POLO's score on the excluded runs.

**M9. Number drift across sections.**
- Dimension: consistency.
- Anchors: `pages/1 - introduction.tex:28` (58.9 / 52.9 / 36.3 / 16.0 / -22.0 / 62.3->44.6); `pages/7 - results.tex:14,26,72,94` (61.2 / 54.2 / 36.2 / 15.9 / -22.9 / 62.5->55.8); `pages/7 - results.tex:126` (author note: 40x3 run 59.2 / 52.8); `pages/7 - results.tex:72` vs `pages/appendix/results.tex:306` (46.4 vs 44.2 at positions 41-50); `pages/appendix/results.tex:65-73,89-95,306` (three different position curves).
- Why it matters: the drift maps onto at least three POLO runs (40x3 with 5.4 router; nano-router campaign; 10-workflow ablation reference) and two runtimes, presented as one system.
- Resolve: one run for the headline, cited identically everywhere.

### MINOR

(Compressed: each line gives anchor, evidence, and the fix; the dimension is reporting accuracy unless noted.)

- **m1.** (reproducibility) `pages/0 - abstract.tex:15` "Code, benchmark, and generator are released" vs `pages/14 - reproducibility.tex:4-5` TODO with no URL; `pages/appendix/experiment.tex:12` TODO for framework versions. Resolve: add the URL and version pins or soften "released."
- **m2.** `pages/7 - results.tex:52` "$0.09 per correct decision": the JSON gives $0.043; the paper charges the whole run's cost to decisive events only. Consistent across systems, but the metric is undefined in the text. Resolve: define it.
- **m3.** `pages/11 - limitations.tex:7` says POLO uses a stronger model "for compilation and routing," but the main row uses a nano router (`pages/appendix/experiment.tex:15`, note `pages/7 - results.tex:109`); the 1.5% compilation share (`pages/7 - results.tex:153`) is from the 5.4-router profile (`pages/appendix/results.tex:29`). Resolve: state the router per experiment.
- **m4.** `pages/appendix/results.tex:289-292` figure caption makes causal claims ("added history is inert," "as its recorded state drifts") that `:57`, `:76`, `:101` disclaim; the caption never says the "transcript agent" is LangGraph single (the PNG legend does). Resolve: name the system and drop the causal wording.
- **m5.** Error audit: 90 events, one annotator, "no independent second annotation" (`pages/appendix/results.tex:148`); the six-cause taxonomy in `pages/7 - results.tex:75` is never counted (Table 6 counts symptoms). Resolve: second annotator; count causes.
- **m6.** Table 2 cost deltas for no-compiler/ReAct/single-pass are whole-run (40 workflows) against a 10-workflow reference (author note `pages/7 - results.tex:117-119`), while the caption says "matched events." Resolve: mark those cost cells as whole-run or drop them.
- **m7.** `pages/appendix/results.tex:264-265` TODO: Memora cost table is one persona per duration. Resolve: average over personas.
- **m8.** Benchmark events rendered by GPT-5.4 (`pages/5 - benchmark.tex:22`), the same model as POLO's compiler; judge is Gemini and accepts "a derived value when the call arguments contain the inputs" (`pages/appendix/benchmark.tex:130`). Resolve: report judge agreement with a human sample.
- **m9.** Different per-event timeouts across runs (600 vs 1200; notes `pages/7 - results.tex:107,124`) with `pages/5 - benchmark.tex:27` saying "a fixed time allowed per event." Resolve: state the timeout per run and how timeouts were scored.

## Ignored alternative explanations

1. Model quality, not paradigm: GPT-5.4 touches every POLO plan; no baseline sees it.
2. Compute, not memory: POLO spends ~20x the output tokens; the baselines run nano at low effort with under 1k output tokens/event.
3. Tools, not discipline: POLO has counting tools on a counting benchmark; the baselines have only the workflow's mock tools.
4. Graph fit: the manually authored graph (one object per count) mirrors POLO's register model; multi-agent baselines may lose because the decomposition was designed for POLO.
5. Infrastructure, not memory strategy: 41.7% and 51.4% dead events in two baseline arms; CrewAI on 15 workflows.
6. Benchmark authorship: the authors wrote the specs, the graphs, and the runtime; admission requires all defective reference agents to fail, which selects for the exact counting patterns POLO's registers encode.

## Missing stakeholder perspectives

- Non-developer users (the stated audience, `pages/1 - introduction.tex:20`): no user study, no measure of how often self-authored schemas are wrong in ways a user could not diagnose.
- Operators paying the bill: $0.023-0.056 per event and 237-297k input tokens per event, with accuracy decaying 5 points per 10 events; no analysis of what happens at event 200.
- Framework maintainers (LangGraph, Letta, CrewAI, OpenClaw): evaluated with nano only, partly broken arms, no version pins.
- Safety/accountability: the ethics section names the risk of unauthenticated administrative messages but the evaluation shows the update mechanism itself deleted rules 66/80 times.

## Observations (non-defects)

- The results file was being edited during review; the review should be rerun on a frozen version.
- The paper is unusually candid in the appendix (limits of the compiler test, judge error, lower-bound arms in notes). The problem is that the candor stays in the appendix and comments while the abstract, intro and conclusion make the strong claims.
- "So what?" if every claim held: a structured key-value store with counting tools and a strong planning model beats transcript memory on a counting benchmark the authors built, at 20x the cost, and one object does it as well as five. Related work already cites state-tracking agents and SKILL.state (`pages/2 - related work.tex:7`). The remaining novelty is schema self-authoring, which Memora leaves unresolved.
