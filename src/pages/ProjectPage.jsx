import { Link, useParams } from 'react-router-dom'
import { useProjects } from '../content.js'
import { BackLink, RichText, useTitle } from '../shared.jsx'
import NotFound from './NotFound.jsx'

export default function ProjectPage() {
  const { slug } = useParams()
  const projects = useProjects()
  const index = projects ? projects.findIndex((p) => p.slug === slug) : -1
  const project = projects?.[index]
  useTitle(project?.title)

  if (!projects) return <main className="page container" />
  if (!project) return <NotFound />
  const next = projects[(index + 1) % projects.length]

  return (
    <main className="page container detail">
      <BackLink to="/projetos">Projetos</BackLink>

      <h1 className="detail-title">{project.title}</h1>
      <p className="detail-summary">{project.summary}</p>

      <div className="detail-meta">
        {project.year && (
          <div>
            <span>Ano</span>
            {project.year}
          </div>
        )}
        {project.tags?.length > 0 && (
          <div>
            <span>Tecnologias</span>
            {project.tags.join(', ')}
          </div>
        )}
        <div className="detail-actions">
          {project.site && (
            <a href={project.site} target="_blank" rel="noreferrer" className="pill pill--solid">
              Ver site
            </a>
          )}
          {project.repo && (
            <a href={project.repo} target="_blank" rel="noreferrer" className="pill">
              Código
            </a>
          )}
        </div>
      </div>

      <div className="detail-cover">{project.image && <img src={project.image} alt="" />}</div>

      <RichText text={project.content} />

      {projects.length > 1 && (
        <Link to={`/projetos/${next.slug}`} className="next-link">
          <span>Próximo projeto</span>
          {next.title} <span aria-hidden="true">→</span>
        </Link>
      )}
    </main>
  )
}
