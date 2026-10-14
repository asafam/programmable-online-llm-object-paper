"""GPT-5.4 (compiler) exposure in the reported POLO run: share of agent calls, tokens, and cost.

Source: programmable-online-llm-objects/outputs/runs_20260923_v47_campaign/runs/nanorouter
(40 workflows x 3 runs, git d3058c98). The Gemini scoring judge is not an agent call and is excluded.
"""
import collections, glob, gzip, json, os, sys
REPO = '/Users/asaf/Workspace/biu/programmable-online-llm-objects'
sys.path.insert(0, REPO)
os.chdir(REPO)  # compute_cost reads config/pricing.yaml relative to the repo
from src.data.costs import compute_cost
RUN = f'{REPO}/outputs/runs_20260923_v47_campaign/nanorouter'

# Opening words of the corrective-recompile directives appended to a plan prompt
# (config/prompts/llm_objects/planner_ast.yaml).
RECOMPILE_MARKS = ("A capped constraint's decision MUST be encoded",
                   'Your previous plan never reaches',
                   'Your previous plan for this behavior contained NO step that ACTS')

def job_of(system):
    s = system.lstrip()
    if s.startswith('You are a planner'):
        return 'plan recompile' if any(m in s for m in RECOMPILE_MARKS) else 'plan compile (new kind)'
    if s.startswith('You are the MEMORY SCHEMA compiler'): return 'memory-schema compile'
    if s.startswith('You are the TOOL CONTRACT compiler'): return 'tool-contract compile'
    if s.startswith("You are reading the behavior of the LLM-object"): return 'behavior read'
    if s.startswith('You decide whether an inbound external event satisfies a pending `wait`'): return 'wait match'
    return 'other'

agg = collections.defaultdict(collections.Counter)
per_run = collections.defaultdict(collections.Counter)
events = 0
runs = sorted(glob.glob(f'{RUN}/rep*/[0-9]*-*/model-calls.jsonl.gz'))
for f in runs:
    d = os.path.dirname(f)
    rows = {}
    with open(f'{d}/results.jsonl') as fh:
        for l in fh:
            r = json.loads(l)
            if 'events' in r: rows[(r['tc_id'], r.get('run_index'))] = r  # last row per test case wins
    events += sum(len(r['events']) for r in rows.values())
    with gzip.open(f, 'rt') as fh:
        for l in fh:
            try: r = json.loads(l)
            except Exception: continue
            model = r.get('model') or ''
            if 'gemini' in model: continue  # scoring judge
            m = r.get('messages') or []
            sysmsg = (m[0].get('content') if m else '') or ''
            u = (r.get('response') or {}).get('usage') or {}
            pi = u.get('prompt_tokens') or 0; po = u.get('completion_tokens') or 0
            cc = (u.get('prompt_tokens_details') or {}).get('cached_tokens') or 0
            key = (model, job_of(sysmsg) if model == 'gpt-5.4' else '')
            a = agg[key]
            a['calls'] += 1; a['in'] += pi; a['out'] += po; a['cached'] += cc
            a['usd'] += compute_cost(pi, po, model, cc) or 0
            if model == 'gpt-5.4': per_run[d][key[1]] += 1

tot = collections.Counter()
for a in agg.values(): tot.update(a)
g = collections.Counter()
for (model, _), a in agg.items():
    if model == 'gpt-5.4': g.update(a)
out = {
    'runs': len(runs), 'events': events,
    'total': dict(tot), 'gpt54': dict(g),
    'share_calls': g['calls'] / tot['calls'],
    'share_in_tokens': g['in'] / tot['in'],
    'share_out_tokens': g['out'] / tot['out'],
    'share_all_tokens': (g['in'] + g['out']) / (tot['in'] + tot['out']),
    'share_uncached_in_tokens': (g['in'] - g['cached']) / (tot['in'] - tot['cached']),
    'share_usd': g['usd'] / tot['usd'] if tot['usd'] else None,
    'by_model_job': {f'{k[0]}|{k[1]}': dict(v) for k, v in sorted(agg.items())},
    'gpt54_calls_per_run_by_job': {
        j: sum(c[j] for c in per_run.values()) / len(runs)
        for j in sorted({j for c in per_run.values() for j in c})},
}
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'compiler_exposure.json'), 'w'), indent=1)
print(f"{out['runs']} runs, {events} events")
for k in ['share_calls','share_in_tokens','share_out_tokens','share_all_tokens','share_uncached_in_tokens','share_usd']:
    print(f'{k:28}{100*out[k]:6.2f}%')
print(f"gpt-5.4 calls per event: {g['calls']/events:.3f};  events per plan compile (new + recompile): {events/(agg[('gpt-5.4','plan compile (new kind)')]['calls']+agg[('gpt-5.4','plan recompile')]['calls']):.1f}")
print('gpt-5.4 calls per workflow run, by job:', {k: round(v,1) for k,v in out['gpt54_calls_per_run_by_job'].items()})
for k, v in out['by_model_job'].items():
    print(f"{k:40}{v['calls']:>9}{v['in']/1e6:>9.1f}M in{v['out']/1e6:>8.1f}M out  ${v['usd']:.2f}")
