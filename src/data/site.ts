/**
 * Facts about the shop, in one place. Everything here is printed on the page as written.
 * Fields left null are not shown: fill them in when the shop confirms them.
 */
export const SITE = {
  name: 'Antolibri',
  legalName: 'Sunshine di Cicci Antonello',
  vat: '02623430390',
  founded: 2019,
  owner: 'Antonello Cicci',
  street: 'Via Alessandro Volta 32',
  postcode: '48121',
  city: 'Ravenna',
  email: 'info@antolibri.it',
  facebook: 'https://www.facebook.com/antolibri',
  mapUrl:
    'https://www.google.com/maps/search/?api=1&query=Antolibri%2C%20Via%20Alessandro%20Volta%2032%2C%2048121%20Ravenna',
  /** The BookNet catalogue the in-page search reads (also the fallback link). */
  catalogueUrl: 'https://wwx.libriscolastici.shop/?TOKEN=6TV5OUFJUMK0TWPHTGBQBTQOU',
  catalogueSearchUrl: (q: string) =>
    `https://wwx.libriscolastici.shop/search.asp?TOKEN=6TV5OUFJUMK0TWPHTGBQBTQOU&Q=${encodeURIComponent(q)}&Page=1`,
  /**
   * BookNet's cover server (cartolai.cloud) answers 403 to requests from other sites,
   * so covers are set in type. Set true only if BookNet allows antolibri.it.
   */
  remoteCovers: false,
  /** e.g. '0544 123456'. Not on the old site: shown only when set. */
  phone: null as string | null,
  /** International format without + or spaces, e.g. '393331234567'. Shown only when set. */
  whatsapp: null as string | null,
  /** e.g. [{ days: 'Lunedì - venerdì', time: '9:00 - 12:30, 15:30 - 19:30' }]. Shown only when set. */
  hours: null as { days: string; time: string }[] | null,
}

export const NAV_LINKS = [
  { href: '#catalogo', label: 'Catalogo' },
  { href: '#usato', label: 'Vendi l’usato' },
  { href: '#chi-siamo', label: 'Chi siamo' },
  { href: '#visita', label: 'Dove siamo' },
] as const

/** The one main action: same words in the nav, the hero, the close and the phone bar. */
export const MAIN_ACTION = 'Cerca un libro'
