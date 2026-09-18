import crypto from 'node:crypto'

const TOKEN_DAYS = 7

const sign = (data) => crypto.createHmac('sha256', process.env.ADMIN_SECRET).update(data).digest('base64url')

// Compara sem vazar tempo (evita adivinhar a senha/assinatura por tentativa)
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest()
  const hb = crypto.createHash('sha256').update(String(b)).digest()
  return crypto.timingSafeEqual(ha, hb)
}

export function checkPassword(password) {
  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) throw new Error('ADMIN_PASSWORD/ADMIN_SECRET não configurados')
  return safeEqual(password || '', process.env.ADMIN_PASSWORD)
}

export function createToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + TOKEN_DAYS * 864e5 })).toString('base64url')
  return `${payload}.${sign(payload)}`
}

function verifyToken(token) {
  if (!token || !process.env.ADMIN_SECRET) return false
  const [payload, signature] = token.split('.')
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return false
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now()
  } catch {
    return false
  }
}

// Retorna true se liberado; senão já responde 401
export function requireAdmin(req, res) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (verifyToken(token)) return true
  res.setHeader('Cache-Control', 'no-store')
  res.status(401).json({ error: 'Faça login de novo' })
  return false
}
