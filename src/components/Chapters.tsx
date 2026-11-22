import { memo } from 'react'
import { PHOTOS, type Photo } from '../data/photos'
import { goTo } from '../lib/list'
import { Arrow } from './ui'

type Chapter = { title: string; text: string; photo: Photo; query: string; label: string }

const CHAPTERS: Chapter[] = [
  {
    title: 'Medie e superiori',
    text: 'I libri di testo per l’anno che inizia, nuovi o usati. Cercateli per ISBN e metteteli nella lista.',
    photo: PHOTOS.school,
    query: 'matematica',
    label: 'Cerca i testi di matematica',
  },
  {
    title: 'Università',
    text: 'Manuali per gli esami, anche usati. Se un titolo non c’è, scrivetelo nella lista e ve lo cerchiamo.',
    photo: PHOTOS.university,
    query: 'manuale',
    label: 'Cerca i manuali',
  },
  {
    title: 'Saggistica, vocabolari e dizionari',
    text: 'I dizionari per la scuola e i saggi da leggere oltre i compiti, con il prezzo nel catalogo.',
    photo: PHOTOS.reference,
    query: 'dizionario',
    label: 'Cerca i dizionari',
  },
]

/**
 * Moment: photo-chapters (the kit's own, public/assets/moments). Its script moves these nodes into a
 * held stage, so the component never re-renders (memo, stable props).
 */
export const Chapters = memo(function Chapters({ onSearch }: { onSearch: (q: string) => void }) {
  return (
    <section className="section" id="scaffali" data-moment="photo-chapters" aria-labelledby="scaffali-h">
      <div className="wrap mo-ph">
        <div className="mo-ph__head">
          <h2 id="scaffali-h" className="t-h2">
            Cosa trovate sugli scaffali
          </h2>
          <p className="text-muted">Testi nuovi e usati dalla prima media all’università, e i libri da leggere fuori dalla scuola.</p>
        </div>
        <ol className="mo-ph__list">
          {CHAPTERS.map((c) => (
            <li key={c.title} className="mo-ph__ch">
              <figure className="mo-ph__pic">
                <img
                  src={c.photo.src}
                  srcSet={c.photo.srcSet}
                  sizes="(max-width: 1279px) 100vw, 90vw"
                  width={c.photo.width}
                  height={c.photo.height}
                  alt={c.photo.alt}
                  loading="lazy"
                  decoding="async"
                  data-source="stand-in"
                  data-subject="bookshop"
                />
              </figure>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <a
                href={`/?q=${encodeURIComponent(c.query)}#catalogo`}
                className="m-link min-h-11 self-start text-[0.9375rem]"
                onClick={(e) => {
                  e.preventDefault()
                  onSearch(c.query)
                  goTo('#catalogo')
                }}
              >
                {c.label}
                <Arrow />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
})
