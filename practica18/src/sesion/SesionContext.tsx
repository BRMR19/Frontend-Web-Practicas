// sesion/SesionContext.tsx — quién inició sesión, disponible para toda la app.
// El proveedor guarda la sesión; useSesion() la lee desde cualquier componente,
// sin pasarla por props de padre a hijo.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import * as servicio from '../servicios/sesion.ts'
import { EVENTO_SESION_TERMINADA } from '../servicios/api.ts'
import { useInscripciones } from '../estado/inscripciones.ts'
import type { Sesion, Usuario } from '../tipos.ts'

// Lo que el contexto le ofrece a los componentes.
interface ValorSesion {
  usuario: Usuario | null
  entrar: (correo: string, password: string) => Promise<void>
  registrar: (nombre: string, correo: string, password: string) => Promise<void>
  salir: () => void
}

// null = "no hay proveedor arriba". useSesion() lo usa para avisar del error.
const SesionContext = createContext<ValorSesion | null>(null)

// Al cargar la página se lee lo guardado: así la sesión sobrevive a un F5.
function leerUsuario(): Usuario | null {
  const guardado = localStorage.getItem('usuario')
  if (!guardado || !localStorage.getItem('token')) return null
  try {
    return JSON.parse(guardado) as Usuario
  } catch {
    return null // si alguien lo editó a mano y no es JSON, no hay sesión
  }
}

export function ProveedorSesion({ children }: { children: ReactNode }) {
  // Se pasa la FUNCIÓN (sin paréntesis): React la llama solo la primera vez.
  const [usuario, setUsuario] = useState<Usuario | null>(leerUsuario)

  // Práctica 17: el interceptor de respuesta avisa cuando la API rechaza el
  // token (401). Aquí se escucha ese aviso y se cierra la sesión en pantalla:
  // el encabezado vuelve a "Entrar" y RutaProtegida manda a /entrar.
  useEffect(() => {
    const alTerminar = () => setUsuario(null)
    window.addEventListener(EVENTO_SESION_TERMINADA, alTerminar)
    return () => window.removeEventListener(EVENTO_SESION_TERMINADA, alTerminar)
  }, [])

  // Práctica 18: el store de inscripciones sigue a la sesión.
  // Con usuario (al entrar, al registrarse o al recargar con sesión guardada) se
  // llena; sin usuario (Salir o un 401) se vacía. getState() da acceso al store
  // desde fuera de un componente, sin suscribirse a sus cambios.
  useEffect(() => {
    if (usuario) useInscripciones.getState().cargar()
    else useInscripciones.getState().vaciar()
  }, [usuario])

  // El token va a localStorage (lo lee el interceptor de api.ts);
  // el usuario, a localStorage y al estado (lo pinta el encabezado).
  function guardar(sesion: Sesion) {
    localStorage.setItem('token', sesion.token)
    localStorage.setItem('usuario', JSON.stringify(sesion.usuario))
    setUsuario(sesion.usuario)
  }

  async function entrar(correo: string, password: string) {
    guardar(await servicio.entrar(correo, password))
  }

  async function registrar(nombre: string, correo: string, password: string) {
    guardar(await servicio.registrar(nombre, correo, password))
  }

  function salir() {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }

  return (
    <SesionContext value={{ usuario, entrar, registrar, salir }}>
      {children}
    </SesionContext>
  )
}

// El hook propio: la única forma de leer la sesión.
// (El aviso de Fast Refresh se apaga: PaginaRegistro del código base importa
// useSesion de este archivo, así que el hook vive junto al proveedor.)
// eslint-disable-next-line react-refresh/only-export-components
export function useSesion() {
  const valor = useContext(SesionContext)
  if (!valor) throw new Error('useSesion() tiene que usarse dentro de <ProveedorSesion>')
  return valor
}
