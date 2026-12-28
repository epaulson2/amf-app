import Link from 'next/link'
import { Md } from '@/components/stg/Prose'
import { Breadcrumbs, Content, Masthead } from '@/components/stg/Shell'
import { StudyAudio } from '@/components/stg/StudyAudio'
import { asset, BASE, CHANNEL_NAME, LEARN, learnHref, lessons, metaFor, overviewParts, PRACTICE, practiceHref, readSource, SCOREBOOK, SPRINT, studyAudio, TRACK, weekHref } from '@/lib/stg/registry'

export const dynamic = 'force-static'
export const metadata = metaFor(BASE)

/** Authored sentences used on the landing page, taken from the track master and the sprint overview. */
function excerpts() {
  const master = readSource('master-curriculum.md')
  const intro = master.split(/^## Track introduction — .+$/m)[1].split(/\n\n/).map(p => p.trim()).filter(Boolean)
  const rows = master.split(/^## Complete sprint progression$/m)[1].split(/^## /m)[0].split('\n')
    .filter(l => /^\| \[S\d\d \/ P0\d S0\d\]/.test(l))
    .map(l => {
      const c = l.split('|').slice(1, -1).map(x => x.trim())
      return { code: /\[(S\d\d) \/ (P0\d S0\d)\]/.exec(c[0])!, weeks: c[1], zones: c[2], problem: c[3], project: c[4] }
    })
  if (rows.length !== 12) throw new Error('STG: expected 12 sprints in the track master progression')
  const firstLight = overviewParts().week2.text.split('\n\n').find(p => p.startsWith('By the end of the sprint, make a short complete original musical miniature: **First Light**'))
  if (!firstLight) throw new Error('STG: First Light paragraph not found in the sprint overview')
  return { lead: intro[0], second: intro[1], rows, firstLight: firstLight.replace(/ The \[eight-bar original illustrative model\]\(lesson-14-practice\.md\) is a worked example, not the required learner composition\.$/, '') }
}

export default function StgLanding() {
  const x = excerpts()
  const ls = lessons()
  const form = asset('concept-first-light-form.svg')
  return (
    <>
      <Masthead current="overview" />
      <div className="cg-page">
        <Breadcrumbs trail={[{ label: CHANNEL_NAME }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">A learning channel for the electric guitar · 60 BPM</p>
          <h1>{CHANNEL_NAME}</h1>
          <p className="cg-lead">Track 01 — Foundations of Symphonic Guitar and Loop Composition</p>
          <hr className="cg-rule" />
          <Md text={x.lead} from="master" />
          <Md text={x.second} from="master" />

          <h2 className="cg-h cg-h2" id="start">Start here</h2>
          <div className="cg-entry">
            <div className="cg-entry__card">
              <p className="cg-entry__k">Track 01 · 24 weeks</p>
              <p className="cg-entry__t"><Link href={TRACK}>Track 01 design</Link></p>
              <p>Three phases and twelve sprints, the seven strands and how the course is paced. Sprint 01 is published; later sprints are planned.</p>
            </div>
            <div className="cg-entry__card">
              <p className="cg-entry__k">Phase 01 · Sprint 01 · Weeks 1–2 <span className="cg-status cg-status--open">Published</span></p>
              <p className="cg-entry__t"><Link href={SPRINT}>A musical identity worth repeating</Link></p>
              <p>Fourteen paired lessons in Zone 1, E Aeolian, at 60 BPM. <Link href={weekHref(1)}>Week 1</Link> · <Link href={weekHref(2)}>Week 2</Link></p>
            </div>
            <div className="cg-entry__card">
              <p className="cg-entry__k">Two paths, matching numbers</p>
              <p className="cg-entry__t"><Link href={LEARN}>Learning</Link> · <Link href={PRACTICE}>Practice</Link></p>
              <p>Begin with <Link href={learnHref(1)}>{`Learning · Lesson 1 — ${ls[0].title}`}</Link> or go straight to <Link href={practiceHref(1)}>Practice 1</Link>. Original studies: <Link href={SCOREBOOK}>scorebook</Link>.</p>
            </div>
          </div>

          <h2 className="cg-h cg-h2" id="first-light">The Sprint 01 project: First Light</h2>
          <Md text={x.firstLight} />
          <figure className="cg-lfig">
            <div className="cg-lfig__media" tabIndex={0} role="region" aria-label="The four-cycle development — scrolls sideways on narrow screens">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/stg/t01-p01-s01/${form.file}`} alt="The four-cycle development of First Light" width={form.width} height={form.height} loading="lazy" decoding="async" />
            </div>
            <figcaption><span className="cg-lfig__title">The four-cycle development.</span> From the Sprint 01 overview.</figcaption>
          </figure>
          <p>
            The actual musical model is the eight-bar original illustrative <em>First Light</em> in{' '}
            <Link href={practiceHref(14)}>{`Practice 14 — ${ls[13].title}`}</Link> (explained in <Link href={learnHref(14)}>Learning · Lesson 14</Link>):
            a worked example to analyze and vary, not the required learner composition.
          </p>
          <StudyAudio audio={studyAudio('14-first-light')} grid={asset('14-first-light.svg')} />

          <h2 className="cg-h cg-h2" id="progression">The twelve-sprint progression</h2>
          <p>Each sprint ends with an original project. Only Sprint 01 is published as lessons; the others are planned design records.</p>
          <div className="cg-table" role="region" aria-label="Track 01 sprint progression" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Sprint</th><th scope="col">Weeks · zones</th><th scope="col">Musical problem</th><th scope="col">Project</th><th scope="col">Status</th></tr></thead>
              <tbody>
                {x.rows.map((r, i) => (
                  <tr key={r.code[1]}>
                    <th scope="row">{i === 0 ? <Link href={SPRINT}>{`${r.code[1]} / ${r.code[2]}`}</Link> : `${r.code[1]} / ${r.code[2]}`}</th>
                    <td>{`${r.weeks} · ${r.zones}`}</td>
                    <td>{r.problem}</td>
                    <td>{r.project}</td>
                    <td>{i === 0 ? <span className="cg-status cg-status--open">Published</span> : <span className="cg-planned">Planned</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="cg-actions">
            <Link className="cg-btn cg-btn--primary" href={SPRINT}>Open Sprint 01 →</Link>
            <Link className="cg-btn" href={TRACK}>Track 01 design</Link>
          </div>
          <p className="cg-note">
            Sprint 01 is source-authored: original studies checked at source, with synthesized listening examples (pitch and
            timing models, not guitar recordings). No physical guitar, looper or device testing is claimed. See{' '}
            <Link href={`${SPRINT}/authorship`}>authorship and checks</Link>.
          </p>
        </Content>
      </div>
    </>
  )
}
