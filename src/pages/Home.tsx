import { useCallback, useEffect } from 'react'
import { ActionBar } from '../components/ActionBar'
import { Catalog } from '../components/Catalog'
import { Chapters } from '../components/Chapters'
import { Closing } from '../components/Closing'
import { Hero } from '../components/Hero'
import { ListForm } from '../components/ListForm'
import { Nav } from '../components/Nav'
import { Story } from '../components/Story'
import { Used } from '../components/Used'
import { Visit } from '../components/Visit'
import { goTo } from '../lib/list'
import { DEFAULT_QUERY, useCatalogue } from '../lib/useCatalogue'

export function Home() {
  const catalogue = useCatalogue()
  const { run } = catalogue

  useEffect(() => {
    document.title = 'Antolibri · Libri scolastici nuovi e usati a Ravenna'
    const params = new URLSearchParams(window.location.search)
    const q = params.get('q')
    if (q && q.trim().length >= 2) {
      run(q, Number(params.get('p')) || 1)
      window.setTimeout(() => goTo('#catalogo'), 80)
    } else {
      // the shelf the catalogue opens on: real covers from the first screen down
      run(DEFAULT_QUERY, 1, { silent: true })
      if (window.location.hash) {
        const hash = window.location.hash
        window.setTimeout(() => document.querySelector(hash)?.scrollIntoView({ block: 'start' }), 80)
      }
    }
  }, [run])

  // the kit's moment loader (photo-chapters, word-highlight), a plain file in public/
  useEffect(() => {
    // a plain module tag: Vite refuses import() of files in public/
    if (document.querySelector('script[data-moments]')) return
    const s = document.createElement('script')
    s.type = 'module'
    s.src = '/assets/moments/moments.js'
    s.dataset.moments = ''
    s.onerror = () => document.documentElement.classList.add('mo-safe')
    document.head.appendChild(s)
  }, [])

  const runOnly = useCallback((q: string) => run(q, 1), [run])

  const search = useCallback(
    (q: string) => {
      run(q, 1)
      goTo('#catalogo')
    },
    [run],
  )

  return (
    <>
      <Nav />
      <main id="main">
        <Hero onSearch={search} />
        <Catalog catalogue={catalogue} />
        <Visit />
        <Used />
        <Chapters onSearch={runOnly} />
        <Story />
        <ListForm />
      </main>
      <Closing />
      <ActionBar />
    </>
  )
}
