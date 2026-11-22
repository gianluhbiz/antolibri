import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ListContext, readStored, writeStored, type ListBook, type ListState, type Reason } from '../lib/list'

export function ListProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readStored)
  const [books, setBooks] = useState<ListBook[]>(initial.books)
  const [extra, setExtra] = useState(initial.extra)
  const [reason, setReason] = useState<Reason>('acquisto')

  useEffect(() => writeStored(books, extra), [books, extra])

  const add = useCallback((book: ListBook) => {
    setBooks((prev) => (prev.some((b) => b.id === book.id) ? prev : [...prev, book]))
  }, [])
  const remove = useCallback((id: string) => setBooks((prev) => prev.filter((b) => b.id !== id)), [])
  const clear = useCallback(() => {
    setBooks([])
    setExtra('')
  }, [])
  const appendExtra = useCallback(
    (line: string) => setExtra((prev) => (prev.trim() ? `${prev.trimEnd()}\n${line}` : line)),
    [],
  )

  const value = useMemo<ListState>(
    () => ({
      books,
      has: (id) => books.some((b) => b.id === id),
      add,
      remove,
      clear,
      extra,
      setExtra,
      appendExtra,
      reason,
      setReason,
    }),
    [books, add, remove, clear, extra, appendExtra, reason],
  )

  return <ListContext.Provider value={value}>{children}</ListContext.Provider>
}
