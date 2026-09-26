# Round-4 review: "POLO: Live Natural Language Programming with LLM Objects"

Snapshot: commit 776250c + uncommitted edits (2026-09-26). Read-only.
One reviewer pass covering methods, domain, and devil's-advocate angles (not the 5-seat panel of rounds 1-3).

## Decision: Major revision

The idea is clear and the main result (61.2 vs 36.2 overall, 54.2 vs 15.9 decisive) is large.
Since round 3, several items were fixed: the repo link is in, OpenClaw now has 3 runs (Pass^3 filled in),
the baseline counting tools are documented, the vote/cost rule is disclosed, and ablation CIs are in the appendix.
The main problem now is the **new Results text**. Several new sentences contradict the paper's own tables.

## Must fix (a reviewer will catch these fast)

1. **Ablation text contradicts Table 2.** `results.tex` says "Structured state has the largest effect on
   state-dependent decision". Table 2 shows transcript = -22.9 decisive, but no compiler = -36.2,
   verifier off = -35.2, nano compiler = -50.0. State is the *smallest* of these on decisive events.
   The caption ("The compiler matters most") and the text now also disagree. Suggested text:
   "Structured state matters for decisive events (-22.9) and much less for other events."

2. **"This proves ... significantly limits ... drift" (Pass^3).** No test was run, and Pass^3 goes up
   whenever plain accuracy goes up (you can't pass 3 of 3 without passing 1). 39.1 vs 19.3 follows
   mostly from 61.2 vs 36.2. Drop "proves" and "significantly"; say "POLO passes all three runs on
   39.1% of events vs 19.3% for the best baseline."

3. **Instruction-change drop: 13.3 or 6.8?** Results say a 13.3-point drop (62.5 - 49.2). Intro says
   6.8 points (within-workflow average). Pick one, or give both and say how they differ.

4. **"Correlates with event position, not with the instruction change."** Nothing tests this. The
   modification sits mid-stream, so "late" and "after the change" overlap. The appendix itself says
   "these rates do not measure the effect of session length alone." Remove the claim or soften it to
   match the appendix.

5. **How many workflows were evaluated?** The coverage table implies 40 workflows x 3 runs for POLO
   and most baselines, but only **10 workflows** for OpenClaw. The main text says "evaluated subset"
   with no number, and the Conclusion says "100 workflows" right before the scores. State "40 of 100
   workflows (10 for OpenClaw)" in Section 6 and the Table 1 caption. Say whether OpenClaw's 10 are
   inside POLO's 40.

6. **Cost numbers still don't match.** Conclusion: "5x the cost per correct state-dependent decision" -
   Table 1 has no such column; its $/success column gives 0.038 vs 0.004 (about 9x). Results say
   "This accuracy comes with a price" but never say how much (0.024 vs 0.001 per event, about 24x).
   Put one clear ratio in the text that a reader can check from Table 1.

7. **Votes vs cost.** POLO's accuracy comes from 3 state-recording votes, but its cost is shown as if
   it used 1 vote (recorder usage / 3). That makes POLO look cheaper than the run that produced its
   accuracy. Say so in the Table 1 caption, or report both costs.

8a. **The compiler, not the paradigm, may explain the gap.** Limitations says "We do not measure how
   much ... the compiler model contributes to the gap." But Table 2 does measure it: compiler on
   GPT-5-nano = -45.2 overall, -50.0 decisive. Rough math: 61.2 - 45.2 = about 16% overall, below
   LangGraph single (36.2), which uses the same nano model. A reviewer will say the headline win comes
   from the GPT-5.4 compiler. Fix the Limitations sentence, and either report POLO all-on-nano next to
   the baselines on the same workflows or explain why the ablation subset makes that comparison wrong.
   Also explain why a nano compiler (-45.2) is worse than no compiler at all (-27.2).

## Should fix

8. **Ablation setup is now missing from the main text.** Run count, workflow subset, and CIs were
   commented out. Add one sentence: "Each variant ran 3 times on N workflows; 95% CIs in App. G."
   Also: Full POLO in the ablations uses ~297k input tokens/event (per the .tex comment), Table 1
   shows 238k. Explain the difference (different workflows? 3 votes vs the /3 estimate?).
9. **Compiler-model rows (mini / nano)** still have no run count or CI, and the .tex comment says they
   come from a separate campaign with reconstructed token counts. Say so in a footnote, or drop them.
10. **"Multi-object is more modular and easier to modify"** is still not measured. Soften it
    ("is intended to be") or remove it.
11. **Memora.** Abstract and Conclusion say self-authored "performs comparably"; Results say "not
    distinguishable". The weekly CIs (55.1 +/- 7.3 vs 47.4 +/- 8.1) and 3 runs can't show equivalence.
    Use "not distinguishable at this sample size" everywhere. Also: "All methods with transcript-based
    memory score lower on longer histories" - the authored-state arms drop the most in absolute terms
    (55 -> 10). The model used for Memora is not stated anywhere in the paper.
12. **Input-token paragraph** says the state "is rising ... but the increase is small" with no number
    or figure. You already have `artifacts/memory-absolute.pdf` / `memory-percent.pdf`, but neither is
    included in the paper. Add one (appendix is fine) and cite it.
13. **Limitations lost the benchmark/judge paragraph** (commented out). The judge is one Gemini 3.1 Pro
    vote with no human-agreement check reported anywhere. Restore a sentence on judge error and scope.
14. **Name mismatch.** Macro: "POLO: Persistent LLM-Objects with Self-Authored State"; title: "Live
    Natural Language Programming with LLM Objects". The letters P-O-L-O don't clearly come from either.

## Small fixes

- results.tex: "scores scores"; "(Table~...)." stray period; "a similar 1.7x"; "state-dependent decision" -> "decisions".
- experiments.tex: "exposes a read-only counting and arithmetic-aiding tools" (drop "a").
- related work: "Memora~ pose" -> "poses"; "Its decisions depends" -> "depend".
- intro / Fig 1 caption: "not messages history" -> "not message history".
- benchmark: 100 x 65.6 = 6,560, not 6,600 (say "about 6,600" or give exact).
- Table 1 caption hard-codes "Appendix G.1"; use \ref.
- Limitations: "23x" -> "23$\times$", and say it is a list-price estimate.
- "fixed time allowed per event" - give the value.
- `\paradigmName` expands to "POLO: Persistent LLM-Objects with Self-Authored State", so abstract and
  intro read "We propose POLO: Persistent ... State (POLO)" - POLO twice.

## Round-3 items: status

| Item | Status |
|---|---|
| B1 no URL | Fixed |
| B2 Table 1 vote/cost provenance | Disclosed in appendix; see #7 |
| B4 evaluated count | Open (#5) |
| B3 dead-event rule / run counts | Rule text no longer in paper; not re-checked against the export |
| N3 baselines get counting tools | Now asserted in App. experiment; baseline configs not checked |
| M1 compiler rows | Open (#9) |
| M3 Memora "comparably" | Open (#11) |
| M4 "private" / "no transcript kept" | Partly: paradigm section now says privacy isn't enforced; abstract still says "private" |
| M5 "more modular" | Open (#10) |
| M2, M6, M7, M8 | Not re-checked this round |
| N-cost 5x | Open (#6) |
| OpenClaw 1 run, no Pass^3 | Fixed (3 runs), but only 10 workflows |
