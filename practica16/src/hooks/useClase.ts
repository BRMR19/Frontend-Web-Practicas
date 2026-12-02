// hooks/useClase.ts — pide UNA clase con sus horarios.
// Mismo patrón que useClases, pero recibe el id y lo pone en las dependencias:
// si la URL pasa de /clases/1 a /clases/2, el efecto vuelve a correr.
import { useEffect, useState } from 'react'
import { traerClase } from '../servicios/gimnasio.ts'
import { mensajeDeError } from '../servicios/api.ts'
import type { ClaseConHorarios } from '../tipos.ts'

// La última respuesta, junto con el id (y el intento) que la pidió.
interface Respuesta {
  id: number
  intento: number
  clase: ClaseConHorarios | null
  error: string | null
}

export function useClase(id: number) {
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null)
  const [intento, setIntento] = useState(0) // cambiarlo repite el efecto

  useEffect(() => {
    let vigente = true // ¿este efecto sigue siendo el actual?
    traerClase(id)
      .then((clase) => {
        if (vigente) setRespuesta({ id, intento, clase, error: null })
      })
      .catch((e) => {
        if (vigente) {
          setRespuesta({ id, intento, clase: null, error: mensajeDeError(e, 'No se pudo cargar la clase.') })
        }
      })
    // Limpieza: si el id cambia antes de que llegue la respuesta,
    // la respuesta vieja se ignora y no pisa a la nueva.
    return () => { vigente = false }
  }, [id, intento]) // ← el id en las dependencias

  // Está cargando mientras la última respuesta no sea la de ESTE id e intento.
  // Así, al pasar de /clases/1 a /clases/2, no se ve la clase 1 ni un instante.
  const actual = respuesta?.id === id && respuesta.intento === intento ? respuesta : null

  return {
    clase: actual?.clase ?? null,
    cargando: actual === null,
    error: actual?.error ?? null,
    reintentar: () => setIntento((n) => n + 1),
  }
}
