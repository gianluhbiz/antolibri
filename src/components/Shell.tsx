import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Closing } from './Closing'
import { Arrow } from './ui'

/** Header and footer for the small pages (privacy, credits, 404). */
export function Shell({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} · Antolibri`
    window.scrollTo(0, 0)
  }, [title])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-[var(--nav)] border-b border-line bg-paper">
        <div className="wrap flex h-full items-center justify-between gap-6">
          <Link to="/" aria-label="Antolibri, torna alla pagina principale">
            <img
              src="/brand/antolibri-logo-600.png"
              srcSet="/brand/antolibri-logo-600.png 600w, /brand/antolibri-logo.png 1200w"
              sizes="170px"
              width={600}
              height={162}
              alt="Antolibri"
              className="h-[42px] w-auto sm:h-[46px]"
            />
          </Link>
          <a href="/#catalogo" className="m-link text-[0.9375rem]">
            Torna al catalogo
            <Arrow />
          </a>
        </div>
      </header>
      <main id="main" className="pb-24 pt-[calc(var(--nav)+64px)] sm:pt-[calc(var(--nav)+96px)]">
        {children}
      </main>
      <Closing compact />
    </>
  )
}
