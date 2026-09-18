import { db, formatDate, sendError, sendJson } from './_db.js'

// GET /api/posts → todos os posts publicados (mais novos primeiro)
export default async function handler(req, res) {
  try {
    const [rows] = await db().query(
      `SELECT slug, title, summary, published_at, image, content
         FROM posts
        WHERE published = 1
        ORDER BY published_at DESC, id DESC`
    )
    sendJson(
      res,
      rows.map(({ published_at, ...r }) => ({
        ...r,
        date: formatDate(published_at),
        image: r.image || '',
        content: r.content || '',
      }))
    )
  } catch (err) {
    sendError(res, err)
  }
}
