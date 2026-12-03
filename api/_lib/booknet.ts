/**
 * Proxy for the Antolibri catalogue hosted on BookNet (wwx.libriscolastici.shop).
 * The catalogue only serves HTML and sends no CORS headers, so the site asks
 * these handlers, which fetch the page server side and return JSON.
 *
 * Used by the Vercel functions in /api and by the Vite dev server (vite.config.ts).
 */

const ORIGIN = 'https://wwx.libriscolastici.shop'
/**
 * BookNet's catalogue token. It rotates: when it expires the catalogue answers "Sessione Scaduta".
 * A fresh one is in the address bar after opening https://www.libriscolastici.shop/?antolibri in a
 * browser (wwx.libriscolastici.shop/?TOKEN=...). Set it as BOOKNET_TOKEN in Vercel and redeploy.
 */
const TOKEN = process.env.BOOKNET_TOKEN ?? 'OUDB60CAJPRSGI1M4FDPMXWCK'

/** The catalogue refused the token: it expired and must be replaced. */
export class TokenExpiredError extends Error {
  constructor() {
    super('BookNet token expired: set a fresh BOOKNET_TOKEN')
  }
}
const PAGE_SIZE = 8
const TIMEOUT_MS = 9000

export type BookSummary = {
  id: string
  title: string
  author: string
  publisher: string
  year: number | null
  price: number | null
  cover: string | null
  isbn: string | null
}

export type SearchResult = {
  query: string
  page: number
  pages: number
  total: number
  from: number
  to: number
  items: BookSummary[]
}

export type BookDetail = BookSummary & {
  isbn10: string | null
  coverLarge: string | null
  stock: { newCopies: number; used: boolean }
}

/* ---------- text helpers ---------- */

const ENTITIES: Record<string, string> = {
  amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', egrave: 'è', eacute: 'é',
  agrave: 'à', ograve: 'ò', ugrave: 'ù', igrave: 'ì', Egrave: 'È', Agrave: 'À',
}

function decode(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name: string) => ENTITIES[name] ?? m)
}

/** BookNet swaps brackets and dashes for look-alike Greek and modifier letters. */
function fixGlyphs(s: string): string {
  return s
    .replace(/[῾⸨]/g, '(')
    .replace(/[᾿⸩]/g, ')')
    .replace(/[˗‐‑‒–—]/g, '-')
    .replace(/\s*-\s*\+\s*/g, ' + ')
    .replace(/(\S)\+\s*/g, '$1 + ')
    .replace(/\s+/g, ' ')
    .replace(/\s*-\s*$/, '')
    .trim()
}

function clean(s: string | undefined): string {
  return fixGlyphs(decode((s ?? '').replace(/<[^>]+>/g, ' ')))
}

/** Codes that stay in capitals: "(LM)", "CLIL", "BES", "DSA", roman volume numbers after "VOL." */
const CODES = /^(?:\([A-Z0-9+]{1,5}\)|CLIL|BES|DSA|ISBN|UE|USA|UK|ECDL|DVD|CD)$/

/** "10 IN MATEMATICA (LM)" -> "10 in matematica (LM)": sentence case, short codes kept. */
function sentenceCase(s: string): string {
  return s
    .split(' ')
    .map((w) => (CODES.test(w) ? w : w.toLowerCase()))
    .join(' ')
    .replace(/^([^a-zà-ÿ]*)([a-zà-ÿ])/, (_, pre: string, c: string) => pre + c.toUpperCase())
    .replace(/([.!?]\s+|\s-\s+|\(\s*)([a-zà-ÿ])/g, (_, pre: string, c: string) => pre + c.toUpperCase())
    .replace(/\b(vol\.?|volume)\s+([ivx]+)\b/g, (_, v: string, n: string) => `${v} ${n.toUpperCase()}`)
}

/** "MICHELA VIALE, D'ANGELO" -> "Michela Viale, D'Angelo". */
function titleCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/(^|[\s,'’(/.-])([a-zà-ÿ])/g, (_, pre: string, c: string) => pre + c.toUpperCase())
}

/** "CEA - DISTR. ZANICHELLI" -> "Zanichelli"; "ME - A. MONDADORI SCUOLA" -> "A. Mondadori Scuola". */
function publisherName(raw: string): string {
  let s = raw
  const dash = s.indexOf(' - ')
  if (dash > 0 && dash < 8) s = s.slice(dash + 3)
  s = s.replace(/^DISTR\.?\s*/i, '')
  return titleCase(s)
}

function parsePrice(whole: string | undefined, cents: string | undefined): number | null {
  if (!whole) return null
  const n = Number(`${whole.replace(/\D/g, '')}.${(cents ?? '00').replace(/\D/g, '') || '00'}`)
  return Number.isFinite(n) && n > 0 ? n : null
}

function coverFrom(src: string | undefined): { cover: string | null; isbn: string | null } {
  if (!src) return { cover: null, isbn: null }
  const url = decode(src)
  const isbn = url.match(/img=(\d{10,13})/)?.[1] ?? null
  return { cover: url.replace(/^http:/, 'https:'), isbn }
}

/* ---------- fetching ---------- */

async function getHtml(path: string): Promise<string> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(`${ORIGIN}${path}`, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AntolibriSite/1.0; +https://www.antolibri.it)',
        Accept: 'text/html',
      },
    })
    if (!res.ok) throw new Error(`catalogue answered ${res.status}`)
    const html = await res.text()
    if (/Sessione\s+Scaduta/i.test(html)) throw new TokenExpiredError()
    return html
  } finally {
    clearTimeout(timer)
  }
}

export async function searchBooks(rawQuery: string, rawPage: number): Promise<SearchResult> {
  const query = rawQuery.replace(/\s+/g, ' ').trim().slice(0, 100)
  const page = Math.max(1, Math.min(500, Math.floor(rawPage) || 1))
  const html = await getHtml(
    `/search.asp?TOKEN=${encodeURIComponent(TOKEN)}&Q=${encodeURIComponent(query)}&Page=${page}`,
  )

  const range = html.match(/Titoli\s+(\d+)\s*-\s*(\d+)\s+di\s+(\d+)\s+trovat/i)
  const count = range ? null : html.match(/(\d+)\s+titol[io]\s+trovat/i)
  const total = range ? Number(range[3]) : count ? Number(count[1]) : 0
  const from = range ? Number(range[1]) : total ? 1 : 0
  const to = range ? Number(range[2]) : total

  const items: BookSummary[] = []
  const blocks = html.split(/<li>\s*<div class=['"]product['"]>/i).slice(1)
  for (const block of blocks) {
    const id = block.match(/IDL=(\d+)/)?.[1]
    if (!id) continue
    const { cover, isbn } = coverFrom(block.match(/<img\s+src=["']([^"']+)["']/i)?.[1])
    const price = block.match(/class=['"]price['"]>\s*<span class=['"]low['"]>[^<]*<\/span>\s*([\d.]+)\s*<span class=['"]high['"]>\s*,?(\d+)/i)
    items.push({
      id,
      title: sentenceCase(clean(block.match(/class=['"]book-name['"]>([\s\S]*?)<\/span>/i)?.[1])),
      author: titleCase(clean(block.match(/class=['"]author['"]>([\s\S]*?)<\/span>/i)?.[1])),
      publisher: publisherName(clean(block.match(/class=['"]description['"]>([\s\S]*?)<\/span>/i)?.[1])),
      year: Number(block.match(/Anno Ed\.?\s*(\d{4})/i)?.[1]) || null,
      price: parsePrice(price?.[1], price?.[2]),
      cover,
      isbn,
    })
  }

  return {
    query,
    page,
    pages: total ? Math.ceil(total / PAGE_SIZE) : 0,
    total,
    from,
    to: to || (items.length ? from + items.length - 1 : 0),
    items,
  }
}

export async function getBook(rawId: string): Promise<BookDetail | null> {
  const id = rawId.replace(/\D/g, '').slice(0, 10)
  if (!id) return null
  const html = await getHtml(`/search.asp?TOKEN=${encodeURIComponent(TOKEN)}&IDL=${id}`)
  const card = html.match(/<div class=['"]productsingle['"]>([\s\S]*?)<h4>Dettagli/i)?.[1]
  if (!card) return null

  const { cover, isbn: coverIsbn } = coverFrom(card.match(/<img\s+src=["']([^"']+)["']/i)?.[1])
  const priceM = card.match(/class=['"]pricerep[^'"]*['"]>\s*<span class=['"]low['"]>[\s\S]*?<\/span>\s*([\d.]+)\s*<span class=['"]high['"]>\s*,?(\d+)/i)
  const details = html.slice(html.indexOf('Dettagli prodotto'))
  const isbn13 = details.match(/ISBN-13\s*:[\s\S]*?(\d{13})/i)?.[1] ?? coverIsbn
  const isbn10 = details.match(/ISBN-10\s*:[\s\S]*?<b>\s*([\dX]{10})\s*</i)?.[1] ?? null
  const year = Number(details.match(/Anno Ediz\.?[\s\S]*?(\d{4})/i)?.[1]) || null
  const newCopies = Number(details.match(/Nuovo\s*:[\s\S]*?<b>\s*(-?\d+)\s*<\/b>/i)?.[1] ?? 0)
  const usedRaw = clean(details.match(/Usato\s*:[\s\S]*?<b>([\s\S]*?)<\/b>/i)?.[1])
  const used = /^disponibile/i.test(usedRaw)

  return {
    id,
    title: sentenceCase(clean(card.match(/itemprop=["']name["']>([\s\S]*?)<\/span>/i)?.[1])),
    author: titleCase(clean(card.match(/itemprop=["']author["']>([\s\S]*?)<\/span>/i)?.[1])),
    publisher: publisherName(clean(card.match(/itemprop=["']publisher["']>([\s\S]*?)<\/span>/i)?.[1])),
    year,
    price: parsePrice(priceM?.[1], priceM?.[2]),
    cover,
    coverLarge: cover,
    isbn: isbn13,
    isbn10,
    stock: { newCopies: Number.isFinite(newCopies) ? newCopies : 0, used },
  }
}

/* ---------- HTTP handlers (Web Request/Response) ---------- */

function json(body: unknown, status = 200, cache = 'public, s-maxage=900, stale-while-revalidate=3600'): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': status === 200 ? cache : 'no-store',
    },
  })
}

function failure(e: unknown): Response {
  if (e instanceof TokenExpiredError) {
    // shows in the Vercel function logs: time to set a fresh BOOKNET_TOKEN
    console.error(e.message)
    return json({ error: 'Il catalogo online non è disponibile in questo momento.', code: 'token-expired' }, 503)
  }
  return json({ error: 'Il catalogo non risponde.' }, 502)
}

export async function handleSearch(url: URL): Promise<Response> {
  const q = url.searchParams.get('q') ?? ''
  if (q.trim().length < 2) return json({ error: 'Scrivete almeno due lettere.' }, 400)
  try {
    return json(await searchBooks(q, Number(url.searchParams.get('page') ?? 1)))
  } catch (e) {
    return failure(e)
  }
}

export async function handleBook(url: URL): Promise<Response> {
  const id = url.searchParams.get('id') ?? ''
  try {
    const book = await getBook(id)
    if (!book) return json({ error: 'Libro non trovato.' }, 404)
    // stock changes during the day: keep it short
    return json(book, 200, 'public, s-maxage=300, stale-while-revalidate=900')
  } catch (e) {
    return failure(e)
  }
}

/* ---------- book list form ---------- */

export type ListRequest = {
  motivo: string
  nome: string
  email: string
  telefono: string
  libri: string
  privacy: boolean
  sito?: string
}

const MOTIVI: Record<string, string> = {
  acquisto: 'Libri per il nuovo anno',
  disponibilita: 'Disponibilità di un libro',
  vendita: 'Vendere libri usati',
}

export async function handleList(request: Request): Promise<Response> {
  let body: Partial<ListRequest>
  try {
    body = (await request.json()) as Partial<ListRequest>
  } catch {
    return json({ error: 'Richiesta non valida.' }, 400)
  }
  // honeypot: people never see this field
  if (body.sito) return json({ ok: true })

  const nome = String(body.nome ?? '').trim().slice(0, 120)
  const email = String(body.email ?? '').trim().slice(0, 160)
  const telefono = String(body.telefono ?? '').trim().slice(0, 40)
  const libri = String(body.libri ?? '').trim().slice(0, 4000)
  const motivo = MOTIVI[String(body.motivo)] ?? MOTIVI.acquisto
  if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !libri || !body.privacy) {
    return json({ error: 'Controllate i campi del modulo.' }, 422)
  }

  const key = process.env.RESEND_API_KEY
  if (!key) return json({ error: 'not-configured' }, 501)

  const text = [
    `Motivo: ${motivo}`,
    `Nome: ${nome}`,
    `Email: ${email}`,
    `Telefono: ${telefono || '-'}`,
    '',
    'Libri:',
    libri,
  ].join('\n')

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? 'Sito Antolibri <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO ?? 'info@antolibri.it'],
      reply_to: email,
      subject: `${motivo} - ${nome}`,
      text,
    }),
  })
  if (!res.ok) return json({ error: 'Invio non riuscito.' }, 502)
  return json({ ok: true })
}
