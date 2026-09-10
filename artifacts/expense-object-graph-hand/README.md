# Expense-program figure

Uses the Rough.js strokes, Architects Daughter font, and hand-drawn geometry of the user-provided `programmable-online-llm-objects/artifacts/sequence-diagram/figure_hand_generator.js` reference. The font was recovered from its embedded SVG. The reference files are unchanged.

Rounded white boxes name the nine LLM-objects above a divider and describe their private state below it. Solid arrows connect objects, lighter lines route notification requests, and dashed arrows connect external university systems.

To rebuild in this directory:

```sh
npm install --ignore-scripts
node expense-object-graph-hand.js
python3 expense-object-graph-hand.py
pdftoppm -scale-to 1800 -singlefile -png expense-object-graph-hand.pdf expense-object-graph-hand
```

The Python renderer requires `reportlab`. The JavaScript source writes a self-contained SVG and intermediate vector data. The Python source renders those same paths to PDF, embedding the font. A fixed sequence of Rough.js seeds makes the output reproducible. The paper includes the vector PDF.
