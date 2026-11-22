import { PHOTOS } from '../data/photos'
import { SITE } from '../data/site'
import { goTo, useList } from '../lib/list'
import { Arrow, PhotoImg } from './ui'

export function Visit() {
  const { setReason } = useList()
  return (
    <section id="visita" className="section" data-place="visit" style={{ ['--h' as string]: 1 }} aria-labelledby="visita-h">
      <div className="wrap grid-12 items-stretch gap-y-6 lg:min-h-[calc(100svh-var(--padt)-var(--padb))]">
        <div className="col-span-12 flex flex-col bg-paper-2 p-6 sm:p-12 lg:col-span-6">
          <h2 id="visita-h" className="t-h2">
            Il negozio in via Volta
          </h2>

          <div className="mt-8 grid gap-8 sm:grid-cols-2 sm:gap-6">
            <div>
              <p className="t-label text-muted">Indirizzo</p>
              <a href={SITE.mapUrl} target="_blank" rel="noreferrer" className="mt-3 block text-[1.125rem] leading-7 sm:text-[1.25rem] sm:leading-[1.875rem]">
                <span className="m-link">{SITE.street}</span>
                <br />
                {SITE.postcode} {SITE.city}
              </a>
              <a href={SITE.mapUrl} target="_blank" rel="noreferrer" className="btn btn--line mt-6">
                Indicazioni stradali
                <Arrow />
              </a>
            </div>

            <div>
              <p className="t-label text-muted">Contatti</p>
              <ul className="mt-1 text-[1.0625rem] leading-7">
                <li>
                  <a className="m-link min-h-11" href={`mailto:${SITE.email}`}>
                    {SITE.email}
                  </a>
                </li>
                {SITE.phone && (
                  <li>
                    <a className="m-link t-num min-h-11" href={`tel:${SITE.phone.replace(/\s/g, '')}`}>
                      {SITE.phone}
                    </a>
                  </li>
                )}
                {SITE.whatsapp && (
                  <li>
                    <a className="m-link min-h-11" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">
                      WhatsApp
                    </a>
                  </li>
                )}
                <li>
                  <a className="m-link min-h-11" href={SITE.facebook} target="_blank" rel="noreferrer">
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {SITE.hours && (
            <dl className="mt-8 text-base">
              {SITE.hours.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 border-b border-line py-2.5">
                  <dt>{h.days}</dt>
                  <dd className="t-num text-right">{h.time}</dd>
                </div>
              ))}
            </dl>
          )}

          <ul className="mt-auto pt-10 text-base">
            <li className="flex min-h-11 items-center justify-between gap-4 border-t border-line">
              <span>Carta del Docente</span>
              <span className="text-muted">accettata</span>
            </li>
            <li className="flex min-h-11 items-center justify-between gap-4 border-y border-line">
              <span>Lista per il nuovo anno</span>
              <a
                href="#lista"
                className="m-link text-orange-deep"
                onClick={(e) => {
                  e.preventDefault()
                  setReason('acquisto')
                  goTo('#lista')
                }}
              >
                Inviatela dal sito
                <Arrow />
              </a>
            </li>
          </ul>
        </div>

        <a
          href={SITE.mapUrl}
          target="_blank"
          rel="noreferrer"
          className="photo m-zoom col-span-12 block aspect-[4/3] lg:col-span-6 lg:aspect-auto"
          aria-label="Apri la mappa per via Alessandro Volta 32, Ravenna"
        >
          <PhotoImg photo={PHOTOS.visit} sizes="(max-width: 1023px) 100vw, 588px" className="h-full w-full object-cover" />
        </a>
      </div>
    </section>
  )
}
