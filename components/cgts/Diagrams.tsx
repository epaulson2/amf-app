// Deterministic Sprint 01 diagrams. Every coordinate is computed from lib/cgts/music.ts; nothing is hand-placed
// artwork. Note circles use the canonical interval-above-E colours with white labels on a dark outline ring;
// voices are distinguished by lane labels and line style, never by colour.
import {
  colorFor, MIDDLE, midi, MOTIF, QUARTER_PULSE, RHYTHMS, SEED_GRID, SLOT_LABELS, SOLMIZATION_AXIS, stops, cyclicGaps,
  type RhythmId,
} from '@/lib/cgts/music'

const INK = '#192333'
const INK2 = '#4a5566'
const RULE = '#cdbfa8'
const COPPER = '#8a4a22'
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

function Note({ x, y, pitch, label, r = 17 }: { x: number; y: number; pitch: string; label?: string; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={colorFor(pitch)} stroke={INK} strokeOpacity={0.55} strokeWidth={1.5} />
      {/* White label with a dark halo: canonical fills stay unchanged, label contrast is carried by the halo. */}
      <text x={x} y={y + 5.5} textAnchor="middle" fontFamily={SANS} fontSize={r > 15 ? 15.5 : 13} fontWeight={800} fill="#fff"
        stroke="#141c29" strokeOpacity={0.8} strokeWidth={2.6} strokeLinejoin="round" paintOrder="stroke">{label ?? pitch}</text>
    </g>
  )
}

function Frame({ id, w, h, title, desc, children }: { id: string; w: number; h: number; title: string; desc: string; children: React.ReactNode }) {
  return (
    <svg className="cg-diagram" viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby={`${id}-t ${id}-d`} xmlns="http://www.w3.org/2000/svg">
      <title id={`${id}-t`}>{title}</title>
      <desc id={`${id}-d`}>{desc}</desc>
      {children}
    </svg>
  )
}

// ---- M / M-home contour: semitone-scaled vertical axis, note order horizontally ------------------------------
export function ContourDiagram({ id, alt }: { id: string; alt: string }) {
  const lo = midi('E4'), hi = midi('G4')
  const W = 560, H = 250, top = 52, unit = 34 // px per semitone
  const yOf = (p: string) => top + (hi - midi(p)) * unit
  const panels = [
    { key: 'M', title: 'M — open ending', x0: 40 },
    { key: 'M-home', title: 'M-home — answer', x0: 300 },
  ] as const
  const gridPitches = ['G4', 'F♯4', 'F4', 'E4']
  return (
    <Frame id={id} w={W} h={H} title="M and M-home contours" desc={alt}>
      {panels.map(p => {
        const notes = MOTIF[p.key]
        const xs = notes.map((_, i) => p.x0 + 40 + i * 80)
        return (
          <g key={p.key}>
            <text x={p.x0 + 120} y={24} textAnchor="middle" fontFamily="Georgia, serif" fontSize={17} fill={INK}>{p.title}</text>
            {gridPitches.map(g => (
              <g key={g}>
                <line x1={p.x0 + 18} x2={p.x0 + 222} y1={yOf(g)} y2={yOf(g)} stroke={RULE} strokeDasharray={g === 'F4' ? '2 5' : undefined} />
              </g>
            ))}
            <polyline points={notes.map((n, i) => `${xs[i]},${yOf(n.pitch)}`).join(' ')} fill="none" stroke={INK} strokeWidth={2} />
            {notes.map((n, i) => <Note key={i} x={xs[i]} y={yOf(n.pitch)} pitch={n.pitch} label={n.pitch.replace(/\d/, '')} />)}
            {notes.map((n, i) => (
              <text key={`s${i}`} x={xs[i]} y={H - 54} textAnchor="middle" fontFamily={SANS} fontSize={13} fill={INK2}>{`${n.pitch} · ${n.string}/${n.fret}`}</text>
            ))}
            {notes.slice(1).map((n, i) => {
              const d = midi(n.pitch) - midi(notes[i].pitch)
              return (
                <text key={`d${i}`} x={(xs[i] + xs[i + 1]) / 2} y={(yOf(n.pitch) + yOf(notes[i].pitch)) / 2 - 10} textAnchor="middle"
                  fontFamily={SANS} fontSize={12} fill={COPPER} fontWeight={600}>{`${d > 0 ? '+' : '−'}${Math.abs(d)}`}</text>
              )
            })}
          </g>
        )
      })}
      {gridPitches.map(g => (
        <text key={g} x={30} y={yOf(g) + 4} textAnchor="end" fontFamily={SANS} fontSize={11} fill={INK2}>{g}</text>
      ))}
      <text x={W / 2} y={H - 26} textAnchor="middle" fontFamily={SANS} fontSize={12} fill={INK2}>
        {`Vertical step = 1 semitone (${hi - lo} between E4 and G4) · numbers = semitones moved`}
      </text>
      <text x={W / 2} y={H - 9} textAnchor="middle" fontFamily={SANS} fontSize={12} fill={INK2}>Labels below: sounding pitch · string/fret</text>
    </Frame>
  )
}

// ---- Shared eight-slot grid helpers ----------------------------------------------------------------------------
const GX0 = 128, GSTEP = 52
const gx = (slot: number) => GX0 + slot * GSTEP + GSTEP / 2

function SlotHeader({ y }: { y: number }) {
  return (
    <g>
      {SLOT_LABELS.map((l, i) => (
        <text key={i} x={gx(i)} y={y} textAnchor="middle" fontFamily={SANS} fontSize={14} fontWeight={i % 2 === 0 ? 700 : 400} fill={INK}>{l}</text>
      ))}
    </g>
  )
}

function SlotGuides({ y1, y2 }: { y1: number; y2: number }) {
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={GX0 + i * GSTEP} x2={GX0 + i * GSTEP} y1={y1} y2={y2} stroke={RULE} strokeWidth={i % 2 === 0 ? 1.2 : 0.8} strokeDasharray={i % 2 === 0 ? undefined : '3 4'} />
      ))}
    </g>
  )
}

// ---- Combined seed: B0 + M/R1, optional B3 -----------------------------------------------------------------------
export function SeedDiagram({ id, alt }: { id: string; alt: string }) {
  const W = 560, H = 280
  const lanes = [
    { key: 'upper', label: 'Upper (m)', y: 70, dash: undefined as string | undefined, row: SEED_GRID.upper },
    { key: 'middle', label: 'Middle (i) — optional', y: 136, dash: '6 4', row: SEED_GRID.middle },
    { key: 'bass', label: 'Bass (p)', y: 202, dash: undefined, row: SEED_GRID.bass },
  ]
  return (
    <Frame id={id} w={W} h={H} title="The combined seed" desc={alt}>
      <SlotHeader y={30} />
      <SlotGuides y1={42} y2={228} />
      {lanes.map(l => {
        const segs: { start: number; end: number; pitch: string }[] = []
        l.row.forEach((c, i) => {
          if (c !== 'H' && c !== 'R') segs.push({ start: i, end: i + 1, pitch: c })
          else if (c === 'H' && segs.length) segs[segs.length - 1].end = i + 1
        })
        return (
          <g key={l.key}>
            <text x={8} y={l.y + 4} fontFamily={SANS} fontSize={12.5} fontWeight={700} fill={INK}>{l.label.split(' — ')[0]}</text>
            {l.label.includes('optional') && <text x={8} y={l.y + 20} fontFamily={SANS} fontSize={11.5} fill={INK2}>optional</text>}
            {segs.map((s, k) => (
              <line key={k} x1={gx(s.start)} x2={GX0 + s.end * GSTEP - 4} y1={l.y} y2={l.y} stroke={INK} strokeOpacity={0.55}
                strokeWidth={5} strokeLinecap="round" strokeDasharray={l.dash} />
            ))}
            {l.row.map((c, i) => (c === 'R' ? (
              <text key={`r${i}`} x={gx(i)} y={l.y + 5} textAnchor="middle" fontFamily={SANS} fontSize={13} fill={INK2}>rest</text>
            ) : null))}
            {segs.map((s, k) => <Note key={`n${k}`} x={gx(s.start)} y={l.y} pitch={s.pitch} label={s.pitch.replace(/\d/, '')} />)}
          </g>
        )
      })}
      <text x={W / 2} y={H - 28} textAnchor="middle" fontFamily={SANS} fontSize={12} fill={INK2}>
        Circle = attack · bar = nominal hold · dashed bar = optional voice
      </text>
      <text x={W / 2} y={H - 10} textAnchor="middle" fontFamily={SANS} fontSize={12} fill={INK2}>
        {`Upper E4 1/0, G4 1/3, F♯4 1/2 · middle ${MIDDLE.pitch} ${MIDDLE.string}/${MIDDLE.fret} · bass E2 6/0`}
      </text>
    </Frame>
  )
}

// ---- R0–R3 against the pulse --------------------------------------------------------------------------------------
export function RhythmsDiagram({ id, alt }: { id: string; alt: string }) {
  const rows: { label: string; sub: string; slots: readonly number[]; muted?: boolean }[] = [
    { label: 'Pulse', sub: 'quarters', slots: QUARTER_PULSE },
    ...(Object.keys(RHYTHMS) as RhythmId[]).map(k => ({
      label: k, sub: RHYTHMS[k].status === 'core' ? 'core' : 'explore', slots: RHYTHMS[k].slots, muted: RHYTHMS[k].status !== 'core',
    })),
  ]
  const W = 640, rowH = 50, top = 50, H = top + rows.length * rowH + 40
  return (
    <Frame id={id} w={W} h={H} title="R0 to R3 against the quarter pulse" desc={alt}>
      <SlotHeader y={30} />
      <SlotGuides y1={40} y2={top + rows.length * rowH - 12} />
      {rows.map((r, k) => {
        const y = top + k * rowH + 12
        const st = k === 0 ? [] : stops(r.slots)
        const gaps = k === 0 ? [] : cyclicGaps(r.slots)
        return (
          <g key={r.label} opacity={r.muted ? 0.85 : 1}>
            <text x={8} y={y + 1} fontFamily={SANS} fontSize={14} fontWeight={700} fill={INK}>{r.label}</text>
            <text x={8} y={y + 17} fontFamily={SANS} fontSize={11.5} fill={INK2}>{r.sub}</text>
            <line x1={GX0} x2={GX0 + 8 * GSTEP} y1={y} y2={y} stroke={RULE} />
            {Array.from({ length: 8 }, (_, i) => (r.slots.includes(i)
              ? <circle key={i} cx={gx(i)} cy={y} r={11} fill={k === 0 ? '#76848C' : INK} stroke={k === 0 ? INK : 'none'} strokeOpacity={0.5} />
              : <circle key={i} cx={gx(i)} cy={y} r={3} fill={RULE} />))}
            {st.map(s => (
              <text key={`s${s}`} x={gx(s) + 15} y={y - 9} fontFamily={SANS} fontSize={11} fontWeight={700} fill={COPPER}>s</text>
            ))}
            {k > 0 && <text x={GX0 + 8 * GSTEP + 12} y={y + 5} fontFamily={SANS} fontSize={13} fill={INK}>{gaps.join('+')}</text>}
          </g>
        )
      })}
      <text x={W / 2} y={H - 26} textAnchor="middle" fontFamily={SANS} fontSize={12} fill={INK2}>
        ● attack · small dot = no new attack (not a rest) · s = stop
      </text>
      <text x={W / 2} y={H - 9} textAnchor="middle" fontFamily={SANS} fontSize={12} fill={INK2}>
        Numbers on the right = cyclic gaps in eighths, including the seam to the next beat 1
      </text>
    </Frame>
  )
}

// ---- Emotional Map: the original relative-major axis, LA central ---------------------------------------------------
export function AxisDiagram({ id, alt }: { id: string; alt: string }) {
  const W = 620, H = 210, x0 = 52, step = 86
  const pc = (p: string) => `${p}4` // colour depends on pitch class only
  return (
    <Frame id={id} w={W} h={H} title="Relative-major stability axis with LA central" desc={alt}>
      <text x={x0 - 20} y={26} fontFamily={SANS} fontSize={13} fontWeight={600} fill={INK}>← more stable (author’s model)</text>
      <text x={W - 32} y={26} textAnchor="end" fontFamily={SANS} fontSize={13} fontWeight={600} fill={INK}>less stable (author’s model) →</text>
      <line x1={x0 - 22} x2={W - 30} y1={62} y2={62} stroke={INK} strokeWidth={1.4} />
      <line x1={x0 + 3 * step} x2={x0 + 3 * step} y1={38} y2={168} stroke={COPPER} strokeWidth={1.6} strokeDasharray="4 4" />
      <text x={x0 + 3 * step} y={186} textAnchor="middle" fontFamily={SANS} fontSize={12} fill={COPPER} fontWeight={700}>centre: LA</text>
      {SOLMIZATION_AXIS.map((s, i) => {
        const x = x0 + i * step
        return (
          <g key={s.syllable}>
            <rect x={x - 26} y={49} width={52} height={26} rx={13} fill="#fffdf8" stroke={INK} strokeWidth={s.syllable === 'LA' ? 2.2 : 1} />
            <text x={x} y={67} textAnchor="middle" fontFamily={SANS} fontSize={14} fontWeight={700} fill={INK}>{s.syllable}</text>
            <Note x={x} y={108} pitch={pc(s.pitch)} label={s.pitch} r={18} />
            <text x={x} y={150} textAnchor="middle" fontFamily={SANS} fontSize={13} fill={INK2}>{`E-degree ${s.eDegree}`}</text>
          </g>
        )
      })}
      <text x={W / 2} y={H - 6} textAnchor="middle" fontFamily={SANS} fontSize={11.5} fill={INK2}>
        G-major solmization (G = DO). Circle colour = interval above E (canonical palette), not an emotion.
      </text>
    </Frame>
  )
}

export function Diagram({ kind, id, alt }: { kind: 'contour' | 'seed' | 'rhythms' | 'axis'; id: string; alt: string }) {
  if (kind === 'contour') return <ContourDiagram id={id} alt={alt} />
  if (kind === 'seed') return <SeedDiagram id={id} alt={alt} />
  if (kind === 'rhythms') return <RhythmsDiagram id={id} alt={alt} />
  return <AxisDiagram id={id} alt={alt} />
}
