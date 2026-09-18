import { useEffect, useState } from 'react'

// Busca uma vez por visita e guarda o resultado pras outras páginas
let cache = {}

function load(endpoint) {
  cache[endpoint] ??= fetch(endpoint)
    .then((res) => {
      if (!res.ok) throw new Error(`${endpoint} respondeu ${res.status}`)
      return res.json()
    })
    .catch((err) => {
      console.error('Não foi possível carregar', err)
      delete cache[endpoint] // tenta de novo na próxima página
      return []
    })
  return cache[endpoint]
}

// Chamado pelo painel depois de salvar, pro site mostrar a versão nova
export function clearContentCache() {
  cache = {}
}

function useList(endpoint) {
  const [items, setItems] = useState(null) // null = carregando

  useEffect(() => {
    let alive = true
    load(endpoint).then((data) => alive && setItems(data))
    return () => {
      alive = false
    }
  }, [endpoint])

  return items
}

export const useProjects = () => useList('/api/projects')
export const usePosts = () => useList('/api/posts')
