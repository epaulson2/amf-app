// Month 1 teaching figures. Deterministic SVG drawn from the score data in lib/piano-rediscovery/figures-month1.ts
// (nothing hand-placed is a musical fact). CGTS visual standard: light surface, clear labels, generous spacing,
// canonical AMF interval fills with an explicit reference and a non-colour cue (role letters, marker shapes,
// outlines, hatching). Piano keyboards are drawn at true layout: groups of two and three black keys.
import { INTERVAL_COLORS } from '@/lib/cgts/music'
import {
  FIGURES, keyboardLayout, attackHoldRest, cMajorPalette, commonTones, dottedVsTriplet, eMajorMinor, figureById, measure9Roles, pulsePatterns,
  questionAnswer, seam, tripletCell,
} from '@/lib/piano-rediscovery/figures-month1'

const INK = '#192333', INK2 = '#4a5566', RULE = '#cdbfa8', CARD = '#fffdf8', COPPER = '#8a4a22', HOME = '#e9edf2'
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', SERIF = 'Georgia, "Times New Roman", serif'
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B']
const name = (m: number) => NAMES[m % 12] + String(Math.floor(m / 12) - 1)
const BLACK = new Set([1, 3, 6, 8, 10])
const ROLE: Record<number, string> = { 0: 'R', 3: '♭3', 4: '3', 7: '5' }

function Svg({ id, w, h, title, desc, children }: { id: string; w: number; h: number; title: string; desc: string; children: React.ReactNode }) {
  return (
    <svg className="pr-fig__svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby={`${id}-t ${id}-d`} xmlns="http://www.w3.org/2000/svg">
      <title id={`${id}-t`}>{title}</title>
      <desc id={`${id}-d`}>{desc}</desc>
      <defs>
        <pattern id={`${id}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="7" height="7" fill={CARD} /><line x1="0" y1="0" x2="0" y2="7" stroke={RULE} strokeWidth="2.4" />
        </pattern>
        <marker id={`${id}-arr`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={INK} />
        </marker>
      </defs>
      {children}
    </svg>
  )
}
const T = ({ x, y, s = 15, w = 400, a = 'start', f = SANS, c = INK, children }: { x: number; y: number; s?: number; w?: number; a?: 'start' | 'middle' | 'end'; f?: string; c?: string; children: React.ReactNode }) =>
  <text x={x} y={y} fontSize={s} fontWeight={w} textAnchor={a} fontFamily={f} fill={c}>{children}</text>

/** Marker with white role label on a canonical fill (dark halo for contrast). Square = left hand, circle = right. */
function Mark({ x, y, hand, semis, label, shared, optional }: { x: number; y: number; hand: 'lh' | 'rh'; semis: number; label: string; shared?: boolean; optional?: boolean }) {
  const fill = INTERVAL_COLORS[((semis % 12) + 12) % 12]
  if (optional) return (
    <g>
      <circle cx={x} cy={y} r={13} fill="#fff" stroke={fill} strokeWidth={2.5} strokeDasharray="4 3" />
      <text x={x} y={y + 4.8} textAnchor="middle" fontFamily={SANS} fontSize={13.5} fontWeight={800} fill={INK}>{label}</text>
    </g>
  )
  return (
    <g>
      {hand === 'lh'
        ? <rect x={x - 12} y={y - 12} width={24} height={24} rx={3} fill={fill} stroke={INK} strokeOpacity={0.6} strokeWidth={1.5} />
        : <circle cx={x} cy={y} r={13} fill={fill} stroke={INK} strokeOpacity={0.6} strokeWidth={1.5} />}
      {shared && <circle cx={x} cy={y} r={18} fill="none" stroke={INK} strokeWidth={2} strokeDasharray="3 3" />}
      <text x={x} y={y + 4.8} textAnchor="middle" fontFamily={SANS} fontSize={label.length > 1 ? 11.5 : 13.5} fontWeight={800} fill="#fff"
        stroke="#141c29" strokeOpacity={0.8} strokeWidth={2.4} strokeLinejoin="round" paintOrder="stroke">{label}</text>
    </g>
  )
}

type KMark = { midi: number; hand: 'lh' | 'rh'; ref: number; shared?: boolean; optional?: boolean }
function Keyboard({ x, y, lo, hi, marks, caption }: { x: number; y: number; lo: number; hi: number; marks: KMark[]; caption?: string }) {
  const { whites, xOf, W } = keyboardLayout(lo, hi)
  const H = 118, BH = 72, BW = 15
  const blacks: number[] = []
  for (let m = lo; m <= hi; m++) if (BLACK.has(m % 12)) blacks.push(m)
  return (
    <g transform={`translate(${x} ${y})`}>
      {caption && <T x={0} y={-12} s={15} w={700} f={SERIF}>{caption}</T>}
      {whites.map((m, i) => <rect key={m} x={i * W} y={0} width={W} height={H} fill="#fff" stroke={INK} strokeOpacity={0.55} />)}
      {blacks.map(m => <rect key={m} x={xOf(m) - BW / 2} y={0} width={BW} height={BH} rx={2} fill="#2a2f38" />)}
      {whites.filter(m => m % 12 === 0).map(m => <T key={`c${m}`} x={xOf(m)} y={H + 16} s={11.5} a="middle" c={INK2}>{name(m)}</T>)}
      {marks.map((k, i) => {
        const black = BLACK.has(k.midi % 12)
        return <Mark key={i} x={xOf(k.midi)} y={black ? BH - 16 : H - 20} hand={k.hand} semis={k.midi - k.ref} label={ROLE[((k.midi - k.ref) % 12 + 12) % 12] ?? '•'} shared={k.shared} optional={k.optional} />
      })}
      {marks.map((k, i) => <T key={`n${i}`} x={xOf(k.midi)} y={H + 34} s={13} w={700} a="middle">{name(k.midi)}</T>)}
    </g>
  )
}
function KeyLegend({ x, y, refName }: { x: number; y: number; refName: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={-11} width={18} height={18} rx={3} fill={INTERVAL_COLORS[0]} stroke={INK} strokeOpacity={0.6} />
      <T x={26} y={3} s={13}>left hand</T>
      <circle cx={112} cy={-2} r={9} fill={INTERVAL_COLORS[0]} stroke={INK} strokeOpacity={0.6} />
      <T x={127} y={3} s={13}>right hand</T>
      <T x={0} y={24} s={12.5} c={INK2}>{`R = root · 3 = major third · ♭3 = minor third · 5 = fifth · colour = interval above ${refName}`}</T>
    </g>
  )
}

// ---------------------------------------------------------------------------------------------------------------
function Box({ x, y, w, h, title, sub, kind }: { x: number; y: number; w: number; h: number; title: string; sub?: string; kind: 'written' | 'choice' | 'optional' }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={kind === 'written' ? HOME : '#f6eadb'} stroke={kind === 'written' ? INK : COPPER}
        strokeWidth={kind === 'written' ? 1.6 : 2} strokeDasharray={kind === 'written' ? undefined : kind === 'optional' ? '3 4' : '7 4'} />
      <T x={x + w / 2} y={y + (sub ? 24 : h / 2 + 5)} s={15} w={700} a="middle">{title}</T>
      {sub && sub.split('\n').map((l, i) => <T key={i} x={x + w / 2} y={y + 44 + i * 17} s={12.5} a="middle" c={INK2}>{l}</T>)}
    </g>
  )
}
const Arrow = ({ id, d, dashed }: { id: string; d: string; dashed?: boolean }) =>
  <path d={d} fill="none" stroke={INK} strokeWidth={1.8} strokeDasharray={dashed ? '5 4' : undefined} markerEnd={`url(#${id}-arr)`} />

function HomeExploreReturn({ id, title, desc }: { id: string; title: string; desc: string }) {
  return (
    <Svg id={id} w={760} h={300} title={title} desc={desc}>
      <T x={10} y={26} s={16} w={700} f={SERIF}>Local loop — practice</T>
      <Box x={10} y={40} w={150} h={60} title="Home" sub="familiar phrase" kind="written" />
      <Box x={210} y={40} w={150} h={60} title="Explore" sub="one choice" kind="choice" />
      <Box x={410} y={40} w={150} h={60} title="Home" sub="again" kind="written" />
      <Box x={610} y={40} w={140} h={60} title="Explore" sub="another choice" kind="choice" />
      <Arrow id={id} d="M160 70 H206" /><Arrow id={id} d="M360 70 H406" /><Arrow id={id} d="M560 70 H606" />
      <Arrow id={id} d="M285 100 C285 132, 85 132, 85 104" dashed />
      <T x={185} y={140} s={12.5} a="middle" c={INK2}>return to Home and choose again</T>
      <T x={10} y={186} s={16} w={700} f={SERIF}>Onward route — performance</T>
      <Box x={10} y={200} w={150} h={60} title="Home" sub="written" kind="written" />
      <Box x={210} y={200} w={150} h={60} title="Explore" sub="your departure" kind="choice" />
      <Box x={410} y={200} w={340} h={60} title="The next written passage" sub="continues forward" kind="written" />
      <Arrow id={id} d="M160 230 H206" /><Arrow id={id} d="M360 230 H406" />
      <T x={385} y={285} s={12.5} a="middle" c={INK2}>exact return point, prepared in advance</T>
    </Svg>
  )
}

function ThreeMonths({ id, title, desc }: { id: string; title: string; desc: string }) {
  const months = [
    { m: 'Month 1', q: 'Establish and respond', ch: [['1', 'Making an atmosphere', 'Weeks 1–2'], ['2', 'Let the melody speak', 'Weeks 3–4']], pub: true },
    { m: 'Month 2', q: 'Colour and develop', ch: [['3', 'Same melody, new harmony', 'Weeks 5–6'], ['4', 'Tension, space and return', 'Weeks 7–8']], pub: false },
    { m: 'Month 3', q: 'Navigate and integrate', ch: [['5', 'Make the joins musical', 'Weeks 9–10'], ['6', 'Play the whole musical journey', 'Weeks 11–12']], pub: false },
  ]
  return (
    <Svg id={id} w={780} h={330} title={title} desc={desc}>
      {months.map((mo, i) => {
        const x = 10 + i * 258
        return (
          <g key={mo.m}>
            <T x={x} y={24} s={17} w={700} f={SERIF}>{mo.m}</T>
            <T x={x} y={44} s={13.5} c={INK2}>{mo.q}</T>
            {mo.ch.map(([n, t, w], j) => (
              <g key={n}>
                <rect x={x} y={60 + j * 104} width={240} height={90} rx={8} fill={mo.pub ? HOME : CARD} stroke={mo.pub ? INK : RULE} strokeWidth={mo.pub ? 1.6 : 1.4} strokeDasharray={mo.pub ? undefined : '6 4'} />
                <T x={x + 14} y={86 + j * 104} s={13} w={700} c={INK2}>{`Chapter ${n} · ${w}`}</T>
                <T x={x + 14} y={110 + j * 104} s={15.5} w={700}>{t}</T>
                <T x={x + 14} y={134 + j * 104} s={12.5} c={mo.pub ? INK : INK2}>{mo.pub ? 'Published: Learning + Practice' : 'Forthcoming'}</T>
              </g>
            ))}
          </g>
        )
      })}
      <Arrow id={id} d="M20 300 H760" />
      <T x={20} y={324} s={12.5} c={INK2}>a dependable foundation → colour and expectation → your own route through the whole movement</T>
    </Svg>
  )
}

function PulsePattern({ id, title, desc }: { id: string; title: string; desc: string }) {
  const [a, b] = pulsePatterns()
  const x0 = 150, step = 140
  const row = (y: number, label: string, ev: typeof a) => (
    <g>
      <T x={10} y={y + 5} s={14.5} w={700}>{label}</T>
      <line x1={x0 - 20} x2={x0 + 4 * step - 20} y1={y} y2={y} stroke={RULE} />
      {ev.map((e, i) => <g key={i}><circle cx={x0 + (e[0] / 480) * step} cy={y} r={20} fill={HOME} stroke={INK} strokeWidth={1.6} />
        <T x={x0 + (e[0] / 480) * step} y={y + 5} s={13.5} w={800} a="middle">{name(e[2])}</T></g>)}
    </g>
  )
  return (
    <Svg id={id} w={720} h={210} title={title} desc={desc}>
      <T x={10} y={30} s={13} c={INK2}>quarter pulse</T>
      {[0, 1, 2, 3].map(p => <g key={p}><line x1={x0 + p * step} x2={x0 + p * step} y1={42} y2={190} stroke={RULE} strokeDasharray="3 4" /><T x={x0 + p * step} y={30} s={14} w={700} a="middle">{p + 1}</T></g>)}
      {row(90, 'Model A', a)}
      {row(160, 'Model B', b)}
    </Svg>
  )
}

function AttackHoldRest({ id, title, desc }: { id: string; title: string; desc: string }) {
  const d = attackHoldRest()
  const x0 = 210, step = 120, h = 34
  const lane = (y: number, label: string, ev: typeof d.lh) => {
    const cells: React.ReactNode[] = []
    for (let p = 0; p < 4; p++) {
      const t = p * 480
      const on = ev.find(e => e[0] === t), held = ev.find(e => e[0] < t && e[0] + e[1] > t)
      const x = x0 + p * step
      if (on) cells.push(<g key={p}><rect x={x} y={y} width={step - 6} height={h} rx={4} fill={HOME} stroke={INK} strokeWidth={1.5} /><rect x={x} y={y} width={12} height={h} fill={INK} /><T x={x + 20} y={y + 22} s={13.5} w={700}>{`${name(on[2])} attack`}</T></g>)
      else if (held) cells.push(<g key={p}><rect x={x - 6} y={y} width={step} height={h} fill={HOME} stroke={INK} strokeWidth={1.5} /><T x={x + 10} y={y + 22} s={13} c={INK2}>hold</T></g>)
      else cells.push(<g key={p}><rect x={x} y={y} width={step - 6} height={h} rx={4} fill={`url(#${id}-hatch)`} stroke={INK2} strokeDasharray="3 3" /><T x={x + 10} y={y + 22} s={13} c={INK2}>rest</T></g>)
    }
    return <g><T x={10} y={y + 22} s={14.5} w={700}>{label}</T>{cells}</g>
  }
  return (
    <Svg id={id} w={700} h={230} title={title} desc={desc}>
      {[0, 1, 2, 3].map(p => <T key={p} x={x0 + p * step + 54} y={26} s={14} w={700} a="middle">{`pulse ${p + 1}`}</T>)}
      {lane(46, 'Left hand (E02, E04)', d.lh)}
      {lane(104, 'Right hand, E02', d.e02)}
      {lane(162, 'Right hand, E04', d.e04)}
      <T x={10} y={222} s={12.5} c={INK2}>The left hand keeps its four attacks while the right hand holds or rests.</T>
    </Svg>
  )
}

function CMajorPalette({ id, title, desc }: { id: string; title: string; desc: string }) {
  const p = cMajorPalette()
  const marks: KMark[] = [...p.lh.map(m => ({ midi: m, hand: 'lh' as const, ref: 48 })), ...p.rh.map(m => ({ midi: m, hand: 'rh' as const, ref: 48 }))]
  return (
    <Svg id={id} w={600} h={252} title={title} desc={desc}>
      <Keyboard x={10} y={34} lo={48} hi={83} marks={marks} caption="C major · reference C" />
      <KeyLegend x={10} y={222} refName="C" />
    </Svg>
  )
}

function Subdivision({ id, title, desc }: { id: string; title: string; desc: string }) {
  const trip = tripletCell(2, 'E01')
  const x0 = 140, U = 40
  const row = (y: number, label: string, at: { grid: number; label?: string }[]) => (
    <g>
      <T x={10} y={y + 5} s={14.5} w={700}>{label}</T>
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={x0 + i * U} x2={x0 + i * U} y1={y - (i % 12 === 0 ? 16 : 8)} y2={y + (i % 12 === 0 ? 16 : 8)} stroke={i % 12 === 0 ? INK : RULE} />)}
      <line x1={x0} x2={x0 + 12 * U} y1={y} y2={y} stroke={RULE} />
      {at.map((a, i) => <g key={i}><circle cx={x0 + a.grid * U} cy={y} r={12} fill={INK} /><T x={x0 + a.grid * U} y={y + 34} s={12.5} a="middle" c={INK2}>{a.label ?? String(a.grid)}</T></g>)}
    </g>
  )
  return (
    <Svg id={id} w={660} h={220} title={title} desc={desc}>
      <T x={x0} y={24} s={13} c={INK2}>one quarter-note pulse = 12 equal parts</T>
      {row(70, 'Two eighths', [{ grid: 0 }, { grid: 6 }])}
      {row(150, 'Three triplets', trip.map(t => ({ grid: t.grid, label: `${t.grid} · ${name(t.pitch)}` })))}
      <T x={x0 + 12 * U} y={210} s={12} a="end" c={INK2}>triplet pitches from Lesson 2, E01</T>
    </Svg>
  )
}

function CMajorCSharpMinor({ id, title, desc }: { id: string; title: string; desc: string }) {
  const c = tripletCell(2, 'E01').map(t => t.pitch), cs = tripletCell(2, 'E02').map(t => t.pitch)
  const shared = c.filter(p => cs.includes(p))
  return (
    <Svg id={id} w={540} h={440} title={title} desc={desc}>
      <Keyboard x={10} y={34} lo={53} hi={71} caption="C major (Lesson 2, E01) · reference C"
        marks={c.map(m => ({ midi: m, hand: 'rh' as const, ref: 48, shared: shared.includes(m) }))} />
      <Keyboard x={10} y={234} lo={53} hi={71} caption="C-sharp minor (Lesson 2, E02) · reference C♯"
        marks={cs.map(m => ({ midi: m, hand: 'rh' as const, ref: 49, shared: shared.includes(m) }))} />
      <T x={10} y={414} s={12.5} c={INK2}>Dashed ring = the shared note. R root · 3 major third · ♭3 minor third · 5 fifth.</T>
      <T x={10} y={432} s={12.5} c={INK2}>Colour = interval above each chord’s own root.</T>
    </Svg>
  )
}

function SeamMap({ id, title, desc, lab }: { id: string; title: string; desc: string; lab: 1 | 2 }) {
  const s = seam(lab === 1 ? 2 : 4)
  const pdName = (m: string) => `m. ${m.replace('m', '')}`
  const homeM = s.two.pd[1], nextM = s.two.pd[4]
  const pre = lab === 2
  const x0 = pre ? 120 : 10
  return (
    <Svg id={id} w={pre ? 800 : 690} h={272} title={title} desc={desc}>
      {pre && <Box x={10} y={70} w={96} h={84} title="mm. 5–8" sub={'written\n(your score)'} kind="written" />}
      {pre && <Arrow id={id} d="M106 112 H116" />}
      <Box x={x0} y={70} w={150} h={84} title={pdName(homeM)} sub={lab === 1 ? 'Beethoven, 1802\nbass C♯ octave' : 'Beethoven, 1802\nE-major arrival'} kind="written" />
      <Box x={x0 + 175} y={70} w={130} h={84} title="Bar A" sub={'optional\nfree'} kind="optional" />
      <Box x={x0 + 330} y={70} w={150} h={84} title={lab === 1 ? 'Your bar' : 'Your answer'} sub={'pulses 1–3 yours\npulse 4: rest'} kind="choice" />
      <Box x={x0 + 505} y={70} w={150} h={84} title={pdName(nextM)} sub={lab === 1 ? 'Beethoven, 1802\nbass moves to B' : 'Beethoven, 1802\nG natural (E minor)'} kind="written" />
      <Arrow id={id} d={`M${x0 + 150} 112 H${x0 + 171}`} dashed /><Arrow id={id} d={`M${x0 + 305} 112 H${x0 + 326}`} dashed />
      <Arrow id={id} d={`M${x0 + 150} 100 C${x0 + 200} 40, ${x0 + 280} 40, ${x0 + 326} 92`} />
      <Arrow id={id} d={`M${x0 + 480} 112 H${x0 + 501}`} />
      <T x={x0 + 580} y={60} s={12.5} a="middle" w={700}>onward: downbeat</T>
      <T x={x0 + 240} y={26} s={12.5} a="middle" c={INK2}>one bar (baseline) or two</T>
      <Arrow id={id} d={`M${x0 + 405} 154 C${x0 + 405} 210, ${pre ? 58 : x0 + 75} 210, ${pre ? 58 : x0 + 75} 158`} dashed />
      <T x={x0 + 240} y={226} s={12.5} a="middle" c={INK2}>{lab === 1 ? 'local loop: back to m. 1 (practice)' : 'local loop: back to m. 5, beat 1 (practice)'}</T>
      <T x={10} y={264} s={12.5} c={INK2}>Solid = Beethoven’s bars (1802 first edition) · dashed = AMF inserted bars, never replacing a written bar</T>
    </Svg>
  )
}

function VoiceRoles({ id, title, desc }: { id: string; title: string; desc: string }) {
  const d = measure9Roles()
  const x0 = 230, U = 120
  const lane = (y: number, label: string, hand: string, weight: number, ev: [number, number, number, string][]) => (
    <g>
      <T x={10} y={y + 4} s={14.5} w={700}>{label}</T>
      <T x={10} y={y + 22} s={12.5} c={INK2}>{hand}</T>
      <line x1={x0} x2={x0 + 4 * U} y1={y} y2={y} stroke={INK} strokeWidth={weight} strokeOpacity={0.35} />
      {ev.map((e, i) => <rect key={i} x={x0 + (e[0] / 480) * U + 1} y={y - 8} width={Math.max(6, (e[1] / 480) * U - 3)} height={16} rx={3} fill={HOME} stroke={INK} strokeWidth={1.3} />)}
      <T x={x0 + 4 * U + 12} y={y + 5} s={13} c={INK2}>{[...new Set(ev.map(e => name(e[2])))].join(' · ')}</T>
    </g>
  )
  const up = d.o.filter(e => e[3] === 'rh' && e[1] === 480 && e[2] === 64 && e[0] === 0)
  const fig = d.o.filter(e => e[3] === 'rh' && e[1] === 160)
  const bass = d.o.filter(e => e[3] === 'lh')
  return (
    <Svg id={id} w={860} h={230} title={title} desc={desc}>
      {[0, 1, 2, 3].map(p => <T key={p} x={x0 + p * U + 4} y={26} s={13.5} w={700} c={INK2}>{`beat ${p + 1}`}</T>)}
      {lane(62, 'Melody', 'right hand · in front', 6, up)}
      {lane(122, 'Triplet figure', 'right hand · middle', 3.5, fig)}
      {lane(182, 'Bass', 'left hand · the floor', 2, bass)}
    </Svg>
  )
}

function DottedTriplet({ id, title, desc }: { id: string; title: string; desc: string }) {
  const d = dottedVsTriplet()
  const x0 = 170, U = 40
  const row = (y: number, label: string, ev: { grid: number; len: number; pitch: number }[]) => (
    <g>
      <T x={10} y={y + 5} s={14.5} w={700}>{label}</T>
      {ev.map((e, i) => <g key={i}><rect x={x0 + e.grid * U + 1} y={y - 13} width={e.len * U - 3} height={26} rx={4} fill={HOME} stroke={INK} strokeWidth={1.4} />
        <circle cx={x0 + e.grid * U + 1} cy={y} r={6} fill={INK} /><T x={x0 + e.grid * U + 12} y={y + 5} s={12.5} w={700}>{`${e.grid} · ${name(e.pitch)}`}</T></g>)}
    </g>
  )
  return (
    <Svg id={id} w={700} h={200} title={title} desc={desc}>
      {Array.from({ length: 13 }, (_, i) => <g key={i}><line x1={x0 + i * U} x2={x0 + i * U} y1={36} y2={176} stroke={i % 12 === 0 ? INK : RULE} strokeDasharray={i % 12 === 0 ? undefined : '2 4'} />
        <T x={x0 + i * U} y={28} s={11.5} a="middle" c={INK2}>{i}</T></g>)}
      {row(80, 'Melody (dotted)', d.mel)}
      {row(140, 'Triplet accompaniment', d.acc)}
      <T x={x0} y={196} s={12.5} c={INK2}>The last pulse of bar 1 in Lesson 3, E04, on a grid of 12 equal parts.</T>
    </Svg>
  )
}

function QuestionAnswer({ id, title, desc }: { id: string; title: string; desc: string }) {
  const d = questionAnswer()
  const notes = (txt: string) => txt.split(' ').map(t => t.split('/')[0]).filter(p => p !== 'z').map(p => p.replace('#', '♯'))
  return (
    <Svg id={id} w={780} h={260} title={title} desc={desc}>
      {d.bars.map((b, i) => {
        const x = 10 + i * 128, q = b.label === 'Question'
        const ns = notes(b.rh), uniq = ns.filter((n, k) => ns.indexOf(n) === k)
        return (
          <g key={i}>
            <rect x={x} y={20} width={118} height={96} rx={8} fill={q ? HOME : CARD} stroke={q ? INK : COPPER} strokeWidth={q ? 1.4 : 2} strokeDasharray={b.label.startsWith('Explore') ? '6 4' : undefined} />
            <T x={x + 59} y={44} s={13} w={700} a="middle">{b.label.replace(' (example)', '')}</T>
            <T x={x + 59} y={74} s={15} w={700} a="middle" f={SERIF}>{uniq.join(' ')}</T>
            <T x={x + 59} y={100} s={11.5} a="middle" c={INK2}>{`bass ${notes(b.lh).join(' ')}`}</T>
          </g>
        )
      })}
      <T x={10} y={150} s={14.5} w={700} f={SERIF}>Space as an answer (Lesson 4, E03 bar 4)</T>
      <rect x={10} y={164} width={120} height={56} rx={6} fill={HOME} stroke={INK} strokeWidth={1.4} />
      <T x={70} y={198} s={15} w={700} a="middle" f={SERIF}>{notes(d.space.rh).join(' ')}</T>
      <rect x={136} y={164} width={360} height={56} rx={6} fill={`url(#${id}-hatch)`} stroke={INK2} strokeDasharray="4 3" />
      <T x={316} y={198} s={13} a="middle" c={INK}>rest — the silence is part of the answer</T>
      <T x={10} y={246} s={12.5} c={INK2}>pulse 1 sounds; pulses 2–4 rest while the bass continues</T>
    </Svg>
  )
}

function TwoKeyboards({ id, title, desc, data, bassRef }: { id: string; title: string; desc: string; data: { label: string; o: [number, number, number, 'rh' | 'lh'][] }[]; bassRef: 'E' | 'bass' }) {
  const sharedP = data[0].o.filter(e => e[3] === 'rh').map(e => e[2]).filter(p => data.every(d => d.o.some(e => e[3] === 'rh' && e[2] === p)))
  return (
    <Svg id={id} w={560} h={448} title={title} desc={desc}>
      {data.map((d, i) => {
        const bass = d.o.find(e => e[3] === 'lh')!
        const ref = bassRef === 'E' ? 52 : bass[2]
        const marks: KMark[] = d.o.map(e => ({ midi: e[2], hand: e[3], ref, shared: bassRef === 'bass' && e[3] === 'rh' && sharedP.includes(e[2]) }))
        if (bassRef === 'E' && !marks.some(m => m.midi === 71)) marks.push({ midi: 71, hand: 'rh', ref, optional: true })
        return <Keyboard key={i} x={10} y={34 + i * 200} lo={48} hi={71} marks={marks} caption={`${d.label} · reference ${name(ref).replace(/\d/, '')}`} />
      })}
      <T x={10} y={420} s={12.5} c={INK2}>{bassRef === 'E' ? 'Square = left hand, circles = right hand. Dashed circle B4 (5) = the fifth' : 'Dashed ring = common tone, held by the right hand in both bars.'}</T>
      <T x={10} y={438} s={12.5} c={INK2}>{bassRef === 'E' ? 'that would complete either triad; it is not in the score.' : 'Colour = interval above each bass; letters give the same roles without colour.'}</T>
    </Svg>
  )
}

const RENDER: Record<string, (p: { id: string; title: string; desc: string }) => React.ReactNode> = {
  'PRF-01': p => <HomeExploreReturn {...p} />,
  'PRF-02': p => <ThreeMonths {...p} />,
  'PRF-03': p => <PulsePattern {...p} />,
  'PRF-04': p => <AttackHoldRest {...p} />,
  'PRF-05': p => <CMajorPalette {...p} />,
  'PRF-06': p => <Subdivision {...p} />,
  'PRF-07': p => <CMajorCSharpMinor {...p} />,
  'PRF-08': p => <SeamMap {...p} lab={1} />,
  'PRF-09': p => <VoiceRoles {...p} />,
  'PRF-10': p => <DottedTriplet {...p} />,
  'PRF-11': p => <QuestionAnswer {...p} />,
  'PRF-12': p => <TwoKeyboards {...p} data={eMajorMinor()} bassRef="E" />,
  'PRF-13': p => <TwoKeyboards {...p} data={commonTones()} bassRef="bass" />,
  'PRF-14': p => <SeamMap {...p} lab={2} />,
}
if (Object.keys(RENDER).length !== FIGURES.length) throw new Error('Piano Rediscovery: a figure has no renderer')

/** A teaching figure at its teaching point: drawing, caption, how to read it (CGTS figure pattern). */
export function FigureAt({ id }: { id: string }) {
  const f = figureById(id)
  const dom = `fig-${id.toLowerCase()}`
  return (
    <figure id={dom} className="cg-fig pr-fig" aria-labelledby={`${dom}-cap`}>
      <div className="cg-fig__media pr-fig__media" tabIndex={0} role="region" aria-label={`${f.title} — scrolls sideways on narrow screens`}>
        {RENDER[id]({ id: `${dom}-svg`, title: f.title, desc: f.alt })}
      </div>
      <figcaption id={`${dom}-cap`} className="cg-fig__cap"><span className="cg-fig__title">{`${f.id} · ${f.title}.`}</span> {f.caption}</figcaption>
      <div className="cg-fig__notes"><p><strong>How to read this figure.</strong> {f.howToRead}</p></div>
    </figure>
  )
}
