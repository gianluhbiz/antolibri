import { handleBook } from './_lib/booknet.js'

/** GET /api/book?id=23128 -> one book with ISBN and stock (new copies, used available). */
export function GET(request: Request): Promise<Response> {
  return handleBook(new URL(request.url))
}
