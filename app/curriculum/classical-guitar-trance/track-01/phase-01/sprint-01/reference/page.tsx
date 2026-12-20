import Link from 'next/link'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from '@/components/cgts/Shell'
import { Blocks } from '@/components/cgts/Prose'
import { PracticeSheets } from '@/components/cgts/PracticeSheets'
import { BASE, chapterDays, chapters, CHANNEL_NAME, days, learnHref, PHASE, publishedLearning, SPRINT, TRACK } from '@/lib/cgts/registry'
import { metaFor } from '@/lib/cgts/meta'
import { parseBlocks, readSource, Slugger, splitDaily, splitGuide } from '@/lib/cgts/source'
import { FIGURES, inlineFigureId, STATUS_LABEL } from '@/lib/cgts/figures'
import { GLOSSARY } from '@/lib/cgts/glossary'
import { lessonMeta } from '@/lib/cgts/learning'

export const dynamic = 'force-static'
export const metadata = metaFor(`${SPRINT}/reference`)

const SECTIONS = [
  { id: 'practice-sheets', label: 'Practice sheets' },
  { id: 'syllabus', label: 'Exact musical syllabus' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'figure-index', label: 'Figure index' },
  { id: 'topic-reference', label: 'Topic reference (8 chapters)' },
  { id: 'source-notes', label: 'Source notes and references' },
]

const CITED = [
  { label: 'Berklee PULSE — The Clave', href: 'https://pulse.berklee.edu/?id=4&lesson=14' },
  { label: 'Smithsonian — Latin Jazz glossary', href: 'https://www.americanhistory.si.edu/explore/projects/smithsonian-jazz/collections-and-archives/latin-jazz/glossary' },
  { label: 'University of Puget Sound — The 3–2 Son Clave', href: 'https://musictheory.pugetsound.edu/mt21c/ThreeTwoClave.html' },
  { label: 'Mark J. Butler, “Turning the Beat Around” (Music Theory Online 7.6, 2001)', href: 'https://mtosmt.org/issues/mto.01.7.6/mto.01.7.6.butler.html' },
]

export default function Reference() {
  const syllabusRaw = readSource('sprint-01-establish.md')
  const syllabus = parseBlocks(syllabusRaw.split('\n').slice(1).join('\n'), new Slugger(''))
  const notes = parseBlocks(splitGuide().sourceNotes, new Slugger('notes-'))
  const chs = chapters()
  const ds = days()
  const cDays = chapterDays()
  // Where each figure is used in the daily lessons: [[figure:ID]] markers and workshop Markdown images.
  const dayUse = new Map<string, number[]>()
  splitDaily().days.forEach(d => {
    for (const m of d.body.matchAll(/\[\[figure:([A-Z0-9-]+)\]\]|!\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const id = m[1] ?? inlineFigureId(m[2])
      if (!id) throw new Error(`CGTS: unregistered daily image ${m[2]}`)
      dayUse.set(id, [...(dayUse.get(id) ?? []), d.n])
    }
  })
  const where = (id: string, slugs: string[]) => slugs.map(s => chs.find(c => c.slug === s)!).map((c, i) => (
    <span key={c.slug}>{i ? ', ' : ''}<Link href={`${c.href}#fig-${id}`}>Ch. {c.n}</Link></span>
  ))
  return (
    <>
      <Masthead current="track" />
      <SprintFrame current="reference" sections={SECTIONS}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Phase 01', href: PHASE }, { label: 'Sprint 01', href: SPRINT }, { label: 'Reference' }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">Sprint 01 · reference</p>
          <h1>Sprint 01 reference and practice sheets</h1>
          <p className="cg-lead">Everything exact in one place: the patterns to play, the full musical syllabus, the vocabulary, every figure and every source.</p>
          <nav aria-label="On this page" className="cg-ontoc">
            <p>On this page</p>
            <ol>{SECTIONS.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ol>
          </nav>

          <h2 className="cg-h cg-h2" id="practice-sheets">Practice sheets</h2>
          <p>Three compact sheets for the music stand. Use your browser’s Print command; navigation is hidden on paper.</p>
          <PracticeSheets />

          <h2 className="cg-h cg-h2" id="syllabus">Exact musical syllabus</h2>
          <p className="cg-note">
            This is the Sprint 01 musical syllabus (v1.1) in full — the authority for every pitch, string/fret, rhythm,
            combination and route. Learn the ideas through the chapters first; use this to play them exactly.
          </p>
          <Blocks blocks={syllabus} offset={1} />

          <h2 className="cg-h cg-h2" id="glossary">Glossary</h2>
          <dl className="cg-dl">
            {GLOSSARY.map(t => (
              <div key={t.term} style={{ display: 'contents' }}>
                <dt id={`term-${t.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`}>{t.term}</dt>
                <dd>{t.def} <Link href={`${ds[t.day - 1].href}#${t.dayAnchor}`}>Practice {t.day}</Link> · <Link href={`${chs[t.chapter - 1].href}#${t.anchor}`}>topic {t.chapter}</Link></dd>
              </div>
            ))}
          </dl>

          <h2 className="cg-h cg-h2" id="figure-index">Figure index</h2>
          <p>
            All 30 approved asset IDs are accounted for below — the 18 Month 01 assets, the six supplemental workshop
            figures (CGX-01…06) added with guide v2.2 and the six core rhythm-notation illustrations (CGN-01…06) of the
            daily lessons — together with the four diagrams drawn for Sprint 01 from the syllabus data. Labels say
            whether a figure is core, a core notation illustration, optional, reference, supplemental (beyond Sprint 01
            core) or an additional example that uses different material from the required seed.
          </p>
          <div className="cg-table" role="region" aria-label="Figure index" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Figure</th><th scope="col">Status</th><th scope="col">What it shows</th><th scope="col">Where</th></tr></thead>
              <tbody>
                {FIGURES.map(f => (
                  <tr key={f.id} id={`fig-${f.id}`}>
                    <th scope="row">{f.id}<br /><span style={{ fontWeight: 400 }}>{f.title}</span></th>
                    <td>{STATUS_LABEL[f.status]}</td>
                    <td>
                      {f.caption}
                      {f.correction && <><br /><em>Adapted:</em> {f.correction}</>}
                      {f.original && <><br /><a href={f.original}>Archive original</a></>}
                    </td>
                    <td>
                      {(dayUse.get(f.id) ?? []).length > 0 && <>{(dayUse.get(f.id) ?? []).map((n, i) => <span key={n}>{i ? ', ' : ''}<Link href={`${ds[n - 1].href}#fig-${f.id}`}>Practice {n}</Link></span>)}
                        {f.inline?.followUp && <> (follow-up: <Link href={ds[f.inline.followUp - 1].href}>Practice {f.inline.followUp}</Link>)</>}<br /></>}
                      {f.chapters.length ? <>Topic: {where(f.id, f.chapters)}</> : (dayUse.get(f.id) ?? []).length ? null : 'Reference only'}
                      {f.src && <><br /><a href={f.src}>Full-size image</a></>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="cg-h cg-h3" id="learning-figures">Learning lesson figures</h3>
          <p>
            Original diagrams drawn for the Learning lessons, with any existing approved asset a lesson reuses unchanged.
          </p>
          {publishedLearning().map(n => (
            <div key={n}>
              <h4 className="cg-h cg-h4" id={`learning-figures-${n}`}>{`Learning · Lesson ${n} — ${ds[n - 1].title}`}</h4>
              <ul>
                {Object.entries(lessonMeta(n).figures).map(([key, f]) => (
                  <li key={key}>
                    <Link href={`${learnHref(n)}#${key}`}>{f.title}</Link> — {f.caption}
                    {f.file && <> <a href={`/cgts/learning-${String(n).padStart(2, '0')}/${f.file}`}>Full-size image</a></>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <p className="cg-meta">
            Asset source: CGTS Month 01 final handoff archive (SHA-256 49ea24c4…d1ed2cd), verified against its manifest on
            2026-12-13. Colours use the canonical interval palette; they mark the interval above E, not emotions.
          </p>

          <h2 className="cg-h cg-h2" id="topic-reference">Topic reference (8 chapters)</h2>
          <p>
            The original topic-organized text of the Sprint 01 teaching guide, kept complete for lookup by subject. It is
            optional: the course is taught in the <Link href={`${SPRINT}/learn`}>Learning</Link> and <Link href={`${SPRINT}/practice`}>Practice</Link> lessons, which introduce each idea before it is used.
          </p>
          <ol>
            {chs.map(c => (
              <li key={c.slug}>
                <Link href={c.href}>{c.title}</Link>
                {(cDays[c.slug] ?? []).length > 0 && <span className="cg-meta"> — practised in {(cDays[c.slug] ?? []).map(d => `Practice ${d.n}`).join(', ')}</span>}
              </li>
            ))}
          </ol>

          <h2 className="cg-h cg-h2" id="source-notes">Source notes and references</h2>
          <Blocks blocks={notes} offset={1} />
          <h3 className="cg-h cg-h3" id="cited-sources">Cited sources</h3>
          <ul>
            <li><em>The Rhythm Code</em>, Tamas Bodzsar (2022) — owner-provided; page references are given in Chapter 5. Not reproduced here.</li>
            <li><em>The Emotional Map of Melody</em>, Tamas Bodzsar (2026) — owner-provided; page references are given in Chapter 6. Not reproduced here.</li>
            {CITED.map(c => <li key={c.href}><a href={c.href} rel="noopener noreferrer" className="cg-ext">{c.label}<span className="cg-sr"> (external site)</span></a></li>)}
          </ul>
          <p className="cg-note">
            References to the CGTS research records (R1, R2) and the master plan point to the curriculum’s working
            documents, which are not published on this site. Their conclusions are reflected in the chapters.
          </p>
          <PrevNext prev={{ label: `Practice 14 — ${ds[13].title}`, href: ds[13].href }} next={{ label: 'Complete learning manual', href: `${SPRINT}/read-all` }} />
        </Content>
      </SprintFrame>
    </>
  )
}
