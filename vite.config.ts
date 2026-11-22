import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import { defineConfig, type Plugin, type ViteDevServer } from 'vite'

type Handlers = {
  handleSearch: (url: URL) => Promise<Response>
  handleBook: (url: URL) => Promise<Response>
  handleList: (request: Request) => Promise<Response>
}

/** Serves /api/* in `vite dev` with the same code the Vercel functions run. */
function catalogueApi(): Plugin {
  async function readBody(req: IncomingMessage): Promise<string> {
    const chunks: Buffer[] = []
    for await (const chunk of req) chunks.push(chunk as Buffer)
    return Buffer.concat(chunks).toString('utf8')
  }

  async function send(res: ServerResponse, response: Response) {
    res.statusCode = response.status
    response.headers.forEach((value, key) => res.setHeader(key, value))
    res.end(await response.text())
  }

  return {
    name: 'antolibri-catalogue-api',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        const url = new URL(req.url, 'http://localhost')
        const api = (await server.ssrLoadModule('/api/_lib/booknet.ts')) as Handlers
        try {
          if (url.pathname === '/api/search') return send(res, await api.handleSearch(url))
          if (url.pathname === '/api/book') return send(res, await api.handleBook(url))
          if (url.pathname === '/api/lista' && req.method === 'POST') {
            const request = new Request(url, { method: 'POST', body: await readBody(req) })
            return send(res, await api.handleList(request))
          }
          res.statusCode = 404
          res.end('{"error":"not found"}')
        } catch (error) {
          next(error)
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), catalogueApi()],
  build: {
    rollupOptions: {
      // 404.html is its own page: Vercel serves it for every path that does not exist
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        notFound: resolve(import.meta.dirname, '404.html'),
      },
    },
  },
})
