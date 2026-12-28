// An authored STG sprint document (index, week orientation, scorebook, authorship record) inside the sprint frame.
import { Slugger } from '@/lib/cgts/source'
import { BASE, CHANNEL_NAME, SPRINT, TRACK } from '@/lib/stg/registry'
import { Blocks, parseBlocks, sectionsOf } from './Prose'
import { Breadcrumbs, Content, Masthead, PrevNext, SprintFrame } from './Shell'
import type { Crumb } from '@/components/cgts/Shell'

type Nav = Crumb & { href: string }

/** Split an authored page into its `# title` and body. */
export function titled(raw: string): { title: string; body: string } {
  const [first, ...rest] = raw.split('\n')
  const m = /^# (.+)$/.exec(first)
  if (!m) throw new Error('STG: authored page has no title line')
  return { title: m[1], body: rest.join('\n').trim() }
}

export function DocPage({ current, crumb, kicker, title, body, before, after, prev, next }: {
  current: string; crumb: string; kicker: string; title: string; body: string
  before?: React.ReactNode; after?: React.ReactNode; prev?: Nav; next?: Nav
}) {
  const blocks = parseBlocks(body, new Slugger(''))
  const sections = sectionsOf(blocks)
  return (
    <>
      <Masthead current="sprint" />
      <SprintFrame current={current} sections={sections}>
        <Breadcrumbs trail={[{ label: CHANNEL_NAME, href: BASE }, { label: 'Track 01', href: TRACK }, ...(current === 'overview' ? [] : [{ label: 'Sprint 01', href: SPRINT }]), { label: crumb }]} />
        <Content className="cg-prose">
          <p className="cg-kicker">{kicker}</p>
          <h1>{title}</h1>
          {before}
          <Blocks blocks={blocks} />
          {after}
          <PrevNext prev={prev} next={next} />
        </Content>
      </SprintFrame>
    </>
  )
}
