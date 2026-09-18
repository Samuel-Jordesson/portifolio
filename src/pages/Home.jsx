import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import Icon from '../Icons.jsx'
import TechIcon from '../TechIcon.jsx'
import { avatar, intro, about, links } from '../data.js'
import { useProjects, usePosts } from '../content.js'
import { Letters, PostCard, useInView, useTitle } from '../shared.jsx'

// Força do empurrão = velocidade do mouse (px/ms)
const PUSH_THRESHOLD = 4 // acima disso a logo vira uma bola e é arremessada
const NUDGE_MAX = 45 // px máximos que ela mexe num toque fraco
const NUDGE_TIME = 180 // ms até ela voltar depois de um toque fraco

// Física da bola (valores por frame de 60fps)
const THROW_FORCE = 9 // multiplica a velocidade do mouse no arremesso
const MAX_SPEED = 70 // limite de velocidade
const GRAVITY = 0.9
const BOUNCE = 0.72 // quanto da velocidade sobra depois de bater numa borda
const FLOOR_FRICTION = 0.88 // atrito ao quicar no chão
const AIR_DRAG = 0.996
const MAX_TIME = 9000 // ms: volta pra casa mesmo se ainda estiver rolando
const RETURN_TIME = 650 // ms da viagem de volta

const clampSpeed = (v) => Math.max(-MAX_SPEED, Math.min(MAX_SPEED, v))
const easeOutBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2

function Hero() {
  const [push, setPush] = useState(null)
  const [phase, setPhase] = useState(null) // null | 'loose' (quicando) | 'return' (voltando)
  const ballOn = phase !== null
  const timer = useRef()
  const mouse = useRef({ x: 0, y: 0, t: 0, vx: 0, vy: 0 })
  const imgRef = useRef()
  const ballRef = useRef()
  const ball = useRef(null) // estado da física (fora do React, atualizado a cada frame)

  // Guarda a velocidade do mouse (suavizada)
  function trackMouse(e) {
    const m = mouse.current
    const dt = e.timeStamp - m.t
    if (dt > 0 && dt < 100) {
      m.vx = m.vx * 0.5 + ((e.clientX - m.x) / dt) * 0.5
      m.vy = m.vy * 0.5 + ((e.clientY - m.y) / dt) * 0.5
    } else {
      m.vx = m.vy = 0
    }
    Object.assign(m, { x: e.clientX, y: e.clientY, t: e.timeStamp })
  }

  useEffect(
    () => () => {
      clearTimeout(timer.current)
      cancelAnimationFrame(ball.current?.frame)
    },
    []
  )

  // Direção do empurrão: pra onde o mouse ia (ou pra longe do ponto de entrada, no toque)
  function pushDirection(e, speed) {
    const { vx, vy } = mouse.current
    if (speed > 0.01) return [vx / speed, vy / speed]
    const rect = e.currentTarget.getBoundingClientRect()
    const dx = rect.left + rect.width / 2 - e.clientX
    const dy = rect.top + rect.height / 2 - e.clientY
    const len = Math.hypot(dx, dy)
    return len > 1 ? [dx / len, dy / len] : [0, -1]
  }

  function handleEnter(e) {
    if (ballOn) return
    trackMouse(e)
    const speed = Math.hypot(mouse.current.vx, mouse.current.vy)
    const [dirX, dirY] = pushDirection(e, speed)

    clearTimeout(timer.current)
    if (speed >= PUSH_THRESHOLD || e.pointerType === 'touch') {
      setPush(null)
      throwBall(dirX, dirY, Math.max(speed, PUSH_THRESHOLD))
    } else {
      const dist = Math.max(8, (speed / PUSH_THRESHOLD) * NUDGE_MAX)
      setPush({ x: dirX * dist, y: dirY * dist, r: dirX * dist * 0.4 })
      timer.current = setTimeout(() => setPush(null), NUDGE_TIME)
    }
  }

  // A logo vira uma bola solta na tela
  function throwBall(dirX, dirY, speed) {
    const home = imgRef.current.getBoundingClientRect()
    ball.current = {
      home,
      homeScroll: window.scrollY,
      size: home.width,
      x: home.left,
      y: home.top,
      vx: clampSpeed(dirX * speed * THROW_FORCE),
      vy: clampSpeed(dirY * speed * THROW_FORCE),
      rot: 0,
      start: performance.now(),
      last: performance.now(),
      returning: null,
    }
    setPhase('loose')
  }

  // Loop da física enquanto a bola está solta
  useEffect(() => {
    if (!ballOn) return
    const b = ball.current
    const el = ballRef.current
    el.style.width = `${b.size}px`

    const onMove = (e) => trackMouse(e)
    window.addEventListener('pointermove', onMove)

    function draw() {
      el.style.transform = `translate(${b.x}px, ${b.y}px) rotate(${b.rot}deg)`
    }

    function step(now) {
      const dt = Math.min((now - b.last) / 16.67, 3) // normaliza pra 60fps
      b.last = now
      const w = window.innerWidth
      const h = window.innerHeight
      const maxX = w - b.size
      const maxY = h - b.size

      if (b.returning) {
        // viagem de volta pro lugar (que pode ter mudado se a página rolou)
        const r = b.returning
        const t = Math.min((now - r.start) / RETURN_TIME, 1)
        const k = easeOutBack(t)
        const homeX = b.home.left
        const homeY = b.home.top - (window.scrollY - b.homeScroll)
        b.x = r.x + (homeX - r.x) * k
        b.y = r.y + (homeY - r.y) * k
        b.rot = r.rot * (1 - k)
        draw()
        if (t < 1) b.frame = requestAnimationFrame(step)
        else setPhase(null)
        return
      }

      // chute: se o mouse passar rápido por cima da bola, ela ganha velocidade
      const m = mouse.current
      const cx = b.x + b.size / 2
      const cy = b.y + b.size / 2
      const mSpeed = Math.hypot(m.vx, m.vy)
      if (mSpeed > 0.8 && Math.hypot(m.x - cx, m.y - cy) < b.size / 2 && now - (b.lastKick || 0) > 150) {
        b.vx = clampSpeed(b.vx + m.vx * THROW_FORCE * 0.8)
        b.vy = clampSpeed(b.vy + m.vy * THROW_FORCE * 0.8)
        b.lastKick = now
        b.start = now // chutou: ganha mais tempo solta
      }

      // gravidade + resistência do ar
      b.vy += GRAVITY * dt
      b.vx *= AIR_DRAG ** dt
      b.vy *= AIR_DRAG ** dt
      b.x += b.vx * dt
      b.y += b.vy * dt

      // bate nas bordas da tela e quica
      if (b.x < 0) {
        b.x = 0
        b.vx = Math.abs(b.vx) * BOUNCE
      } else if (b.x > maxX) {
        b.x = maxX
        b.vx = -Math.abs(b.vx) * BOUNCE
      }
      if (b.y < 0) {
        b.y = 0
        b.vy = Math.abs(b.vy) * BOUNCE
      }
      let onFloor = false
      if (b.y > maxY) {
        b.y = maxY
        b.vy = -Math.abs(b.vy) * BOUNCE
        b.vx *= FLOOR_FRICTION
        onFloor = Math.abs(b.vy) < GRAVITY * 3
        if (onFloor) b.vy = 0
      }

      // gira de acordo com o quanto rola (como uma bola de verdade)
      b.rot += (b.vx / (b.size / 2)) * (180 / Math.PI) * dt

      draw()

      // perdeu a força (parada no chão) ou passou do tempo: volta pro lugar
      const tired = onFloor && Math.abs(b.vx) < 0.4
      if (tired || now - b.start > MAX_TIME) {
        b.returning = { start: now, x: b.x, y: b.y, rot: ((b.rot % 360) + 540) % 360 - 180 }
        setPhase('return')
      }
      b.frame = requestAnimationFrame(step)
    }

    draw()
    b.frame = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(b.frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [ballOn])

  // Enquanto a bola está solta, o espaço dela fecha (Hello e Sou Samuel se juntam)
  const wrapClass = phase === 'loose' ? 'is-pushed' : push ? 'is-nudged' : ''

  return (
    <section id="topo" className="hero" onPointerMove={trackMouse}>
      <h1 className="hero-title">
        <Letters text="Hello" className="hello" />
        <span
          className={`hero-avatar-wrap ${wrapClass}`}
          onPointerEnter={handleEnter}
          style={push ? { '--push-x': `${push.x}px`, '--push-y': `${push.y}px`, '--push-r': `${push.r}deg` } : undefined}
        >
          <img
            ref={imgRef}
            className={`hero-avatar ${ballOn ? 'is-away' : ''}`}
            src={avatar}
            alt="Mascote do Samuel"
          />
        </span>
        <Letters text="Sou Samuel" className="name" delay={0.9} />
      </h1>

      {/* a bola fica fora do título pra poder andar pela tela inteira */}
      {ballOn &&
        createPortal(<img ref={ballRef} className="hero-ball" src={avatar} alt="" aria-hidden="true" />, document.body)}
    </section>
  )
}

function Projects() {
  const ref = useRef()
  useProjectsExit(ref)
  const projects = useProjects()

  return (
    <section id="projetos" ref={ref} className="projects">
      <div className="container">
        <p className="projects-intro">{intro}</p>
        <div className="projects-grid">
          {projects
            ? projects.slice(0, 4).map((p) => (
                <Link key={p.slug} to={`/projetos/${p.slug}`} className={`project-card ${p.image ? 'has-image' : ''}`}>
                  {p.image && <img src={p.image} alt="" />}
                  <div className="project-info">
                    <h3>{p.title}</h3>
                    <p>{p.summary}</p>
                  </div>
                </Link>
              ))
            : [0, 1, 2, 3].map((i) => <div key={i} className="project-card is-loading" />)}
        </div>
        <Link to="/projetos" className="see-all see-all--light">
          Ver todos
        </Link>
      </div>
      <div className="notch" aria-hidden="true" />
    </section>
  )
}

// Expõe --exit-p (0 → 1) conforme o fim dos Projetos sobe na tela,
// pro CSS fazer a parte preta encolher e ir pra trás ao chegar no Blog
function useProjectsExit(ref) {
  useEffect(() => {
    const el = ref.current
    let frame
    function update() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const vh = window.innerHeight
        const bottom = el.offsetTop + el.offsetHeight - window.scrollY // sem efeito do transform
        const p = Math.min(Math.max((vh * 0.95 - bottom) / (vh * 0.6), 0), 1)
        el.style.setProperty('--exit-p', p.toFixed(4))
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [ref])
}

function Blog() {
  const [ref, inView] = useInView()
  const posts = usePosts()

  return (
    <section id="blog" ref={ref} className={`blog container reveal ${inView ? 'in-view' : ''}`}>
      <h2 className="section-title">
        <Letters text="Blog" />
      </h2>
      <div className="blog-grid">
        {posts
          ? posts.slice(0, 3).map((post) => <PostCard key={post.slug} post={post} />)
          : [0, 1, 2].map((i) => <div key={i} className="post-card is-loading" />)}
      </div>
      <Link to="/blog" className="see-all">
        Ver todos
      </Link>
    </section>
  )
}

function About() {
  const [ref, inView] = useInView()

  return (
    <section id="sobre" ref={ref} className={`about container reveal ${inView ? 'in-view' : ''}`}>
      <h2 className="section-title">
        <Letters text="Sobre" />
      </h2>
      <p className="about-bio">{about.bio}</p>
      <dl className="about-list">
        {about.items.map((item) => (
          <div key={item.label} className="about-item">
            <dt>{item.label}</dt>
            <dd>
              {item.tech ? (
                <ul className="tech-list">
                  {item.tech.map((name) => (
                    <li key={name}>
                      <TechIcon name={name} />
                    </li>
                  ))}
                </ul>
              ) : (
                item.value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Links() {
  return (
    <section id="links" className="links container">
      <h2>Links</h2>
      <ul className="links-list">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.url}
              {...(l.url.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
              aria-label={l.label}
              title={l.label}
              className="link-btn"
            >
              <Icon name={l.icon} />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

// Expõe --hero-p (0 → 1) conforme a rolagem, pro CSS transformar o topo nos Projetos
function useHeroProgress() {
  useEffect(() => {
    const root = document.documentElement
    const hero = document.getElementById('topo')

    function updateProgress() {
      const p = Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1)
      root.style.setProperty('--hero-p', p.toFixed(4))
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    window.addEventListener('resize', updateProgress)
    return () => {
      window.removeEventListener('scroll', updateProgress)
      window.removeEventListener('resize', updateProgress)
    }
  }, [])
}


export default function Home() {
  useHeroProgress()
  useTitle()

  return (
    <main>
      <Hero />
      <Projects />
      <Blog />
      <About />
      <Links />
    </main>
  )
}
