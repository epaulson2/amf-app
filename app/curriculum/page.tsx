import Link from 'next/link'
import { getMarkdownContent } from '@/lib/content'
import MarkdownContent from '@/components/MarkdownContent'
import { FLIPBOOK_HREF } from '@/lib/cgts2/flipbook'

function Semester1Hero() {
  return (
    <div
      className="rounded-2xl border-2 p-6 sm:p-8 mb-12 relative overflow-hidden"
      style={{ borderColor: '#d97706', backgroundColor: '#0f172a' }}
    >
      <div
        className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 pointer-events-none"
        style={{
          backgroundColor: '#d97706',
          filter: 'blur(60px)',
          transform: 'translate(25%, -50%)',
        }}
      />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#d97706' }}>
          Now Open
        </p>
        <h2 className="text-white text-2xl sm:text-3xl font-bold mb-2">
          Semester 1 — The 12-Bar Laboratory
        </h2>
        <p className="text-slate-300 text-sm mb-5">
          Master the 12-bar blues form across guitar and piano. Three months of structured daily
          practice building from stability to variation to full adaptation.
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-400 text-xs mb-6">
          <span>12 weeks</span>
          <span className="hidden sm:inline">·</span>
          <span>78 practice days</span>
          <span className="hidden sm:inline">·</span>
          <span>2 instruments</span>
          <span className="hidden sm:inline">·</span>
          <span>~90 min/day</span>
        </div>
        <Link
          href="/curriculum/semester-1"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-90"
          style={{ backgroundColor: '#d97706', color: '#fff' }}
        >
          Start Semester 1 →
        </Link>
      </div>
    </div>
  )
}

function AjourneTile() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 mb-12 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#b45309' }}>New track · Preview</p>
      <h2 className="text-2xl font-bold mb-2" style={{ color: '#0f172a' }}>Ajourné into Music</h2>
      <p className="text-slate-600 text-sm mb-5">A creative journey into the language of music: listen closely, explore notes and the spaces between them, and use what you learn to make original music. Lesson pages are still being built.</p>
      <Link
        href="/curriculum/soundscape-path"
        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-90"
        style={{ backgroundColor: '#0f172a', color: '#fff' }}
      >
        Meet the course →
      </Link>
    </div>
  )
}

function CgtsTile() {
  return (
    <div className="rounded-2xl border bg-white p-6 sm:p-8 mb-12 shadow-sm" style={{ borderColor: '#d8c7ad' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#874620' }}>New channel · CGTS</p>
      <h2 className="text-2xl font-bold mb-2" style={{ color: '#192333', fontFamily: 'Georgia, serif' }}>Classical Guitar Trance Studies</h2>
      <p className="text-slate-600 text-sm mb-5">Create music that can live inside a repeating pattern — and change without losing its identity. Illustrated daily lessons for the nylon-string guitar: Track 01, Phase 01, Sprint 01 (fourteen days) is available now; later sprints are planned.</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/curriculum/classical-guitar-trance"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-90"
          style={{ backgroundColor: '#192333', color: '#fff' }}
        >
          Explore the channel →
        </Link>
        <a href={FLIPBOOK_HREF} className="inline-flex items-center px-4 py-3 rounded-lg font-semibold text-sm border" style={{ borderColor: '#192333', color: '#192333' }}>CGTS 2.0 · Chapter 1 books</a>
      </div>
      <p className="text-slate-600 text-sm mt-4">Classical Guitar Trance Studies 2.0, Chapter 1 — Establish a Musical World: the Textbook, the Creative Workbook and the optional Deeper Exploration.</p>
    </div>
  )
}

function StgTile() {
  return (
    <div className="rounded-2xl border bg-white p-6 sm:p-8 mb-12 shadow-sm" style={{ borderColor: '#d8c7ad' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#874620' }}>New track · STG</p>
      <h2 className="text-2xl font-bold mb-2" style={{ color: '#192333', fontFamily: 'Georgia, serif' }}>Symphonic Trance Guitar</h2>
      <p className="text-slate-600 text-sm mb-5">Original guitar-led music at 60 BPM: a recognizable idea, a stable reference, a second voice and a deliberate journey, for the electric guitar. Track 01, Phase 01, Sprint 01 is available now — fourteen paired Learning and Practice lessons with original studies, ending with the First Light miniature; later sprints are planned.</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/curriculum/symphonic-trance-guitar"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-90"
          style={{ backgroundColor: '#192333', color: '#fff' }}
        >
          Explore the track →
        </Link>
        <Link href="/curriculum/symphonic-trance-guitar/track-01/phase-01/sprint-01" className="inline-flex items-center px-4 py-3 rounded-lg font-semibold text-sm border" style={{ borderColor: '#192333', color: '#192333' }}>Sprint 01</Link>
      </div>
    </div>
  )
}

function ThirdsChainTile() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 mb-12 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#b45309' }}>Companion reference · supplementary</p>
      <h2 className="text-2xl font-bold mb-2" style={{ color: '#0f172a' }}>Thirds-Chain Workshop</h2>
      <p className="text-slate-600 text-sm mb-5">Build, navigate and hear tertian harmony from two interval operations: illustrated sections, nine exercises with answers, and a practice lab. A harmonic navigation companion cross-linked to TPS, PCS and SHAPE — not a course or schedule.</p>
      <Link
        href="/curriculum/thirds-chain-workshop"
        className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-90"
        style={{ backgroundColor: '#0f172a', color: '#fff' }}
      >
        Open the workshop →
      </Link>
    </div>
  )
}

function PianoRediscoveryTile() {
  return (
    <div className="rounded-2xl border bg-white p-6 sm:p-8 mb-12 shadow-sm" style={{ borderColor: '#d8c7ad' }}>
      <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: '#874620' }}>New track · Piano Rediscovery</p>
      <h2 className="text-2xl font-bold mb-2" style={{ color: '#192333', fontFamily: 'Georgia, serif' }}>From Reading Music to Making Music</h2>
      <p className="text-slate-600 text-sm mb-5">For pianists who read music and want to make musical choices of their own, around Beethoven&apos;s <em>Moonlight Sonata</em>. Month 1 is available: the Introduction, the Program Overview, Chapters 1–2 and Learning and Practice 1–4, with playable scores and printable practice pages. Chapters 3–6 are forthcoming.</p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/curriculum/piano-rediscovery"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm transition-all hover:opacity-90"
          style={{ backgroundColor: '#192333', color: '#fff' }}
        >
          Open Track 01 →
        </Link>
        <Link href="/curriculum/piano-rediscovery/track-01/introduction" className="inline-flex items-center px-4 py-3 rounded-lg font-semibold text-sm border" style={{ borderColor: '#192333', color: '#192333' }}>Introduction</Link>
        <Link href="/curriculum/piano-rediscovery/track-01/overview" className="inline-flex items-center px-4 py-3 rounded-lg font-semibold text-sm border" style={{ borderColor: '#192333', color: '#192333' }}>Program Overview</Link>
      </div>
    </div>
  )
}

const semester1Docs = [
  {
    slug: 'core-curriculum',
    title: 'Core Curriculum',
    description: 'The 12-week core curriculum for all instruments — practice structures, weekly goals, and skill targets.',
  },
  {
    slug: 'guitar-track',
    title: 'Guitar Track',
    description: 'Instrument-specific curriculum for guitarists in Semester 1.',
  },
  {
    slug: 'piano-track',
    title: 'Piano Track',
    description: 'Instrument-specific curriculum for pianists in Semester 1.',
  },
  {
    slug: 'progress-tracker',
    title: 'Progress Tracker',
    description: 'Track your mastery milestones and skill checkpoints across the semester.',
  },
]

export default async function CurriculumPage() {
  const { content } = await getMarkdownContent('04-curriculum/overview.md')

  return (
    <div>
      <div className="py-10 px-4 sm:px-6" style={{ backgroundColor: '#0f172a' }}>
        <div className="max-w-4xl mx-auto">
          <p className="text-slate-400 text-sm mb-2">Framework</p>
          <h1 className="text-white text-3xl sm:text-4xl font-bold">Curriculum</h1>
          <p className="text-slate-300 mt-2">Structured practice programs for applying AMF in real time.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Semester 1 hero — prominent entry point */}
        <Semester1Hero />
        <AjourneTile />
        <CgtsTile />
        <StgTile />
        <ThirdsChainTile />
        <PianoRediscoveryTile />

        <div className="max-w-3xl">
          <MarkdownContent source={content} />
        </div>

        <div className="mt-16 border-t border-slate-200 pt-10">
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Semester 1 — Reference Docs</h2>
          <p className="text-slate-600 mb-6 text-sm">The 12-Bar Laboratory — structured practice around the 12-bar blues.</p>
          <div className="grid sm:grid-cols-2 gap-4">
            {semester1Docs.map((doc) => (
              <Link
                key={doc.slug}
                href={`/curriculum/semester-1/${doc.slug}`}
                className="block bg-white rounded-lg shadow-sm border border-slate-200 p-6 hover:border-amber-400 hover:shadow-md transition-all group"
              >
                <h3
                  className="font-semibold text-slate-900 mb-2 group-hover:text-amber-600 transition-colors"
                >
                  {doc.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">{doc.description}</p>
                <span
                  className="inline-block mt-3 text-sm font-medium"
                  style={{ color: '#d97706' }}
                >
                  Read →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
