"""Score a deterministic memoryless policy on the v47 first-40 TDD decisions.

Run with the POLO repository's virtualenv, setting PYTHONDONTWRITEBYTECODE=1.
The source repository is read-only; all output is written next to this script.
"""
from __future__ import annotations

import json
import sys
import time
from collections import Counter
from pathlib import Path


POLO = Path("/Users/asaf/Workspace/biu/programmable-online-llm-objects")
sys.path.insert(0, str(POLO))
from src.data.reference_solver import solve  # noqa: E402
from src.data.schema import Sample  # noqa: E402


INPUT = POLO / "data/sessions_wip/v47_first40.jsonl"
TDD = POLO / "data/sessions_wip/zapier-session-scenarios-v47/tdd"
OUTPUT = Path(__file__).with_name("reference_policy_memoryless.json")


def label(action, expected: str) -> str:
    if ":" in expected:
        return f"{action.decision}:{action.target}"
    return action.decision


def main() -> None:
    start = time.monotonic()
    samples = [Sample.model_validate(json.loads(line)) for line in INPUT.open() if line.strip()]
    rows: list[dict] = []
    sample_issues: list[dict] = []
    for sample in samples:
        spec = json.loads((TDD / f"{sample.id}.tdd.json").read_text())
        tests = {t["event_id"]: t for t in spec["tests"] if t.get("judged", True)
                 and t.get("expected")}
        decisive = set(spec["decisive_set"])
        try:
            truth = {a.event_id: a for a in solve(sample)}
        except Exception as exc:
            sample_issues.append({"sample": sample.id, "issue": "oracle_exception",
                                  "detail": f"{type(exc).__name__}: {exc}"})
            continue
        mismatch = [(eid, label(truth[eid], test["expected"]), test["expected"])
                    for eid, test in tests.items()
                    if eid not in truth or label(truth[eid], test["expected"]) != test["expected"]]
        if mismatch:
            sample_issues.append({"sample": sample.id, "issue": "oracle_tdd_mismatch",
                                  "count": len(mismatch), "examples": mismatch[:5]})
            continue
        for event in sample.events:
            test = tests.get(event.id)
            if test is None:
                continue
            # The policy receives this event, the workflow, and seed. It has no prior
            # events. Remove fields withheld from agents; the reference oracle has one
            # path that otherwise reads `decision.subject` as a shortcut.
            isolated = sample.model_copy(deep=True)
            isolated.events = [event.model_copy(deep=True)]
            isolated.events[0].expect = None
            isolated.events[0].decision = None
            try:
                actions = solve(isolated)
                action = next(a for a in actions if a.event_id == event.id)
                prediction = label(action, test["expected"])
                error = None
            except Exception as exc:
                prediction = None
                error = f"{type(exc).__name__}: {exc}"
            rows.append({"sample_id": sample.id, "event_id": event.id,
                         "expected": test["expected"], "prediction": prediction,
                         "correct": prediction == test["expected"],
                         "resolved": prediction is not None,
                         "decisive": event.id in decisive,
                         "gate": bool(event.is_gate_trigger or event.is_gate_flip),
                         "role": event.role, "error": error})

    def summary(rs: list[dict]) -> dict:
        n = len(rs)
        resolved = sum(r["resolved"] for r in rs)
        correct = sum(r["correct"] for r in rs)
        return {"events": n, "resolved": resolved, "unresolved": n-resolved,
                "correct": correct, "pass_rate_all": correct/n if n else None,
                "pass_rate_resolved": correct/resolved if resolved else None}

    result = {"policy": "memoryless: one current event, workflow and seed; no prior events",
              "input": str(INPUT), "tdd_dir": str(TDD),
              "samples_input": len(samples), "samples_scored": len({r["sample_id"] for r in rows}),
              "issues": sample_issues, "overall": summary(rows),
              "decisive": summary([r for r in rows if r["decisive"]]),
              "gate": summary([r for r in rows if r["gate"]]),
              "by_role": {role: summary([r for r in rows if r["role"] == role])
                          for role in sorted({r["role"] for r in rows if r["role"]})},
              "errors": Counter((r["error"] or "").split(":", 1)[0]
                                for r in rows if r["error"]),
              "elapsed_seconds": round(time.monotonic()-start, 3), "events": rows}
    OUTPUT.write_text(json.dumps(result, indent=2, default=dict) + "\n")
    print(json.dumps({k: v for k, v in result.items() if k not in ("events", "errors")}, indent=2))


if __name__ == "__main__":
    main()
