import type { Metadata } from 'next'
import { Blocks, Breadcrumbs, Content, Frame, Masthead, Md } from '@/components/thirds-chain/Workshop'
import { BASE, NAME, routes, workshop } from '@/lib/thirds-chain/workshop'

export function generateMetadata(): Metadata {
  const r = routes().find(x => x.path === `${BASE}/read-all`)!
  return { title: `${r.title} · ${NAME} — AMF`, description: r.description }
}

/** The overview chapter and all ten sections on one page with every answer panel open (reading straight through, printing). */
export default function ThirdsChainReadAll() {
  const w = workshop()
  const onPage = [{ id: 'overview', label: 'Overview' }, ...w.sections.map(s => ({ id: `s${s.n}`, label: `${s.n} · ${s.title}` }))]
  return (
    <>
      <Masthead />
      <Frame current="read-all" onPage={onPage}>
        <Breadcrumbs here="Complete workshop" />
        <Content>
          <p className="cg-kicker">{w.tagline}</p>
          <h1>{`${NAME} — complete`}</h1>
          <Md text={w.intro} />
          <section className="tcw-chapter" aria-labelledby="overview">
            <h2 id="overview" className="cg-h cg-h2">{w.overview.title}</h2>
            <Blocks blocks={w.overview.blocks} prefix="ov-" level={3} />
          </section>
          {w.sections.map(s => (
            <section key={s.slug} aria-labelledby={`s${s.n}`}>
              <h2 id={`s${s.n}`} className="cg-h cg-h2">{`${s.n} · ${s.title}`}</h2>
              <Blocks blocks={s.blocks} prefix={`s${s.n}-`} openAnswers level={3} />
            </section>
          ))}
          {w.pages.map(p => (
            <section key={p.slug} aria-labelledby={`p-${p.slug}`}>
              <h2 id={`p-${p.slug}`} className="cg-h cg-h2">{p.title}</h2>
              <Blocks blocks={p.blocks.filter((b, i) => !(i === 0 && b.kind === 'heading' && b.text === p.title))} prefix={`${p.slug}-`} level={3} />
            </section>
          ))}
        </Content>
      </Frame>
    </>
  )
}
