import { motion, useReducedMotion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { Shell } from '../components/Shell'
import { MAIN_ACTION } from '../data/site'
import { Arrow } from '../components/ui'

export function NotFound() {
  const reduce = useReducedMotion()
  const [q, setQ] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const term = q.trim()
    window.location.href = term.length >= 2 ? `/?q=${encodeURIComponent(term)}#catalogo` : '/#catalogo'
  }

  return (
    <Shell title="Pagina non trovata">
      <section className="wrap grid-12 gap-y-10" aria-labelledby="nf-h">
        <div className="col-span-12 lg:col-span-7">
          <p className="t-label t-num text-orange-deep">Errore 404</p>
          <h1 id="nf-h" className="t-h1 mt-3">
            Questa pagina non c’è. Il libro forse sì.
          </h1>
          <p className="t-lead mt-5 max-w-[36rem] text-ink-soft">
            L’indirizzo è sbagliato o la pagina del vecchio sito non esiste più. Cercate il libro nel catalogo di via Volta.
          </p>

          <form role="search" aria-label="Cerca nel catalogo" className="mt-8 max-w-[36rem]" onSubmit={submit}>
            <label htmlFor="nf-q" className="t-label mb-2 block text-muted">
              Titolo, autore, editore o ISBN
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-0">
              <input
                id="nf-q"
                type="search"
                className="field h-12 min-w-0 flex-1 sm:border-r-0"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                autoComplete="off"
              />
              <button type="submit" className="btn w-full sm:w-auto">
                {MAIN_ACTION}
                <Arrow />
              </button>
            </div>
          </form>

          <a href="/" className="m-link mt-8">
            Torna alla pagina principale
            <Arrow />
          </a>
        </div>

        <div className="col-span-12 flex items-end justify-start lg:col-span-5 lg:justify-end" aria-hidden="true">
          <motion.p
            className="type-moment t-num text-orange"
            initial={reduce ? false : { y: '18%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            404
          </motion.p>
        </div>
      </section>
    </Shell>
  )
}
