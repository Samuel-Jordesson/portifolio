import {
  siC,
  siExpress,
  siGo,
  siJavascript,
  siMongodb,
  siMysql,
  siNodedotjs,
  siPostgresql,
  siPrisma,
  siPython,
  siReact,
  siSupabase,
} from 'simple-icons'

// Logos disponíveis (pra adicionar outra, importe de 'simple-icons' e coloque aqui)
const icons = Object.fromEntries(
  [siNodedotjs, siGo, siC, siPython, siJavascript, siReact, siExpress, siPrisma, siMysql, siPostgresql, siMongodb, siSupabase].map(
    (icon) => [icon.title, icon]
  )
)

export default function TechIcon({ name }) {
  const icon = icons[name]
  if (!icon) return <span className="tech-fallback">{name}</span>

  return (
    <span className="tech" style={{ '--brand': `#${icon.hex}` }}>
      <svg viewBox="0 0 24 24" role="img" aria-label={name}>
        <path d={icon.path} />
      </svg>
      <span className="tech-name" aria-hidden="true">
        {name}
      </span>
    </span>
  )
}
