// <PaginaClase> — el detalle de una clase con sus horarios.
// Marcado tomado de html/pagina-clase.html.
import { Link, useNavigate, useParams } from 'react-router'
import { useClase } from '../hooks/useClase.ts'
import { urlImagen } from '../servicios/api.ts'
import { Cargando } from '../componentes/Cargando.tsx'
import { MensajeError } from '../componentes/MensajeError.tsx'
import { NoEncontrado } from '../componentes/NoEncontrado.tsx'

export function PaginaClase() {
  // Todo lo que viene de la URL es texto: /clases/2 → { id: "2" }.
  const { id } = useParams()
  const idClase = Number(id) // el servicio espera un number
  const { clase, cargando, error, reintentar } = useClase(idClase)
  const navigate = useNavigate()

  // /clases/abc → Number("abc") es NaN: no es una clase.
  if (!Number.isInteger(idClase)) return <NoEncontrado />
  if (cargando) return <Cargando />
  if (error) return <MensajeError mensaje={error} onReintentar={reintentar} />
  if (!clase) return <NoEncontrado />

  return (
    <>
      <Link to="/clases" className="detalle__volver">← Todas las clases</Link>

      <article className="detalle">
        <img className="detalle__imagen" src={urlImagen(clase.imagen)} alt={clase.nombre} />
        <div className="detalle__datos">
          <span className={`etiqueta etiqueta--${clase.categoria}`}>{clase.categoria}</span>
          <h1>{clase.nombre}</h1>
          <p className="pagina__bajada">{clase.descripcion} · {clase.duracionMin} min</p>

          <h2>Horarios</h2>
          <ul className="horarios">
            {clase.horarios.map((h) => {
              const lleno = h.disponibles === 0
              return (
                <li key={h.id} className="horario">
                  <div>
                    <div className="horario__dia">{h.dia} · {h.horaInicio}</div>
                    <div className="horario__meta">
                      {h.entrenador} · {h.disponibles} de {h.cupoMaximo} lugares
                    </div>
                  </div>
                  {lleno ? (
                    <span className="horario__lleno">Lleno</span>
                  ) : (
                    // Navegar desde código: no es un enlace, es una acción.
                    <button className="boton boton--chico" onClick={() => navigate('/entrar')}>
                      Inscribirme
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </article>
    </>
  )
}
