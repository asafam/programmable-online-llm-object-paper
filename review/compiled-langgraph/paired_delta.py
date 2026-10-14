"""Paired compiled-minus-original LangGraph single deltas, cluster bootstrap over samples."""
import json, pathlib, random, sys
sys.path.insert(0, 'scripts')
import milestone_report as mr
cells = mr.load_cells(pathlib.Path('outputs/COMPILED_LG_v47_40x3/report_root'))
def per_sample(rows, gate_only):
    agg = {}
    for r in rows:
        for e in r['events']:
            if e.get('infra_error'): continue  # same exclusion as milestone_report.judged
            if gate_only and not (e.get('is_gate_trigger') or e.get('is_gate_flip')): continue
            a = agg.setdefault(r['sample_id'], [0, 0]); a[0] += mr._passed(e); a[1] += 1  # first judge vote, as milestone_report scores every arm
    return agg
out = {}
for name, gate in (('overall', False), ('decisive', True)):
    A = per_sample(cells['langgraph_single'], gate); B = per_sample(cells['langgraph_single_compiled'], gate)
    S = sorted(set(A) & set(B))
    rate = lambda d, s: sum(d[x][0] for x in s) / max(1, sum(d[x][1] for x in s))
    delta = rate(B, S) - rate(A, S)
    rng = random.Random(0); boots = []
    for _ in range(2000):
        s = [rng.choice(S) for _ in S]; boots.append(rate(B, s) - rate(A, s))
    boots.sort()
    out[name] = dict(original=rate(A, S), compiled=rate(B, S), delta=delta, ci=(boots[50], boots[1949]), samples=len(S),
                     worse=sum(rate(B,[x]) < rate(A,[x]) for x in S), better=sum(rate(B,[x]) > rate(A,[x]) for x in S))
    print(f"{name:9} original {100*out[name]['original']:.1f}  compiled {100*out[name]['compiled']:.1f}  "
          f"delta {100*delta:+.1f} pp [95% CI {100*boots[50]:+.1f}, {100*boots[1949]:+.1f}]  "
          f"workflows worse/better: {out[name]['worse']}/{out[name]['better']} of {len(S)}")
json.dump(out, open('outputs/COMPILED_LG_v47_40x3/paired_delta.json', 'w'), indent=1)
