import { requireAdmin } from './_auth.js'
import { db, formatDate } from './_db.js'

/*
  API do painel (precisa do token do login):
    GET    /api/admin?type=projects          → lista tudo (inclusive rascunhos)
    POST   /api/admin?type=projects          → cria
    PUT    /api/admin?type=projects&id=3     → atualiza
    DELETE /api/admin?type=projects&id=3     → apaga
  type = projects | posts
*/

const TABLES = {
  projects: {
    fields: ['slug', 'title', 'summary', 'year', 'tags', 'image', 'site', 'repo', 'content', 'sort_order', 'published'],
    order: 'sort_order DESC, id DESC',
  },
  posts: {
    fields: ['slug', 'title', 'summary', 'image', 'content', 'published_at', 'published'],
    order: 'published_at DESC, id DESC',
  },
}

// "Meu Projeto Legal!" → "meu-projeto-legal"
function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160)
}

// Limpa e valida o que veio do formulário
function clean(type, body) {
  const data = {}
  for (const f of TABLES[type].fields) if (body[f] !== undefined) data[f] = body[f]

  data.title = String(data.title || '').trim()
  if (!data.title) throw new UserError('O título é obrigatório')
  data.slug = slugify(data.slug || data.title)
  if (!data.slug) throw new UserError('Endereço (slug) inválido')
  data.published = data.published ? 1 : 0

  if (type === 'projects') {
    if (Array.isArray(data.tags)) data.tags = data.tags.join(', ')
    data.sort_order = Number.parseInt(data.sort_order, 10) || 0
  } else {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.published_at || '')) data.published_at = new Date().toISOString().slice(0, 10)
  }
  return data
}

class UserError extends Error {}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (!requireAdmin(req, res)) return

  const type = req.query.type
  if (!TABLES[type]) return res.status(400).json({ error: 'type deve ser projects ou posts' })
  const id = Number.parseInt(req.query.id, 10)

  try {
    if (req.method === 'GET') {
      const [rows] = await db().query(`SELECT * FROM ${type} ORDER BY ${TABLES[type].order}`)
      return res.status(200).json(rows.map((r) => (r.published_at ? { ...r, date: formatDate(r.published_at) } : r)))
    }

    if (req.method === 'POST') {
      const data = clean(type, req.body || {})
      const [result] = await db().query(`INSERT INTO ${type} SET ?`, [data])
      return res.status(201).json({ id: result.insertId, slug: data.slug })
    }

    if (req.method === 'PUT') {
      if (!id) return res.status(400).json({ error: 'Falta o id' })
      const data = clean(type, req.body || {})
      const [result] = await db().query(`UPDATE ${type} SET ? WHERE id = ?`, [data, id])
      if (!result.affectedRows) return res.status(404).json({ error: 'Não encontrado' })
      return res.status(200).json({ id, slug: data.slug })
    }

    if (req.method === 'DELETE') {
      if (!id) return res.status(400).json({ error: 'Falta o id' })
      await db().query(`DELETE FROM ${type} WHERE id = ?`, [id])
      return res.status(200).json({ ok: true })
    }

    res.status(405).json({ error: 'Método não suportado' })
  } catch (err) {
    if (err instanceof UserError) return res.status(400).json({ error: err.message })
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Já existe um item com esse endereço (slug)' })
    console.error(err)
    res.status(500).json({ error: 'Erro ao salvar no banco de dados' })
  }
}
