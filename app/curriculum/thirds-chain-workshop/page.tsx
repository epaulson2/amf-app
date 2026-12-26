import Link from 'next/link'
import type { Metadata } from 'next'
import { Blocks, Breadcrumbs, Content, Frame, LocalContents, Masthead, Md } from '@/components/thirds-chain/Workshop'
import { BASE, NAME, routes, workshop } from '@/lib/thirds-chain/workshop'

export function generateMetadata(): Metadata {
  const r = routes()[0]
  return { title: `${NAME} — AMF`, description: r.description }
}

/** Overview: the introductory mini-textbook chapter (what the model is, how and why it works, benefits, AMF fit,
 * how to learn it), then the map of the ten detailed sections and the back matter. */
export default function ThirdsChainOverview() {
  const w = workshop()
  const ov = w.overview
  const onPage = [
    ...ov.subsections.map(x => ({ id: x.id, label: x.title })),
    { id: 'sections', label: 'The ten sections' },
    { id: 'answers-and-reference', label: 'Answers and reference' },
  ]
  return (
    <>
      <Masthead current="overview" />
      <Frame current="overview" onPage={onPage}>
        <Breadcrumbs />
        <Content>
          <p className="cg-kicker">{w.tagline}</p>
          <h1>{NAME}</h1>
          <p className="tcw-status">Supplementary reference · not a course, schedule or new AMF system</p>
          <Md text={w.intro} />
          <div className="cg-actions">
            <a className="cg-btn cg-btn--primary" href={`#${ov.subsections[0].id}`}>Begin with the overview ↓</a>
            <a className="cg-btn" href="#sections">Go to the ten sections</a>
            <Link className="cg-btn" href={`${BASE}/read-all`}>Whole workshop on one page</Link>
          </div>
          <LocalContents label="In this overview" items={ov.subsections}
            after={<>Then: <a href="#sections">the ten detailed sections</a> · <a href="#answers-and-reference">answers and reference</a></>} />

          <section className="tcw-chapter" aria-labelledby="overview">
            <h2 id="overview" className="cg-h cg-h2">{ov.title}</h2>
            <Blocks blocks={ov.blocks} level={3} />
          </section>

          <nav className="cg-actions tcw-continue" aria-label="Continue">
            <Link className="cg-btn cg-btn--primary" href={w.sections[0].href}>{`Continue to section 1 · ${w.sections[0].title} →`}</Link>
          </nav>

          <h2 id="sections" className="cg-h cg-h2">The ten sections</h2>
          <p>Sections 1–9 each end with an exercise and a check; the expected answers sit in a closed panel after the check, so you can try first. Section 10 is the practice lab.</p>
          <ol className="cg-daylist">
            {w.sections.map(s => (
              <li key={s.slug} id={`section-${s.n}`}>
                <Link href={s.href} className="cg-daylist__title">{`${s.n} · ${s.title}`}</Link>
                <span className="cg-daylist__obj">{s.question || 'Keyboard and guitar laboratories, musical objectives, a repeatable practice loop and suggested practice levels.'}</span>
                {s.exercise && <span className="cg-daylist__pair">{`Exercise ${s.exercise}`}</span>}
              </li>
            ))}
          </ol>
          <h2 id="answers-and-reference" className="cg-h cg-h2">Answers and reference</h2>
          <ul>
            <li><Link href={`${BASE}/answer-key`}>Exercise answer and listening key</Link>: all nine exercises (E1–E9), each linked back to its exercise.</li>
            <li><Link href={`${BASE}/reference`}>Compact reference and practical evaluation</Link>: the whole model on one screen, and simple personal comparisons.</li>
            <li><Link href={`${BASE}/provenance`}>Provenance and boundaries</Link>: sources, how the diagrams were made, verification and limits.</li>
          </ul>
          <aside className="cg-note tcw-related" aria-labelledby="related-h">
            <p id="related-h"><strong>Related AMF systems.</strong> This companion explains and cross-references existing systems; it does not replace them.
              TPS owns triad shape, placement and purpose (<Link href="/systems/tps-guitar">TPS — Guitar</Link>, <Link href="/systems/tps-piano">TPS — Piano</Link>);{' '}
              <Link href="/systems/pcs">PCS</Link> covers non-tertian pitch-class colour; <Link href="/systems/shape">SHAPE</Link> owns melodic intention;{' '}
              <Link href="/systems/pdc">PDC</Link> decides what the music needs.</p>
          </aside>
        </Content>
      </Frame>
    </>
  )
}
