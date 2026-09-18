import { db, sendError, sendJson } from './_db.js'

// GET /api/projects → todos os projetos publicados (mais novos primeiro)
export default async function handler(req, res) {
  try {
    const [rows] = await db().query(
      `SELECT slug, title, summary, year, tags, image, site, repo, content
         FROM projects
        WHERE published = 1
        ORDER BY sort_order DESC, id DESC`
    )
    sendJson(
      res,
      rows.map((r) => ({
        ...r,
        tags: r.tags ? r.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        image: r.image || '',
        site: r.site || '',
        repo: r.repo || '',
        content: r.content || '',
      }))
    )
  } catch (err) {
    sendError(res, err)
  }
}
