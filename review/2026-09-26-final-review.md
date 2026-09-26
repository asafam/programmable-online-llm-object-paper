# Final review (2026-09-26, commit a0ffc51 + working tree)

Decision: **Minor revision.** Round-4 items 1-4 are fixed. What is left is mostly wording.

## Fix before submitting (quick text fixes)

A. **Limitations: dangling "shared-state tool".** "We do not measure how much the shared-state tool
   contributes" - but the sentence that introduced that tool was deleted. Put back:
   "...counting tools, which the baselines receive as well, and a tool that reads another object's
   state, which they do not."
B. **Conclusion "5x the cost per correct state-dependent decision"** cannot be checked from Table 1.
   Table 1's $/success gives 0.038 vs 0.004, about 9x. Use a ratio a reader can compute, or drop it.
C. **Results, token paragraph.** "Measuring just the state tokens---it stays small." is not a sentence.
   Also the text says input tokens "per event", but the figure caption says "per model call".
D. **"Performs comparably" (Abstract, Conclusion) vs "not distinguishable" (Results).** Three runs with
   wide CIs cannot show equivalence. Use "not distinguishable at this sample size" everywhere.

## Should fix

E. Table 1 mixes sources, and only the appendix says so: OpenClaw on 10 workflows; Letta multi cost from
   a separate 1-run on 10 workflows; POLO cost estimated at 1 vote while its accuracy used 3.
   One caption sentence would cover it.
F. Ablation setup (3 runs, which workflow subset) is not in the main text or the Table 2 caption.
G. "The multi-object program is more modular and easier to modify" is not measured. Soften or drop.
H. Memora: "All methods with transcript-based memory score lower on longer histories" - the
   authored-state arms drop the most (55 -> 10). The model used for Memora is never stated.
I. Abstract calls the state "private", but the runtime does not enforce privacy and has read_shared_state.

## Small

- experiments: "exposes a read-only counting and arithmetic-aiding tools" -> drop "a".
- results/Memora: "state LLM-objects paradigms" -> "self- and hand-authored state".
- related work: "Memora~ pose" -> "poses"; "Its decisions depends" -> "depend".
- intro / Fig. 1 caption: "not messages history" -> "not message history".
- benchmark: 100 x 65.6 = 6,560, not 6,600.
- limitations: "23x" -> "23$\times$".
- Table 1 caption and results hard-code "Appendix G.1"; use \ref.
- \paradigmName expands to "POLO: Persistent ... State", so the abstract reads "POLO: ... (POLO)".

## Known and left as is (author's choice)

- Number of evaluated workflows (intro "evaluated subset"; coverage table 120 runs vs "100 workflows").
