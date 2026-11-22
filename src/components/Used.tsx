import type { MouseEvent } from 'react'
import { PHOTOS } from '../data/photos'
import { goTo, useList } from '../lib/list'
import { Arrow, PhotoImg } from './ui'

/** The offer (tall-small): words and a small square left, the tall photograph right. */
export function Used() {
  const { setReason } = useList()
  const toList = () => {
    setReason('vendita')
    goTo('#lista', '#lista-libri')
  }
  const onPhoto = (e: MouseEvent) => {
    e.preventDefault()
    toList()
  }

  return (
    <section id="usato" className="section" style={{ ['--h' as string]: 1 }} aria-labelledby="usato-h">
      <div className="wrap grid-12 gap-y-8 lg:h-[calc(100svh-var(--padt)-var(--padb))]">
        <div className="col-span-12 flex flex-col lg:col-span-5">
          <h2 id="usato-h" className="t-h2">
            Vendeteci i libri dell’anno scorso
          </h2>
          <p className="t-lead mt-5">
            Portateli in via Volta: ve li paghiamo subito in contanti, oppure ve li scontiamo sui libri che comprate da
            noi.
          </p>
          <p className="mt-4 text-muted">Volete sapere prima se li ritiriamo? Mandateci l’elenco con il modulo e vi ricontattiamo.</p>
          <div className="mt-6">
            <button type="button" className="m-link min-h-11 text-[1.0625rem]" onClick={toList}>
              Scrivete l’elenco dei vostri usati
              <Arrow />
            </button>
          </div>

          <a
            href="#lista"
            onClick={onPhoto}
            className="photo m-zoom mt-10 hidden aspect-square w-[282px] max-w-full lg:mt-auto lg:block"
            aria-label="Scatoloni di libri usati: vai al modulo"
          >
            <PhotoImg photo={PHOTOS.usedSmall} sizes="282px" className="h-full w-full object-cover" />
          </a>
        </div>

        <a
          href="#lista"
          onClick={onPhoto}
          className="photo m-zoom col-span-12 block aspect-[4/5] sm:aspect-[4/3] lg:col-span-6 lg:col-start-7 lg:aspect-auto lg:h-full"
          aria-label="Vendete i vostri libri usati: vai al modulo"
        >
          <PhotoImg photo={PHOTOS.usedTall} sizes="(max-width: 1023px) 100vw, 588px" className="h-full w-full object-cover object-[60%_50%]" />
        </a>
      </div>
    </section>
  )
}
