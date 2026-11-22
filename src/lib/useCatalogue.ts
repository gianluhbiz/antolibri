import { useCallback, useEffect, useRef, useState } from 'react'
import { CatalogueError, searchCatalogue, type SearchResult } from './catalog'

export type CatalogueStatus = 'idle' | 'loading' | 'done' | 'error'

export type Catalogue = {
  query: string
  page: number
  status: CatalogueStatus
  result: SearchResult | null
  error: string
  run: (q: string, page?: number, opts?: { silent?: boolean }) => void
}

export const SHORTCUTS = [
  { label: 'Promessi sposi', q: 'promessi sposi' },
  { label: 'Dizionari', q: 'dizionario' },
  { label: 'Matematica', q: 'matematica' },
  { label: 'Inglese', q: 'inglese' },
  { label: 'Latino', q: 'latino' },
] as const

export const DEFAULT_QUERY = SHORTCUTS[0].q

function writeUrl(q: string, page: number, silent: boolean) {
  if (silent) return
  try {
    const url = new URL(window.location.href)
    url.searchParams.set('q', q)
    if (page > 1) url.searchParams.set('p', String(page))
    else url.searchParams.delete('p')
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
  } catch {
    /* the search still works without the address bar */
  }
}

export function useCatalogue(): Catalogue {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<CatalogueStatus>('idle')
  const [result, setResult] = useState<SearchResult | null>(null)
  const [error, setError] = useState('')
  const ctrl = useRef<AbortController | null>(null)

  const run = useCallback((rawQ: string, p = 1, opts: { silent?: boolean } = {}) => {
    const q = rawQ.trim()
    if (q.length < 2) return
    ctrl.current?.abort()
    const c = new AbortController()
    ctrl.current = c
    setQuery(q)
    setPage(p)
    setStatus('loading')
    setError('')
    writeUrl(q, p, Boolean(opts.silent))
    searchCatalogue(q, p, c.signal)
      .then((r) => {
        if (c.signal.aborted) return
        setResult(r)
        setStatus('done')
      })
      .catch((e: unknown) => {
        if (c.signal.aborted) return
        setError(e instanceof CatalogueError ? e.message : 'Il catalogo non risponde.')
        setStatus('error')
      })
  }, [])

  useEffect(() => () => ctrl.current?.abort(), [])

  return { query, page, status, result, error, run }
}
