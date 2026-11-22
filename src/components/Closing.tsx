import { Link } from 'react-router'
import { MAIN_ACTION, NAV_LINKS, SITE } from '../data/site'
import { goTo } from '../lib/list'
import { Arrow } from './ui'

/**
 * footer.closing on the brand band (colour-band): the close (close-word: the h2, the button, then the
 * name set across the column), then the footer-visit rows, all on the logo's orange.
 */
export function Closing({ compact = false }: { compact?: boolean }) {
  const year = new Date().getFullYear()
  const href = (h: string) => (compact ? `/${h}` : h)

  return (
    <footer
      id="contatti"
      className={`closing flex flex-col bg-orange text-on-orange ${compact ? 'pt-16' : 'min-h-svh pt-[var(--padt)]'} pb-[calc(32px+var(--bar))]`}
    >
      {!compact && (
        <div className="wrap">
          <div className="grid-12 items-end gap-y-6">
            <div className="col-span-12 lg:col-span-6">
              <h2 className="t-h2">Il catalogo resta aperto anche di notte</h2>
              <p className="t-lead mt-4 max-w-[34rem]">Cercate per titolo o ISBN da casa, poi passate in via Volta.</p>
            </div>
            <div className="col-span-12 lg:col-span-6 lg:col-start-7">
              <button type="button" className="btn btn--ink w-full sm:w-auto" onClick={() => goTo('#catalogo', '#catalogo-q')}>
                {MAIN_ACTION}
                <Arrow />
              </button>
            </div>
          </div>
          <p className="type-moment mt-10 select-none sm:mt-12" aria-hidden="true">
            antolibri
          </p>
        </div>
      )}

      <div className={`wrap ${compact ? '' : 'mt-auto pt-12'}`}>
        <div className="grid-12 gap-y-8 border-t border-on-orange/25 pt-10">
          <div className="col-span-12 lg:col-span-6">
            <a
              href={SITE.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="block font-display text-[1.5rem] leading-[1.25] tracking-[-0.015em] sm:text-[2rem] sm:leading-[2.5rem]"
            >
              <span className="m-link">{SITE.street}</span>
              <br />
              {SITE.postcode} {SITE.city}
            </a>
            <a className="m-link mt-3 min-h-11" href={`mailto:${SITE.email}`}>
              {SITE.email}
            </a>
          </div>
          <nav aria-label="Sezioni della pagina" className="col-span-6 lg:col-span-3 lg:col-start-7">
            <ul className="text-[0.9375rem]">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a className="m-word inline-flex min-h-11 items-center" href={href(l.href)}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="col-span-6 text-[0.9375rem] lg:col-span-3">
            <li>
              <a className="m-word inline-flex min-h-11 items-center" href={href('#lista')}>
                La tua lista
              </a>
            </li>
            <li>
              <a className="m-word inline-flex min-h-11 items-center" href={SITE.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            </li>
            <li>
              <a className="m-word inline-flex min-h-11 items-center" href={SITE.catalogueUrl} target="_blank" rel="noreferrer">
                Catalogo esterno
              </a>
            </li>
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-2 text-[0.8125rem] leading-5 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} Antolibri · {SITE.legalName} · P.IVA {SITE.vat} ·{' '}
            <Link to="/privacy" className="m-word">
              Privacy
            </Link>{' '}
            ·{' '}
            <Link to="/crediti" className="m-word">
              Foto via Wikimedia Commons
            </Link>
          </p>
          <p>
            Developed and Designed by{' '}
            <a href="https://gianluh.dev" target="_blank" rel="noreferrer" className="font-bold underline underline-offset-2">
              Gianluca De Maio
              <i className="ri-external-link-line ml-0.5 align-[-1px]" aria-hidden="true" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
