# Workshop verification

**Status:** independently checked teaching draft; not a learner-tested qualification.

- Run `python build_figures.py` to regenerate the 13 original SVGs (no downloaded inputs).
- Run `python build_reader.py` (requires Pandoc) to produce the self-contained illustrated HTML edition from the canonical Markdown.
- Run `python verify_workshop.py` to reproduce interval/closure, cyclic-family, seventh-window, pentatonic-completion, spelling, instrument-coordinate, subset-placement and artifact-integrity checks. Result: PASS.
- Rendered all 13 SVGs in Inkscape and inspected the resulting gallery. Queried actual rendered bounds for 537 text elements: none extended outside the viewBox, and no pair had overlapping text bounds exceeding 2 pixels in both directions. Corrected the distinction between scale and third-chain order, and minor/dominant extension role labels, before the final check.
- HTML: 13 embedded SVG elements; table of contents anchors resolve; no relative provenance URLs remain. Full desktop/mobile browser screenshots could not be obtained in the available environment; responsive layout was specified but has not been browser-qualified.
- No source diagrams or musical performances were acquired; no source artwork or copyrighted music is reproduced. No physical playing, recorded audio comparison or learner-utility measurement was performed. The suggested practice checks in the workshop are the next validation, not completed evidence.

Canonical content is `README.md`. The portable HTML is a generated reading edition; SVGs and the generator are editable originals. The workshop is supplementary and does not change AMF's governed systems or core curriculum.
