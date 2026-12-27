import Link from 'next/link'
import type { Metadata } from 'next'
import { Blocks, Downloads, ScoreFigure } from '@/components/piano-rediscovery/Lesson'
import { Content, Crumbs, Frame, Masthead, Pager, Stream } from '@/components/piano-rediscovery/Month1'
import { LEARN, PROGRAM, routes, sectionBlocks } from '@/lib/piano-rediscovery/lesson'
import { R } from '@/lib/piano-rediscovery/month1'
import { CHOICES, PRACTICE_TITLE, REFLECT, STEPS } from '@/lib/piano-rediscovery/practice'

export function generateMetadata(): Metadata {
  const r = routes()[2]
  return { title: `${r.title} — ${PROGRAM} — AMF`, description: r.description }
}

const ON_PAGE = [
  { id: 'steps', label: 'The five steps' },
  { id: 'p-e01', label: 'E01 · The steady foundation' },
  { id: 'p-e02', label: 'E02 · One choice at a time' },
  { id: 'p-e03', label: 'E03 · A tiny phrase' },
  { id: 'p-e04', label: 'E04 · Optional entrance' },
  { id: 'p-e05', label: 'E05 · Home → Explore → Return' },
  { id: 'reflect', label: 'Finish and reflect' },
  { id: 'print', label: 'Print the workbook' },
]

/** Practice 1: the lesson's own practice section, then each exercise at the piano with its playable score. */
export default function Practice01() {
  const step = (id: keyof typeof STEPS, optional = false) => (
    <section id={`p-${id.toLowerCase()}`} aria-labelledby={`p-${id.toLowerCase()}-h`} className={`pr-step${optional ? ' is-optional' : ''}`}>
      <h2 id={`p-${id.toLowerCase()}-h`} className="cg-h cg-h2">{STEPS[id].title}{optional && <span className="pr-badge">optional</span>}</h2>
      <p>{STEPS[id].text} <Link href={`${LEARN}#${id.toLowerCase()}`}>{`Read ${id} in the lesson`}</Link></p>
      <ScoreFigure id={id} prefix="p-" />
    </section>
  )
  return (
    <>
      <Masthead current={R.practice(1)} />
      <Frame current={R.practice(1)} onPage={ON_PAGE}>
        <Crumbs trail={[{ label: PROGRAM, href: R.hub }, { label: 'Chapter 1', href: R.chapter(1) }, { label: 'Practice 1' }]} />
        <Content>
          <Stream n={1} on="practice" />
          <p className="cg-kicker">{`${PROGRAM} · Track 01 · Chapter 1 · Practice 1`}</p>
          <h1>{PRACTICE_TITLE}</h1>
          <div className="pr-print-first">
            <p>Prefer paper? The two workbook pages hold everything you need at the piano.</p>
            <Downloads />
          </div>
          <h2 id="steps" className="cg-h cg-h2">The five steps</h2>
          <Blocks blocks={sectionBlocks('practice-1')} prefix="p-" />
          {step('E01')}
          {step('E02')}
          {step('E03')}
          {step('E04', true)}
          <section id="p-e05" aria-labelledby="p-e05-h" className="pr-step">
            <h2 id="p-e05-h" className="cg-h cg-h2">{STEPS.E05.title}</h2>
            <p>{STEPS.E05.text} <Link href={`${LEARN}#e05`}>Read E05 in the lesson</Link></p>
            <ScoreFigure id="E05" prefix="p-" />
            <div className="pr-choices">
              {CHOICES.map(c => (
                <div key={c.id} id={c.id} className="pr-choice">
                  <p className="pr-choice__t">{c.label}</p>
                  <p>{c.text}</p>
                </div>
              ))}
            </div>
          </section>
          <section id="reflect" aria-labelledby="reflect-h">
            <h2 id="reflect-h" className="cg-h cg-h2">Finish and reflect</h2>
            <p>End with a version you enjoyed, then ask yourself:</p>
            <ul>{REFLECT.map(q => <li key={q}>{q}</li>)}</ul>
            <p>Optional listening: the first bar of Beethoven&apos;s <em>Moonlight Sonata</em> is in the lesson, <Link href={`${LEARN}#bridge-to-beethoven`}>section 6</Link>. It is not needed for today&apos;s practice.</p>
          </section>
          <section id="print" aria-labelledby="print-h">
            <h2 id="print-h" className="cg-h cg-h2">Print the workbook</h2>
            <p>Two US Letter pages — Discover (left) and Explore (right) — with a wider binding margin for spiral binding. The pages work on their own, without a computer.</p>
            <Downloads />
          </section>
          <Pager current={R.practice(1)} />
        </Content>
      </Frame>
    </>
  )
}
