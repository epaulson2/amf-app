import type { Metadata } from 'next'
import { Md } from '@/components/piano-rediscovery/Lesson'
import { PrintScore } from '@/components/piano-rediscovery/PrintScore'
import { E05_ROLES, LESSON_ID, MEDIA, PROGRAM, TRACK_TITLE, routes, scoreById, writeInAbc } from '@/lib/piano-rediscovery/lesson'
import { CHOICES, DISCOVER_INTRO, REFLECT, STEPS } from '@/lib/piano-rediscovery/practice'
import { describeScore } from '@/lib/piano-rediscovery/score'
import media from '@/lib/piano-rediscovery/media.json'

export function generateMetadata(): Metadata {
  const r = routes()[3]
  return { title: `${r.title} — ${PROGRAM} — AMF`, description: r.description }
}

const W = 640 // printable width in CSS px (6.9 in text block minus a little air)

function Static({ id }: { id: string }) {
  const st = (media.scores as Record<string, { width: number; height: number }>)[id]
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={MEDIA.score(id)} alt={describeScore(scoreById(id))} width={st.width} height={st.height} style={{ width: '100%', height: 'auto' }} />
}

function Head({ side }: { side: string }) {
  return (
    <header className="wb-head">
      <span>{side === 'Discover' ? `${PROGRAM} · Track 01 · Lesson 1 — ${TRACK_TITLE}` : `${PROGRAM} · Track 01 · Lesson 1`}</span>
      <span>{`${LESSON_ID} · Practice 1 · ${side}`}</span>
    </header>
  )
}

function Box() { return <span className="wb-box" aria-hidden="true" /> }
function Choices({ name }: { name: string }) {
  return <p className="wb-pick"><span className="wb-pick__k">{name}</span>{['C', 'E', 'G', 'rest'].map(c => <span key={c}><Box />{c}</span>)}</p>
}

/** The two-page Practice 1 workbook (Discover · Explore). US Letter, mirrored binding margins for a spiral-bound
 * spread: page 1 is a left-hand page (binding on its right), page 2 a right-hand page (binding on its left). */
export default function Workbook() {
  const s = (id: string) => scoreById(id)
  return (
    <div className="wb">
      <p className="wb-screen-note cg-noprint">Print view of the two-page Practice 1 workbook. <a href={MEDIA.pdf} download>Download the PDF</a> for printing at actual size (US Letter, no scaling).</p>

      <section className="wb-page wb-page--discover" aria-labelledby="wb-p1">
        <Head side="Discover" />
        <h1 id="wb-p1" className="wb-h1">Discover <span>a steady foundation and one choice</span></h1>
        {DISCOVER_INTRO.map((t, i) => <div key={i} className="wb-intro"><Md text={t} /></div>)}

        <div className="wb-ex">
          <h2 className="wb-h2">{STEPS.E01.title}</h2>
          <p>{STEPS.E01.text}</p>
          <PrintScore abc={s('E01').abc} width={W} scale={1.15} label={describeScore(s('E01'))}
            labels={[{ text: 'Model A', tone: 'model' }, { text: 'Model B · optional', tone: 'model' }]}><Static id="E01" /></PrintScore>
        </div>

        <div className="wb-ex">
          <h2 className="wb-h2">{STEPS.E02.title}</h2>
          <p>{STEPS.E02.text}</p>
          <PrintScore abc={s('E02').abc} width={W} scale={1.15} label={describeScore(s('E02'))}
            labels={[{ text: 'C', tone: 'explore' }, { text: 'E', tone: 'explore' }]}><Static id="E02" /></PrintScore>
          <Choices name="My choice:" />
        </div>

        <footer className="wb-foot"><span>Page 1 · Discover</span><span>Listening demonstrations are optional; this page stands on its own.</span></footer>
      </section>

      <section className="wb-page wb-page--explore" aria-labelledby="wb-p2">
        <Head side="Explore" />
        <h1 id="wb-p2" className="wb-h1">Explore <span>Home → Explore → Return</span></h1>
        <div className="wb-ex">
          <h2 className="wb-h2">{STEPS.E05.title}</h2>
          <p>{STEPS.E05.text}</p>
          <PrintScore abc={s('E05').abc} width={W} scale={1} label={describeScore(s('E05'))}
            labels={E05_ROLES.map(r => ({ text: r, tone: r.startsWith('Explore') ? 'explore' as const : 'home' as const }))}><Static id="E05" /></PrintScore>
        </div>

        <div className="wb-choices">
          {CHOICES.map(c => (
            <div key={c.id} className="wb-choice">
              <p className="wb-choice__t">{c.label}</p>
              <p>{c.text}</p>
              <Choices name="Ending:" />
            </div>
          ))}
        </div>

        <div className="wb-ex">
          <h2 className="wb-h2">Write your own ending</h2>
          <p className="wb-small">The left hand is printed; write a C, E, G or a rest in the empty treble staff if you like.</p>
          <PrintScore abc={writeInAbc()} width={W * 0.62} scale={1} label="Blank treble staff over the printed left-hand pattern, two bars, for writing in your own ending."><span /></PrintScore>
        </div>

        <p className="wb-small wb-optional">Optional extra: <strong>{STEPS.E04.title}</strong> is in Practice 1 online; not needed for these pages.</p>

        <div className="wb-reflect">
          <p className="wb-choice__t">Finish with a version you enjoyed</p>
          <ul>{REFLECT.map(q => <li key={q}>{q}<span className="wb-line" /></li>)}</ul>
        </div>
        <footer className="wb-foot"><span>Page 2 · Explore</span><span>Pause whenever you like; finding home again is part of the music.</span></footer>
      </section>
    </div>
  )
}
