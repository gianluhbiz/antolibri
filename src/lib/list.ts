import { createContext, useContext } from 'react'

/** A book the visitor picked from the catalogue for their list. */
export type ListBook = {
  id: string
  title: string
  isbn: string | null
  price: number | null
}

export type Reason = 'acquisto' | 'disponibilita' | 'vendita'

export type ListState = {
  books: ListBook[]
  has: (id: string) => boolean
  add: (book: ListBook) => void
  remove: (id: string) => void
  clear: () => void
  /** free text the visitor asked to add (a title the catalogue did not find) */
  extra: string
  setExtra: (text: string) => void
  appendExtra: (line: string) => void
  reason: Reason
  setReason: (r: Reason) => void
}

export const ListContext = createContext<ListState | null>(null)

export function useList(): ListState {
  const ctx = useContext(ListContext)
  if (!ctx) throw new Error('useList must be used inside <ListProvider>')
  return ctx
}

export const STORAGE_KEY = 'antolibri:lista:v1'

export function readStored(): { books: ListBook[]; extra: string } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { books: [], extra: '' }
    const parsed = JSON.parse(raw) as { books?: ListBook[]; extra?: string }
    return {
      books: Array.isArray(parsed.books) ? parsed.books.slice(0, 60) : [],
      extra: typeof parsed.extra === 'string' ? parsed.extra : '',
    }
  } catch {
    return { books: [], extra: '' }
  }
}

export function writeStored(books: ListBook[], extra: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ books, extra }))
  } catch {
    /* private mode or storage blocked: the list still works for this visit */
  }
}

export function goTo(hash: string, focusSelector?: string) {
  const el = document.querySelector(hash)
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  if (window.location.hash !== hash) history.replaceState(null, '', hash)
  if (focusSelector) {
    const target = document.querySelector<HTMLElement>(focusSelector)
    window.setTimeout(() => target?.focus({ preventScroll: true }), reduce ? 0 : 450)
  }
}
