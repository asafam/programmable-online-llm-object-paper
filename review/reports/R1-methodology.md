# Reviewer 1 (Methodology) — POLO: Live Natural Language Programming with LLM Objects

Evidence tiers used below: (a) the paper's visible text and tables; (b) author notes in LaTeX comments ("source note"); (c) files checked into the repo but not in the paper, `artifacts/cost-vs-pass.json` and `artifacts/cost-vs-pass-decisive.json` ("repo artifact"). (b) and (c) are used only to check what (a) claims.

## Summary

The paper proposes a memory discipline (self-authored, folded state) and a benchmark, and reports a large accuracy gap over four agent frameworks. The core idea is worth publishing, but the empirical section is not in a reportable state. Numbers in the abstract, introduction, results text, appendix, and conclusion come from at least three different runs/populations and disagree with each other (e.g. 58.9 vs 61.2 overall; a before/after drop of 6.8 in the main text vs 21.2 in the appendix it points to; "498 cases" and an OpenClaw claim in the conclusion that appear nowhere else). Evaluation coverage is unmatched and unreported (the repo artifact shows CrewAI on 15 workflows and OpenClaw single on 27 with half its events never reaching the agent), the promised reference-agent floors and per-baseline CIs are missing, judging is a single Gemini vote with no validation and a selective exclusion of "panel-judged" runs, and POLO alone gets a stronger model plus counting tools on a counting benchmark. Ablations are one run on 10 workflows with a different router than the main run.

## Strengths

- The benchmark design is careful: two interleaved counts, decoys, rolling and calendar windows, counterfactual checks, and defective reference agents as an admission filter (`pages/5 - benchmark.tex:15-17`, `pages/appendix/benchmark.tex:48-58`). This is a real contribution if the floors are actually reported.
- Judge sees only API calls, not the agent's claims (`pages/appendix/benchmark.tex:119-128`). Good.
- Uncertainty is bootstrapped over workflows, not events (`pages/appendix/experiment.tex:42`), and the paired ablation CIs are printed (`pages/appendix/results.tex:213-232`).
- The error analysis has a fixed, hash-based sampling rule (`pages/appendix/results.tex:148`) and reports its own judge error honestly (`:197-198`).
- The limitations section names the model confound and the shared-state/counting-tool leak (`pages/11 - limitations.tex:7`).

## Issues

### CRITICAL (would block acceptance)

**C1. Headline numbers disagree across sections.** Every mismatch, with both values:
- `pages/1 - introduction.tex:28` says POLO 58.9% overall / 52.9% decisive; `pages/7 - results.tex:14,26` say 61.2 / 54.2.
- `pages/1 - introduction.tex:28` says best baseline 36.3 / 16.0; `pages/7 - results.tex:14,28` say 36.2 / 15.9.
- `pages/1 - introduction.tex:28` says transcript ablation −22.0 on decisive; `pages/7 - results.tex:87,142` say −22.9.
- `pages/1 - introduction.tex:28` says 62.3% before → 44.6% after modification; `pages/7 - results.tex:65` says 62.5 → 55.8 (drop 6.8, CI 1.0–12.7); `pages/appendix/results.tex:46-47,54` says 62.3 → 44.6 (drop 21.2, CI 13.3–29.0). The main text sends the reader to the appendix "for the intervals", and the appendix gives intervals for a different result. The git diff of `pages/7 - results.tex` shows the previous draft explained that 21.2 came from a pre-fix configuration; that sentence was removed, so the two now silently contradict.
- `pages/7 - results.tex:43` says removing compilation drops decisive accuracy "by 37 points"; Table 2 (`:88`) says −36.2.
- `pages/7 - results.tex:65` says decisive accuracy at positions 41–50 is 46.4%; the only table with that series (`pages/appendix/results.tex:306`) says 44.2. The "71% to 73%" for other events and the "two thirds of the time" replay result (`:65`) appear in no table or appendix.
- `pages/9 - conclusions.tex:3` says "a benchmark of 498 workflow and modification cases"; `pages/5 - benchmark.tex:22` says 100 workflows, and results use 40 (`pages/1 - introduction.tex:28`) — the repo artifact says 41. The conclusion also says POLO "matches OpenClaw's single-agent baseline on simple workflows ... while both OpenClaw configurations degrade" — no such analysis exists anywhere in the paper; Table 1 shows OpenClaw single at 19.6 vs POLO 61.2. The conclusion is from an older draft.
- `pages/appendix/results.tex:291` caption: transcript context "grows 2.4×"; the table under it (`:312`) gives 55k → 177k = 3.2×.
Fix: pick one run per claim, regenerate every number from that run, and delete stale prose (conclusion, intro before/after sentence, appendix polo-ci table or label it as the pre-fix population).

**C2. Evaluation coverage is unmatched and not reported.** `pages/7 - results.tex:14` and `pages/11 - limitations.tex:4` promise coverage in the appendix; the appendix delivers one sentence (`pages/appendix/results.tex:9`: "Systems are evaluated on different available workflow subsets"). No table of which workflows, how many runs, or how many events per system. The repo artifact gives: POLO 41 workflows/123 runs; LangGraph 40/120; Letta single 39/112, multi 39/104; CrewAI single 15/45, multi 15/43; OpenClaw single 27/53, multi 30/84. It also reports "dead" events where the agent never ran: LangGraph multi 41.7%, OpenClaw single 51.4%. Table 1 (`pages/7 - results.tex:26-35`) does not say whether dead events count as failures; the artifact's LangGraph-multi live pass rate is 31.8% vs 21.6 in Table 1, so they apparently do, meaning the multi-agent rows partly measure infrastructure failure, not memory. Fix: a coverage table (workflows, runs, scored events, no-call events) per system; report accuracy on the workflow intersection as the primary comparison; state the no-call rule in the Table 1 caption.

**C3. Selective exclusion of panel-judged runs.** `pages/appendix/results.tex:9` and `pages/appendix/experiment.tex:34`: the POLO row "includes only runs scored by one Gemini judge. Runs scored by a judge panel are excluded." The one panel-judged workflow named in the paper, `email-triage-ledger` (`:195`), passed 1 of 36 post-modification events across three runs. So the exclusion removes a workflow on which POLO failed badly. The paper never says how many workflows were panel-judged, why, or what they scored. Fix: report the panel-judged workflows' scores (Gemini member's vote, which the source note at `pages/7 - results.tex:118` says exists) and include them, or justify exclusion with a rule fixed before seeing results.

**C4. Reference-agent floors promised, never reported.** `pages/5 - benchmark.tex:17` ("also serve as reference floors in the results"), `:27` ("alongside the reference-agent floors"), `pages/appendix/benchmark.tex:58`. No floor appears in any table. Without them a reader cannot tell whether 36% (LangGraph) or 15.9% decisive is above chance for a fixed-answer agent. Fix: add a floor row per reference agent to Table 1.

**C5. Reproducibility artifacts absent despite "released" claims.** Abstract `pages/0 - abstract.tex:15` and contribution (2) `pages/1 - introduction.tex:32` say code, benchmark, generator are released. `pages/14 - reproducibility.tex:4-5` is a TODO for the URL, revisions, seeds, commands. `pages/appendix/experiment.tex:12` is a TODO for framework versions. Sampling settings (temperature, seeds) for agent and judge calls are never given; "code revision 085326a5" is cited with no repository. Fix: anonymous repo with pinned versions, configs per arm, judge prompt, and the raw per-event verdicts.

### MAJOR

**M1. Model and tool confound.** POLO's compiler is GPT-5.4; every baseline is nano-only (`pages/appendix/experiment.tex:15`). The repo artifact attributes 46.4% of POLO's spend to GPT-5.4. POLO's executor also has counting tools and `read_shared_state` (`:18`); the benchmark is about counting. The no-compiler ablation removes the plan and the strong model together (`pages/appendix/results.tex:209`), so it cannot separate them; the focused test (`:169-175`) is one run on one workflow (2/8 vs 5/8) and confounded by an API error. Fix: a POLO arm with a nano compiler on the full set, and either give baselines the same counting tools or run POLO without them.

**M2. Ablation design.** One run per arm, 10 workflows, 615 events (`pages/7 - results.tex:74`; source note `:103-107`). The reference is a separate full-POLO run with a GPT-5.4 router, unlike Table 1's nano router (`pages/appendix/results.tex:209`), and its absolute scores are never printed; the source note gives 49.8 overall / 43.3 decisive on these workflows, 11 points below Table 1, so the deltas are from a harder, differently configured base. The source note (`pages/7 - results.tex:110-111`) says no-compiler/ReAct/single-pass cost columns are whole-run over 40 workflows while accuracy is on the 10-workflow subset; the caption (`:77`) does not say so. CIs are wide: transcript overall [−23.4, −0.7], non-decisive [−17.6, +6.5]; verifier non-decisive [−34.5, +0.5]. Fix: print the reference arm's absolute numbers, match the router to Table 1, state populations per column, and run at least 3 seeds.

**M3. Single-object result contradicts the framing.** Table 2 (`pages/7 - results.tex:90`): single object +4.2 overall, +11.4 decisive, −105k tokens, −$0.029/event, with CI [−12.2, +21.2]. The paper's contribution is multi-object programs with a manually authored graph forced on every multi-agent baseline (`pages/6 - experiments.tex:7`), and every baseline does worse as multi than single (Table 1). The text avoids the point (`:151`, "topology remains in the table without a standalone claim"). Fix: either add a POLO single-object row to Table 1 or state that topology is not a demonstrated benefit and that the imposed graph may handicap the multi-agent baselines.

**M4. Two recorder configurations mixed in one row, and an internal contradiction.** Table 1 caption (`pages/7 - results.tex:17`): accuracy measured with three recorder votes, tokens/cost with one. `pages/appendix/results.tex:282-283` says the single call "is the reported configuration." Both cannot be true. Also the three-vote token figures disagree: the previous Table 1 (git diff) and the repo artifact say 277k/23.4k, the appendix (`:283-284`) says 297k/24.9k; the artifact prices the three-vote run at $0.0235/event, which the paper calls the one-vote price. Fix: report accuracy and cost from the same run.

**M5. Cost paragraph arithmetic (`pages/7 - results.tex:41-45`).**
- "24% of the cost comes from the compiler": the repo artifact gives GPT-5.4 = 46.4% of spend with a nano router, so that is compiler spend. Dropping recorder votes removes only nano calls, which raises the share. Cannot reproduce 24%.
- "less than every other baseline ($0.23–0.42)" on decisive events: the $0.09 and $0.02 figures are whole-run cost divided by decisive passes (176.08/1884, 9.97/554). The same arithmetic gives OpenClaw single ~$0.03 and LangGraph multi ~$0.03, both below POLO. The claim holds only if those two are dropped for dead events, which the paragraph does not say. The metric also charges non-decisive spend to decisive successes and is never defined.
- "CrewAI single spends 9.5× more than LangGraph": artifact gives 0.0149/0.0013 ≈ 11×; Table 1 values give 15×.
- "Half the cost is model reasoning output tokens": output tokens are ~52% of spend (artifact token counts at list prices); reasoning is 77–81% of output, so ~40%.
- "roughly 20×" is ~18×; fine.
Fix: define each cost metric, recompute from one run, and say which systems are excluded.

**M6. Judge validation.** One `Gemini 3.1 Pro` vote per event (`pages/appendix/experiment.tex:34`), no human agreement study. The error audit (`pages/appendix/results.tex:148-166`) inspects failures only, so false passes are never checked; 1/90 apparent judge error among failures is not a judge error rate. The rubric "permits a derived value when the call arguments contain the inputs needed to compute it" (`pages/appendix/benchmark.tex:130`) can pass an agent that never computed the count. Fix: human-label a random sample of passes and fails per system, report agreement, and report sensitivity to the derived-value rule.

**M7. Memora.** Model used for Memora runs is never stated (`pages/6 - experiments.tex:13`, `pages/7 - results.tex:154-185`, `pages/appendix/results.tex:235-263`). n = 3 run-level scores (`pages/7 - results.tex:160`); CI method for n=3 not stated; quarterly uses one memory with three answer repetitions, so its CI understates variance. "No evidence that hand-authored state is better" (`:181-182`) with a paired CI [−19.6, +37.6] is absence of evidence from an underpowered test, stated as a finding in the intro (`pages/1 - introduction.tex:30`). Baselines are the authors' own ReAct+search/plain transcript/no memory, not Memora's published memory systems; "reasoning task" only, persona count (10, source note `:264`) and questions per persona unstated. FAMA is never defined. Fix: name the model, define FAMA, state the CI method, add Memora's own baselines or explain why not, and soften the intro claim.

**M8. Position/decay analyses use undeclared populations.** Four different position series appear (`pages/appendix/results.tex:65-71`, `:89-95`, `:101` "27.1% on 218 events", `:306`), plus the main text's 60.5 → 46.4. The decay figure's "transcript agent" has n ≈ 3,350 decisive events (`:311`), the main-run scale, not the 615-event ablation transcript arm; the paper never says which system it is. `pages/7 - results.tex:65` says the decline is "before any modification", but the table's n drops from 668 to 240 between positions 31–40 and 41–50, which suggests events were removed after modification without saying so. Fix: one position analysis, one population, stated n per bucket and per system.

### MINOR

- `pages/5 - benchmark.tex:22`: 100 workflows built, 40 (or 41) evaluated; selection rule for the evaluated subset never given.
- Pass³ (`pages/7 - results.tex:24`) is undefined in the main text (defined only at `pages/appendix/experiment.tex:39`); Letta single has 112 runs over 39 workflows, so some workflows lack three runs — how are they handled?
- "Decisive" is defined loosely (`pages/6 - experiments.tex:7`); the operational rule (`is_gate_trigger OR is_gate_flip`) is only in a source note (`pages/7 - results.tex:101`) and the field table (`pages/appendix/benchmark.tex:32`). "Gate events" (`pages/appendix/results.tex:81`), "seats" (`pages/7 - results.tex:17`), "panel", "state-constraint types and gate density" (`pages/appendix/results.tex:209`) are undefined.
- Table 1 shows "0.000" for OpenClaw cost (`pages/7 - results.tex:34-35`); use more decimals.
- `pages/appendix/results.tex:279-284`: the minimal-vs-low reasoning experiment (−36.8 decisive, +64% cost) is one run on ten workflows and belongs with the ablations, with a CI.
- Compilation "1.5% of input tokens" (`pages/7 - results.tex:146`) is from a run with the GPT-5.4 router (`pages/appendix/results.tex:29`), not the main run; the artifact gives 1.4% for the main run — state which.
- `pages/appendix/results.tex:32,264` and `pages/appendix/experiment.tex:12`: TODO comments remain.
- Letta is cited as `packer2023memgpt` throughout; version and configuration are needed to tell what "Letta" means here.

## Questions for the authors

1. Which single run produces Table 1, and do the intro, appendix polo-ci table, and conclusion come from other runs? Please list runs and their code revisions.
2. How many workflows were panel-judged, why, and what did POLO score on them?
3. How are events where the agent never ran (41.7% for LangGraph multi, 51.4% for OpenClaw single per the repo artifact) counted in Table 1?
4. What accounting gives "24% of the cost from the compiler" when GPT-5.4 is 46.4% of spend?
5. In the ablation Table 2, which columns use the 10-workflow subset and which use all 40?
6. What model, temperature, and CI method were used for Memora, and what is FAMA?
7. Which system is the "transcript agent" in Figure `fig:results:decay-vs-ceiling`, and why does n fall to 240 at positions 41–50?
8. Do baselines have access to the same counting tools as POLO's executor?

## Recommendation: Major revision

The idea and benchmark are promising, but the paper as written cannot be checked. The disagreements are not typos: the before/after contradiction and the mixed recorder configurations show numbers pulled from different runs and populations, and the paper's own promised checks (coverage table, reference floors, per-baseline CIs, released code) are missing. Combined with unmatched coverage (some baselines on 15 workflows or with half their events dead), a selective exclusion that removes a badly failing workflow, a single unvalidated judge, and a model-plus-tool confound in POLO's favor, the size of the reported gap is not established. What would change my view: one consistent set of numbers from one run across all sections; a per-system coverage table with an intersection-set comparison; reference floors; a POLO nano-compiler arm on the full set; ablations with more than one run and the same router as Table 1; and the code URL.
