import mysql from 'mysql2/promise'

// Uma conexão compartilhada entre as chamadas da função (a Vercel reaproveita a instância)
let pool

export function db() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectionLimit: 2,
      connectTimeout: 10000,
      charset: 'utf8mb4',
      dateStrings: ['DATE'], // datas como "2026-02-10", sem conversão de fuso
    })
  }
  return pool
}

// Resposta JSON com cache curto na CDN da Vercel (o site fica rápido e o banco é pouco consultado)
export function sendJson(res, data, status = 200) {
  res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=60')
  res.status(status).json(data)
}

export function sendError(res, err) {
  console.error(err)
  res.setHeader('Cache-Control', 'no-store')
  res.status(500).json({ error: 'Erro ao consultar o banco de dados' })
}

// "2026-02-10" → "10/02/2026"
export function formatDate(value) {
  if (!value) return ''
  const [y, m, d] = String(value).slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}
