import { Shell } from '../components/Shell'
import { SITE } from '../data/site'

export function Privacy() {
  return (
    <Shell title="Informativa privacy">
      <article className="wrap grid-12">
        <div className="col-span-12 lg:col-span-8">
          <h1 className="t-h1">Informativa privacy</h1>
          <p className="t-lead mt-6 text-ink-soft">
            Cosa succede ai dati che lasciate su questo sito, in breve. Ai sensi degli articoli 13 e 14 del Regolamento UE
            2016/679 (GDPR).
          </p>

          <div className="mt-12 space-y-10 text-[1.0625rem] leading-[1.7]">
            <section>
              <h2 className="t-h3">Titolare del trattamento</h2>
              <p className="mt-3">
                {SITE.legalName} (Antolibri), {SITE.street}, {SITE.postcode} {SITE.city}, P.IVA {SITE.vat}. Per ogni
                richiesta sui vostri dati scrivete a{' '}
                <a className="m-link" href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="t-h3">Il modulo della lista</h2>
              <p className="mt-3">
                Quando inviate la lista raccogliamo nome, email, telefono (se lo scrivete) e l’elenco dei libri. Li usiamo
                solo per rispondere alla vostra richiesta: disponibilità, prezzi, ritiro dell’usato. La base giuridica è la
                vostra richiesta (art. 6.1.b GDPR). Non li cediamo a nessuno e non li usiamo per pubblicità.
              </p>
              <p className="mt-3">
                Il messaggio arriva alla nostra casella email tramite un servizio di invio; se il servizio non è attivo, il
                sito apre la vostra app di posta e siete voi a spedire il messaggio. Conserviamo le richieste per il tempo
                necessario a gestirle e comunque non oltre 24 mesi.
              </p>
            </section>

            <section>
              <h2 className="t-h3">La ricerca nel catalogo</h2>
              <p className="mt-3">
                Le ricerche passano dal nostro sito al gestionale BookNet, che contiene il catalogo del negozio. Le
                copertine dei libri sono caricate dal server di immagini di BookNet (cartolai.cloud), che riceve
                l’indirizzo IP del vostro dispositivo come per qualsiasi immagine sul web.
              </p>
            </section>

            <section>
              <h2 className="t-h3">Cookie e memoria del browser</h2>
              <p className="mt-3">
                Questo sito non usa cookie di profilazione né strumenti di statistica. I libri che aggiungete alla lista
                restano salvati solo nel vostro browser (memoria locale), così li ritrovate se tornate sul sito. Potete
                cancellarli togliendoli dalla lista o svuotando i dati del sito dal browser.
              </p>
            </section>

            <section>
              <h2 className="t-h3">I vostri diritti</h2>
              <p className="mt-3">
                Potete chiedere di vedere, correggere o cancellare i vostri dati, limitarne l’uso od opporvi, scrivendo a{' '}
                <a className="m-link" href={`mailto:${SITE.email}`}>
                  {SITE.email}
                </a>
                . Potete anche presentare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).
              </p>
            </section>
          </div>
        </div>
      </article>
    </Shell>
  )
}
