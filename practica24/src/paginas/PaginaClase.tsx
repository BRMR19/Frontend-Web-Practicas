// <PaginaClase> — el detalle de una clase con sus horarios.
// Marcado tomado de html/pagina-clase.html.
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { useClase } from '../hooks/useClase.ts'
import { useSesion } from '../sesion/SesionContext.tsx'
import { useInscripciones } from '../estado/inscripciones.ts'
import { inscribirse } from '../servicios/gimnasio.ts'
import { mensajeDeError, urlImagen } from '../servicios/api.ts'
import { Cargando } from '../componentes/Cargando.tsx'
import { MensajeError } from '../componentes/MensajeError.tsx'
import { NoEncontrado } from '../componentes/NoEncontrado.tsx'

// El aviso que sale arriba de los horarios después de pulsar Inscribirme.
interface Aviso {
  tipo: 'exito' | 'error'
  texto: string
}

export default function PaginaClase() {
  // Todo lo que viene de la URL es texto: /clases/2 → { id: "2" }.
  const { id } = useParams()
  const idClase = Number(id) // el servicio espera un number
  const { clase, cargando, error, reintentar } = useClase(idClase)
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const { usuario } = useSesion()
  const [aviso, setAviso] = useState<Aviso | null>(null)
  const [enviando, setEnviando] = useState(false)
  // Práctica 18: las inscripciones vienen del store, ya cargadas al entrar.
  const misInscripciones = useInscripciones((estado) => estado.lista)
  const cargarInscripciones = useInscripciones((estado) => estado.cargar)

  async function inscribir(horarioId: number) {
    // Sin sesión: a /entrar, anotando esta página para volver después.
    if (!usuario) {
      navegar('/entrar', { state: { desde: ubicacion.pathname } })
      return
    }
    setAviso(null)
    setEnviando(true)
    try {
      await inscribirse(horarioId)
      setAviso({ tipo: 'exito', texto: '¡Listo! Ya estás inscrito. Lo verás en Mis inscripciones.' })
      // Práctica 24: vibra 80 ms. El ?. evita que truene donde no existe (iPhone, PC).
      navigator.vibrate?.(80)
      reintentar() // vuelve a pedir la clase: los lugares disponibles cambiaron
      cargarInscripciones() // y el store: sube el contador y aparece "✓ Inscrito"
    } catch (e) {
      // 409: "Ya estás inscrito en este horario" o "Este horario ya está lleno".
      // 403: "Tu cuenta no es de un miembro del gimnasio".
      setAviso({ tipo: 'error', texto: mensajeDeError(e, 'No se pudo completar la inscripción.') })
    } finally {
      setEnviando(false)
    }
  }

  // Práctica 24: la hoja nativa de compartir del teléfono; si no existe
  // (la PC), plan B: copiar el enlace. Regla: detectar antes de usar.
  async function compartir() {
    if (!clase) return
    const datos = {
      title: clase.nombre,
      text: `${clase.nombre} en Gimnasio Titanes · ${clase.duracionMin} min`,
      url: window.location.href, // el enlace a esta misma clase
    }
    if (navigator.share) {
      // Sólo en HTTPS o localhost, y dentro de un clic.
      try {
        await navigator.share(datos)
      } catch {
        // cerró la hoja sin elegir: no es un error
      }
    } else {
      try {
        await navigator.clipboard.writeText(datos.url)
        setAviso({ tipo: 'exito', texto: 'Enlace copiado. Pégalo donde quieras compartirlo.' })
      } catch {
        setAviso({ tipo: 'error', texto: 'No se pudo copiar el enlace.' })
      }
    }
  }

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
          <p>
            <button className="boton boton--secundario boton--chico" onClick={compartir}>
              Compartir
            </button>
          </p>

          <h2>Horarios</h2>
          {aviso && <p className={`aviso aviso--${aviso.tipo}`}>{aviso.texto}</p>}
          <ul className="horarios">
            {clase.horarios.map((h) => {
              const lleno = h.disponibles === 0
              // ¿Este horario ya está en mis inscripciones del store?
              const inscrito = misInscripciones.some((i) => i.horario.id === h.id)
              return (
                <li key={h.id} className="horario">
                  <div>
                    <div className="horario__dia">{h.dia} · {h.horaInicio}</div>
                    <div className="horario__meta">
                      {h.entrenador} · {h.disponibles} de {h.cupoMaximo} lugares
                    </div>
                  </div>
                  {inscrito ? (
                    <span className="horario__inscrito">✓ Inscrito</span>
                  ) : lleno ? (
                    <span className="horario__lleno">Lleno</span>
                  ) : (
                    <button
                      className="boton boton--chico"
                      disabled={enviando}
                      onClick={() => inscribir(h.id)}
                    >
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
