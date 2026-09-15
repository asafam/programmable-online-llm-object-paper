# POLO introduction timeline

Editorial diagram with Times New Roman regular and bold lettering and yellow, green, and red message bubbles following the user's illustrated reimbursement-program reference. It uses Rough.js, small schematic robot marks, speech bubbles, and padlocked private-state areas. Text remains editable in SVG and selectable in PDF. Maya's timeline requests use blue iMessage-style bubbles with white text; the modification uses a purple bubble and white cogwheel. The timeline is a thick filled arrow shape. Key amounts and outcomes are enlarged. There is no program title or definition text. Object cards use compact, precise borders.

Expense Approver and Student Allowance appear at both event times. Coordinator appears only in the second snapshot, when the expense is escalated. Expense Approver checks Student Allowance and escalates to Coordinator when needed. Maya's per-conference state is one counter, $180 before the first depicted expense and $380 afterwards. The second expense exceeds the $500 allowance, so that counter remains $380 and the Coordinator queues the request. The diagram simplifies message exchanges and omits final approval/commit acknowledgments.

The lower comparison uses memory after the first depicted expense. Maya's separate transcript entries ($80, $100, $200) are interleaved with other people and unrelated messages. Filtering and summing produces $380; POLO directly reads its current $380 counter. The raw entries do not appear in POLO's state. These are illustrative values, not measured framework failures.

Files:
- `polo-intro-timeline.pdf`: vector illustration with embedded, selectable text.
- `polo-intro-timeline.svg`: self-contained SVG with embedded fonts and editable text.
- `polo-intro-timeline.png`: preview.
- `polo-intro-timeline.js`: deterministic editable drawing source.
- `polo-intro-timeline.py`: ReportLab PDF renderer, using the SVG's nonzero fill rule.
- `polo-intro-timeline.json`: vector paths and labels.
- `font-widths.json`: per-font metrics used to fit and wrap labels.

Rebuild:
```sh
npm ci --ignore-scripts
node polo-intro-timeline.js
python3 polo-intro-timeline.py
pdftoppm -scale-to 1900 -singlefile -png polo-intro-timeline.pdf polo-intro-timeline
```
Python requires ReportLab; preview rendering requires Poppler. The figure is not yet inserted into the manuscript.

Fonts: Times New Roman Regular/Bold, a close stylistic match to the user's serif handbook reference. Both SVG and PDF embed the fonts from the macOS system font directory. Rebuilding requires Times New Roman at the paths declared in the generators. IBM Plex Mono is retained for transcript entries (`IBMPlexMono-OFL.txt`). Timeline bubbles retain their left tails and use muted navy and plum; other shapes use fine, precise borders and pale fills. Yellow bubbles indicate requests; green indicates within the allowance; red indicates over the allowance. The latter is escalated for review, not finally rejected.

The timeline contains two expense requests (3 and 26 March), then a purple cogwheel message changing the allowance to $600 for the first conference. The two object snapshots precede that change and retain the $500 rule. The time axis is a filled arrow shape.

The compact layout removes the inactive Coordinator and its label, all definition boxes, and the program title. Robots are small head marks. Transcript memory retains monospaced entries but has no filename, editor title bar, or line-number gutter.

This revision replaces the whiteboard line style with an editorial serif design. The time axis stays a filled arrow, while borders and communication arrows are fine and precise. No title, definitions, or inactive Coordinator are restored.

Current graph revision: agent cards and all enclosing boxes are removed. Smaller serif labels and italic annotations accompany directed edges. Agent medallions have role badges. Each private state is a validated JSON object in syntax-colored IBM Plex Mono, without a frame. The $180 to $380 update is an annotation beside the current JSON state, not a second stored value.

Three-stage network revision: each event has the same five-agent graph (Expense Approver, Student Allowance, Department Budget, Payments, Coordinator). Dark links show exchanges for that event; pale links preserve the topology. Stage 3 changes the first-conference allowance from 500 to 600 while the spending counter and pending review remain unchanged. Budget and payment totals are illustrative (380, within a 10000 budget). Soft agent portraits replace armored icons. Every node carries valid JSON state; only the currently relevant Maya/conference entry is shown.

Selected icon: the user supplied a black outlined robot head with an antenna, circular eyes and rectangular ear pieces. The diagram recreates that shape as vectors at all 16 agent positions. People, visors, bodies and role badges are removed; all layout and state values remain unchanged.

Left-column revision: the bottom comparison is replaced by a compact vertical comparison of POLO and transcript memory. POLO explicitly reads an NL definition and authors its own initial schema; events update values and decisions read them. The transcript accumulates mixed history and reconstructs the value at decision time. Each agent pair has one link rather than separate query/reply arrows. Three graph snapshots and their states are unchanged.

User-specified states: APPROVED has Payments paid=180 and Department Budget spend=1800. PENDING REVIEW has Expense Approver pending=[200] and Department Budget spend=4400 (unspecified Payments state remains paid=380). RULE UPDATED has allowance=600 for conf1, Maya/conf1=580, Department Budget spend=7350, Coordinator queue=[], and Payments paid=580. The rule-update graph shows rechecking and paying the held expense; the former retained-spending caption is removed. Timeline messages use #0044ff, modification #4c00ff, and active graph connections #ff6d00. Time is outside the right arrowhead.

Expense message blue updated to #1768ff. Orange incoming arrows now connect timeline markers 1 and 2 to their Expense Approver labels, with clear spacing above the labels.

Reference-inspired left column: a document icon marks the NL definition; downward arrows connect reading, schema authorship, state initialization, event updates and reads. The transcript comparison stays at the bottom left. All JSON blocks have subtle neutral backgrounds. Changed rows are highlighted: green for the known first-stage spending update, amber for changes from stage 1 to 2, and lilac for changes from stage 2 to 3. Unchanged fields are not highlighted. No other labels, icons or content from the reference image are imported.

Annotation revision: transcript memory now appears in an editor-style panel with line numbers and a Memory header. Agent heads have a soft silver fill and white eyes. The schema-authoring explanation uses embedded Arial Bold. The final downward arrow and readout in the POLO sidebar are replaced with the bold label “Structured, Self-Authored, State Memory.” Times New Roman remains the general font, and JSON and transcript content remain IBM Plex Mono.

The rule-update arrow now starts at timeline marker 3, then follows the upper/right route to Student Allowance. APPROVED, PENDING REVIEW, and RULE UPDATED use Arial Bold, matching the left-column state-memory label.

Timeline bubbles now follow the supplied iPhone-message reference: rounder corners, smoothly tapered lower-left tails, and white Arial message text. Expense blue (#1768ff), modification purple (#4c00ff), and the graph typography are preserved.

All three outcome labels are aligned at the bottom on the same baseline. The secondary sentence under RULE UPDATED is removed.
