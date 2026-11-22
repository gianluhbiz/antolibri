import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { SITE } from '../data/site'
import { coverAt, formatPrice, getBookDetail, type BookDetail, type BookSummary } from '../lib/catalog'
import { goTo, useList } from '../lib/list'
import { Cover } from './Cover'
import { Arrow } from './ui'

const EASE = [0.22, 1, 0.36, 1] as const

export function BookDialog({ book, onClose }: { book: BookSummary | null; onClose: () => void }) {
  const reduce = useReducedMotion()
  return createPortal(
    <AnimatePresence>
      {book && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/45 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, transition: { duration: 0.14 } }}
            transition={{ duration: 0.32, ease: EASE }}
            className="w-full sm:max-w-[920px]"
          >
            <Panel book={book} onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function Panel({ book, onClose }: { book: BookSummary; onClose: () => void }) {
  const list = useList()
  const [detail, setDetail] = useState<BookDetail | null>(null)
  const [failed, setFailed] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const opener = useRef<Element | null>(null)

  // fetch stock and ISBN
  useEffect(() => {
    const c = new AbortController()
    getBookDetail(book.id, c.signal)
      .then(setDetail)
      .catch(() => {
        if (!c.signal.aborted) setFailed(true)
      })
    return () => c.abort()
  }, [book.id])

  // focus: in on open, kept inside, back to the card on close
  useEffect(() => {
    opener.current = document.activeElement
    closeRef.current?.focus({ preventScroll: true })
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const nodes = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
      if (!nodes.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      html.style.overflow = prev
      if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true })
    }
  }, [onClose])

  const b = detail ?? book
  const isbn = detail?.isbn ?? book.isbn
  const inList = list.has(book.id)
  const mailSubject = `Disponibilità: ${b.title}${isbn ? ` (ISBN ${isbn})` : ''}`
  const mailBody = `Buongiorno,\nvorrei sapere se avete questo libro:\n\n${b.title}\n${[b.author, b.publisher].filter(Boolean).join(' - ')}\n${isbn ? `ISBN ${isbn}\n` : ''}\nGrazie`

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-title"
      className="relative max-h-[92svh] overflow-y-auto bg-paper pb-[env(safe-area-inset-bottom)] shadow-[0_30px_80px_-30px_rgb(42_38_34/0.6)]"
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        className="absolute right-2 top-2 z-10 inline-grid h-11 w-11 place-items-center transition-colors hover:bg-paper-2"
        aria-label="Chiudi la scheda"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M3 3l12 12M15 3 3 15" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>

      <div className="grid sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex items-center justify-center bg-paper-2 px-10 py-8 sm:px-12 sm:py-12">
          <div className="flex h-[220px] items-center sm:h-[340px]">
            <Cover src={coverAt(b.cover, 'XL')} title={b.title} author={b.author} publisher={b.publisher} size="large" />
          </div>
        </div>

        <div className="flex flex-col p-6 sm:p-10">
          <h3 id="book-title" className="t-h3 pr-10">
            {b.title}
          </h3>
          <p className="mt-2 text-muted">
            {[b.author, b.publisher, b.year].filter(Boolean).join(' · ')}
          </p>

          <dl className="mt-6 text-[0.9375rem]">
            <Row label="Prezzo">
              <span className="t-num text-[1.25rem] font-medium">{formatPrice(b.price)}</span>
            </Row>
            <Row label="Nuovo">
              {detail ? (
                <Stock ok={detail.stock.newCopies > 0}>
                  {detail.stock.newCopies > 0
                    ? `In negozio${detail.stock.newCopies > 1 ? `, ${detail.stock.newCopies} copie` : ''}`
                    : 'Non in negozio adesso'}
                </Stock>
              ) : (
                <Pending failed={failed} />
              )}
            </Row>
            <Row label="Usato">
              {detail ? (
                <Stock ok={detail.stock.used}>{detail.stock.used ? 'Disponibile' : 'Non disponibile adesso'}</Stock>
              ) : (
                <Pending failed={failed} />
              )}
            </Row>
            <Row label="ISBN">
              <span className="t-num select-all">{isbn ?? '—'}</span>
            </Row>
          </dl>

          <div className="mt-8 flex flex-col gap-4 sm:mt-auto sm:pt-8">
            {inList ? (
              <button
                type="button"
                className="btn btn--line w-full"
                onClick={() => {
                  onClose()
                  window.setTimeout(() => goTo('#lista', '#lista-libri'), 260)
                }}
              >
                Nella lista · apri la lista
                <Arrow />
              </button>
            ) : (
              <button
                type="button"
                className="btn w-full"
                onClick={() => list.add({ id: book.id, title: b.title, isbn: isbn ?? null, price: b.price })}
              >
                Aggiungi alla lista
                <Arrow />
              </button>
            )}
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-[0.9375rem]">
              <a
                className="m-link"
                href={`mailto:${SITE.email}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`}
              >
                Chiedi via email
                <Arrow />
              </a>
              {SITE.whatsapp && (
                <a
                  className="m-link"
                  href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(mailBody)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Chiedi su WhatsApp
                  <Arrow />
                </a>
              )}
            </div>
            <p className="text-[0.875rem] leading-5 text-muted">
              Con la lista ci mandate tutti i libri in una volta e vi ricontattiamo noi.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 border-b border-line">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{children}</dd>
    </div>
  )
}

function Stock({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 font-medium">
      <span className={`h-2 w-2 rounded-full ${ok ? 'bg-[#2f7a3d]' : 'bg-line-strong'}`} aria-hidden="true" />
      {children}
    </span>
  )
}

function Pending({ failed }: { failed: boolean }) {
  return failed ? (
    <span className="text-muted">Da chiedere in negozio</span>
  ) : (
    <span className="inline-block h-4 w-28 animate-pulse bg-paper-2" aria-label="Controllo la disponibilità" />
  )
}
