import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// No `npm run dev`, roda as funções de api/ igual a Vercel faz em produção
function vercelApiDev() {
  return {
    name: 'vercel-api-dev',
    configureServer(server) {
      server.middlewares.use('/api', async (req, res, next) => {
        const url = new URL(req.url, 'http://localhost')
        const name = url.pathname.replace(/^\/+|\/+$/g, '')
        if (!/^[a-z0-9-]+$/.test(name)) return next() // ignora _db, _auth etc.

        let mod
        try {
          mod = await server.ssrLoadModule(`/api/${name}.js`)
        } catch {
          return next()
        }

        // mesmos atalhos que a Vercel oferece
        req.query = Object.fromEntries(url.searchParams)
        const raw = await new Promise((resolve) => {
          let body = ''
          req.on('data', (c) => (body += c))
          req.on('end', () => resolve(body))
        })
        try {
          req.body = raw && req.headers['content-type']?.includes('json') ? JSON.parse(raw) : raw
        } catch {
          req.body = {}
        }
        res.status = (code) => ((res.statusCode = code), res)
        res.json = (data) => {
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(data))
        }

        try {
          await mod.default(req, res)
        } catch (err) {
          console.error(err)
          res.statusCode = 500
          res.end('Erro na função')
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // deixa o .env disponível em process.env pras funções da api/
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return { plugins: [react(), vercelApiDev()] }
})
