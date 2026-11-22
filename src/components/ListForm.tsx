import { AnimatePresence, motion } from 'framer-motion'
import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { PHOTOS } from '../data/photos'
import { SITE } from '../data/site'
import { formatPrice } from '../lib/catalog'
import { useList, type Reason } from '../lib/list'
import { Arrow, PhotoImg } from './ui'

const REASONS: { value: Reason; label: string }[] = [
  { value: 'acquisto', label: 'Comprare i libri per il nuovo anno' },
  { value: 'disponibilita', label: 'Sapere se avete un libro' },
  { value: 'vendita', label: 'Vendere i miei libri usati' },
]

type Errors = Partial<Record<'nome' | 'email' | 'libri' | 'privacy', string>>
type Sent = 'idle' | 'sending' | 'sent' | 'mail' | 'error'

export function ListForm() {
  const list = useList()
  const uid = useId()
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [telefono, setTelefono] = useState('')
  const [privacy, setPrivacy] = useState(false)
  const [sito, setSito] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [sent, setSent] = useState<Sent>('idle')

  const booksText = () =>
    [
      ...list.books.map((b) => `${b.title}${b.isbn ? ` - ISBN ${b.isbn}` : ''}${b.price ? ` - ${formatPrice(b.price)}` : ''}`),
      ...list.extra.split('\n').map((l) => l.trim()).filter(Boolean),
    ].join('\n')

  const validate = (): Errors => {
    const e: Errors = {}
    if (!nome.trim()) e.nome = 'Scrivete nome e cognome.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Scrivete un’email valida, ad esempio nome@gmail.com.'
    if (!booksText()) e.libri = 'Scrivete almeno un libro: titolo o ISBN, uno per riga.'
    if (!privacy) e.privacy = 'Serve il consenso per ricontattarvi.'
    return e
  }

  const openMail = () => {
    const reason = REASONS.find((r) => r.value === list.reason)?.label ?? ''
    const body = [
      `Motivo: ${reason}`,
      `Nome: ${nome}`,
      `Telefono: ${telefono || '-'}`,
      '',
      'Libri:',
      booksText(),
    ].join('\n')
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`${reason} - ${nome}`)}&body=${encodeURIComponent(body)}`
  }

  const submit = async (ev: FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0]
      document.getElementById(first === 'libri' ? 'lista-libri' : `${uid}-${first}`)?.focus()
      return
    }
    setSent('sending')
    try {
      const res = await fetch('/api/lista', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motivo: list.reason, nome, email, telefono, libri: booksText(), privacy, sito }),
      })
      if (res.ok) {
        setSent('sent')
        list.clear()
        return
      }
      if (res.status === 501 || res.status === 404) {
        // no mail service configured: hand the list to the visitor's email app
        openMail()
        setSent('mail')
        return
      }
      setSent('error')
    } catch {
      openMail()
      setSent('mail')
    }
  }

  const fieldProps = (name: keyof Errors) => ({
    id: `${uid}-${name}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-err` : undefined,
  })
  const err = (name: keyof Errors) =>
    errors[name] ? (
      <p id={`${uid}-${name}-err`} className="field-error">
        {errors[name]}
      </p>
    ) : null

  return (
    <section id="lista" className="section" style={{ ['--h' as string]: 1, ['--hm' as string]: 2 }} aria-labelledby="lista-h">
      <div className="wrap">
        <div className="grid-12 items-end gap-y-3">
          <h2 id="lista-h" className="t-h2 col-span-12 lg:col-span-6">
            Mandateci la lista dei libri
          </h2>
          <p className="col-span-12 max-w-[34rem] text-muted lg:col-span-6 lg:col-start-7">
            Per il nuovo anno, per un libro che non trovate o per vendere l’usato. Vi ricontattiamo noi.
          </p>
        </div>

        <div className="grid-12 mt-8 gap-y-6 lg:mt-10">
          <div className="photo order-2 col-span-12 aspect-[16/9] sm:aspect-[4/3] lg:order-1 lg:col-span-6 lg:aspect-auto">
            <PhotoImg photo={PHOTOS.list} sizes="(max-width: 1023px) 100vw, 588px" className="h-full w-full object-cover" />
          </div>

          <div className="order-1 col-span-12 bg-paper-2 p-6 sm:p-9 lg:order-2 lg:col-span-6">
            <AnimatePresence mode="wait" initial={false}>
              {sent === 'sent' || sent === 'mail' ? (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex min-h-[420px] flex-col justify-center"
                  role="status"
                >
                  <p className="t-h3">{sent === 'sent' ? 'Lista inviata.' : 'Lista pronta nella vostra email.'}</p>
                  <p className="mt-3 text-ink-soft">
                    {sent === 'sent'
                      ? 'Vi ricontattiamo noi, all’email o al telefono che ci avete lasciato.'
                      : `Si è aperta la vostra app di posta con la lista già scritta per ${SITE.email}: premete Invia per mandarla.`}
                  </p>
                  {sent === 'mail' && (
                    <button type="button" className="m-link mt-6 self-start" onClick={openMail}>
                      Apri di nuovo l’email
                      <Arrow />
                    </button>
                  )}
                  <button type="button" className="m-link mt-4 self-start" onClick={() => setSent('idle')}>
                    Scrivi un’altra lista
                    <Arrow />
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" onSubmit={submit} noValidate initial={false} exit={{ opacity: 0 }} className="relative grid gap-4">
                  <div>
                    <label htmlFor={`${uid}-motivo`} className="t-label mb-2 block">
                      Vi scrivo per
                    </label>
                    <div className="relative">
                      <select
                        id={`${uid}-motivo`}
                        className="field appearance-none pr-10"
                        value={list.reason}
                        onChange={(e) => list.setReason(e.target.value as Reason)}
                      >
                        {REASONS.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                        <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </div>
                  </div>

                  {list.books.length > 0 && (
                    <div>
                      <p className="t-label mb-2">Dal catalogo</p>
                      <ul className="border-t border-line">
                        <AnimatePresence initial={false}>
                          {list.books.map((b) => (
                            <motion.li
                              key={b.id}
                              layout
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden border-b border-line"
                            >
                              <div className="flex min-h-12 items-center justify-between gap-3 py-1.5">
                                <span className="min-w-0">
                                  <span className="line-clamp-1 text-[0.9375rem] font-medium">{b.title}</span>
                                  {b.isbn && <span className="t-num block text-[0.8125rem] text-muted">ISBN {b.isbn}</span>}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => list.remove(b.id)}
                                  className="inline-grid h-11 w-11 shrink-0 place-items-center text-muted transition-colors hover:bg-paper-3 hover:text-ink"
                                  aria-label={`Togli ${b.title} dalla lista`}
                                >
                                  <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                                    <path d="M2 2l10 10M12 2 2 12" stroke="currentColor" strokeWidth="1.5" />
                                  </svg>
                                </button>
                              </div>
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    </div>
                  )}

                  <div>
                    <label htmlFor="lista-libri" className="t-label mb-2 block">
                      {list.books.length ? 'Altri libri' : 'Libri'}: titolo o ISBN, uno per riga
                    </label>
                    <textarea
                      {...fieldProps('libri')}
                      id="lista-libri"
                      rows={list.books.length ? 2 : 2}
                      className="field resize-y"
                      value={list.extra}
                      onChange={(e) => list.setExtra(e.target.value)}
                      aria-describedby={errors.libri ? `${uid}-libri-err` : undefined}
                    />
                    {err('libri')}
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
                    <div>
                      <label htmlFor={`${uid}-nome`} className="t-label mb-2 block">
                        Nome e cognome
                      </label>
                      <input {...fieldProps('nome')} className="field" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} />
                      {err('nome')}
                    </div>
                    <div>
                      <label htmlFor={`${uid}-tel`} className="t-label mb-2 block">
                        Telefono <span className="font-normal text-muted">(se preferite una chiamata)</span>
                      </label>
                      <input
                        id={`${uid}-tel`}
                        className="field"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor={`${uid}-email`} className="t-label mb-2 block">
                      Email
                    </label>
                    <input
                      {...fieldProps('email')}
                      className="field"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    {err('email')}
                  </div>

                  {/* people never see this field; bots fill it */}
                  <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
                    <label>
                      Sito web
                      <input tabIndex={-1} autoComplete="off" value={sito} onChange={(e) => setSito(e.target.value)} />
                    </label>
                  </div>

                  <div>
                    <label className="flex min-h-11 cursor-pointer items-start gap-3 text-[0.9375rem] leading-6">
                      <input
                        {...fieldProps('privacy')}
                        type="checkbox"
                        checked={privacy}
                        onChange={(e) => setPrivacy(e.target.checked)}
                        className="mt-1 h-5 w-5 shrink-0 accent-[#a94700]"
                      />
                      <span>
                        Ho letto l’
                        <Link to="/privacy" className="m-link">
                          informativa privacy
                        </Link>{' '}
                        e accetto di essere ricontattato per questa richiesta.
                      </span>
                    </label>
                    {err('privacy')}
                  </div>

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <button type="submit" className="btn w-full sm:w-auto" disabled={sent === 'sending'}>
                      {sent === 'sending' ? 'Invio in corso…' : 'Invia la lista'}
                      <Arrow />
                    </button>
                    <p className="text-[0.875rem] text-[#9c2018]" role="status">
                      {sent === 'error' ? `Invio non riuscito. Riprovate o scrivete a ${SITE.email}.` : ''}
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
