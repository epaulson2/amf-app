# Sprint 01 — Original study scorebook and listening library

[Overview](overview.md) · [Learning](learning-index.md) · [Practice](practice-index.md)

Fourteen original, purpose-built studies; 60 BPM, 4/4, standard guitar tuning (E2 A2 D3 G3 B3 E4). The study-scorebook JSON is the authoritative exact event source; every SVG shows onset, intended duration and string/fret position; MusicXML expresses sounding pitch with guitar TAB technical indications (import into notation software; not a print-ready engraved edition). An intended note hold is not a promise of equal acoustic sustain. Silence remains part of the bar. Pitch labels are actual sounding octaves, string 1 is highest, fret 0 open, beat & is the eighth subdivision. Original synthesized plucks are timing and pitch aids, not a guitarist, AL, or effects recording. Part files use the same timeline as the composite, for auditory separation and comparison.

| Lesson | Study | Bars | Visual grid | MusicXML | Listen | Isolated parts |
|---|---|---|---|---|---|---|
| [1](lesson-01-practice.md) | Invitation — original two-bar phrase | 2 | [Grid](assets/01-invitation.svg) | [Score](assets/01-invitation.musicxml) | [MP3](assets/01-invitation.mp3) | — |
| [2](lesson-02-practice.md) | Pulse, division and silence | 4 | [Grid](assets/02-count.svg) | [Score](assets/02-count.musicxml) | [MP3](assets/02-count.mp3) | — |
| [3](lesson-03-practice.md) | Pitch, string and note endings | 4 | [Grid](assets/03-voice.svg) | [Score](assets/03-voice.musicxml) | [MP3](assets/03-voice.mp3) | — |
| [4](lesson-04-practice.md) | Em, C/E, C and return — isolated harmony laboratory | 4 | [Grid](assets/04-landmarks.svg) | [Score](assets/04-landmarks.musicxml) | [MP3](assets/04-landmarks.mp3) | — |
| [5](lesson-05-practice.md) | Two-bar flexible loop reference | 2 | [Grid](assets/05-ground.svg) | [Score](assets/05-ground.musicxml) | [MP3](assets/05-ground.mp3) | — |
| [6](lesson-06-practice.md) | Anchor and answering voice | 2 | [Grid](assets/06-dialogue.svg) | [Score](assets/06-dialogue.musicxml) | [MP3](assets/06-dialogue.mp3) | [1](assets/06-dialogue-part-1.mp3) · [2](assets/06-dialogue-part-2.mp3) |
| [7](lesson-07-practice.md) | Week 1: invitation and breath | 4 | [Grid](assets/07-small-journey.svg) | [Score](assets/07-small-journey.musicxml) | [MP3](assets/07-small-journey.mp3) | [1](assets/07-small-journey-part-1.mp3) · [2](assets/07-small-journey-part-2.mp3) |
| [8](lesson-08-practice.md) | Two directions of Em and C | 4 | [Grid](assets/08-direction.svg) | [Score](assets/08-direction.musicxml) | [MP3](assets/08-direction.mp3) | — |
| [9](lesson-09-practice.md) | Two-beat A/B relatives and transfer | 3 | [Grid](assets/09-cells.svg) | [Score](assets/09-cells.musicxml) | [MP3](assets/09-cells.mp3) | — |
| [10](lesson-10-practice.md) | R0 and R1 — group starts on a single pitch | 4 | [Grid](assets/10-groups.svg) | [Score](assets/10-groups.musicxml) | [MP3](assets/10-groups.mp3) | — |
| [11](lesson-11-practice.md) | Same pitches and onsets, two note-ending treatments | 2 | [Grid](assets/11-character.svg) | [Score](assets/11-character.musicxml) | [MP3](assets/11-character.mp3) | — |
| [12](lesson-12-practice.md) | Same ground, two living alternatives | 4 | [Grid](assets/12-keep.svg) | [Score](assets/12-keep.musicxml) | [MP3](assets/12-keep.mp3) | [1](assets/12-keep-part-1.mp3) · [2](assets/12-keep-part-2.mp3) |
| [13](lesson-13-practice.md) | Seed, answer, fragment, return | 4 | [Grid](assets/13-seed.svg) | [Score](assets/13-seed.musicxml) | [MP3](assets/13-seed.mp3) | — |
| [14](lesson-14-practice.md) | First Light — eight-bar illustrative original model | 8 | [Grid](assets/14-first-light.svg) | [Score](assets/14-first-light.musicxml) | [MP3](assets/14-first-light.mp3) | [1](assets/14-first-light-part-1.mp3) · [2](assets/14-first-light-part-2.mp3) |

## Reproduction and provenance

[Exact original event data](assets/study-scorebook.json) · [Audio manifest](assets/audio-manifest.json) · [Reproducible generator](assets/render.py) · [Concept diagrams generator](assets/concepts.py). Requires Python, NumPy and ffmpeg for score/audio generation. All musical phrases were authored for this sprint; isolated chord-pair and one-pitch rhythm experiments teach generic harmony/rhythm, not existing songs. No external music recordings or scores are embedded. The 8-bar First Light is a model to analyze and vary; your own M01 output can use other notes and contours. [Authorship and checks](authoring-and-verification.md).
