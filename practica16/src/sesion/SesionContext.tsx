// sesion/SesionContext.tsx — quién inició sesión, disponible para toda la app.
// El proveedor guarda la sesión; useSesion() la lee desde cualquier componente,
// sin pasarla por props de padre a hijo.
import { createContext, useContext, useState, type ReactNode } from 'react'
import * as servicio from '../servicios/sesion.ts'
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
