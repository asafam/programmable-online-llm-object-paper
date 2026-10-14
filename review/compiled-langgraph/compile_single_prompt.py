"""Compiler-matched LangGraph baseline: rewrite each workflow's instructions once with GPT-5.4.

For every sample, GPT-5.4 reads the exact single-agent system prompt the LangGraph
single baseline gets (`single_agent_system_prompt(sample)`) and rewrites its
"## Workflow Steps" section into an explicit procedure: steps, lookups, branch
conditions, and what to record. The compiled system prompt is the original prompt
with that one section replaced; the title, preamble, reference data and tool lists
stay verbatim, so the executor sees the same data and tools as the baseline.

One call per workflow, written to <out>/<sample_id>.md, so all runs of a sample use
the same text (the evaluator runs one process per sample and run, so an in-process
cache would compile three times). GPT-5.4 is called with no reasoning effort, as
POLO's compiler seat is (0 reasoning tokens in the reported run).

Usage:
    python scripts/compile_single_prompt.py -i data/sessions_wip/v47_first40.jsonl \\
        -o outputs/COMPILED_LG_v47_40x3/compiled_prompts
Then pass `--system-prompt-dir <out>` to src.data.evaluate_langgraph.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import hashlib
import json
import os
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dotenv import load_dotenv

load_dotenv()

from src.data.costs import compute_cost
from src.data.langgraph_agent import single_agent_system_prompt
from src.data.schema import Sample
from src.data.utils import load_jsonl

STEPS_HEADER = "## Workflow Steps"

COMPILE_PROMPT = """You compile natural-language workflow instructions into an explicit procedure that a small, literal-minded model will follow for every incoming event.

Below is the full system prompt that model receives. Rewrite ONLY its "## Workflow Steps" section. Your output replaces that section; everything else in the prompt (reference data, tool lists) stays as it is.

Write the procedure as numbered steps. Make every step concrete:
- Which events start the workflow, and which are ignored (take no action).
- Which fields to read from the incoming event.
- Each lookup: which tool to call, with which argument, and which fields to take from the result.
- Each branch: the exact condition, what to do when it holds, and what to do when it does not.
- Each count, limit, or rolling window: what to record (with `record_occurrence`, and under which key), when to record it relative to the decision, and how to check it (`count_in_window` / `read_occurrences`).
- Each action: which tool to call, and the value of every argument.

Rules:
- Keep exactly the rules in the instructions. Do not add, drop, or change any rule, threshold, value, or exception.
- Use only the tools listed in the prompt, by their exact names.
- Do not solve any particular event; write the procedure for every event.
- Output only the procedure section, starting with the line "## Workflow Steps". No preamble, no closing remarks.

=== SYSTEM PROMPT ===
{prompt}
=== END ===
"""


def split_steps(prompt: str) -> tuple[str, str, str]:
    """(before, steps_section, after) around the '## Workflow Steps' section."""
    i = prompt.index(STEPS_HEADER)
    m = re.search(r"^## ", prompt[i + len(STEPS_HEADER):], flags=re.M)
    j = i + len(STEPS_HEADER) + m.start() if m else len(prompt)
    return prompt[:i], prompt[i:j], prompt[j:]


def make_client():
    from openai import AzureOpenAI
    return AzureOpenAI(
        azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT") or os.getenv("AZURE_API_BASE", ""),
        api_key=os.getenv("AZURE_OPENAI_API_KEY") or os.getenv("AZURE_API_KEY", ""),
        api_version=(os.getenv("AZURE_OPENAI_API_VERSION")
                     or os.getenv("AZURE_API_VERSION") or "2024-12-01-preview"),
    )


def compile_one(client, model: str, sample: Sample, out_dir: Path) -> dict:
    path = out_dir / f"{sample.sample_id}.md"
    meta_path = out_dir / f"{sample.sample_id}.json"
    if path.exists() and meta_path.exists():
        return json.loads(meta_path.read_text())
    original = single_agent_system_prompt(sample)
    before, _steps, after = split_steps(original)
    resp = client.chat.completions.create(
        model=model, messages=[{"role": "user", "content": COMPILE_PROMPT.format(prompt=original)}])
    text = (resp.choices[0].message.content or "").strip()
    if not text.startswith(STEPS_HEADER):
        raise ValueError(f"{sample.sample_id}: compiled text does not start with {STEPS_HEADER!r}")
    compiled = before + text + "\n\n" + after
    u = resp.usage
    cached = getattr(getattr(u, "prompt_tokens_details", None), "cached_tokens", 0) or 0
    meta = {
        "sample_id": sample.sample_id, "model": model,
        "prompt_tokens": u.prompt_tokens, "completion_tokens": u.completion_tokens,
        "cached_tokens": cached,
        "usd": compute_cost(u.prompt_tokens, u.completion_tokens, model, cached),
        "original_sha256": hashlib.sha256(original.encode()).hexdigest(),
        "compiled_sha256": hashlib.sha256(compiled.encode()).hexdigest(),
        "original_chars": len(original), "compiled_chars": len(compiled),
    }
    path.write_text(compiled)
    meta_path.write_text(json.dumps(meta, indent=1))
    return meta


def main():
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("-i", "--input", required=True)
    p.add_argument("-o", "--out-dir", required=True)
    p.add_argument("--model", default="gpt-5.4")
    p.add_argument("--tc", nargs="+", default=None, help="sample_ids to compile (default: all)")
    p.add_argument("-j", "--parallel", type=int, default=8)
    args = p.parse_args()
    out_dir = Path(args.out_dir); out_dir.mkdir(parents=True, exist_ok=True)
    samples = [Sample.model_validate(r) for r in load_jsonl(args.input)]
    if args.tc:
        samples = [s for s in samples if s.sample_id in set(args.tc)]
    client = make_client()
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.parallel) as pool:
        metas = list(pool.map(lambda s: compile_one(client, args.model, s, out_dir), samples))
    total = sum(m["usd"] or 0 for m in metas)
    print(f"compiled {len(metas)} workflows with {args.model}: "
          f"{sum(m['prompt_tokens'] for m in metas)} in / {sum(m['completion_tokens'] for m in metas)} out tokens, ${total:.2f}")


if __name__ == "__main__":
    main()
