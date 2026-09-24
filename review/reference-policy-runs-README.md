# Deterministic reference-policy diagnostics (2026-09-24)

These scripts replay the **first 40 evaluated v47 workflows** through the repository's
deterministic reference solver, with one capability removed per policy. They read the
TDD fixtures as ground truth. They do not call an LLM or modify the POLO repository.
The paper's appendix now reports the **pre-existing construction board** from the v47
manifest; these later decision-label runs are separate exploratory checks and are not
used for that table. Run `python3 review/existing-reference-board-audit.py` to
reproduce the appendix counts.

## Reproduce

From this paper repository:

```sh
PYTHONDONTWRITEBYTECODE=1 /Users/asaf/Workspace/biu/programmable-online-llm-objects/.venv/bin/python review/reference_policy_runs.py
PYTHONDONTWRITEBYTECODE=1 /Users/asaf/Workspace/biu/programmable-online-llm-objects/.venv/bin/python review/reference_policy_ignore_modification.py
PYTHONDONTWRITEBYTECODE=1 /Users/asaf/Workspace/biu/programmable-online-llm-objects/.venv/bin/python review/reference_policy_no_age.py
```

Input: `programmable-online-llm-objects/data/sessions_wip/v47_first40.jsonl`, SHA-256
`f9bc47c127f218c44905653f6f545a669a6f532972e0ef42a723f0f1151994f6`.
TDD: matching files in
`data/sessions_wip/zapier-session-scenarios-v47/tdd/`. Source repository HEAD:
`b4081e3e13806f48e516a16684b2fffd196b5d40`.
The scripts write one JSON per policy containing every scored event, prediction,
expected label, outcome, and aggregate.

## Policies and results

| Policy | Scope | Correct / judged | Gate correct / judged | TDD history-dependent correct / judged | Unresolved |
| --- | ---: | ---: | ---: | ---: | ---: |
| Memoryless: retain workflow, seed, and active modifications; solve each current event with all earlier events removed | 40 workflows | 1,027 / 2,259 (45.5%) | 43 / 1,166 (3.7%) | 0 / 776 | 90 overall; 37 gate; 38 history-dependent |
| Ignore modification: retain all events and original rules | 40 workflows | 2,204 / 2,259 (97.6%) | 1,115 / 1,166 (95.6%) | 738 / 776 | 0 |
| Never age rolling windows: change rolling widths to one million days, retaining all other rules | 11 workflows with rolling rules | 494 / 639 (77.3%) | 190 / 256 (74.2%) | 150 / 203 | 0 |

The 40 workflows contain 2,511 events. The denominator is the 2,259 events whose
TDD row has `judged: true` and a nonempty `expected` decision label. A prediction is
correct only when its decision label equals that TDD label. An unresolved event is
counted as **not correct** in the all-judged rate; the JSON also gives a separate
resolved-only rate. For memoryless, the resolved-only rate is 1,027 / 2,169 = 47.3%.
All 90 unresolved cases are approval events whose submission is missing after
the earlier stream is removed. The scripts verified that the unmodified full-stream
oracle matches every scored TDD label before scoring a policy; no workflow failed
this check.

The paper's **agent-results** decisive column uses `is_gate_trigger OR is_gate_flip`,
shown as "Gate" above. The stricter TDD history-dependent set is **selected by construction**
using counterfactual and history-insufficiency predicates. Thus the memoryless
0 / 776 result is a check that this policy matches the intended fence, not
independent evidence of empirical difficulty. Both subsets appear in the JSON.

These are **decision-label diagnostics**. The paper's agent scores are binary
Gemini judgments of API call ledgers, including required arguments and multiple
calls. A TDD decision label can match even when a tool argument is wrong, so these
rates must not be placed in the paper's main results table or compared numerically
with those agent pass rates. A tool-call run would require constructing each
policy's full call ledger and applying the same judge. The scripts remove
`expect` and `decision` fields before running policies because those fields are
withheld from evaluated agents.
