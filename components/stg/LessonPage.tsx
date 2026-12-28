// One STG lesson page (Learning textbook or Practice workbook), in the CGTS lesson treatment: kicker, title, the
// Learning ↔ Practice switch and partner link, on-page contents, the authored lesson, and sequential navigation.
import Link from 'next/link'
import { Slugger } from '@/lib/cgts/source'
import { BASE, CHANNEL_NAME, LEARN, learnHref, lessonPage, lessons, PRACTICE, practiceHref, SPRINT, TRACK, weekHref, type Stream } from '@/lib/stg/registry'
import { Blocks, parseBlocks, sectionsOf } from './Prose'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame, StreamSwitch } from './Shell'

export function LessonPage({ n, stream }: { n: number; stream: Stream }) {
  const ls = lessons()
  const l = ls[n - 1]
  const page = lessonPage(n, stream)
  const blocks = parseBlocks(page.body, new Slugger(''))
  const sections = sectionsOf(blocks)
  const learning = stream === 'learning'
  const href = learning ? learnHref : practiceHref
  const word = learning ? 'Learning' : 'Practice'
  const index = learning ? LEARN : PRACTICE
  const prev = n > 1 ? { label: `${word} · Lesson ${n - 1} — ${ls[n - 2].title}`, href: href(n - 1) } : { label: `${word} index`, href: index }
  const next = n < ls.length
    ? { label: `${word} · Lesson ${n + 1} — ${ls[n].title}`, href: href(n + 1) }
    : { label: 'Week 2 and sprint review', href: `${weekHref(2)}#week-2-review-and-sprint-review` }
  return (
    <>
      <Masthead current="sprint" />
      <SprintFrame current={`${learning ? 'learn' : 'practice'}-${n}`} sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, { label: 'Sprint 01', href: SPRINT }, { label: word, href: index }, { label: `Lesson ${n}` }]} />
        <Content className={`cg-prose${learning ? ' cg-learning' : ''}`}>
          <p className="cg-kicker">{`${word} · ${page.kicker.replace(/ · Source edition$/, '')}`}</p>
          <h1>{`${word} · Lesson ${n} — ${l.title}`}</h1>
          <p className="cg-meta">{page.heading.id}</p>
          <StreamSwitch n={n} stream={stream} />
          <aside className="cg-pair" aria-label={`${learning ? 'Practice' : 'Learning'} for lesson ${n}`}>
            {learning ? (
              <p><strong>Practise it:</strong> <Link href={practiceHref(n)}>{`Go to Practice ${n} — ${l.title}`}</Link> for the exact material, focused repetition and creative trials. Read first, alternate, or come back whenever you need the explanation.</p>
            ) : (
              <p><strong>Understand it:</strong> <Link href={learnHref(n)}>{`Read Learning · Lesson ${n} — ${l.title}`}</Link> for the musical idea, its sources and what to listen for. Play first, alternate, or return to the textbook whenever you need it.</p>
            )}
            <p className="cg-pair__links">{`Week ${l.week}: `}<Link href={weekHref(l.week)}>{`Week ${l.week} orientation and review`}</Link>{' · '}<Link href={index}>{`${word} index`}</Link></p>
          </aside>
          <nav className="cg-ontoc" aria-label={`Lesson ${n} sections`}>
            <p>In this lesson</p>
            <ol>{sections.map(s => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ol>
          </nav>
          <Blocks blocks={blocks} />
          <div className="cg-actions">
            {learning
              ? <Link className="cg-btn cg-btn--primary" href={practiceHref(n)}>{`Go to Practice ${n} →`}</Link>
              : <Link className="cg-btn cg-btn--primary" href={learnHref(n)}>{`Learning · Lesson ${n}`}</Link>}
            <Link className="cg-btn" href={index}>{`${word} index`}</Link>
          </div>
          <PrevNext prev={prev} next={next} />
        </Content>
      </SprintFrame>
    </>
  )
}
