# Reviewer 2, round 2 (LLM agents / memory / multi-agent, plus the SE/PL angle)

Snapshot read: `.../scratchpad/snapshot2/` (main.tex, the pages main.tex inputs, pages/appendix/*, custom.bib, main.pdf via main.txt and rendered pages 2, 7, 9). Repo untouched. Paths below are relative to that snapshot.

Two notes before the tables.

- The brief says `\benchmarkName` = LiveWorkflowBench. In the snapshot it is **FlowStateBench** (`main.tex:81`), and the PDF prints FlowStateBench everywhere. "LiveWorkflowBench" does not appear in any .tex or in main.txt. I use the paper's name below; the brief is stale on this point.
- The roadmap's "Fixes applied" list (`review/2026-09-24-panel-review.md:115-131`) claims a few things the snapshot no longer contains: "Limitations says 40 of 100 workflows" (it does not), "the $0.09 per correct decision metric is now defined" (it is not), "the appendix before/after table is labeled pre-repair" (that appendix is gone). Later edits removed them. I graded the snapshot, not the roadmap.

## Round-1 items status

Legend: FIXED / PARTLY / NOT FIXED / RES-BY-DEL (resolved by deleting the material rather than fixing it).

### R2 (domain) round-1 items

| Item | Status | Evidence in snapshot |
|---|---|---|
| C1 Conclusion describes another paper | FIXED | `pages/9 - conclusions.tex:3-7` rebuilt from Table 1: 61.2/54.2 vs 36.2/15.9, -22.9, 5x, Memora. No "498 cases", no "runtime", no OpenClaw parity. (Wording issue remains, see New issues N10.) |
| C2 Memory discipline vs runtime | PARTLY | Removed: "past values are not retained". Added: abstract:8 "keeps dated entries only where a rule counts over a window"; `3 - paradigm.tex:30` "does not enforce this privacy rule, and it provides counting tools"; `6 - experiments.tex:4` names the read-only cross-object tool; `1 - introduction.tex:29` contribution (2) now "object-owned state". Still wrong: abstract:6 says "private" with no caveat; intro:18 "the dated entries that window needs and nothing else" vs the schema prompt's "ONE stream per countable rule" with `count_mode: arrivals` (`appendix/llm-object.tex:28-29`), i.e. streams for every countable rule, not only windowed ones; intro:18 still says only transcript agents must "sum them again" while the runtime's own counting tools and the Memora arms do exactly that (`appendix/experiment.tex:19`, `6 - experiments.tex:14`). |
| M1 Abstract implies frameworks ran on Memora | FIXED | `0 - abstract.tex:12-13` split into two sentences; Memora sentence says "our single-agent baselines". `6 - experiments.tex:15` names them. |
| M2 Memora omits published baselines | PARTLY | Disclosed: `6 - experiments.tex:17` "Memora's published memory systems are not included." No rows added, and the paper never says that a published system (LangMem, quarterly 11.0 per round 1) is above POLO's quarterly 8.2/10.0 (`7 - results.tex:124-125`). |
| M3 Three-input contract / history independence | PARTLY | `3 - paradigm.tex:33` now calls it a "design goal", names the cached plan as an extra input, and restates the claim as "the form of the state". Eq. 2 (`:24`) unchanged; `subramanian2022information` still uncited. New dangling pointer: `:33` "Section 6 shows that state writes are not fully repeatable" -- Section 6 contains no such result (the "two thirds" figure was deleted with the error-analysis appendix; grep for repeat/reproduc in `7 - results.tex` finds only the Memora caption). |
| M4 Single-object ablation vs "objects" framing | PARTLY | Paragraph added `7 - results.tex:104-107`; stated in intro:25. But `:106` "the multi-object program is more modular and easier to modify" has no evidence; abstract, title and conclusion still sell "a set of persistent LLM-objects" with no mention; the ablation subset size (8 workflows) exists only in a LaTeX comment (`7 - results.tex:63-64`), never in paper text. |
| M5 Intro numbers vs results | PARTLY | intro:25 now matches Table 1 on 61.2/54.2, 36.2/15.9, -22.9. But intro:25 "falls from 62.5% ... to 55.8% after it" -- 55.8 appears nowhere else in the paper (grep main.txt: one hit, the intro). `7 - results.tex:48` prints 62.5, 49.2 (post-mod stage), and "6.8 points lower". A reader sees 55.8 vs 49.2 with no explanation; the stage-vs-chronology distinction is only in `appendix/experiment.tex:40`. The 44.6/pre-fix table is RES-BY-DEL. |
| M6 AOP / KQML lineage | PARTLY | `2 - related work.tex:12` adds Shoham 1993 and KQML in one sentence with bib entries (`custom.bib` shoham1993aop, finin1994kqml). BDI/AgentSpeak, Agha, Erlang hot code loading still absent. |
| M7 Delta from Letta / SKILL.state / StateAct | PARTLY | `2 - related work.tex:7` last sentence states a delta (private per-object state + schema derived from NL and revised). Still says "private". SKILL.state "authored once per domain and remains fixed" is still asserted; the arXiv abstract (2608.26263) says "immutable skill specification", not fixed state schema -- unverified. `:14` still "its contribution is the programmatic model and memory discipline described above". |
| M8 Framework coverage, wrong bib entries | PARTLY | `custom.bib` crewai/langgraph now point to the GitHub repos. MetaGPT, CAMEL, ChatDev, AgentVerse still absent from `2 - related work.tex:14`. |
| M9 Benchmark comparison table | NOT FIXED | `2 - related work.tex:18` same list as round 1; no table; Vending-Bench (`Backlund2025VendingBenchABA`) in bib, uncited. |
| M10 "Fold" undefined | FIXED | intro:18 "We call this step a fold; the folded state is all that survives"; `3 - paradigm.tex:30`. `sun2025scaling` still uncited (minor). |
| minor: objects vs agents | PARTLY | Figure 1 caption fixed (intro:12 "Each object"). Remain: `3 - paradigm.tex:10` "special class of agentic LLM", Eq. 2 `Agent_theta` (`:24`), Table 1 column "Agents" (`7 - results.tex:24`), "agent graph" (`6 - experiments.tex:7`). |
| minor: gate / decisive / state-dependent | PARTLY | `5 - benchmark.tex:28` defines decisive as "threshold triggers or post-change flips"; Table 1 caption "Decisive: state-dependent events". Appendix still says "gate-event pass rate" (`appendix/results.tex:39,42`) with no bridge to "decisive". |
| minor: FAMA, Pass^3, stages, "online" | FIXED | `6 - experiments.tex:17`, `:7`; `5 - benchmark.tex:28`; intro:6. |
| minor: "four aspects" | FIXED | `appendix/usage.tex:132` now "the aspects". |
| minor: title "LLM Objects" vs "LLM-objects" | NOT FIXED | `main.tex:86` vs body. |
| minor: two versions of the running example | NOT FIXED | intro:23 (5 objects, $500 / $10,000 annual) vs `appendix/usage.tex:12,272` (9 objects, $3,000 monthly). |
| minor: ReAct uncited; Memora task undescribed | FIXED | `6 - experiments.tex:10`, `:13`. |
| minor: bib hygiene | PARTLY | `kwa2026metr` still year 2026 and "Kwa, Thomas and others" (`custom.bib`); duplicate `Yu2026InfiAgentAI` and `Zhao2026WhenDMA` (`booktitle={unknown}`) remain but are uncited, so harmless in the PDF. |
| minor: AgentScope / self-evolving survey misused | FIXED | `2 - related work.tex:18` no longer cites them. |
| minor: misplaced drift material under Memora | FIXED | `appendix/results.tex:124` own subsection. |
| minor: Section 6 Memora paragraph mixes caveats | PARTLY | `6 - experiments.tex:15-18` shorter; still one setup paragraph carrying three caveats. |

### R3 (perspective) round-1 items

| Item | Status | Evidence in snapshot |
|---|---|---|
| C1 Stale conclusion | FIXED | as R2 C1. |
| C2 Three sets of headline numbers | PARTLY | as R2 M5: 55.8 (intro) vs 49.2 (results/Table 1) unreconciled in the main text; 44.6 gone by deletion. |
| C3 "Released" runtime, no URL | NOT FIXED | grep for url/github/anonymous across all input pages: nothing. `14 - reproducibility.tex:3` has no URL (the TODO was deleted, not replaced). Claims remain at abstract:15, intro:29 "released as software", conclusion:4 "We released". The implementation section is still commented out (`main.tex:102`); `3 - paradigm.tex:36` and `appendix/handling.tex:37-50` now give a prose description of compile/execute/verify/update, which covers the "what is the runtime" half. |
| M1 Non-developer claim | PARTLY | intro:20 softened to "simple NL". Remain: `5 - benchmark.tex:4` "owned by non-developers" (about workflows, defensible); `12 - ethics.tex:3` "lets non-programmers compose workflows". `burnett2004enduser` uncited. |
| M2 Single-object result silent | PARTLY | as R2 M4. |
| M3 Runtime violates its own formalism | PARTLY | Disclosed in `3 - paradigm.tex:30,33`, `6 - experiments.tex:4`, `11 - limitations.tex:7`, `appendix/experiment.tex:19`. Not given: how often `read_shared_state` fired, or a run with it off. |
| M4 Formalism untestable / untested | PARTLY | Restated as design goal (`3 - paradigm.tex:33`); the pointer to a repeatability result is now dangling (see above). |
| M5 D vs sigma in Figure 1; object creation; non-blocking vs AwaitResult | NOT FIXED | Rendered page 2: panel 3 still writes `"limit": 500 -> 600` inside Student Allowance's state, and `Payments.paid` still mirrors Maya's total (180/380/580). intro:6 "create new objects" still never shown. `3 - paradigm.tex:42` "a sender does not block" vs `appendix/handling.tex:25` `AwaitResult` unchanged. |
| M6 Memora keeps a ledger | PARTLY | abstract:13 scoped to schema authorship; `6 - experiments.tex:14` "Both retain raw dated entries". But abstract:8/intro:18 still say dated entries are kept "only where a rule counts over a window", which the Memora arms do not follow. |
| M7 Cost framing | PARTLY | (a) `appendix/results.tex:33` discloses 3 votes for accuracy vs 1 for cost -- but see New issue N2, the appendix contradicts itself. (b) `7 - results.tex:42` still "no baseline reaches its accuracy at any tested budget (Appendix G.1)"; G.1 has no budget sweep and no baseline ran GPT-5.4 (`11 - limitations.tex:7` admits the confound). (c) cost of wrong external actions: not addressed anywhere. |
| M8 Page budget / implementation section | PARTLY | Main text now ends on PDF page 9 (Limitations on p.9, statements on p.10). Implementation is a paragraph (`3 - paradigm.tex:36`) plus Appendix B. Appendix A is still the "conceptual command-line interface" with "one possible schema, not ... a measured execution trace" (`appendix/usage.tex:33,141`). |
| M9 Live modification: security + patch bug | PARTLY / RES-BY-DEL | `3 - paradigm.tex:42` now states no authentication or channel separation. The 66/80 lost-text patch bug and the 1-of-36 workflow are gone with the error-analysis appendix and are not in Limitations. A round-1 reader will read that as hiding a known defect in the "live modification" pillar. |
| m1 fold undefined | FIXED | intro:18. |
| m2 decisive/state-dependent/gate | PARTLY | as above. |
| m3 stages defined in 4.1 | FIXED | `5 - benchmark.tex:28`. |
| m4 Algorithm inputs | FIXED | Algorithm removed from main text; `appendix/handling.tex:18` `ExecuteStep(D, w, m, s)`. |
| m5 four aspects | FIXED | |
| m6 Figure 1 too dense | NOT FIXED | intro:10 `width=1.0\linewidth`; the roadmap said 0.64, snapshot is back to full width. Still six objects x three panels of JSON. |
| m7 three example versions | NOT FIXED | |
| m8 24% vs 1.5% | RES-BY-DEL | "1.5%" gone; "24%" became "34%" (`7 - results.tex:43`) with no source; see N4. |
| m9 Limitations: 40 of 100, subsets | NOT FIXED | `11 - limitations.tex` never says 40; intro:25 says "the evaluated subset" with no number; the only trace is 120 runs in `appendix/results.tex:20`. |
| m10 abstract "across both benchmarks" | FIXED | |

## New issues

### CRITICAL

**N1. Contribution (2) and three "released" claims have no artifact.** abstract:15, intro:29, conclusion:4, `14 - reproducibility.tex:3`. No URL, no versions, no seeds, no code revision beyond `d3058c98` (`appendix/experiment.tex:10`). The TODO placeholder was deleted, so nothing signals it is pending. Fix: anonymous repository link in the Reproducibility Statement; if the code cannot be released by the deadline, change "released" to "will be released" and drop "released as software" from contribution (2).

**N2. The paper contradicts itself on how the reported runs were configured.**
- `7 - results.tex:55` "Each variant ran 3 times" vs `appendix/results.tex:64` "The ablations run each variant once".
- `appendix/results.tex:33` "Accuracy was measured with three state-recording votes" and cost "for a single state-recording vote" vs `appendix/results.tex:131-133` a single call "is the reported configuration" and gives Table 1's 237k / $0.023. These can be read consistently (single vote = the cost configuration) but as written they read as contradictory; a reader cannot tell which setting produced the 61.2%.
- Coverage table says POLO 120 runs (`appendix/results.tex:20`); the snapshot's own `artifacts/cost-per-decisive-success.json` says 41 samples / 123 runs, 277k input tokens per event, 3 recorder votes. (This is a check against the artifact, not paper text, but it says the numbers were not regenerated from one run.)
Fix: pick one run and one recorder setting, regenerate Table 1 accuracy, tokens and cost from it, and make the two appendix sentences agree.

### MAJOR

**N3. Four references now point at nothing.**
- `3 - paradigm.tex:33` "Section 6 shows that state writes are not fully repeatable" -- no such result in Section 6 or the appendix.
- `7 - results.tex:49` "Our error analysis shows this drift is associated with weak model performance" -- the error-analysis appendix was removed.
- `7 - results.tex:42` "no baseline reaches its accuracy at any tested budget (Appendix G.1)" -- G.1 is coverage + a position table; there is no cost/accuracy sweep and no baseline was ever run at a higher budget.
- intro:25 "55.8% after it" -- printed nowhere else (Table 1 Post-mod is 49.2).
Fix: delete the first three clauses or restore the results they cite; in the intro use 49.2 (post-mod stage) or add "averaged over all events after the change" and print 55.8 in 6.1.

**N4. The cost paragraph and the Table 1 headline caption are not derivable from the table.** `7 - results.tex:17` (caption) and `:42`: "5x the cost per correct state-dependent decision ($0.09 versus $0.02)". From Table 1: $/event / decisive accuracy = 0.023/0.542 = $0.042 vs 0.001/0.159 = $0.006; the printed $/success column gives 0.037 vs 0.004 = 9x. The artifact JSON gives usd_per_correct_event on decisive events 0.043 vs 0.008 = 5.2x, so "5x" is plausible but "$0.09 vs $0.02" is wrong on any reading. `:43` "The compiler, accounts for 34% of the cost" has no source (round 1 said 24%; the artifact says 46% of spend is GPT-5.4). `:44` "Expensive output tokens are more than half the cost" unsourced. Fix: add a "$/correct decisive" column to Table 1 (or Appendix G.1) computed from the same run, and cite the compiler share from a printed breakdown.

**N5. Abstract still overclaims privacy and the shape of the state.** abstract:6 "structured, private, and self-authored state" -- no caveat, while `3 - paradigm.tex:30` and `11 - limitations.tex:7` say privacy is not enforced. abstract:8 / intro:18 "keeps dated entries only where a rule counts over a window ... and nothing else" vs `appendix/llm-object.tex:28` "ONE stream per countable rule" (any cap or quota, windowed or not). Fix: abstract "object-owned state"; "keeps dated entries where a rule counts" (drop "only"/"nothing else").

**N6. The single-object paragraph adds an unsupported claim and hides its n.** `7 - results.tex:106` "the multi-object program is more modular and easier to modify" -- nothing in the paper measures modification ease per topology; the post-modification numbers exist only for multi-object. The ablation subset size is never printed (`appendix/results.tex:64` says "a subset"; a source comment at `7 - results.tex:63-64` says 8 workflows, one run). Fix: delete the modularity sentence or mark it as a design argument; print the subset size and run count in 6.2 and the CI in the same sentence.

**N7. 40 of 100 workflows is never stated.** intro:25 "On the evaluated subset"; conclusion:4 "We released FlowStateBench, 100 workflows ... POLO scores 61.2%"; `11 - limitations.tex` silent. A reader assumes 100. Fix: one sentence in 4.3 or 5 ("40 of the 100 workflows, chosen by ...") and in Limitations.

**N8. Figure 1 still puts the rule in the state.** Rendered p.2 panel 3: `"limit": 500 -> 600` inside Student Allowance's private state, while `3 - paradigm.tex:26` says a modification changes D_t, not sigma. Payments' `paid` field duplicates Maya's total. This is the first thing a PL reader checks, and it was flagged in round 1. Fix: show the modification changing the instruction text (a D panel), keep `limit` out of state or explain that the object copied the rule value into a field.

**N9. The live-modification pillar lost its known-defect disclosure.** Round 1 had 66/80 patches losing >10% of behavior text and one workflow at 1/36 post-mod. Both vanished with the appendix; `11 - limitations.tex` mentions neither, and `7 - results.tex:48` reports the post-mod drop without saying the patch mechanism was found faulty after the run. Fix: two sentences in Limitations: what the patch bug was, whether Table 1 is pre- or post-fix.

### MINOR

- **N10 Conclusion / abstract spin.** conclusion:6, abstract:13 "performs comparably" vs `7 - results.tex:137` "This does not establish equivalence", weekly paired CI [-19.6, +37.6]. Say "is not distinguishable at n=3 runs".
- **N11 Limitations estimate.** `11 - limitations.tex:4` "a GPT-5.4 executor would cost about 23x more" -- unsourced; give the price ratio it comes from.
- **N12 Grammar / typos in 6.1.** `7 - results.tex:43-44` "The compiler, accounts for ... Though it is cached ... so a strong model in this seat costs are fenced." and "model RL trainings"; `:48` sentence starting lowercase "the best baseline"; `:49` "state-dependant", "Although, position buckets"; `:99` "also have net negative effects".
- **N13 SKILL.state characterization unverified.** `2 - related work.tex:7` "Its state schema is authored once per domain and remains fixed"; the arXiv abstract says "immutable skill specification". Quote the paper or soften to "a fixed specification".
- **N14 Uncited bib entries that would fix round-1 asks for free:** `sun2025scaling` (source of "fold"), `subramanian2022information` (approximate information state, for 3.1), `burnett2004enduser` (end-user programming), `Backlund2025VendingBenchABA`.
- **N15 Terms.** Table 1 column "Agents" (`7 - results.tex:24`), Eq. 2 `Agent_theta`, `3 - paradigm.tex:10` "agentic LLM"; title "LLM Objects" vs "LLM-objects"; appendix "gate-event" (`appendix/results.tex:39,42`) never tied to "decisive" in the appendix. Fix: rename the column and Eq. 2's operator to `Object`, hyphenate the title, and add "(decisive)" after "gate-event" once.
- **N16 Ethics.** `12 - ethics.tex:3` "lets non-programmers compose workflows" after the intro dropped that claim.
- **N17 Example drift.** intro:23 vs `appendix/usage.tex:12,272` (5 vs 9 objects; annual $10,000 vs monthly $3,000). Fix: say in Appendix A that it extends the intro example, or align the numbers.
- **N18 Bib.** `kwa2026metr` year 2026 / "and others" (arXiv 2503.14499 is 2025).
- **N19 Appendix A** remains a conceptual walkthrough with illustrative, not recorded, state (`appendix/usage.tex:33,141,206,243`); `appendix/llm-object.tex:95` calls it "the strict private-state model illustrated in Appendix A", which advertises the gap. Fix: replace one illustrative snapshot with a recorded one from the d3058c98 run, or retitle the appendix "Illustrative usage".
- **N20 Memora backbone.** The model behind the Memora arms is not stated for them specifically (`6 - experiments.tex:4` names GPT-5-nano for the main comparison; `appendix/experiment.tex:16` "All agent calls" may be meant to cover Memora). Fix: one clause in 5's Memora paragraph.

Resolved without comment: the round-1 "reference agents ... conceptual, not implemented" inconsistency is gone. `5 - benchmark.tex:17` and `appendix/benchmark.tex:58-60` now both describe deterministic construction probes with code paths (`src/data/rule_engine.py`), and the probe table (`appendix/benchmark.tex:64-85`) reports them. Consistent.

## Task 2: does the memory-discipline text now match the runtime?

Mostly, in Section 3 and Limitations; not yet in the abstract and intro. Remaining overclaims, quoted:

- abstract:6 "an LLM-object holds structured, **private**, and self-authored state" -- runtime: `read_shared_state` (`appendix/experiment.tex:19`).
- abstract:8 "keeps dated entries **only** where a rule counts over a window" and intro:18 "the dated entries that window needs and **nothing else**" -- runtime: "ONE stream per countable rule", arrivals recorded even when nothing was done (`appendix/llm-object.tex:28-29`); Memora arms "retain raw dated entries for later querying" (`6 - experiments.tex:14`).
- intro:18 "Transcript- and notes-based memory instead keep the full record ... must find the relevant expenses in that record and sum them again" -- runtime: "Counts and window sums can be computed by tools" over recorded occurrences (`appendix/experiment.tex:19`). The difference is a bounded, typed ledger with tools versus a raw transcript; the text still says "values, not records".
- `3 - paradigm.tex:36` "The state holds the updated values, not the trace that produced them" -- true as far as it goes, but the executor's `append` op (`appendix/llm-object.tex:56`) is the mechanism for the streams; say so here.

## Task 3: objects framing vs the single-object result

Partly consistent. Section 6.2 and the intro now state the result. The title ("LLM Objects"), abstract:4 ("a set of persistent LLM-objects"), contribution (1), and the conclusion still present decomposition into objects as the paradigm, and the only measured comparison says one object is at least as good (+11.4 decisive, CI -9.8 to +30.9, -$0.029/event). The paper does not offer any evidence for decomposition; `7 - results.tex:106` asserts modularity without measuring it. The abstract should carry one clause ("a single object with the same discipline does as well on this benchmark") or the framing should move to "a memory discipline for stateful NL-defined agents, with objects as the unit of ownership".

## Task 4: coherence as a fresh reader

The arc (paradigm -> benchmark -> results -> ablations -> Memora -> conclusion) now reads as one paper. What breaks it: the four dangling pointers (N3), the run/vote contradictions (N2), the missing URL behind three "released" claims (N1), and the 55.8 vs 49.2 pair. Figure 1 contradicts Section 3 on what a modification changes (N8). The Memora section is honest about its baselines. The construction-probe story is consistent between 4.2 and Appendix D.

## Task 5: related work still missing (works I am sure exist)

1. MetaGPT (Hong et al., 2023), CAMEL (Li et al., 2023), ChatDev (Qian et al., 2024): role-based multi-agent frameworks with message passing; the "object" unit invites the comparison.
2. CoALA (Sumers, Yao, Narasimhan, Griffiths, 2024): the standard agent-memory taxonomy; 2.1's three-way split should be placed against it.
3. Mem0 (Chhikara et al., 2025), A-MEM (Xu et al., 2025), LangMem (LangChain software, cite the repo): the memory layers Memora reports; needed because 5/6 say the published systems were not run.
4. AppWorld (Trivedi et al., 2024), tau2-bench (Barres et al., 2025), TheAgentCompany (Xu et al., 2024): long-horizon, action-graded workflow benchmarks; at least one belongs in 2.3.
5. BDI / AgentSpeak (Rao & Georgeff, 1995; Rao, 1996): plans selected by event type = the per-message-kind compiled plan. Agha (1986) for the actor formulation actually used. Erlang/OTP hot code loading (Armstrong, 2003): the canonical "change a running program without losing state".
6. PAL (Gao et al., 2023) / Program-of-Thoughts (Chen et al., 2022): the NL-program / LLM-interpreter line 2.2 skips.
7. Already in the bib, uncited: Sun et al. 2025 (context folding), Subramanian et al. 2022, Burnett et al. 2004, Vending-Bench.

## Task 6: writing -- conclusion, Table 1 caption, Limitations

- Table 1 caption (`7 - results.tex:17`): "1.7x" (61.2/36.2) and "3.4x" (54.2/15.9) check out. "5x the cost per correct state-dependent decision" is not computable from any printed column; the visible $/success column reads 9x. Either print the decisive column or drop the clause from the caption.
- Conclusion: numbers match Table 1. "performs comparably" (N10) is spin given the CI. "at 5x the cost" inherits N4. Last sentence is fine.
- Limitations: candid on the compiler model and the counting/shared-read tools. Missing: 40/100 workflows, the ablation n (8 workflows, one run, different router), the modification-patch defect (N9), and that no baseline got GPT-5.4 is stated but "no baseline reaches its accuracy at any tested budget" in 6.1 contradicts its spirit. "23x" (N11) is an unsupported estimate.

## Recommendation

**Major revision, not yet submission-ready.** The big structural fixes from round 1 landed: the conclusion is real, the intro numbers come from Table 1, Section 3 admits the plan cache and the unenforced privacy rule, the single-object result is in the text, and the Memora claims are scoped. The benchmark and the transcript-vs-folded-state ablation remain the paper's earned contributions.

What blocks on its own: (i) three "released" claims with no artifact (N1) and (ii) the paper disagreeing with itself on how many runs the ablations used, plus the unclear recorder-vote setting behind Table 1 (N2). Either would draw a "not ready" from a strict reviewer. Close behind: the four dangling pointers left by the cuts (N3) and the caption/cost numbers that cannot be reproduced from the table (N4). All four are text-only fixes. The deletion of the error analysis removed a contradiction but also removed the disclosure of the modification-patch defect (N9); that needs two sentences back in Limitations. The abstract's unqualified "private" and "only ... nothing else" (N5) are the last places where the sales pitch outruns the runtime.
