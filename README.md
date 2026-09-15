# POLO paper — ICLR format

The main file is `main.tex` in this directory. It now uses the supplied
ICLR 2026 template in anonymous review mode; the template files are unchanged.
The existing `pages/` and `artifacts/` directories remain in place.

Build with a TeX installation:

```sh
latexmk -pdf -interaction=nonstopmode main.tex
```

The compiled paper is `main.pdf`. Enable `\iclrfinalcopy` in the preamble only
for a camera-ready version. The supplied template prints ICLR 2026 in the header.
Missing bibliography keys are listed in a TODO comment beside the bibliography.
