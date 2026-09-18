const KEY = 'admin-token'

export const getToken = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(KEY, token)
    else localStorage.removeItem(KEY)
  } catch {
    /* navegador sem localStorage: login dura só a aba */
  }
}

export class AuthError extends Error {}

async function request(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken() || ''}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) throw new AuthError(data.error || 'Faça login de novo')
  if (!res.ok) throw new Error(data.error || `Erro ${res.status}`)
  return data
}

export async function login(password) {
  const { token } = await request('POST', '/api/login', { password })
  setToken(token)
}

export const listItems = (type) => request('GET', `/api/admin?type=${type}`)
export const createItem = (type, data) => request('POST', `/api/admin?type=${type}`, data)
export const updateItem = (type, id, data) => request('PUT', `/api/admin?type=${type}&id=${id}`, data)
export const deleteItem = (type, id) => request('DELETE', `/api/admin?type=${type}&id=${id}`)
