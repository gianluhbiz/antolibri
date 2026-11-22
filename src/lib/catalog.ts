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

export class CatalogueError extends Error {
  readonly status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
  const body = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new CatalogueError(body.error ?? 'Il catalogo non risponde.', res.status)
  return body as T
}

const searchCache = new Map<string, SearchResult>()

export async function searchCatalogue(q: string, page: number, signal?: AbortSignal): Promise<SearchResult> {
  const key = `${q.trim().toLowerCase()}::${page}`
  const hit = searchCache.get(key)
  if (hit) return hit
  const result = await getJson<SearchResult>(
    `/api/search?q=${encodeURIComponent(q.trim())}&page=${page}`,
    signal,
  )
  searchCache.set(key, result)
  return result
}

export function getBookDetail(id: string, signal?: AbortSignal): Promise<BookDetail> {
  return getJson<BookDetail>(`/api/book?id=${encodeURIComponent(id)}`, signal)
}

const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

export function formatPrice(n: number | null): string {
  return n == null ? 'Prezzo in negozio' : euro.format(n)
}

/** Covers come from the BookNet image server; ask for the size the slot needs. */
export function coverAt(url: string | null, size: 'M' | 'L' | 'XL'): string | null {
  return url ? url.replace(/SIZE=[A-Z]+/i, `SIZE=${size}`) : null
}
