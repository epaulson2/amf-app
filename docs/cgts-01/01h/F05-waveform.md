# CGTS-01H F05 — offline waveform evidence

Every station pattern was rendered offline (Chromium OfflineAudioContext, 22.05 kHz, 60 quarter beats/min, master gain 0.65 as in the player) with the
baseline synthesizer (c1d946e `Listen.tsx`) and the candidate synthesizer (`lib/cgts/synth.ts`, the module the player itself uses).
Levels are the fundamental of the named pitch (Goertzel, Hann window, 100 ms unless stated), in dBFS; "re peak" is relative to the whole pattern's peak sample.

- Patterns without the new flags: **75 of 75** render an identical 10 ms RMS envelope (0.0 dB difference at 0.1 dB resolution); changed: 0.
- Lesson 1: all 6 patterns identical (1/anchor/anchor-steady, 1/anchor/anchor-change, 1/reading/reading-q, 1/reading/reading-e, 1/reading/reading-m, 1/b0/b0). Lesson 1 sound preserved.
- Flagged patterns (analytical sustain / seam return / closing ring): 55.

| Probe | Pattern | Pitch @ beat | Before dBFS | After dBFS | After re peak |
|---|---|---|---|---|---|
| L3 hold: G4 late in beat 3 | L3 beat-three/b3-hold | G4 @ 2.75 | -49.3 | -25.2 | -12.5 |
| L3 rest: G4 late in beat 3 | L3 beat-three/b3-rest | G4 @ 2.75 | -107.1 | -98.3 | -85.6 |
| L3 reattack: G4 late in beat 3 | L3 beat-three/b3-reattack | G4 @ 2.75 | -45.6 | -22.7 | -10.0 |
| L3 hold: G4 just before 3 | L3 beat-three/b3-hold | G4 @ 1.95 | -36.1 | -23.2 | -10.5 |
| L3 hold: G4 just after 3 | L3 beat-three/b3-hold | G4 @ 2.1 | -38.6 | -23.6 | -10.9 |
| L3 reattack: G4 just after 3 | L3 beat-three/b3-reattack | G4 @ 2.1 | -23.8 | -21 | -8.3 |
| L5 tie held: E4 at beat 2.1 | L5 tie/tie-held | E4 @ 2.1 | -34 | -22.6 | -6.6 |
| L5 untied: E4 at beat 2.1 | L5 tie/tie-untied | E4 @ 2.1 | -24.1 | -21.3 | -5.3 |
| L5 tie held: E4 at 2.75 | L5 tie/tie-held | E4 @ 2.75 | -48.3 | -24.3 | -8.3 |
| L5 short: E4 at 2.75 | L5 tie/tie-short | E4 @ 2.75 | -180 | -180 | -164 |
| L10 B1 ringing: E2 at 2.75 | L10 bass-pair/b1 | E2 @ 2.75 | -52.3 | -29.6 | -14.5 |
| L10 B1 replaced: E2 at 2.75 | L10 bass-pair/b1-replaced | E2 @ 2.75 | -115.5 | -93 | -73.5 |
| L11 held: E4 at beat 6 | L11 contexts/held-e | E4 @ 6 | -45.9 | -29.7 | -18.9 |
| L11 held: G3 at beat 7.5 | L11 contexts/held-e | G3 @ 7.5 | -53.7 | -33.4 | -22.6 |
| L12 ring: E4 late in beat 3 | L12 space/ring-e4 | E4 @ 2.75 | -48.3 | -24.3 | -8.3 |
| L12 silence: E4 late in beat 3 | L12 space/silence-e4 | E4 @ 2.75 | -180 | -180 | -164 |
| L14 echo-2: note late | L14 echo/echo-2 | E4 @ 1.75 | -28 | -16.5 | -2.4 |
| L13 loop: E4 on returned bar 1 | L13 journey/core-loop | E4 @ 48.3 | -180 | -29.6 | -16.8 |
| L13 close: E4 1.5 beats after barline | L13 journey/core-close | E4 @ 49.5 | -180 | -40 | -27.2 |
| L13 close: E2 1.5 beats after barline | L13 journey/core-close | E2 @ 49.5 | -180 | -42.8 | -30.0 |
| L7 close: E4 1.5 beats after barline | L7 form/form-close | E4 @ 17.5 | -180 | -40 | -27.2 |
| L14 ending: E4 1.5 beats after barline | L14 variants/ending | E4 @ 17.5 | -180 | -40 | -27.2 |
| L14 looping: E4 on returned bar 1 | L14 variants/original | E4 @ 16.3 | -180 | -29.6 | -16.8 |
| L13 core-close: E4 at bar 1 beat 1 (unchanged) | L13 journey/core-close | E4 @ 0.3 | -29.6 | -29.6 | -16.8 |
| L3 hold: G4 at the beat-3 boundary (30 ms) | L3 beat-three/b3-hold | G4 @ 1.985 (30 ms) | -36.7 | -23.3 | -10.6 |
| L3 reattack: G4 at the beat-3 boundary (30 ms) | L3 beat-three/b3-reattack | G4 @ 1.985 (30 ms) | -72.4 | -71.5 | -58.8 |
| L5 tie held: E4 at the beat-3 boundary (30 ms) | L5 tie/tie-held | E4 @ 1.985 (30 ms) | -31.5 | -22.3 | -6.3 |
| L5 untied: E4 at the beat-3 boundary (30 ms) | L5 tie/tie-untied | E4 @ 1.985 (30 ms) | -72.4 | -71.1 | -55.1 |
| L11 B3 ringing then released | L11 middle/b3-alone | B3 @ 3.25 | -54.7 | -32 | -12.6 |
| L11 B3 after release on &4 | L11 middle/b3-alone | B3 @ 3.85 | -180 | -180 | -160.6 |

−180 dBFS = digital silence (the note is not sounding). Interpretation in the closure receipt.
