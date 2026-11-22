import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { formatPrice, coverAt, type BookSummary } from '../lib/catalog'
import { goTo, useList } from '../lib/list'
import { SHORTCUTS, type Catalogue } from '../lib/useCatalogue'
import { SITE } from '../data/site'
import { BookDialog } from './BookDialog'
import { Cover } from './Cover'
import { Arrow } from './ui'

const EASE = [0.22, 1, 0.36, 1] as const
const PAGE_SIZE = 8

export function Catalog({ catalogue }: { catalogue: Catalogue }) {
  const { query, page, status, result, error, run } = catalogue
  const reduce = useReducedMotion()
  const list = useList()
  const [input, setInput] = useState(query)
  const [open, setOpen] = useState<BookSummary | null>(null)
  const typed = useRef(false)
  const sectionRef = useRef<HTMLElement>(null)

  // follow searches started elsewhere (hero, shortcuts, shared links)
  useEffect(() => {
    if (!typed.current) setInput(query)
    typed.current = false
  }, [query])

  // search as you type, once the visitor pauses
  useEffect(() => {
    if (!typed.current) return
    const q = input.trim()
    if (q.length < 3 || q.toLowerCase() === query.toLowerCase()) return
    const t = window.setTimeout(() => run(q, 1), 450)
    return () => window.clearTimeout(t)
  }, [input, query, run])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    typed.current = false
    run(input, 1)
  }

  const toPage = (p: number) => {
    run(query, p)
    sectionRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  const loading = status === 'loading'
  const items = result?.items ?? []
  const showSkeleton = loading && items.length === 0
  const empty = status === 'done' && result && result.total === 0

  return (
    <section
      id="catalogo"
      ref={sectionRef}
      className="section bg-paper"
      style={{ ['--h' as string]: 1, ['--hm' as string]: 1 }}
      aria-labelledby="catalogo-h"
    >
      <div className="wrap">
        {/* head row */}
        <div className="grid-12 items-end gap-y-3">
          <h2 id="catalogo-h" className="t-h2 col-span-12 lg:col-span-6">
            Catalogo e disponibilità
          </h2>
          <p className="col-span-12 max-w-[34rem] text-muted lg:col-span-6 lg:col-start-7">
            Prezzo e copie del negozio di via Volta, letti dal nostro gestionale mentre cercate.
          </p>
        </div>

        {/* search */}
        <form role="search" aria-label="Cerca nel catalogo" onSubmit={submit} className="mt-10 sm:mt-12" noValidate>
          <label htmlFor="catalogo-q" className="t-label mb-2 block text-muted">
            Titolo, autore, editore o ISBN
          </label>
          <div className="flex">
            <div className="relative min-w-0 flex-1">
              <svg
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="8.5" cy="8.5" r="6" stroke="currentColor" strokeWidth="1.6" />
                <path d="m13 13 5 5" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              <input
                id="catalogo-q"
                type="search"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                className="field h-12 pl-12 text-[1.0625rem] sm:border-r-0"
                placeholder="es. matematica 2, Manzoni, Zanichelli"
                value={input}
                onChange={(e) => {
                  typed.current = true
                  setInput(e.target.value)
                }}
              />
              {loading && (
                <span className="absolute right-4 top-1/2 -translate-y-1/2" aria-hidden="true">
                  <span className="block h-4 w-4 animate-spin rounded-full border-2 border-line-strong border-t-ink" />
                </span>
              )}
            </div>
            <button type="submit" className="btn btn--ink hidden sm:inline-flex">
              Cerca
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2">
            <span className="t-label mr-1 text-muted">Ricerche veloci</span>
            {SHORTCUTS.map((s) => {
              const active = query.toLowerCase() === s.q
              return (
                <button
                  key={s.q}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    typed.current = false
                    run(s.q, 1)
                  }}
                  className={`min-h-11 px-3.5 text-[0.9375rem] transition-colors duration-150 ${
                    active ? 'bg-ink text-paper' : 'bg-paper-2 text-ink hover:bg-paper-3'
                  }`}
                >
                  {s.label}
                </button>
              )
            })}
          </div>
        </form>

        {/* status line */}
        <div className="mt-10 flex min-h-7 flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line pb-3">
          <p className="t-num text-[0.9375rem]" role="status">
            {status === 'error' && <span className="text-[#9c2018]">{error}</span>}
            {status !== 'error' && result && !empty && (
              <>
                <strong className="font-medium">{result.total.toLocaleString('it-IT')}</strong> titoli per “{result.query}”
                {result.pages > 1 && (
                  <span className="text-muted">
                    {' '}
                    · pagina {result.page} di {result.pages}
                  </span>
                )}
              </>
            )}
            {loading && !result && 'Cerco nel catalogo…'}
          </p>
          {list.books.length > 0 && (
            <a href="#lista" className="m-link text-[0.9375rem]">
              {list.books.length === 1 ? '1 libro' : `${list.books.length} libri`} nella vostra lista
              <Arrow />
            </a>
          )}
        </div>

        {/* results */}
        {status === 'error' ? (
          <div className="grid-12 mt-10">
            <div className="col-span-12 lg:col-span-7">
              <p className="t-lead">Il catalogo non risponde in questo momento.</p>
              <p className="mt-3 text-muted">
                Riprovate tra poco, oppure aprite il catalogo sul sito del gestionale: è lo stesso, con un’altra grafica.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
                <button type="button" className="m-link" onClick={() => run(query || input, page)}>
                  Riprova la ricerca
                  <Arrow />
                </button>
                <a className="m-link" href={SITE.catalogueSearchUrl(query || input)} target="_blank" rel="noreferrer">
                  Apri il catalogo esterno
                  <Arrow />
                </a>
              </div>
            </div>
          </div>
        ) : empty ? (
          <div className="grid-12 mt-10">
            <div className="col-span-12 lg:col-span-7">
              <p className="t-lead">Nessun titolo per “{result?.query}”.</p>
              <p className="mt-3 text-muted">
                Provate con l’ISBN, le 13 cifre sopra il codice a barre sul retro. Oppure mettete il titolo nella lista: lo
                cerchiamo noi e vi ricontattiamo.
              </p>
              <button
                type="button"
                className="m-link mt-6"
                onClick={() => {
                  list.appendExtra(result?.query ?? input)
                  goTo('#lista')
                }}
              >
                Aggiungi “{result?.query}” alla lista
                <Arrow />
              </button>
            </div>
          </div>
        ) : (
          <ul
            className={`mt-8 grid grid-cols-1 gap-y-6 transition-opacity duration-200 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-4 ${
              loading && items.length ? 'opacity-50' : 'opacity-100'
            }`}
            aria-busy={loading}
          >
            {showSkeleton
              ? Array.from({ length: PAGE_SIZE }, (_, i) => (
                  <li key={i} aria-hidden="true">
                    <div className="aspect-[5/1] animate-pulse bg-paper-2 sm:aspect-square" />
                    <div className="mt-4 h-4 w-4/5 animate-pulse bg-paper-2" />
                    <div className="mt-2 h-4 w-3/5 animate-pulse bg-paper-2" />
                  </li>
                ))
              : (
                  <AnimatePresence mode="popLayout" initial={false}>
                    {items.map((book, i) => (
                      <motion.li
                        key={`${result?.query}-${result?.page}-${book.id}`}
                        initial={reduce ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.12 } }}
                        transition={{ duration: 0.5, delay: i * 0.04, ease: EASE }}
                      >
                        <BookCard book={book} inList={list.has(book.id)} onOpen={() => setOpen(book)} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                )}
          </ul>
        )}

        {/* pages */}
        {result && result.pages > 1 && status !== 'error' && (
          <nav aria-label="Pagine dei risultati" className="mt-12 flex items-center justify-between gap-4 border-t border-line pt-6">
            <button
              type="button"
              className="m-link disabled:pointer-events-none disabled:opacity-35"
              disabled={page <= 1 || loading}
              onClick={() => toPage(page - 1)}
            >
              <Arrow className="rotate-180" />
              Pagina precedente
            </button>
            <span className="t-num text-[0.9375rem] text-muted">
              {result.from}–{result.to} di {result.total.toLocaleString('it-IT')}
            </span>
            <button
              type="button"
              className="m-link disabled:pointer-events-none disabled:opacity-35"
              disabled={page >= result.pages || loading}
              onClick={() => toPage(page + 1)}
            >
              Pagina successiva
              <Arrow />
            </button>
          </nav>
        )}
      </div>

      <BookDialog book={open} onClose={() => setOpen(null)} />
    </section>
  )
}

/** "A, B, C, D" -> "A, B e altri": keeps the card to a line or two */
function shortAuthors(a: string): string {
  const parts = a
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
  return parts.length > 2 ? `${parts.slice(0, 2).join(', ')} e altri` : parts.join(', ')
}

function BookCard({ book, inList, onOpen }: { book: BookSummary; inList: boolean; onOpen: () => void }) {
  const byline = [shortAuthors(book.author), book.publisher].filter(Boolean).join(' · ')
  return (
    <button
      type="button"
      onClick={onOpen}
      className="m-card group grid h-full w-full grid-cols-[88px_minmax(0,1fr)] gap-x-4 text-left sm:flex sm:flex-col"
      aria-haspopup="dialog"
    >
      <span className="relative flex aspect-[5/7] w-full items-center justify-center overflow-hidden bg-paper-2 p-2 sm:aspect-square sm:p-[10%]">
        <span className="flex h-full items-center justify-center transition-transform duration-[400ms] ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.03] group-hover:duration-[600ms]">
          <Cover src={coverAt(book.cover, 'L')} title={book.title} author={book.author} publisher={book.publisher} />
        </span>
        {inList && <span className="t-label absolute left-3 top-3 hidden bg-ink px-2 py-1 text-paper sm:block">Nella lista</span>}
      </span>
      <span className="flex min-w-0 flex-col sm:flex-1">
        <span className="text-base font-medium leading-6 sm:mt-4">{book.title}</span>
        {byline && <span className="mt-1 text-[0.9375rem] leading-6 text-muted">{byline}</span>}
        <span className="mt-auto flex items-baseline justify-between gap-3 pt-3">
          <span className="t-num text-[1.0625rem] font-medium">{formatPrice(book.price)}</span>
          <span className="inline-flex items-center gap-1.5 text-[0.875rem] text-orange-deep">
            {inList ? 'Nella lista' : 'Disponibilità'}
            <Arrow className="transition-transform duration-150 group-hover:translate-x-[3px]" />
          </span>
        </span>
      </span>
    </button>
  )
}
