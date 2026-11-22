import { handleList } from './_lib/booknet.js'

/**
 * POST /api/lista -> emails the book list to the shop through Resend.
 * Needs RESEND_API_KEY (and optionally CONTACT_TO, CONTACT_FROM) in the Vercel env.
 * Without the key it answers 501 and the page falls back to the visitor's email app.
 */
export function POST(request: Request): Promise<Response> {
  return handleList(request)
}
