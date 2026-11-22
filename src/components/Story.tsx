/** Who runs the shop: one statement, set large, still. */
export function Story() {
  return (
    <section className="section statement" id="chi-siamo" style={{ ['--h' as string]: 1 }} aria-labelledby="chi-siamo-h">
      <div className="wrap">
        <h2 id="chi-siamo-h" className="t-label text-muted">
          Chi è Anto
        </h2>
        <p className="mt-8 max-w-[22em] font-display text-[clamp(1.75rem,0.9rem+3.1vw,3.5rem)] leading-[1.16] tracking-[-0.02em] text-ink">
          Anto è Antonello Cicci, la faccia nella O del logo. Ha lavorato in questo negozio con Caimi Libri e poi con
          Rock Libri, prima da dipendente e poi da direttore. Nel <span className="text-orange-deep">2019</span> lo ha
          rilevato e gli ha dato il suo nome.
        </p>
        <p className="mt-12 flex items-center gap-4 text-muted">
          <img src="/brand/mark-64.png" width={40} height={40} alt="" className="h-10 w-10" />
          Antonello Cicci, titolare di Antolibri
        </p>
      </div>
    </section>
  )
}
