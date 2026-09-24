"""Reproduce the appendix's full-benchmark design-probe counts from the v47 manifest.

Run: python3 review/existing-reference-board-audit.py
Reads the implementation repository only; uses no model, environment, or packages.
"""
from __future__ import annotations

import json
from pathlib import Path

REPO = Path("/Users/asaf/Workspace/biu/programmable-online-llm-objects")
corpus = REPO / "data/sessions_wip/zapier-session-scenarios-v47"
manifest = json.loads((corpus / "manifest.json").read_text())["samples"]
ids = list(manifest)

labels = {
    "No prior event memory": "seeded_amnesiac",
    "Current session only": "transcript_only",
    "One input shard only": "shard",
    "Only one count": "single_counter",
    "Window handling disabled": "no_window",
    "Calendar reset disabled": "no_reset",
    "Count rejected requests": "counts_requests",
    "Ignore eligibility precondition": "ignores_precondition",
    "Ignore instruction change": "no_modification",
    "Apply instruction change retroactively": "modification_in_force",
    "Apply instruction change beyond its scope": "modification_overreach",
    "Repeat a recent answer pattern": "pattern_continuer",
}

print("benchmark samples:", len(ids))
print("design-decisive event indices:", sum(len(manifest[sid]["decisive"]) for sid in ids))
print("fixed-answer-floor violations:",
      sum(bool(manifest[sid]["null_floor"]["violations"]) for sid in ids))
for label, key in labels.items():
    values = [manifest[sid]["board"][key] for sid in ids
              if key in manifest[sid]["board"]]
    print(f"{label}: {sum(value > 0 for value in values)}/{len(values)}")
