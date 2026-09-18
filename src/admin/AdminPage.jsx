import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { clearContentCache } from '../content.js'
import { avatar } from '../data.js'
import { RichText, useTitle } from '../shared.jsx'
import { AuthError, createItem, deleteItem, getToken, listItems, login, setToken, updateItem } from './api.js'
import WaterBackground from './WaterBackground.jsx'
import './admin.css'

// Campos do formulário de cada tipo
const TYPES = {
  projects: {
    label: 'Projetos',
    one: 'projeto',
    path: '/projetos',
    empty: { title: '', slug: '', summary: '', year: String(new Date().getFullYear()), tags: '', image: '', site: '', repo: '', content: '', sort_order: 0, published: 1 },
  },
  posts: {
    label: 'Posts',
    one: 'post',
    path: '/blog',
    empty: { title: '', slug: '', summary: '', image: '', content: '', published_at: new Date().toISOString().slice(0, 10), published: 1 },
  },
}

const slugify = (text) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export default function AdminPage() {
  useTitle('Painel')
  const [logged, setLogged] = useState(Boolean(getToken()))
  const [notice, setNotice] = useState('')

  const logout = useCallback((message = '') => {
    setToken(null)
    setLogged(false)
    setNotice(message)
  }, [])

  return logged ? <Dashboard onLogout={logout} /> : <Login notice={notice} onLogin={() => setLogged(true)} />
}

function Login({ notice, onLogin }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState(notice)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(password)
      onLogin()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin admin-login">
      <WaterBackground />
      <form onSubmit={submit}>
        <img className="admin-login-logo" src={avatar} alt="" />
        <h1>Painel</h1>
        <label>
          Senha
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
        </label>
        {error && <p className="admin-error">{error}</p>}
        <button className="pill pill--solid" disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
        <Link to="/" className="admin-muted-link">
          ← Voltar pro site
        </Link>
      </form>
    </main>
  )
}

function Dashboard({ onLogout }) {
  const [type, setType] = useState('projects')
  const [items, setItems] = useState(null)
  const [editing, setEditing] = useState(null) // item sendo editado, ou {} pra novo
  const [error, setError] = useState('')

  const handleError = useCallback(
    (err) => {
      if (err instanceof AuthError) onLogout('Sua sessão expirou. Entre de novo.')
      else setError(err.message)
    },
    [onLogout]
  )

  const reload = useCallback(() => {
    setItems(null)
    setError('')
    listItems(type).then(setItems).catch(handleError)
  }, [type, handleError])

  useEffect(reload, [reload])

  async function remove(item) {
    if (!confirm(`Apagar "${item.title}"? Não dá pra desfazer.`)) return
    try {
      await deleteItem(type, item.id)
      clearContentCache()
      reload()
    } catch (err) {
      handleError(err)
    }
  }

  const cfg = TYPES[type]

  return (
    <main className="admin">
      <header className="admin-bar">
        <strong>Painel</strong>
        <nav className="admin-tabs">
          {Object.entries(TYPES).map(([key, t]) => (
            <button
              key={key}
              className={key === type ? 'is-active' : ''}
              onClick={() => {
                setEditing(null)
                setType(key)
              }}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="admin-bar-right">
          <Link to="/" target="_blank">
            Ver site ↗
          </Link>
          <button onClick={() => onLogout()}>Sair</button>
        </div>
      </header>

      {editing ? (
        <Editor
          type={type}
          item={editing}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            clearContentCache()
            setEditing(null)
            reload()
          }}
          onError={handleError}
        />
      ) : (
        <section className="admin-list">
          <div className="admin-list-head">
            <h1>{cfg.label}</h1>
            <button className="pill pill--solid" onClick={() => setEditing({ ...cfg.empty })}>
              + Novo {cfg.one}
            </button>
          </div>

          {error && <p className="admin-error">{error}</p>}
          {!items && !error && <p className="admin-muted">Carregando…</p>}
          {items?.length === 0 && <p className="admin-muted">Nada por aqui ainda. Crie o primeiro {cfg.one}.</p>}

          <ul>
            {items?.map((item) => (
              <li key={item.id} className="admin-row">
                <button className="admin-row-main" onClick={() => setEditing(item)}>
                  <span className="admin-row-title">{item.title}</span>
                  <span className="admin-muted">
                    {type === 'projects' ? item.year : item.date} · /{cfg.path.slice(1)}/{item.slug}
                  </span>
                </button>
                <span className={`admin-badge ${item.published ? 'is-live' : ''}`}>{item.published ? 'Publicado' : 'Rascunho'}</span>
                <div className="admin-row-actions">
                  {item.published ? (
                    <Link to={`${cfg.path}/${item.slug}`} target="_blank">
                      Abrir
                    </Link>
                  ) : null}
                  <button onClick={() => setEditing(item)}>Editar</button>
                  <button className="danger" onClick={() => remove(item)}>
                    Apagar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}

function Editor({ type, item, onCancel, onSaved, onError }) {
  const cfg = TYPES[type]
  const isNew = !item.id
  const [form, setForm] = useState(() => ({ ...cfg.empty, ...item, published: item.published ?? 1 }))
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? (e.target.checked ? 1 : 0) : e.target.value
    setForm((f) => {
      const next = { ...f, [field]: value }
      if (field === 'title' && !slugTouched) next.slug = slugify(value)
      return next
    })
  }

  async function save(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      if (isNew) await createItem(type, form)
      else await updateItem(type, item.id, form)
      onSaved()
    } catch (err) {
      if (err instanceof AuthError) onError(err)
      else setError(err.message)
      setSaving(false)
    }
  }

  return (
    <form className="admin-editor" onSubmit={save}>
      <div className="admin-editor-head">
        <button type="button" className="admin-muted-link" onClick={onCancel}>
          ← {cfg.label}
        </button>
        <h1>{isNew ? `Novo ${cfg.one}` : form.title || 'Sem título'}</h1>
      </div>

      <div className="admin-editor-grid">
        <div className="admin-fields">
          <label>
            Título *
            <input value={form.title} onChange={set('title')} required />
          </label>
          <label>
            Endereço
            <div className="admin-slug">
              <span>{cfg.path}/</span>
              <input
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  set('slug')(e)
                }}
              />
            </div>
          </label>
          <label>
            Resumo <small>aparece no card e embaixo do título</small>
            <textarea rows="3" value={form.summary || ''} onChange={set('summary')} />
          </label>

          {type === 'projects' ? (
            <div className="admin-row-fields">
              <label>
                Ano
                <input value={form.year || ''} onChange={set('year')} />
              </label>
              <label>
                Tecnologias <small>separadas por vírgula</small>
                <input value={form.tags || ''} onChange={set('tags')} placeholder="React, Node.js" />
              </label>
            </div>
          ) : (
            <label>
              Data
              <input type="date" value={form.published_at || ''} onChange={set('published_at')} />
            </label>
          )}

          <label>
            Imagem de capa <small>link da imagem (https://…) ou caminho em public/</small>
            <input value={form.image || ''} onChange={set('image')} placeholder="https://…" />
          </label>
          {form.image && <img className="admin-cover-preview" src={form.image} alt="" />}

          {type === 'projects' && (
            <>
              <div className="admin-row-fields">
                <label>
                  Link do site
                  <input value={form.site || ''} onChange={set('site')} placeholder="https://…" />
                </label>
                <label>
                  Link do código
                  <input value={form.repo || ''} onChange={set('repo')} placeholder="https://github.com/…" />
                </label>
              </div>
              <label>
                Ordem <small>maior aparece primeiro</small>
                <input type="number" value={form.sort_order ?? 0} onChange={set('sort_order')} />
              </label>
            </>
          )}

          <label>
            Texto
            <small>
              Linha em branco = novo parágrafo · <code>## Título</code> · <code>- item</code> ·{' '}
              <code>![descrição](link-da-imagem)</code>
            </small>
            <textarea className="admin-content" rows="18" value={form.content || ''} onChange={set('content')} />
          </label>
        </div>

        <aside className="admin-preview">
          <span className="admin-preview-label">Pré-visualização</span>
          <h2 className="detail-title">{form.title || 'Título'}</h2>
          {form.summary && <p className="detail-summary">{form.summary}</p>}
          <RichText text={form.content || ''} />
        </aside>
      </div>

      <div className="admin-save-bar">
        {error && <p className="admin-error">{error}</p>}
        <label className="admin-check">
          <input type="checkbox" checked={Boolean(form.published)} onChange={set('published')} />
          Publicado <small>(desmarcado = rascunho, não aparece no site)</small>
        </label>
        <button type="button" className="pill" onClick={onCancel}>
          Cancelar
        </button>
        <button className="pill pill--solid" disabled={saving}>
          {saving ? 'Salvando…' : 'Salvar'}
        </button>
      </div>
    </form>
  )
}
