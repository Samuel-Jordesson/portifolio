import { Link } from 'react-router-dom'
import { useProjects } from '../content.js'
import { Letters, useTitle } from '../shared.jsx'

export default function ProjectsPage() {
  useTitle('Projetos')
  const projects = useProjects()

  return (
    <main className="page container">
      <h1 className="page-title">
        <Letters text="Projetos" />
      </h1>
      <p className="page-intro">Alguns dos projetos que desenvolvi e empresas com as quais trabalhei.</p>

      <div className="work-grid">
        {projects
          ? projects.map((p, i) => (
              <Link
                key={p.slug}
                to={`/projetos/${p.slug}`}
                className="work-card"
                style={{ animationDelay: `${0.2 + Math.min(i, 5) * 0.08}s` }}
              >
                <div className="work-cover">{p.image && <img src={p.image} alt="" />}</div>
                <div className="work-meta">
                  <h2>{p.title}</h2>
                  <span>{p.year}</span>
                </div>
                <p>{p.summary}</p>
                {p.tags?.length > 0 && (
                  <ul className="tags">
                    {p.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </Link>
            ))
          : [0, 1, 2].map((i) => (
              <div key={i} className="work-card">
                <div className="work-cover is-loading" />
              </div>
            ))}
      </div>

      {projects?.length === 0 && <p className="empty">Nenhum projeto publicado ainda.</p>}
    </main>
  )
}
