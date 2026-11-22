import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { MAIN_ACTION, NAV_LINKS } from '../data/site'
import { goTo, useList } from '../lib/list'
import { Arrow } from './ui'

export function Nav() {
  const [open, setOpen] = useState(false)
  const { books } = useList()
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [open])

  const search = () => {
    setOpen(false)
    goTo('#catalogo', '#catalogo-q')
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 h-[var(--nav)] border-b border-line bg-paper">
      <div className="wrap flex h-full items-center justify-between gap-6 xl:grid xl:grid-cols-[1fr_auto_1fr]">
        <a className="skip-link" href="#main">
          Salta al contenuto
        </a>
        {/* words left */}
        <nav aria-label="Sezioni" className="hidden xl:block">
          <ul className="flex items-center gap-7 text-[0.9375rem]">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a className="m-word py-3" href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* the name in the middle */}
        <a href="#top" className="flex min-h-11 shrink-0 items-center xl:justify-self-center" aria-label="Antolibri, torna all’inizio">
          <img
            src="/brand/antolibri-logo-600.png"
            srcSet="/brand/antolibri-logo-600.png 600w, /brand/antolibri-logo.png 1200w"
            sizes="170px"
            width={600}
            height={162}
            alt="Antolibri, libri usati scolastici, universitari e varia"
            className="h-[42px] w-auto sm:h-[46px]"
          />
        </a>

        {/* list + main action right */}
        <div className="flex items-center justify-end gap-5">
          <a href="#lista" className="m-word hidden items-center gap-2 py-3 text-[0.9375rem] sm:inline-flex">
            La tua lista
            <span
              className="t-num inline-grid h-6 min-w-6 place-items-center overflow-hidden bg-ink px-1.5 text-xs font-medium text-paper"
              aria-label={`${books.length} libri`}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={books.length}
                  initial={{ y: '-100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="block"
                >
                  {books.length}
                </motion.span>
              </AnimatePresence>
            </span>
          </a>
          <button type="button" onClick={search} className="btn hidden xl:inline-flex">
            {MAIN_ACTION}
            <Arrow />
          </button>
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex min-h-11 items-center gap-2 px-1 text-[0.9375rem] font-medium xl:hidden"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Chiudi' : 'Menu'}
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span
                className={`absolute left-0 right-0 h-[1.5px] bg-current transition-transform duration-200 ${open ? 'top-[5px] rotate-45' : 'top-0'}`}
              />
              <span
                className={`absolute left-0 right-0 h-[1.5px] bg-current transition-transform duration-200 ${open ? 'top-[5px] -rotate-45' : 'top-[10px]'}`}
              />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            className="fixed inset-x-0 bottom-0 top-[var(--nav)] z-40 overflow-y-auto bg-paper xl:hidden"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <nav aria-label="Menu" className="wrap flex min-h-full flex-col pb-10 pt-8">
              <ul className="flex flex-col">
                {[...NAV_LINKS, { href: '#lista', label: `La tua lista (${books.length})` }].map((l) => (
                  <li key={l.href} className="border-b border-line">
                    <a
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-16 items-center justify-between font-display text-[1.75rem] leading-tight"
                    >
                      {l.label}
                      <Arrow />
                    </a>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={search} className="btn mt-auto w-full">
                {MAIN_ACTION}
                <Arrow />
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
