// Month 1 page bodies. Route files under app/curriculum/piano-rediscovery are thin wrappers around these.
// Learning N = the chapter's long-form "Learning N" section (the textbook), then the complete canonical lesson (the
// detailed instructions at the piano with every engraved score). Practice N = the complete canonical Practice pages,
// laid out by spread for printing. Chapter pages = the chapter's opening and reflection, the two weeks, and the
// sprint's practice-and-review overview. Nothing is summarised: every source paragraph is rendered once.
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Content, Crumbs, DocBlocks, Frame, Masthead, Md, Pager, Stream, headingsOf } from './Month1'
import { FigureAt } from './Figures'
import { FilmBlock, FilmOrder } from './Film'
import {
  PROGRAM, R, ROADMAP, chapterFrame, chapterLearning, chapterTitle, intro, lessonDoc, lessonTitle, overviewDoc, practiceDoc,
  practiceTitle, sprintReview, LESSONS, type Block, type LessonNo,
} from '@/lib/piano-rediscovery/month1'

const chapterOf = (n: LessonNo) => LESSONS[n - 1].sprint as 1 | 2
const first = (bs: Block[]) => (bs[0]?.kind === 'md' ? (bs[0] as { text: string }).text : '')

/** Splits a lesson/practice doc into its byline (the bold identity line) and the rest. */
function byline(blocks: Block[]) {
  const t = first(blocks)
  return t.startsWith('**Piano Rediscovery') ? { by: t, rest: blocks.slice(1) } : { by: '', rest: blocks }
}

export function ChapterLearningPart({ n }: { n: LessonNo }) {
  const c = chapterLearning(n)
  return (
    <section aria-labelledby="textbook" className="pr-part">
      <p className="pr-part__k">{`Chapter ${chapterOf(n)} · ${chapterTitle(chapterOf(n))} · the textbook`}</p>
      <h2 id="textbook" className="cg-h cg-h2">{c.head.text}</h2>
      <DocBlocks blocks={c.blocks} from={c.file} prefix="t-" />
    </section>
  )
}
export const chapterLearningToc = (n: LessonNo) => [{ id: 'textbook', label: chapterLearning(n).head.text }, ...headingsOf(chapterLearning(n).blocks, 't-', [3])]

export function LearnPage({ n }: { n: Exclude<LessonNo, 1> }) {
  const d = lessonDoc(n)
  const { by, rest } = byline(d.blocks)
  const file = `${LESSONS[n - 1].dir}/lesson.md`
  const toc = [...chapterLearningToc(n), { id: 'lesson', label: `At the piano: ${d.title}` }, ...headingsOf(rest, '', [2])]
  return (
    <>
      <Masthead current={R.learn(n)} />
      <Frame current={R.learn(n)} onPage={toc}>
        <Crumbs trail={[{ label: PROGRAM, href: R.hub }, { label: `Chapter ${chapterOf(n)}`, href: R.chapter(chapterOf(n)) }, { label: `Learning ${n}` }]} />
        <Content className="cg-learning">
          <Stream n={n} on="learning" />
          <p className="cg-kicker">{`${PROGRAM} · Track 01 · Chapter ${chapterOf(n)} · Learning ${n}`}</p>
          <h1>{`Learning ${n} — ${d.title}`}</h1>
          <p className="pr-lead">This page has two parts: the chapter’s textbook for this week, then the complete lesson with every exercise and engraved score. Practise from <Link href={R.practice(n)}>{`Practice ${n}`}</Link>, which has the same scores laid out for the piano stand.</p>
          <ChapterLearningPart n={n} />
          <section aria-labelledby="lesson" className="pr-part">
            <p className="pr-part__k">The lesson in detail</p>
            <h2 id="lesson" className="cg-h cg-h2">{`At the piano: ${d.title}`}</h2>
            {by && <div className="pr-byline"><Md text={by} from={file} /></div>}
            <DocBlocks blocks={rest.map(b => (b.kind === 'heading' ? { ...b, level: Math.min(4, b.level + 1) as 3 | 4 } : b))} from={file} />
          </section>
          <nav className="cg-actions pr-next" aria-label="Continue"><Link className="cg-btn cg-btn--primary" href={R.practice(n)}>{`Go to Practice ${n} →`}</Link></nav>
          <Pager current={R.learn(n)} />
        </Content>
      </Frame>
    </>
  )
}

export function PracticePage({ n }: { n: Exclude<LessonNo, 1> }) {
  const d = practiceDoc(n)
  const { by, rest } = byline(d.blocks)
  const file = `${LESSONS[n - 1].dir}/practice.md`
  // The layout note (first paragraph) stays with the title; each spread page starts a printed page.
  const toc = headingsOf(rest, 'p-', [2])
  return (
    <>
      <Masthead current={R.practice(n)} />
      <Frame current={R.practice(n)} onPage={toc}>
        <Crumbs trail={[{ label: PROGRAM, href: R.hub }, { label: `Chapter ${chapterOf(n)}`, href: R.chapter(chapterOf(n)) }, { label: `Practice ${n}` }]} />
        <Content className="pr-practice">
          <Stream n={n} on="practice" />
          <p className="cg-kicker">{`${PROGRAM} · Track 01 · Chapter ${chapterOf(n)} · Practice ${n}`}</p>
          <h1>{d.title}</h1>
          {by && <div className="pr-byline"><Md text={by} from={file} /></div>}
          <p className="pr-print-first cg-noprint">Print this page for the piano stand: each spread page starts a new sheet (US Letter, no scaling). Explanations are in <Link href={R.learn(n)}>{`Learning ${n}`}</Link>.</p>
          <DocBlocks blocks={rest} from={file} prefix="p-" scorePrefix="p-" />
          <Pager current={R.practice(n)} />
        </Content>
      </Frame>
    </>
  )
}

export function ChapterPage({ s }: { s: 1 | 2 }) {
  const { doc, pre, rest } = chapterFrame(s)
  const rv = sprintReview(s)
  const lessons = ROADMAP[s - 1].lessons as unknown as LessonNo[]
  const reflTitle = rest.map(r => r.head!)
  const toc = [{ id: 'chapter-opening', label: 'The chapter’s question' }, { id: 'weeks', label: 'The two weeks' },
    ...reflTitle.map(h => ({ id: h.id, label: h.text })), { id: 'review', label: 'Chapter practice and review' }]
  return (
    <>
      <Masthead current={R.chapter(s)} />
      <Frame current={R.chapter(s)} onPage={toc}>
        <Crumbs trail={[{ label: PROGRAM, href: R.hub }, { label: `Chapter ${s}` }]} />
        <Content className="cg-learning">
          <p className="cg-kicker">{`${PROGRAM} · Track 01 · Month 1 · ${ROADMAP[s - 1].weeks}`}</p>
          <h1>{doc.title}</h1>
          {doc.subtitle && <p className="pr-subtitle">{doc.subtitle}</p>}
          <section id="chapter-opening" aria-label="The chapter’s question"><DocBlocks blocks={pre} from={doc.file} /></section>
          <h2 id="weeks" className="cg-h cg-h2">The two weeks</h2>
          <div className="pr-weeks">
            {lessons.map(n => (
              <div key={n} className="pr-lesson-card">
                <p className="pr-lesson-card__k">{`Week ${n} · Learning ${n} and Practice ${n}`}</p>
                <p className="pr-lesson-card__t">{chapterLearning(n).head.text.replace(/^Learning \d — /, '')}</p>
                <p>{`Lesson: ${lessonTitle(n)}`}</p>
                <div className="cg-actions">
                  <Link className="cg-btn cg-btn--primary" href={R.learn(n)}>{`Learning ${n}`}</Link>
                  <Link className="cg-btn" href={R.practice(n)}>{`Practice ${n}`}</Link>
                </div>
              </div>
            ))}
          </div>
          {rest.map((r, i) => (
            <section key={i} aria-labelledby={r.head!.id}>
              <h2 id={r.head!.id} className="cg-h cg-h2">{r.head!.text}</h2>
              <DocBlocks blocks={r.blocks} from={doc.file} />
            </section>
          ))}
          <section aria-labelledby="review" className="pr-part">
            <p className="pr-part__k">{rv.title}</p>
            <h2 id="review" className="cg-h cg-h2">Chapter practice and review</h2>
            <DocBlocks blocks={rv.blocks} from={rv.file} prefix="" />
          </section>
          <Pager current={R.chapter(s)} />
        </Content>
      </Frame>
    </>
  )
}

export function ProgramDocPage({ which }: { which: 'intro' | 'overview' }) {
  const d = which === 'intro' ? intro() : overviewDoc()
  const path = which === 'intro' ? R.intro : R.overview
  const blocks = d.blocks
  const toc = headingsOf(blocks, '', [2])
  return (
    <>
      <Masthead current={path} />
      <Frame current={path} onPage={[{ id: 'film', label: which === 'overview' ? 'Film 1: Welcome to Piano Rediscovery' : 'Film 2: The music you know' }, ...(which === 'overview' ? [{ id: 'roadmap', label: 'Roadmap and status' }] : []), ...toc]}>
        <Crumbs trail={[{ label: PROGRAM, href: R.hub }, { label: which === 'intro' ? 'Introduction' : 'Program Overview' }]} />
        <Content className="cg-learning">
          <p className="cg-kicker">{`${PROGRAM} · Track 01 · ${which === 'intro' ? 'Program Introduction' : 'Program Overview'}`}</p>
          <h1>{which === 'intro' ? `${d.title} — ${d.subtitle ?? ''}`.replace(/ — $/, '') : d.title}</h1>
          <FilmBlock film={which === 'overview' ? 'welcome' : 'musicYouKnow'} />
          {which === 'overview' && <RoadmapTable />}
          <DocBlocks blocks={blocks} from={d.file} />
          <Pager current={path} />
        </Content>
      </Frame>
    </>
  )
}

export function RoadmapTable() {
  return (
    <div className="cg-table pr-roadmap" role="region" aria-label="Track 01 roadmap and status" tabIndex={0} id="roadmap">
      <table>
        <caption>Track 01 roadmap: six two-week chapters. Month 1 is published; Months 2–3 are forthcoming.</caption>
        <thead><tr><th scope="col">Chapter</th><th scope="col">Weeks</th><th scope="col">Learning and Practice</th><th scope="col">Status</th></tr></thead>
        <tbody>
          {ROADMAP.map(r => (
            <tr key={r.s}>
              <th scope="row">{r.s <= 2 ? <Link href={R.chapter(r.s as 1 | 2)}>{`Chapter ${r.s} — ${r.title}`}</Link> : `Chapter ${r.s} — ${r.title}`}</th>
              <td>{r.weeks}</td>
              <td>{r.s <= 2
                ? r.lessons.map((n, i) => <span key={n}>{i > 0 && ' · '}<Link href={R.learn(n as LessonNo)}>{`Learning ${n}`}</Link>{' / '}<Link href={R.practice(n as LessonNo)}>{`Practice ${n}`}</Link></span>)
                : `Lessons ${r.lessons[0]}–${r.lessons[1]}`}</td>
              <td>{r.s <= 2 ? 'Published' : 'Forthcoming — not yet published'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function HubBody({ children }: { children?: ReactNode }) {
  return (
    <>
      <h2 id="start" className="cg-h cg-h2">Start here</h2>
      <p><strong>Watch first</strong> — two short program films, in this order, then read the Introduction and the Overview:</p>
      <FilmOrder />
      <div className="pr-weeks">
        <div className="pr-lesson-card">
          <p className="pr-lesson-card__k">Program Introduction</p>
          <p className="pr-lesson-card__t">From reading music to making music</p>
          <p>What changes when music becomes a language; guided freedom; Home → Explore → Return; why the <em>Moonlight Sonata</em>.</p>
          <div className="cg-actions"><Link className="cg-btn cg-btn--primary" href={R.intro}>Read the Introduction</Link></div>
        </div>
        <div className="pr-lesson-card">
          <p className="pr-lesson-card__k">Program Overview</p>
          <p className="pr-lesson-card__t">Your three-month journey</p>
          <p>Six chapters in three months, the four strands that grow together, and how to use Learning and Practice.</p>
          <div className="cg-actions"><Link className="cg-btn" href={R.overview}>Read the Overview</Link></div>
        </div>
      </div>
      <h2 id="month-1" className="cg-h cg-h2">Month 1 — Establish and respond</h2>
      {([1, 2] as const).map(s => (
        <div key={s} className="pr-chapter-row">
          <h3 className="cg-h cg-h3"><Link href={R.chapter(s)}>{`Chapter ${s} — ${chapterTitle(s)}`}</Link> <span className="pr-weeksk">{ROADMAP[s - 1].weeks}</span></h3>
          <ul className="pr-lessonlist">
            {(ROADMAP[s - 1].lessons as unknown as LessonNo[]).map(n => (
              <li key={n}><Link href={R.learn(n)}>{`Learning ${n} — ${lessonTitle(n)}`}</Link> · <Link href={R.practice(n)}>{n === 1 ? 'Practice 1' : practiceTitle(n).replace(/ —.*/, '')}</Link></li>
            ))}
          </ul>
        </div>
      ))}
      <h2 id="roadmap-h" className="cg-h cg-h2">The 12-week roadmap</h2>
      <RoadmapTable />
      <FigureAt id="PRF-02" />
      {children}
    </>
  )
}
