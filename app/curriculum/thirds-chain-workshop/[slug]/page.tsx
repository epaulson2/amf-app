import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { Blocks, Breadcrumbs, Content, Frame, Masthead, Md, onPageOf, PrevNext } from '@/components/thirds-chain/Workshop'
import { BASE, NAME, pageBySlug, routes, sectionBySlug, sections, workshop, type Answer } from '@/lib/thirds-chain/workshop'

// Ten teaching sections plus three reference pages; any other slug is a 404.
export const dynamicParams = false
export function generateStaticParams() {
  return [...sections().map(s => s.slug), 'answer-key', 'reference', 'provenance'].map(slug => ({ slug }))
}

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const r = routes().find(x => x.path === `${BASE}/${slug}`)
  return r ? { title: `${r.title} · ${NAME} — AMF`, description: r.description } : {}
}

function AnswerKey() {
  const w = workshop()
  const exerciseHref = (a: Answer) => {
    const s = w.sections.find(x => x.exercise === a.exercise)!
    const h = s.blocks.find(b => b.kind === 'heading' && b.exercise === a.exercise)
    return { href: `${s.href}#${h && h.kind === 'heading' ? h.id : ''}`, label: `${s.n} · ${s.title}` }
  }
  const page = pageBySlug('answer-key')!
  const intro = page.blocks.find(b => b.kind === 'md')
  return (
    <div className="tcw-key">
      {intro && intro.kind === 'md' && <Md text={intro.text.split('\n\n')[0]} />}
      {w.answers.map(a => {
        const ex = exerciseHref(a)
        return (
          <section key={a.exercise} aria-labelledby={`answer-${a.exercise.toLowerCase()}`}>
            <h2 id={`answer-${a.exercise.toLowerCase()}`} className="cg-h cg-h2">{`${a.exercise} — ${ex.label}`}</h2>
            <dl className="tcw-answer__dl">
              <dt>Expected theory check</dt><dd><Md text={a.theory} /></dd>
              <dt>Musical check</dt><dd><Md text={a.musical} /></dd>
            </dl>
            {a.note && <Md text={a.note} />}
            <p className="tcw-answer__more"><Link href={ex.href}>{`Back to exercise ${a.exercise}`}</Link></p>
          </section>
        )
      })}
    </div>
  )
}

export default async function WorkshopPage({ params }: Params) {
  const { slug } = await params
  const s = sectionBySlug(slug)
  const all = sections()
  if (s) {
    const i = all.indexOf(s)
    const prev = i > 0 ? { label: `${all[i - 1].n} · ${all[i - 1].title}`, href: all[i - 1].href } : { label: 'Overview', href: BASE }
    const next = i < all.length - 1 ? { label: `${all[i + 1].n} · ${all[i + 1].title}`, href: all[i + 1].href } : { label: 'Exercise answer and listening key', href: `${BASE}/answer-key` }
    const onPage = onPageOf(s.blocks)
    return (
      <>
        <Masthead />
        <Frame current={s.slug} onPage={onPage}>
          <Breadcrumbs here={`Section ${s.n}`} />
          <Content>
            <p className="cg-kicker">{`${NAME} · Section ${s.n} of ${all.length}`}</p>
            <h1>{`${s.n} · ${s.title}`}</h1>
            {onPage.length > 0 && (
              <nav className="cg-ontoc" aria-label={`Section ${s.n} contents`}>
                <p>In this section</p>
                <ol>{onPage.map(h => <li key={h.id}><a href={`#${h.id}`}>{h.label}</a></li>)}</ol>
              </nav>
            )}
            <Blocks blocks={s.blocks} />
            <PrevNext prev={prev} next={next} />
          </Content>
        </Frame>
      </>
    )
  }
  const page = pageBySlug(slug)
  if (!page) notFound()
  const key = slug === 'answer-key'
  const onPage = key ? workshop().answers.map(a => ({ id: `answer-${a.exercise.toLowerCase()}`, label: a.exercise })) : onPageOf(page.blocks)
  return (
    <>
      <Masthead current={slug as 'answer-key' | 'reference' | 'provenance'} />
      <Frame current={slug} onPage={onPage}>
        <Breadcrumbs here={page.title} />
        <Content>
          <p className="cg-kicker">{`${NAME} · Answers and reference`}</p>
          <h1>{page.title}</h1>
          {key ? <AnswerKey /> : <Blocks blocks={page.blocks.filter((b, i) => !(i === 0 && b.kind === 'heading' && b.text === page.title))} />}
          {slug === 'provenance' && (
            <>
              <h2 id="verification" className="cg-h cg-h2">Workshop verification record</h2>
              <Md text={workshop().verification} />
            </>
          )}
          <PrevNext prev={{ label: 'Overview', href: BASE }} next={{ label: `1 · ${all[0].title}`, href: all[0].href }} />
        </Content>
      </Frame>
    </>
  )
}
