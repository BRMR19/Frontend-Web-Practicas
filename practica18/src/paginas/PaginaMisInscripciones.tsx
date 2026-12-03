// <PaginaMisInscripciones> — las inscripciones de quien inició sesión.
// Práctica 18: ya no las pide a la API. Las lee del store, que se llena al
// entrar y se actualiza al inscribirse: abrir esta página no hace ninguna petición.
import { Link } from 'react-router'
import { useInscripciones } from '../estado/inscripciones.ts'
import { urlImagen } from '../servicios/api.ts'
import { Cargando } from '../componentes/Cargando.tsx'
import { MensajeError } from '../componentes/MensajeError.tsx'

export default function PaginaMisInscripciones() {
  const inscripciones = useInscripciones((estado) => estado.lista)
  const cargando = useInscripciones((estado) => estado.cargando)
  const error = useInscripciones((estado) => estado.error)
  const cargar = useInscripciones((estado) => estado.cargar)

  if (cargando) return <Cargando />
  if (error) return <MensajeError mensaje={error} onReintentar={cargar} />

  return (
    <>
      <section className="pagina__encabezado">
        <h1>Mis inscripciones</h1>
        <p className="pagina__bajada">
          {inscripciones.length === 0
            ? 'Todavía no estás inscrito a ninguna clase.'
            : `${inscripciones.length} clase(s) esta semana.`}
        </p>
      </section>

      <ul className="inscripciones">
        {inscripciones.map((i) => (
          <li key={i.id} className="inscripcion">
            <img className="inscripcion__imagen" src={urlImagen(i.clase.imagen)} alt="" loading="lazy" />
            <div>
              <Link to={`/clases/${i.clase.id}`} className="inscripcion__clase">{i.clase.nombre}</Link>
              <div className="inscripcion__meta">
                {i.horario.dia} · {i.horario.horaInicio} · {i.horario.entrenador}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
