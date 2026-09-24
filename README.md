# POLO paper — ICLR format

The main file is `main.tex` in this directory. It uses the official
ICLR 2027 template in anonymous review mode; the template files are unchanged.
The existing `pages/` and `artifacts/` directories remain in place.

Build with the vendored tectonic (no system TeX needed):

```sh
./.tools/tectonic/tectonic --only-cached --keep-logs main.tex
```

The compiled paper is `main.pdf`. Enable `\iclrfinalcopy` in the preamble only
for a camera-ready version. The template prints ICLR 2027 in the header.
Template source: https://media.iclr.cc/Conferences/ICLR2027/iclr-2027-style-files.zip
Missing bibliography keys are listed in a TODO comment beside the bibliography.
