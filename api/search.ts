import { handleSearch } from './_lib/booknet.js'

/** GET /api/search?q=matematica&page=1 -> JSON list of books from the Antolibri catalogue. */
export function GET(request: Request): Promise<Response> {
  return handleSearch(new URL(request.url))
}
