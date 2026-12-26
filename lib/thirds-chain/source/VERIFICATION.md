# Workshop verification

**Status:** independently checked teaching draft; not a learner-tested qualification.

- Run `python build_figures.py` to regenerate the 14 original SVGs (no downloaded inputs).
- Run `python build_reader.py` (requires Pandoc) to produce the self-contained illustrated HTML edition from the canonical Markdown.
- Run `python verify_workshop.py` to reproduce interval/closure, cyclic-family, seventh-window, pentatonic-completion, spelling, instrument-coordinate, subset-placement and artifact-integrity checks. Result: PASS.
- Rendered all 13 SVGs in Inkscape and inspected the resulting gallery. Queried actual rendered bounds for 537 text elements: none extended outside the viewBox, and no pair had overlapping text bounds exceeding 2 pixels in both directions. Corrected the distinction between scale and third-chain order, and minor/dominant extension role labels, before the final check.
- HTML: 14 embedded SVG elements; table of contents anchors resolve; no relative provenance URLs remain. Full desktop/mobile browser screenshots could not be obtained in the available environment; responsive layout was specified but has not been browser-qualified.
- Overview revision (R2): a standalone conceptual chapter precedes the ten original sections; the entire source from numbered Section 1 through the back matter is byte-identical to R1. The new Figure 0 is original and teaches prefixes, shifted windows and the full-cycle/scale-order distinction. Its 35 actual rendered text bounds passed Inkscape overflow and collision checks; the overview examples (D triad, Dmaj9, A7 window, full closure and transposition) are verified by the independent arithmetic checks. Existing diagrams 1–13 remain unchanged. The updated portable edition has 14 embedded figures and no unresolved internal anchors. Native site integration and subsequent live verification of this revision are separate from these canonical checks.
- No source diagrams or musical performances were acquired; no source artwork or copyrighted music is reproduced. No physical playing, recorded audio comparison or learner-utility measurement was performed. The suggested practice checks in the workshop are the next validation, not completed evidence.

Canonical content is `README.md`. The portable HTML is a generated reading edition; SVGs and the generator are editable originals. The workshop is supplementary and does not change AMF's governed systems or core curriculum.
