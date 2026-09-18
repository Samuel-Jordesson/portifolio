// Cria as tabelas e, se estiverem vazias, insere os projetos e posts de exemplo de src/data.js.
// Uso: npm run db:setup   (lê as credenciais do .env)
import fs from 'node:fs'
import mysql from 'mysql2/promise'
import { projects, posts } from '../src/data.js'

const conn = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  multipleStatements: true,
  charset: 'utf8mb4',
})

console.log(`Conectado em ${process.env.DB_HOST}/${process.env.DB_NAME}`)

await conn.query(fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
console.log('Tabelas prontas: projects, posts')

const [[{ n: projectCount }]] = await conn.query('SELECT COUNT(*) AS n FROM projects')
if (projectCount === 0) {
  // insere de trás pra frente: o site mostra o id mais novo primeiro
  for (const p of [...projects].reverse()) {
    await conn.query(
      'INSERT INTO projects (slug, title, summary, year, tags, image, site, repo, content) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [p.slug, p.title, p.summary, p.year, (p.tags || []).join(', '), p.image, p.site, p.repo, p.content]
    )
  }
  console.log(`${projects.length} projetos de exemplo inseridos`)
} else {
  console.log(`projects já tem ${projectCount} registros — nada inserido`)
}

const [[{ n: postCount }]] = await conn.query('SELECT COUNT(*) AS n FROM posts')
if (postCount === 0) {
  for (const p of posts) {
    const [d, m, y] = p.date.split('/')
    await conn.query(
      'INSERT INTO posts (slug, title, summary, image, content, published_at) VALUES (?, ?, ?, ?, ?, ?)',
      [p.slug, p.title, p.summary, p.image, p.content, `${y}-${m}-${d}`]
    )
  }
  console.log(`${posts.length} posts de exemplo inseridos`)
} else {
  console.log(`posts já tem ${postCount} registros — nada inserido`)
}

await conn.end()
