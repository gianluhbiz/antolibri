import { Shell } from '../components/Shell'
import { PHOTOS } from '../data/photos'

export function Credits() {
  return (
    <Shell title="Crediti fotografici">
      <article className="wrap grid-12">
        <div className="col-span-12 lg:col-span-8">
          <h1 className="t-h1">Crediti fotografici</h1>
          <p className="t-lead mt-6 text-ink-soft">
            Le fotografie del sito vengono da Wikimedia Commons, con licenze libere. Alcune sono ritagliate per adattarsi
            all’impaginazione.
          </p>
          <ul className="mt-12 border-t border-line">
            {Object.values(PHOTOS).map((p) => (
              <li key={p.id} className="grid gap-4 border-b border-line py-5 sm:grid-cols-[120px_1fr] sm:items-center">
                <img src={p.srcSet.split(' ')[0]} alt="" width={120} height={90} loading="lazy" className="aspect-[4/3] w-[120px] object-cover" />
                <p className="text-[0.9375rem] leading-6">
                  <span className="font-medium">{p.alt}</span>
                  <br />
                  <span className="text-muted">
                    Foto di {p.credit.by} ·{' '}
                    <a className="m-link" href={p.credit.licenceUrl} target="_blank" rel="noreferrer">
                      {p.credit.licence}
                    </a>{' '}
                    ·{' '}
                    <a className="m-link" href={p.credit.page} target="_blank" rel="noreferrer">
                      pagina su Wikimedia Commons
                    </a>
                  </span>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-[0.9375rem] text-muted">
            Il logo e il marchio Antolibri appartengono ai rispettivi titolari. Le copertine dei libri nel catalogo sono
            fornite dal gestionale BookNet.
          </p>
        </div>
      </article>
    </Shell>
  )
}
