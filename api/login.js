import { checkPassword, createToken } from './_auth.js'

// POST /api/login  { password } → { token }
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' })

  try {
    if (!checkPassword(req.body?.password)) {
      await new Promise((r) => setTimeout(r, 600)) // atrasa tentativas erradas
      return res.status(401).json({ error: 'Senha incorreta' })
    }
    res.status(200).json({ token: createToken() })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Login não configurado no servidor' })
  }
}
