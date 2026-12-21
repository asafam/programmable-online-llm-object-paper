# T660 (writer): copy of runs/experiment-2/T632/make_fig.py plus a dotted 'POLO incl. compile' line (polo_in per_event, already computed there). Only OUT and that line differ.
"""T632: input tokens by event position, POLO from the T609 paper-row runs, baselines from outputs/memory/per_call_data.
Free: reads saved files only. Run from repo root:
  env -u OPENAI_API_KEY .venv/bin/python runs/experiment-2/T632/make_fig.py
POLO: usage.jsonl settle rows (usage.input already includes cached_input), mapped to events by time:
event i window = (ts[i-1]+0.05, ts[i]+0.05] from results.jsonl.progress.jsonl (ts = the event's last call + ~0.01 s).
The last base event before the first post_mod event has ts but no calls (its work lands after the instruction change) and the first post_mod window holds the instruction-change calls: both events are left out of every curve (the boundary is unreliable).
Agent calls = every model except gemini (scoring judge) and the compile models (gpt-5.4, claude-*).
"""
import csv, json, sys, bisect
from collections import defaultdict
from pathlib import Path
R = Path("/Users/asaf/Workspace/biu/programmable-online-llm-objects")
RUN = R/"runs/experiment-1/T609-program-signature/paper10/run"
OUT = Path("/private/tmp/claude-501/s/820669607148/scratchpad/figout")
PCD = R/"outputs/memory/per_call_data"
sys.path.insert(0, str(R/"outputs/OC_REALTOKENS_V2/analysis"))
RED = "#963f45"
STYLE = {"letta": ("s", "#505050"), "langgraph": ("^", "#616161"), "openclaw": ("*", "#737373"), "crewai": ("D", "#858585")}
def smooth(v, radius=7):
    return [sum(v[max(0, i-radius):i+radius+1])/len(v[max(0, i-radius):i+radius+1]) for i in range(len(v))]
S1 = "s8 s12 s13 s14 s21 s25 s26".split()
S2 = "s24 s31 s35".split()
runs = []
for s in S1+S2:
    runs += [(s, "r1", f"on_{s}_r{1 if s in S1 else 2}"), (s, "r3", f"on_{s}_r3"), (s, "r4", f"on_{s}_r4")]
def is_compile(m): return m == "gpt-5.4" or m.startswith("claude")
def is_judge(m): return m.startswith("gemini")
rows = []   # per event: dict
audit = defaultdict(int)
for s, rr, d in runs:
    p = RUN/d
    prog = [json.loads(l) for l in open(p/"results.jsonl.progress.jsonl")]
    ts = [r["ts"] for r in prog]
    use = [json.loads(l) for l in open(p/"usage.jsonl")]
    settle = [u for u in use if u["kind"] == "settle"]
    audit["reserve_rows_skipped"] += len(use)-len(settle)
    n = len(prog)
    first_pm = next((i for i, r in enumerate(prog) if r["role"] == "post_mod"), None)
    ev = [dict(sample=s, run=rr, pos=i+1, eid=prog[i]["event_id"], role=prog[i]["role"], calls=0, tok=0, ccalls=0, ctok=0, excl=(first_pm is not None and i in (first_pm-1, first_pm))) for i in range(n)]
    wins = defaultdict(list)
    for u in settle:
        if u.get("error"): audit["settle_with_error"] += 1
        if not u.get("usage"): audit["settle_no_usage_skipped"] += 1; continue
        m = u["model"]; t = u["time"]
        if is_judge(m): audit["judge_calls_excluded"] += 1; continue
        i = bisect.bisect_left(ts, t-0.05)   # first event whose ts+0.05 >= t
        if i >= n: audit["unmapped_after_last_event"] += 1; continue
        wins[i].append((t, m, u["usage"]["input"]))
    for i, cl in wins.items():
        for t, m, x in cl:
            if is_compile(m): ev[i]["ccalls"] += 1; ev[i]["ctok"] += x
            else: ev[i]["calls"] += 1; ev[i]["tok"] += x
    rows += ev
    # one-time compile tokens (all compile calls in the run, incl. mod compile)
    audit["compile_calls_total"] += sum(1 for u in settle if is_compile(u["model"]) and u.get("usage"))
    audit[f"ctok_{s}_{rr}"] = sum(u["usage"]["input"] for u in settle if is_compile(u["model"]) and u.get("usage"))
audit["runs"] = len(runs); audit["events"] = len(rows)
audit["events_with_zero_agent_calls"] = sum(1 for e in rows if e["calls"] == 0)
audit["excluded_mod_boundary_events"] = sum(e["excl"] for e in rows)
audit["zero_call_events_not_excluded"] = [(e["sample"],e["run"],e["pos"]) for e in rows if e["calls"]==0 and not e["excl"]]
# ---- POLO per position
def agg(rows):
    pe = defaultdict(list); pc_t = defaultdict(int); pc_n = defaultdict(int); pc_t_in = defaultdict(int); pc_n_in = defaultdict(int); pe_in = defaultdict(list)
    for e in rows:
        if e["excl"]: continue
        pe[e["pos"]].append(e["tok"]); pe_in[e["pos"]].append(e["tok"]+e["ctok"])
        pc_t[e["pos"]] += e["tok"]; pc_n[e["pos"]] += e["calls"]
        pc_t_in[e["pos"]] += e["tok"]+e["ctok"]; pc_n_in[e["pos"]] += e["calls"]+e["ccalls"]
    return pe, pe_in, pc_t, pc_n, pc_t_in, pc_n_in
pe, pe_in, pc_t, pc_n, pc_t_in, pc_n_in = agg(rows)
polo = {"per_event": {p: (sum(v)/len(v), len(v)) for p, v in pe.items()},
        "per_call": {p: (pc_t[p]/pc_n[p], pc_n[p]) for p in pc_n if pc_n[p]}}
polo_in = {"per_event": {p: (sum(v)/len(v), len(v)) for p, v in pe_in.items()},
           "per_call": {p: (pc_t_in[p]/pc_n_in[p], pc_n_in[p]) for p in pc_n_in if pc_n_in[p]}}
# ---- baselines from per_call_data (per call rows with sample, run, event)
LABEL = [("letta_single", "Letta · single", "letta", "single"), ("letta_multi", "Letta · multi", "letta", "multi"),
         ("langgraph_single", "LangGraph · single", "langgraph", "single"), ("langgraph_multi", "LangGraph · multi", "langgraph", "multi"),
         ("openclaw_single", "OpenClaw · single", "openclaw", "single"), ("openclaw_multi", "OpenClaw · multi", "openclaw", "multi"),
         ("crewai_single", "CrewAI · single", "crewai", "single"), ("crewai_multi", "CrewAI · multi", "crewai", "multi")]
base = {}
for name, *_ in LABEL:
    f = PCD/f"{name}.csv"
    if not f.exists(): continue
    ev_t = defaultdict(int); ev_n = defaultdict(int)
    for r in csv.DictReader(open(f)):
        k = (r["run"], r["sample_id"], r["event_id"], int(r["event_position"]))
        ev_t[k] += int(r["prompt_tokens"]); ev_n[k] += int(r["calls"])
    pe_b = defaultdict(list); ct = defaultdict(int); cn = defaultdict(int)
    for k, t in ev_t.items():
        pe_b[k[3]].append(t); ct[k[3]] += t; cn[k[3]] += ev_n[k]
    base[name] = {"per_event": {p: (sum(v)/len(v), len(v)) for p, v in pe_b.items()},
                  "per_call": {p: (ct[p]/cn[p], cn[p]) for p in cn if cn[p]}}
# ---- CSV
last = max(max(polo["per_call"]), max(max(b["per_call"]) for b in base.values()))
for basis in ("per_event", "per_call"):
    pass
OUT.mkdir(exist_ok=True)
with open(OUT/"plotted_values.csv", "w", newline="") as fh:
    w = csv.writer(fh); w.writerow(["basis", "series", "event_position", "mean_input_tokens", "n"])
    for basis in ("per_event", "per_call"):
        for name, d in [("POLO (compile out, main)", polo), ("POLO (compile in, extra)", polo_in)] + [(n, base[n]) for n, *_ in LABEL if n in base]:
            m = d[basis] if basis in d else d
            for p in sorted(m): w.writerow([basis, name, p, round(m[p][0], 1), m[p][1]])
# ---- plots
import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
def plot(basis, stem, ylabel, ylim, ticks):
    fig, ax = plt.subplots(figsize=(3.2, 2.35), dpi=300, facecolor="white")
    handles = []
    for i, (name, label, style, topo) in enumerate(LABEL):
        if name not in base: continue
        m = base[name][basis]; xs = sorted(m)
        marker, color = STYLE[style]
        h, = ax.plot(xs, smooth([m[x][0] for x in xs]), color=color, linestyle="-" if topo == "single" else "--", linewidth=1.2, alpha=0.6,
                     marker=marker, markersize=3.2 if marker != "*" else 5, markevery=(i % 9, 9), label=label.replace(" · "," "))
        handles.append(h)
    m = polo[basis]; xs = sorted(m)
    h, = ax.plot(xs, smooth([m[x][0] for x in xs]), color=RED, linewidth=1.8, marker="o", markersize=3, markevery=(4, 9), label="POLO (runtime)")
    handles.append(h)
    mi = polo_in[basis]; xi = sorted(mi)
    h2, = ax.plot(xi, smooth([mi[x][0] for x in xi]), color=RED, linestyle=":", linewidth=1.8, label="POLO (full)")
    handles.append(h2)
    ax.set_facecolor("white"); ax.grid(False); ax.spines[["top", "right"]].set_visible(False)
    ax.set_xlim(1, last); ax.set_yscale("log"); ax.set_ylim(*ylim)
    ax.set_yticks(ticks, labels=[f"{v:,}" if v < 1000 else (f"{v//1000}k" if v < 1e6 else f"{v//10**6}M") for v in ticks])
    ax.minorticks_off(); ax.tick_params(colors="#404040", labelsize=7)
    ax.set_ylabel("Mean input tokens per event (log)", fontsize=7.5); ax.set_xlabel("Event position in run", fontsize=7.5)
    ax.legend(handles, [h.get_label() for h in handles], ncol=3, frameon=False, loc="lower center", fontsize=5.7, handlelength=1.5, labelspacing=0.2, columnspacing=0.5, handletextpad=0.4, borderaxespad=0.1)
    fig.subplots_adjust(left=0.17, right=0.98, top=0.98, bottom=0.17)
    for ext in ("png", "pdf"): fig.savefig(OUT/f"{stem}.{ext}", facecolor="white")
    plt.close(fig)
top_e = max(v for d in [polo]+list(base.values()) for v, _ in d["per_event"].values())
plot("per_event", "tokens_compact", "", (250, max(1e6, top_e*1.25)), [3000, 10000, 30000, 100000, 300000, 1000000])
