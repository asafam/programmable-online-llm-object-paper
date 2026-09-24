"""Score a deterministic policy that keeps state but ignores instruction changes."""
from __future__ import annotations

import json
import time
from pathlib import Path

from reference_policy_runs import INPUT, TDD, label, solve, Sample

OUTPUT = Path(__file__).with_name("reference_policy_ignore_modification.json")


def main() -> None:
    start = time.monotonic()
    samples = [Sample.model_validate(json.loads(line)) for line in INPUT.open() if line.strip()]
    rows, issues = [], []
    for sample in samples:
        spec = json.loads((TDD / f"{sample.id}.tdd.json").read_text())
        tests = {t["event_id"]: t for t in spec["tests"]
                 if t.get("judged", True) and t.get("expected")}
        decisive = set(spec["decisive_set"])
        truth = {a.event_id: a for a in solve(sample)}
        mismatches = [eid for eid, test in tests.items()
                      if eid not in truth or label(truth[eid], test["expected"]) != test["expected"]]
        if mismatches:
            issues.append({"sample_id": sample.id, "oracle_tdd_mismatches": mismatches})
            continue
        unchanged = sample.model_copy(deep=True)
        unchanged.modifications = []
        for event in unchanged.events:
            event.expect = None
            event.decision = None
        try:
            predictions = {a.event_id: a for a in solve(unchanged)}
            error = None
        except Exception as exc:
            predictions = {}
            error = f"{type(exc).__name__}: {exc}"
        for event in sample.events:
            test = tests.get(event.id)
            if not test:
                continue
            action = predictions.get(event.id)
            pred = label(action, test["expected"]) if action else None
            rows.append({"sample_id": sample.id, "event_id": event.id,
                         "expected": test["expected"], "prediction": pred,
                         "correct": pred == test["expected"], "resolved": pred is not None,
                         "role": event.role, "gate": bool(event.is_gate_trigger or event.is_gate_flip),
                         "decisive": event.id in decisive, "error": error})

    def summary(rs):
        n = len(rs); resolved = sum(r["resolved"] for r in rs); correct = sum(r["correct"] for r in rs)
        return {"events": n, "resolved": resolved, "unresolved": n-resolved,
                "correct": correct, "pass_rate_all": correct/n if n else None,
                "pass_rate_resolved": correct/resolved if resolved else None}

    result = {"policy": "ignore modification instructions, retain full event history",
              "input": str(INPUT), "tdd_dir": str(TDD),
              "samples_input": len(samples), "samples_scored": len({r["sample_id"] for r in rows}),
              "issues": issues, "overall": summary(rows),
              "decisive": summary([r for r in rows if r["decisive"]]),
              "gate": summary([r for r in rows if r["gate"]]),
              "by_role": {role: summary([r for r in rows if r["role"] == role])
                          for role in sorted({r["role"] for r in rows if r["role"]})},
              "elapsed_seconds": round(time.monotonic()-start, 3), "events": rows}
    OUTPUT.write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps({k: v for k, v in result.items() if k != "events"}, indent=2))


if __name__ == "__main__":
    main()
