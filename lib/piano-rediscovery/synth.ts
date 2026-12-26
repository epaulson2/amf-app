// Piano Rediscovery demonstration sound (Web Audio). Pure scheduling code, no imports: the same file drives the
// in-page listening player (AudioContext) and the offline video soundtrack (OfflineAudioContext in the renderer,
// loaded with its types stripped), so the video and the website play identical notes with an identical timbre.
// It is a simple additive piano-like tone — a synthesized demonstration, not a piano recording.

export type SynthNote = { pitch: number; t: number; dur: number; hand: 'rh' | 'lh' }

const PARTIALS = [1, 0.46, 0.24, 0.13, 0.07, 0.04]
const NORM = PARTIALS.reduce((a, b) => a + b, 0)
const INHARMONIC = 0.00035

/** Peak level per hand: the left-hand foundation sits a little below the right-hand choice. */
export const LEVEL = { rh: 0.24, lh: 0.17 } as const

function freq(midi: number) { return 440 * Math.pow(2, (midi - 69) / 12) }

/** One note: 4 ms attack, natural exponential decay (longer for low notes, faster for upper partials), and a
 * 0.2 s damper release at the written end, so rests are audible as silence. */
export function scheduleNote(ctx: BaseAudioContext, out: AudioNode, n: SynthNote, start: number, level = 1) {
  const f0 = freq(n.pitch)
  const t0 = start + n.t
  const end = t0 + Math.max(0.05, n.dur)
  const decay = 1.1 + 2.4 * Math.max(0, Math.min(1, (84 - n.pitch) / 48)) // seconds to about -27 dB
  const peak = (LEVEL[n.hand] * level) / NORM
  PARTIALS.forEach((amp, i) => {
    const k = i + 1
    const f = k * f0 * Math.sqrt(1 + INHARMONIC * k * k)
    if (f > 9000) return
    const osc = ctx.createOscillator(), g = ctx.createGain()
    osc.type = 'sine'; osc.frequency.value = f
    const a = peak * amp
    const tau = decay / (1 + 0.55 * i) / 3
    g.gain.setValueAtTime(0, t0)
    g.gain.linearRampToValueAtTime(a, t0 + 0.004)
    g.gain.setTargetAtTime(0, t0 + 0.004, tau)
    g.gain.setTargetAtTime(0, end, 0.06)
    osc.connect(g); g.connect(out)
    osc.start(t0); osc.stop(end + 0.5)
  })
}

/** Schedule a list of notes at `start` (context seconds); returns the written end in seconds after `start`. */
export function scheduleNotes(ctx: BaseAudioContext, out: AudioNode, notes: SynthNote[], start: number, level = 1): number {
  for (const n of notes) scheduleNote(ctx, out, n, start, level)
  return notes.reduce((m, n) => Math.max(m, n.t + n.dur), 0)
}
