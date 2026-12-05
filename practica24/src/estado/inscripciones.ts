// estado/inscripciones.ts — un STORE de Zustand con las inscripciones de quien
// inició sesión. Vive FUERA de React: cualquier componente lo lee con el hook
// useInscripciones, sin Provider y sin pasarlo por props. Lo leen tres lugares
// (encabezado, detalle de la clase y Mis inscripciones) y cambia cada vez que
// la persona se inscribe.
import { create } from 'zustand'
import { traerMisInscripciones } from '../servicios/gimnasio.ts'
import { mensajeDeError } from '../servicios/api.ts'
import type { Inscripcion } from '../tipos.ts'

// La forma del store: los datos y las funciones que los cambian, juntos.
interface EstadoInscripciones {
  lista: Inscripcion[]
  cargando: boolean
  error: string | null
  cargar: () => Promise<void> // GET /inscripciones/mias
  vaciar: () => void // al salir
}

// create() regresa un HOOK. El doble paréntesis create<T>()(...) es para que
// TypeScript tome el tipo. `set` reemplaza solo las partes que se le pasan
// (no muta) y repinta a los componentes que leen esas partes.
export const useInscripciones = create<EstadoInscripciones>()((set) => ({
  lista: [],
  cargando: true, // así Mis inscripciones no dice "no tienes clases" un instante
  error: null,

  cargar: async () => {
    set({ cargando: true, error: null })
    try {
      set({ lista: await traerMisInscripciones() })
    } catch (e) {
      set({ error: mensajeDeError(e, 'No se pudieron cargar tus inscripciones.') })
    } finally {
      set({ cargando: false }) // salga bien o mal
    }
  },

  vaciar: () => set({ lista: [], cargando: false, error: null }),
}))
