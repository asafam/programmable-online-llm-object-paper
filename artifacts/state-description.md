# The state of an LLM-object

This note describes the state of an LLM-object in POLO. Every statement comes from the paper or from the code in the runtime repository. The prompts that create and use the state are in `artifacts/prompts/` and `artifacts/compiler-prompt.txt`.

## 1. What the state is

- Each object has its own state. No other object can read it. Other objects send messages instead.
- The state is a typed record. A key has a name and a type. The types are `str`, `int`, `float`, `bool`, `datetime`, `date`, `list[...]` and `dict[...]`.
- The state keeps current values. A running total is one number. A rule that counts over a time window keeps the dated entries of that window. The state does not keep the messages that produced the values.
- The state persists. It stays between messages, and it is the only thing that survives a message.

## 2. Who writes the schema

- No developer writes the schema. The compiler model (`GPT-5.4`) writes it from the object's NL instructions.
- In the evaluated benchmark runs, each compiled program declares a `class State(TypedDict)` with one line for each key the program keeps. The compile prompt asks for this (see `compiler-prompt.txt`, part 4).
- A later version of the runtime adds one prompt per object that writes one shared `State` class for all programs of the object (`prompts/02-state-schema.txt`). A key that holds records has a comment that names the record's fields, for example `# fields: item [text], amount [float], period [text], time [datetime]`.
- The schema example in that prompt is:

```
class State(TypedDict):
    purchases: list[dict[str, object]]  # something the user bought # fields: item [text], amount_paid [float], time [datetime]
    budgets: dict[str, dict[str, object]]  # a spending limit the user set # fields: item [text], amount [float], period [text], time [datetime]
```

## 3. How a message uses it

1. The router picks the stored program for the message kind. A new kind gets a new program.
2. The program is one function: `def run(message, original_message, event_time, state, <typed parameters>)`. The `state` argument is the object's state.
3. One LLM call reads the typed parameters from the message before the program starts.
4. The program reads and updates `state`. It decides when to call an LLM and how to use the result.
5. When the program ends, the runtime saves the state. It discards the processing trace.

## 4. Examples from the paper

These are the saved state of one workflow (concession review) after event 10 (221 tokens) and after event 60 (297 tokens). Lists over a time window keep only recent entries, and pending items leave the state once decided.

After event 10:

```
concession-feed:   pending: {REQ-1004: {submitter: Darius Metz, sum: 5000}, REQ-1006: {submitter: Carys Evans, sum: 4000}}
pool counter:      granted_concessions: [{when: Jan 12, id: REQ-1001, amount: 8000}, {Jan 15, REQ-1002, 8000}]
directorate:       {Amara-Diop: [{Jan 12, REQ-1001, 8000}], Benoit Claire: [{Jan 15, REQ-1002, 8000}]}
```

After event 60 (people with an empty list are not shown):

```
concession-feed:   pending: {REQ-1018, REQ-1021, REQ-1019, REQ-1020: {submitter, sum}, REQ-1013: {}}
pool counter:      granted_concessions: [{Mar 29, REQ-1028, 7000}, {Apr 5, REQ-1031, 8000}]
directorate:       {Jules Perrin: [{Mar 29, REQ-1028, 7000}]}
```

The state stays small. The input of the small model stays at about 13k tokens per event, across the whole session (Figure 3 of the paper).

## 5. When the definition changes

- A change to the instructions does not reset the state (`modify_definition` in the runtime).
- The change makes every stored program of the object invalid, because programs are stored per definition version. The next message of each kind gets a new program, compiled under the new definition. The compiler receives the old program as the base of the update, and keeps its `# handles:` line.

## 6. Limits to know about

- The compiler writes the schema, so a wrong schema is a compile fault. The error analysis of the paper counts such faults as program faults (69% of failed events).
- In the Memora study, a self-authored schema and a hand-authored schema are not distinguishable (Section 6.3 of the paper).
