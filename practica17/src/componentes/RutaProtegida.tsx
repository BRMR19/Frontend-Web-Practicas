// <RutaProtegida> — una ruta de layout SIN marcado: solo decide.
// Con sesión pinta la ruta hija (<Outlet />); sin sesión manda a /entrar y
// anota de dónde venía, para regresar ahí después de iniciar sesión.
import { Navigate, Outlet, useLocation } from 'react-router'
import { useSesion } from '../sesion/SesionContext.tsx'

export function RutaProtegida() {
  const { usuario } = useSesion()
  const ubicacion = useLocation()

  if (!usuario) {
    // replace: /mis-inscripciones no se queda en el historial, así que
    // "Atrás" desde /entrar no rebota otra vez a la ruta protegida.
    return <Navigate to="/entrar" replace state={{ desde: ubicacion.pathname }} />
  }

  return <Outlet />
}
