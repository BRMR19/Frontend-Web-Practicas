// <PaginaEntrar> — destino de «Inscribirme». Por ahora solo un aviso:
// el formulario de inicio de sesión llega en la Práctica 16.
import { Link } from 'react-router'

export function PaginaEntrar() {
  return (
    <section className="vacio">
      <h1>Entrar</h1>
      <p className="pagina__bajada" style={{ margin: '0 auto 1.2rem' }}>
        Para inscribirte necesitas iniciar sesión. El formulario llega en la Práctica 16.
      </p>
      <Link to="/clases" className="boton">Volver a las clases</Link>
    </section>
  )
}
