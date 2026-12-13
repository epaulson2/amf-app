'use client'

import { useEffect } from 'react'

/** Progressive enhancement only: marks the contents link of the section being read. Reading never depends on it. */
export function SectionSpy({ ids }: { ids: string[] }) {
  useEffect(() => {
    const targets = ids.map(id => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
    if (!targets.length || typeof IntersectionObserver === 'undefined') return
    const mark = (id: string) => {
      document.querySelectorAll<HTMLAnchorElement>('a[data-spy]').forEach(a => {
        if (a.dataset.spy === id) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    }
    const obs = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible[0]) mark(visible[0].target.id)
    }, { rootMargin: '-72px 0px -65% 0px' })
    targets.forEach(t => obs.observe(t))
    return () => obs.disconnect()
  }, [ids])
  return null
}
