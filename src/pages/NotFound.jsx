import { Link } from 'react-router-dom'
import { Letters, useTitle } from '../shared.jsx'

export default function NotFound() {
  useTitle('Página não encontrada')

  return (
    <main className="page container">
      <h1 className="page-title">
        <Letters text="404" />
      </h1>
      <p className="page-intro">Essa página não existe ou mudou de endereço.</p>
      <Link to="/" className="pill pill--solid">
        Voltar pro início
      </Link>
    </main>
  )
}
