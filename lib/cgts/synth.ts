// Synthesis for Learning-lesson listening stations (Web Audio). Pure scheduling code with no React or imports, so the
// same functions drive the in-page player and the offline waveform verification (OfflineAudioContext) used as
// evidence for CGTS-01H F05. The default envelope is exactly the Lesson 1 sound (ported from AMF day-01-textbook
// render.py); `sustain`, `tail` and `returnBars` are opt-in per pattern and never change a pattern that omits them.

export type SynthEvent = [number, number, string, number]
export type SynthPattern = {
  bars: number; timbre?: 'pluck' | 'tone'; click?: boolean; events: SynthEvent[]
  sustain?: boolean; tail?: number; returnBars?: number
}

const SEMI: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
/** Equal-tempered frequency of a sounding pitch name such as "E2", "F#4" or "F♯4" (A4 = 440 Hz). */
export function freqOf(p: string): number {
  const m = /^([A-G])(#|♯|b|♭)?(\d)$/.exec(p)
  if (!m) throw new Error(`CGTS: bad pitch ${p}`)
  const midi = 12 * (Number(m[3]) + 1) + SEMI[m[1]] + (m[2] === '#' || m[2] === '♯' ? 1 : m[2] ? -1 : 0)
  return 440 * Math.pow(2, (midi - 69) / 12)
}

type Shape = { sustain: boolean; ring: number }
/**
 * One note. Default (Lesson 1): attack to 0.48×level, exponential fall to 0.012×level just before the written end,
 * then out. `sustain`: the note stays clearly audible until a 60 ms release at its written end — a stable level for
 * the plain 'tone', and a gentle string-like decay (never below about −10.5 dB of its attack) for 'pluck'.
 * `ring` > 0 (seconds): instead of releasing at the written end, the note decays freely for `ring` seconds — the
 * unmetered closing ring after the last bar.
 */
function note(ctx: BaseAudioContext, out: AudioNode, t: number, level: number, duration: number, freq: number, timbre: 'pluck' | 'tone', shape?: Shape) {
  const harmonics = timbre === 'pluck' ? [1, 0.52, 0.3, 0.14, 0.09, 0.055] : [1, 0.24, 0.11]
  const norm = harmonics.reduce((a, b) => a + b, 0)
  const env = ctx.createGain()
  const peak = Math.max(0.001, level * 0.48)
  env.gain.setValueAtTime(0.0001, t)
  env.gain.exponentialRampToValueAtTime(peak, t + 0.008)
  let stopAt = t + duration
  if (!shape || (!shape.sustain && !shape.ring)) {
    env.gain.exponentialRampToValueAtTime(Math.max(0.00015, level * 0.012), t + duration - 0.035)
    env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  } else if (!shape.sustain) {
    // Closing ring without analytical sustain: the Lesson 1 decay, stretched over the written length plus the ring.
    const end = t + duration + shape.ring
    env.gain.exponentialRampToValueAtTime(Math.max(0.00015, level * 0.012), end - 0.035)
    env.gain.exponentialRampToValueAtTime(0.0001, end)
    stopAt = end
  } else {
    const held = shape.sustain
      ? (timbre === 'tone' ? peak * 0.8 : peak * Math.max(0.3, Math.pow(0.75, duration)))
      : peak
    if (shape.ring > 0) {
      // Written duration at the held level, then a free decay outside the meter.
      if (timbre === 'tone') env.gain.linearRampToValueAtTime(held, t + duration)
      else env.gain.exponentialRampToValueAtTime(held, t + duration)
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration + shape.ring)
      stopAt = t + duration + shape.ring
    } else {
      const rel = Math.min(0.06, duration * 0.25)
      if (timbre === 'tone') env.gain.linearRampToValueAtTime(held, t + duration - rel)
      else env.gain.exponentialRampToValueAtTime(held, t + duration - rel)
      env.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    }
  }
  env.connect(out)
  harmonics.forEach((h, i) => {
    const osc = ctx.createOscillator(), g = ctx.createGain()
    osc.type = 'sine'; osc.frequency.value = freq * (i + 1); g.gain.value = h / norm
    osc.connect(g); g.connect(env); osc.start(t); osc.stop(stopAt + 0.01)
  })
}

function tick(ctx: BaseAudioContext, out: AudioNode, t: number, beat: number) {
  const o = ctx.createOscillator(), g = ctx.createGain()
  o.type = 'sine'; o.frequency.value = beat % 4 === 0 ? 1320 : 1040
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.095, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.065)
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.07)
}

export type Timeline = { metered: number; returnBeats: number; tailBeats: number; total: number }
/** Beats of each segment: the written pattern, the optional seam return, the optional unmetered tail. */
export function timeline(p: SynthPattern): Timeline {
  const metered = p.bars * 4, returnBeats = (p.returnBars ?? 0) * 4, tailBeats = p.tail ?? 0
  return { metered, returnBeats, tailBeats, total: metered + returnBeats + tailBeats }
}

/** Schedule a whole pattern starting at `start` (seconds); returns its timeline. */
export function schedulePattern(ctx: BaseAudioContext, out: AudioNode, p: SynthPattern, tempo: number, start: number): Timeline {
  const spb = 60 / tempo
  const tl = timeline(p)
  const timbre = p.timbre ?? 'pluck'
  const custom = !!(p.sustain || p.tail || p.returnBars)
  const events: SynthEvent[] = [...p.events]
  if (tl.returnBeats) {
    for (const [b, d, pitch, lv] of p.events) if (b < tl.returnBeats) events.push([b + tl.metered, Math.min(d, tl.returnBeats - b), pitch, lv])
  }
  const end = tl.metered + tl.returnBeats
  for (const [b, dur, pitch, level] of events) {
    const last = tl.tailBeats > 0 && Math.abs(b + dur - end) < 1e-6
    const shape = custom ? { sustain: !!p.sustain, ring: last ? tl.tailBeats * spb : 0 } : undefined
    note(ctx, out, start + b * spb, level, Math.max(0.06, dur * spb), freqOf(pitch), timbre, shape)
  }
  if (p.click) for (let b = 0; b < end; b++) tick(ctx, out, start + b * spb, b)
  return tl
}

/** Position label for the player: metered bars, then the seam return, then the unmetered ring. */
export function positionLabel(p: SynthPattern, beat: number): string {
  const tl = timeline(p)
  if (beat < tl.metered) return `Bar ${Math.min(p.bars, Math.floor(beat / 4) + 1)} · beat ${(Math.floor(beat) % 4) + 1}`
  if (beat < tl.metered + tl.returnBeats) {
    const r = beat - tl.metered
    return `Return to bar ${Math.floor(r / 4) + 1} · beat ${(Math.floor(r) % 4) + 1} (loop seam)`
  }
  return 'Closing ring · outside the meter'
}

/** Render a pattern offline (for verification); master gain 0.65 as in the player. */
export async function renderOffline(p: SynthPattern, tempo = 60, sampleRate = 22050): Promise<Float32Array> {
  const tl = timeline(p)
  const secs = 0.15 + tl.total * (60 / tempo) + 0.3
  const ctx = new OfflineAudioContext(1, Math.ceil(secs * sampleRate), sampleRate)
  const out = ctx.createGain()
  out.gain.value = 0.65; out.connect(ctx.destination)
  schedulePattern(ctx, out, p, tempo, 0.15)
  const buf = await ctx.startRendering()
  return buf.getChannelData(0)
}
