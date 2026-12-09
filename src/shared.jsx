import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { avatar } from './data.js'

const navItems = [
  { to: '/', label: 'Início' },
  { to: '/projetos', label: 'Projetos' },
  { to: '/#sobre', label: 'Sobre' },
  { to: '/#links', label: 'Links' },
]

export function Header() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    if (!open) return () => window.removeEventListener('keydown', onKey)

    // trava a rolagem com o menu aberto sem esconder a barra de scroll
    // (overflow: hidden some com ela e a página "pula" pro lado)
    const y = window.scrollY
    const block = (e) => e.preventDefault()
    const blockKeys = (e) => {
      if ([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault()
    }
    const holdScroll = () => window.scrollY !== y && window.scrollTo(0, y)
    window.addEventListener('wheel', block, { passive: false })
    window.addEventListener('touchmove', block, { passive: false })
    window.addEventListener('keydown', blockKeys)
    window.addEventListener('scroll', holdScroll)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', block)
      window.removeEventListener('touchmove', block)
      window.removeEventListener('keydown', blockKeys)
      window.removeEventListener('scroll', holdScroll)
    }
  }, [open])

  return (
    <>
      <header className="header container">
        <Link to="/" className="logo" aria-label="Início">
          <img src={avatar} alt="" />
        </Link>
        <button
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="menu"
        >
          {open ? 'FECHAR' : 'MENU'}
        </button>
      </header>

      <nav id="menu" className={`menu-overlay ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <ul>
          {navItems.map((item) => (
            <li key={item.to}>
              <Link to={item.to} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}

export function Footer() {
  return <footer className="footer">© {new Date().getFullYear()} Samuel Jordesson</footer>
}

// Quebra o texto em letras pra animar uma por uma
export function Letters({ text, className, delay = 0 }) {
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {[...text].map((char, i) => (
          <span key={i} className="letter" style={{ animationDelay: `${delay + i * 0.06}s` }}>
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </span>
    </span>
  )
}

// Adiciona .in-view quando o elemento entra na tela (dispara as animações uma vez)
export function useInView() {
  const ref = useRef()
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return [ref, inView]
}

// Título da aba do navegador
export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — Samuel Jordesson` : 'Samuel Jordesson'
  }, [title])
}

export function PostCard({ post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="post-card">
      {post.image && <img className="post-image" src={post.image} alt="" />}
      <div className="post-body">
        <h3>{post.title}</h3>
        <p>{post.summary}</p>
        <time>{post.date}</time>
      </div>
    </Link>
  )
}

// Converte o texto de `content` (data.js) em parágrafos, títulos, listas e imagens
export function RichText({ text }) {
  const blocks = text.trim().split(/\n\s*\n/)

  return (
    <div className="rich-text">
      {blocks.flatMap((block, i) => {
        const lines = block.split('\n').map((l) => l.trim())
        const out = []
        let list = []
        let para = []

        const flushList = () => {
          if (list.length) out.push(<ul key={`${i}-ul${out.length}`}>{list.map((item, j) => <li key={j}>{item}</li>)}</ul>)
          list = []
        }
        const flushPara = () => {
          if (para.length) out.push(<p key={`${i}-p${out.length}`}>{para.join(' ')}</p>)
          para = []
        }

        for (const line of lines) {
          const img = line.match(/^!\[(.*)\]\((.+)\)$/)
          if (line.startsWith('## ')) {
            flushList()
            flushPara()
            out.push(<h2 key={`${i}-h${out.length}`}>{line.slice(3)}</h2>)
          } else if (line.startsWith('- ')) {
            flushPara()
            list.push(line.slice(2))
          } else if (img) {
            flushList()
            flushPara()
            out.push(<img key={`${i}-img${out.length}`} src={img[2]} alt={img[1]} />)
          } else if (line) {
            flushList()
            para.push(line)
          }
        }
        flushList()
        flushPara()
        return out
      })}
    </div>
  )
}

export function BackLink({ to, children }) {
  return (
    <Link to={to} className="back-link">
      <span aria-hidden="true">←</span> {children}
    </Link>
  )
}
