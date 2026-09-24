# Panel review: "POLO: Live Natural Language Programming with LLM Objects" (ICLR 2027 draft)

Date: 2026-09-24. Snapshot: working tree at ~10:48 IDT, commit fc87b7b plus uncommitted edits. `pages/7 - results.tex` and `main.pdf` were edited while the panel was reading, so reviewers saw slightly different Table 1 cells. The decision below is not affected by those cell changes; the structural problems are the same in both snapshots. Re-run the review on a frozen version before submission.

Full reports: `review/reports/EIC-journal-fit.md`, `R1-methodology.md`, `R2-domain.md`, `R3-perspective.md`, `DA-devils-advocate.md`.

---

## Editorial decision: MAJOR REVISION

The four recommending seats all say major revision; the devil's advocate gives no recommendation by design. None recommends reject; two note a stricter reviewer would desk-reject on readiness alone (stale conclusion, no code URL, over the page limit).

**What is earned.** The benchmark is well built (interleaved counts, decoys, counterfactual checks, defective reference agents as an admission filter, action-only judging). The transcript-vs-folded-state ablation is a clean same-runtime test with a paired CI that excludes zero. The appendices are unusually honest. An AC's one-line takeaway would be: *storing agent memory as structured, per-event-rewritten state instead of a transcript raises accuracy on state-dependent workflow decisions by roughly 23 points in a controlled ablation, and the paper ships a benchmark that isolates such decisions.* (EIC)

**What is not earned.** The larger claims in the title, abstract, and Section 3 (LLMs *are* the software; programs as collections of objects; private, variable-like state with no retained past values; live modification) are each undercut by the paper's own evidence or by the implementation described in the appendices. And the paper as built is not internally consistent: the conclusion describes a different draft, the introduction quotes numbers from a different run than Table 1, and the before/after-modification result appears with two non-overlapping confidence intervals whose reconciling sentence was deleted.

---

## Consensus findings (ordered by severity; seat tags show who raised it)

### Blocking

**B1. The conclusion is from an old draft.** [all 5] `pages/9 - conclusions.tex:3` says "498 workflow and modification cases," calls POLO "a runtime," and says it "matches OpenClaw's single-agent baseline on simple workflows." Nothing in the paper supports any of that (Table 1: POLO 61.2 vs OpenClaw 12.3; benchmark: 100 workflows, 40 evaluated). Fix: rewrite from Tables 1 to 3 only.

**B2. Headline numbers disagree across sections, and the before/after result mixes two runtimes.** [all 5] Intro (`pages/1 - introduction.tex:28`): 58.9/52.9, baseline 36.3/16.0, transcript ablation −22.0, before/after 62.3→44.6. Results (`pages/7 - results.tex`): 61.2/54.2, 36.2/15.9, −22.9, 62.5→55.8 (drop 6.8, CI 1.0–12.7). Appendix (`pages/appendix/results.tex:46-54`): 62.3→44.6 (drop 21.2, CI 13.3–29.0), labeled only "a different scored subset." The committed version of the results file explained that 21.2 came from the runtime *before* the instruction-patch bug was fixed; that sentence is gone from the working tree (confirmed by `git diff`). R1 lists eight further mismatches, including "37 points" vs Table 2's 36.2, "46.4% at 41–50" vs the table's 44.2, and a "2.4×" caption vs a 3.2× table. Fix: one run, one code revision, stated once in Appendix F; every number in abstract, intro, results prose, and conclusion regenerated from it; pre-fix numbers either dropped or labeled as pre-fix.

**B3. The memory discipline the paper sells is not the one the runtime implements.** [R2, R3, DA, EIC; R1 as confound] Abstract and Section 3: "past values are not retained," "state is private," "the state holds the new total, not a record to be recounted later." Appendices: the schema prompt declares `stream|flag|counter` registers with "ONE stream per countable rule"; the executor has an `append` op and counting tools over "recorded occurrences"; `read_shared_state` reads other objects' partitions; the error analysis shows a sum query over stored records (`pages/appendix/results.tex:178`); the Memora arms "retain raw dated entries." Rolling-window rules cannot be aged out from a total, so the benchmark itself requires a ledger. Fix: describe the state model as implemented (structured records + counters + tools, object-owned partitions with an unenforced privacy rule) in Section 3 and the abstract, or run a variant that enforces the stated discipline.

**B4. The single-object ablation contradicts the multi-object pillar and the main text says nothing.** [all 5] Table 2: single object +4.2 overall, +11.4 decisive, −105k tokens, −$0.029/event (CI spans zero). Every baseline also scores lower as multi-agent than single-agent. The only mention is a LaTeX comment ("topology remains in the table without a standalone claim"). Fix: one paragraph in 6.2 stating the result plainly; either give a non-accuracy reason for decomposition (modularity, change locality, privacy) with evidence, or reframe contribution (1) around the memory discipline.

**B5. Evaluation coverage is promised and never given; exclusions are undisclosed.** [R1, DA, EIC; R3 minor] Three places promise a coverage table; the appendix delivers one sentence ("different available workflow subsets"). Only the intro says 40 of 100 workflows were evaluated, with no selection rule. POLO's row excludes "panel-judged" runs; the one named excluded workflow (`email-triage-ledger`) passed 1 of 36 post-modification events. Dead events (agent never ran) are counted as failures per the repo artifact; OpenClaw single has 39% of them. Author notes say Letta multi and CrewAI multi are "lower bounds." *Adjudication note:* R1 and DA quoted per-system workflow counts (e.g. CrewAI on 15 workflows) from `artifacts/cost-vs-pass.json`; that file was refreshed after they read it and now shows 119 to 120 runs for every arm except OpenClaw multi (102). The specific counts are therefore stale, but the defect stands: none of this is in the paper. Fix: per-system table (workflows, runs, scored events, dead/timeout events and how scored); state the 40-workflow selection rule; report POLO's score on the panel-judged workflows or justify a pre-registered exclusion rule; disclose lower-bound arms.

**B6. Reproducibility: "released" with no URL, and TODOs in included files.** [all 5] `pages/14 - reproducibility.tex:4-5`, `pages/appendix/experiment.tex:12`, `pages/appendix/results.tex:32,264`. Framework versions, seeds, temperatures, and the code revision behind Table 1 are absent. ICLR allows an anonymous repository. Fix: add it, pin versions, strip TODOs and provenance comments (some name machines and a person).

**B7. Over the page limit.** [EIC; R3 asks] Per the ICLR 2027 author guidelines the journal-fit seat fetched (verify yourself): main text 9 pages or fewer; Limitations is not on the exclusion list. In the compiled PDF, Limitations ends on page 10, and the new cost figure adds more. Fix: remove the two `\FloatBarrier`s (half of page 9 is blank), shrink Figure 1, cut the error-taxonomy paragraph (duplicated in Appendix G.2), compress 3.2.

### Major

**M1. Model and tool confound.** [R1, R3, DA, EIC] Only POLO gets GPT-5.4 (compiler; also router in ablations), counting tools, and about 20× the output tokens. The "no compiler" ablation removes GPT-5.4 along with the plan, so it cannot separate them; the focused nano-vs-5.4 test is one run on one workflow with an API-error confound. "No baseline reaches POLO's accuracy at any price" was never tested since no baseline ran GPT-5.4. Fix: a nano-compiler POLO arm on the full set, and one baseline with a GPT-5.4 budget; otherwise soften the claim.

**M2. Reference-agent floors promised, never reported.** [R1, DA, EIC] `pages/5 - benchmark.tex:17,27`. Fix: floor rows in Table 1, or delete the promise.

**M3. Cost paragraph arithmetic and provenance.** [R1, R3, EIC, DA] "24% from the compiler" cannot be reproduced (artifact attributes 46% of spend to GPT-5.4); "9.5×" does not follow from the table; "$0.09 per correct decisive decision" and "$0.23–0.42" are not derivable from any printed column and the metric is undefined; Table 1 accuracy uses three recorder votes while cost uses one, and the appendix says the single vote "is the reported configuration." Fix: define each cost metric, compute accuracy and cost from the same run.

**M4. Memora is overclaimed and underpowered.** [R2, R1, DA, EIC, R3] The abstract implies the four frameworks were run on Memora; they were not. Memora's own published baselines (A-Mem, LangMem, Mem0, MemoBase, MemoryOS, Nemori) are absent; R2 reports LangMem at 30.0/14.0/11.0 (weekly/monthly/quarterly), so POLO's quarterly 8.2/10.0 is below a published number. n = 3, paired CI for hand-minus-self is [−19.6, +37.6]; "no evidence hand-authored is better" is an absence-of-evidence result presented as a finding in the intro. Model used for Memora runs and FAMA's definition are never stated. Fix: scope the abstract; add Memora's rows (marked as a different backbone) or run one of them; state model, CI method, and the FAMA definition.

**M5. Ablation design.** [R1, DA] One run, 10 workflows, 615 events, GPT-5.4 router unlike Table 1's nano router; the reference arm's absolute scores are unprinted (author note: 49.8/43.3, about 11 points below Table 1); cost columns for three rows are whole-run over 40 workflows while accuracy is on 10. Fix: print the reference, match the router, state populations per column, add seeds.

**M6. The formalism does not describe the runtime.** [R2, R3, DA] Eq. 2 lists three inputs, but the compiled plan is cached per message kind from whichever message arrived first, and `read_shared_state` adds a fourth input. "History independence" is trivially true of any agent if σ may be the transcript; the substantive claim is that σ is small and structured (cite Subramanian et al. 2022, already in the bib). Pass³ of 39% and a recorder that "reproduces its own choice of counter and key about two thirds of the time" (no table, no n) show the property does not hold in practice. Fix: put the plan cache in the contract, report the two-thirds figure with n, restate history independence as a design goal.

**M7. Live modification is evaluated on a known-broken mechanism and is a security surface.** [R3, DA, EIC] 66 of 80 instruction patches lost >10% of behavior text; "the fix was introduced after this run"; post-modification decisive accuracy 37.0% (main) or 23.5% (appendix). Administrative and operational messages are distinguished "by purpose" only; emitters turn emails into messages; the ethics statement defers defense to "the broader community." Fix: rerun the modification stage post-fix and report it as the headline; state that the runtime has no authentication or channel separation and what the minimum would be.

**M8. The non-developer claim has no evidence.** [R3, DA] The authors hand-author every agent graph; the Memora hand schema was written by "a seasoned human developer"; the usage-appendix instructions read like a developer's spec. No user study. Fix: drop "non-developers" to "defined in NL," or add evidence.

**M9. Related work gaps and two wrong citations.** [R2, EIC] `custom.bib` cites LangGraph and CrewAI to unrelated third-party papers. Missing lineage: agent-oriented programming (Shoham 1993), BDI/AgentSpeak, KQML/FIPA performatives (the Ask/Tell/Response intents), Agha's actors, Erlang hot code loading, CoALA. Missing frameworks: MetaGPT, CAMEL, ChatDev, AgentVerse. Missing benchmarks: AppWorld, TheAgentCompany, WorkArena, τ²-bench, ToolSandbox, MemoryAgentBench. R2 gives a 16-item list with reasons. Fix: one lineage paragraph, correct the two bib entries, a small benchmark comparison table.

**M10. Terms used before definition.** [all 5] "folded state," "decisive" vs "state-dependent" vs "gate," FAMA, Pass³, Base/Post-mod/Regr., "online," objects vs agents (Eq. 2 is named `Agent`). Fix: define each once in the main text on first use.

**M11. Page budget misallocated.** [R3, EIC] The implementation section was cut, so "compiler," "verifier," "router," and "recorder" are ablated but never explained in the main text. Appendix A is 3,250 words of a *conceptual* CLI walkthrough whose state snapshots are "one possible schema, not ... a measured execution trace." Fix: half a page of implementation in the main text; Appendix A cut to ~1.5 pages around one real recorded trace.

### Minor (see individual reports)

Figure 1 too dense at column width and its "limit 500→600" panel puts the rule in state rather than in the definition (R3); three versions of the running example (R3, R2); Algorithm 1's `Execute(P)` has no D, σ, m inputs (R3); Table 1 "0.000" cost cells (R1); judge validated on failures only, no human agreement sample (R1, DA); the one-annotator error audit (DA); misplaced LiveWorkflowBench material under the Memora appendix subsection (R2); bib hygiene (R2); comma splice in the conclusion (EIC); `pages/_authors.tex` holds real names and gmail addresses one flag flip from exposure (EIC, not a defect now).

---

## Devil's Advocate CRITICAL adjudication

| DA item | Verdict | Basis |
|---|---|---|
| C1 Two runtimes reported as one before/after result; disclosure removed | **Validated** | `git diff` confirms the deleted sentence; appendix still says the error analysis is on "the runtime before the fix." Blocks acceptance (B2). |
| C2 No coverage table; material facts hidden | **Validated as a reporting defect; specific counts partly stale** | The artifact DA cited was refreshed after reading; current file shows near-matched runs. But the paper text still says "different available subsets," gives no table, and does not state the dead-event rule or lower-bound arms. Blocks acceptance (B5). |
| C3 Memory discipline contradicted by implementation | **Validated** | Corroborated by R2 C2, R3 M3/M6, EIC 11 from the paper's own appendices (B3). |
| C4 Compiler ablation is a model ablation; "at any price" untested | **Validated as a confound** | The appendix itself says removing the compiler removes GPT-5.4. Not fatal alone; requires a new arm or a softened claim (M1). |
| C5 Stale conclusion | **Validated** | Trivially (B1). |

No DA CRITICAL was rejected. No Accept is possible while B1–B7 stand.

---

## Revision roadmap (source-ordered, not ranked; author triage to follow)

Mechanical, no new experiments:
1. Rewrite the conclusion (B1).
2. Pick one run and code revision; regenerate every number; label or drop pre-fix numbers (B2).
3. Reword abstract, intro, Section 3 to the state model as implemented; move `read_shared_state`/counting-tool disclosure into the main text (B3).
4. Add the topology paragraph (B4).
5. Add the coverage table, selection rule, exclusion rule, lower-bound disclosure (B5).
6. Add the anonymous URL, pins, strip TODOs and provenance comments (B6).
7. Cut to 9 pages (B7); restore a half-page implementation description; shrink Appendix A (M11).
8. Fix cost paragraph and align cost/accuracy configuration (M3).
9. Scope the Memora claims; define FAMA; state model and CI method (M4).
10. Define terms on first use (M10); fix the two bib entries and add the lineage paragraph (M9).
11. Restate the formalism and history independence (M6); drop or support "non-developers" (M8).

Needs new runs:
12. Reference-agent floor rows (M2).
13. Nano-compiler POLO arm and one GPT-5.4 baseline arm (M1).
14. Post-fix modification stage (M7).
15. Ablations with seeds, matched router, printed reference (M5).
16. At least one published Memora baseline (M4).

---

## Panel provenance

- Seats: Journal-Fit (EIC), Methodology (R1), Domain (R2), Perspective (R3), Devil's Advocate (DA). Personas assigned by the orchestrator without user confirmation (autonomous run); adjust and re-run if a different mix is wanted.
- All five seats ran on the same model family in the same session, in parallel, with no access to each other's output before committing. This is role separation, not independent error processes; agreement across seats is corroboration, not independent confirmation.
- Read-only: no paper file was modified. Reports live in `review/reports/`.
- Criteria binding: none supplied; no venue-alignment claim beyond the EIC's fetched ICLR 2027 page-limit rule.
- Calibration status: NOT_CALIBRATED.

---

## Fixes applied on 2026-09-24 (text only, no new experiments)

Treated Table 1 in `pages/7 - results.tex` as the headline run. Rebuilt `main.pdf` with the local tectonic; main text (through Limitations) now ends on page 9. No LaTeX errors or undefined references.

- B1: Conclusion rewritten from Tables 1 to 3.
- B2: Intro numbers now match Table 1 (61.2 / 54.2, 36.2 / 15.9, −22.9, 62.5→55.8). The sentence explaining the pre-repair 21.2-point drop is restored in 6.1; the appendix before/after table is labeled as the pre-repair configuration. "37 points" → 36.2; "46.4%" → 44.2 (matches the appendix table); "2.4×" → 3.2× (matches the table under it); "9.5×" → "about 10×".
- B3: Abstract, intro, and Section 3 now describe the state as rewritten values plus dated entries where a rule needs a window; "past values are not retained" removed; Section 3 and Section 5 say the runtime does not enforce privacy and provides counting tools; contribution (2) says "object-owned state." Section 3.2 says administrative messages are not authenticated.
- B4: New paragraph "A single object does at least as well" in 6.2; also stated in the intro and conclusion.
- B5: Coverage table added to Appendix G.1 from `artifacts/cost-per-decisive-success.json` (workflows, runs, events, no-call events, decisive events); dead-event rule and lower-bound arms stated; Limitations says 40 of 100 workflows.
- B7: Under 9 pages. Cuts: Figure 1 at 0.64 linewidth, Algorithm 1 removed from the main text (full version stays in Appendix B), Table 1 caption caveats moved to Appendix G.1, Section 3.2 and several paragraphs tightened, both `\FloatBarrier`s removed, intro's repeatability paragraph removed (now covered in Section 3).
- M3: The "$0.09 per correct decision" metric is now defined (total spend / correct state-dependent decisions).
- M4: Abstract no longer implies the four frameworks ran on Memora; FAMA defined; Memora baselines named as in-house; "no evidence hand is better" reframed as "not distinguishable at this sample size."
- M6: History independence restated as a design goal; the cached plan named as an extra input.
- M8: "non-developers" → "defined in NL."
- M9: LangGraph and CrewAI bib entries now point to the frameworks' repositories; one sentence on agent-oriented programming (Shoham 1993) and KQML (Finin et al. 1994) added to 2.2, with bib entries.
- M10: Defined on first use: fold / folded state (intro, Section 3), online (intro), base / post-modification / regression stages and decisive events (4.4), Pass³ (5), FAMA (5). ReAct now cited.
- Minor: Figure 1 caption "agent" → "object"; usage appendix "four aspects" fixed; LiveWorkflowBench material in the appendix moved out of the Memora subsection.

## Open items left for the authors (marked `% CHECK:` in the source)

1. `pages/5 - benchmark.tex`: how the 40 evaluated workflows were chosen from the 100; reference-agent floor rows (needs a run).
2. `pages/7 - results.tex`: "24% of the cost comes from the compiler" and "half the cost is reasoning output" could not be reproduced (the artifact gives 46.4% of spend to GPT-5.4 with three recorder votes). "71% to 73%" and "two thirds of the time" appear in no table.
3. `pages/appendix/results.tex`: the artifact lists 41 workflows / 123 runs for POLO; the paper says 40. How many workflows were panel-judged and what POLO scored on them. The error-analysis scope paragraph still says the main-comparison runs are "before the fix"; confirm which runs are pre-repair.
4. `pages/14 - reproducibility.tex`, `pages/appendix/experiment.tex`: code URL, framework versions, seeds (existing TODOs, left in place).
5. Table 1 POLO tokens/cost (237k, $0.023, single vote) vs the artifact (277k, $0.0235, three votes): reconcile.
6. Not done, needs new runs: floors, nano-compiler arm / GPT-5.4 baseline, post-fix modification stage, ablation seeds, Memora published baselines, Memora cost over all personas.
7. Not done, judgment call: page-budget reallocation of Appendix A (3,250-word conceptual walkthrough), a benchmark comparison table, and the broader missing-references list in R2's report.
8. **New inconsistency from a concurrent edit (not mine):** at 11:16–11:17 `pages/appendix/benchmark.tex` and `pages/appendix/curation.tex` were changed to call the reference agents "conceptual reference policies ... not implemented." Main text 4.2 (`pages/5 - benchmark.tex`) still says each example "is also tested against deliberately defective reference agents" and "admitted only if every reference agent fails it." One of the two must change.
