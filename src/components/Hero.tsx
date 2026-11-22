import { motion, useReducedMotion } from 'framer-motion'
import { useState, type FormEvent } from 'react'
import { PHOTOS } from '../data/photos'
import { MAIN_ACTION } from '../data/site'
import { Arrow, PhotoImg } from './ui'

const EASE = [0.22, 1, 0.36, 1] as const
const H1 = 'Libri scolastici nuovi e usati a Ravenna'

export function Hero({ onSearch }: { onSearch: (q: string) => void }) {
  const reduce = useReducedMotion()
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim().length < 2) {
      setError('Scrivete almeno due lettere del titolo, oppure l’ISBN.')
      return
    }
    setError('')
    onSearch(q.trim())
  }

  const words = H1.split(' ')
  // h1 rises word by word out of its masks; the rest follows as the last line is half way up
  const wordDelay = (i: number) => Math.min(i * 0.035, 0.24)
  const after = (n: number) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.52, delay: 0.42 + n * 0.06, ease: EASE },
  })

  return (
    <section
      id="top"
      className="hero relative flex min-h-svh flex-col pb-[calc(24px+var(--bar))] pt-[var(--nav)] sm:pb-16"
      data-enter
      aria-labelledby="hero-h"
    >
      {/* the place, full colour, nothing on it */}
      {/* the photograph takes whatever the words leave of the first screen */}
      <div className="flex min-h-0 flex-1 flex-col sm:wrap sm:mt-6">
        <div className="photo hero__media relative min-h-[292px] w-full flex-1 basis-0 sm:min-h-[260px]">
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <PhotoImg
              photo={PHOTOS.hero}
              sizes="(max-width: 1279px) 100vw, 90vw"
              eager
              fetchPriority="high"
              className="h-full w-full object-cover object-[50%_45%]"
              data-phone-fill=""
            />
          </motion.div>
        </div>
      </div>

      <div className="wrap grid-12 mt-6 gap-y-5 sm:mt-10">
        <h1 id="hero-h" className="t-h1 col-span-12 lg:col-span-6 lg:pr-6">
          <span className="sr-only">{H1}</span>
          {words.map((w, i) => (
            <span key={i} className="-my-[0.18em] inline-block overflow-hidden py-[0.18em] align-top" aria-hidden="true">
              <motion.span
                className="inline-block"
                initial={reduce ? false : { y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.7, delay: wordDelay(i), ease: EASE }}
              >
                {w}
                {i < words.length - 1 ? ' ' : ''}
              </motion.span>
              {i < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>

        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <motion.p className="t-lead max-w-[34rem] text-ink-soft" {...after(0)}>
            Medie, superiori e università. In via Volta dal 2019, ritiriamo anche l’usato.
          </motion.p>

          <motion.form
            role="search"
            aria-label="Cerca nel catalogo"
            className="mt-5 sm:mt-6"
            onSubmit={submit}
            noValidate
            {...after(1)}
          >
            <label htmlFor="hero-q" className="t-label mb-2 block text-muted">
              Titolo, autore, editore o ISBN
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-0">
              <input
                id="hero-q"
                name="q"
                type="search"
                inputMode="search"
                autoComplete="off"
                enterKeyHint="search"
                placeholder="es. Promessi sposi oppure 9788808921192"
                className="field h-12 min-w-0 flex-1 sm:border-r-0"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'hero-q-error' : undefined}
              />
              <button type="submit" className="btn w-full sm:w-auto" data-main-action>
                {MAIN_ACTION}
                <Arrow />
              </button>
            </div>
            <p id="hero-q-error" className={error ? 'field-error' : 'sr-only'} role="status">
              {error}
            </p>
          </motion.form>
        </div>
      </div>
    </section>
  )
}
