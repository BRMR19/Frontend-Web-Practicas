import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './componentes/Layout.tsx'
import { NoEncontrado } from './componentes/NoEncontrado.tsx'
import { RutaProtegida } from './componentes/RutaProtegida.tsx'

// Práctica 18: cada página se carga con React.lazy. El import() dinámico le
// dice a Vite que la parta en su propio archivo .js, que el navegador baja
// la primera vez que se visita esa ruta. Mientras llega, el <Suspense> del
// Layout muestra <Cargando />. (lazy necesita que la página sea export default.)
const PaginaClases = lazy(() => import('./paginas/PaginaClases.tsx'))
const PaginaClase = lazy(() => import('./paginas/PaginaClase.tsx'))
const PaginaEntrar = lazy(() => import('./paginas/PaginaEntrar.tsx'))
const PaginaRegistro = lazy(() => import('./paginas/PaginaRegistro.tsx'))
const PaginaMisInscripciones = lazy(() => import('./paginas/PaginaMisInscripciones.tsx'))

// El mapa de rutas de la app.
function App() {
  return (
    <Routes>
      {/* Ruta de layout: no tiene path, solo pinta el marco (encabezado y pie)
          y en su <Outlet /> mete la ruta hija que coincida con la URL. */}
      <Route element={<Layout />}>
        {/* La portada "/" no tiene página propia: redirige al catálogo. */}
        <Route index element={<Navigate to="/clases" replace />} />

        <Route path="clases">
          <Route index element={<PaginaClases />} />
          {/* Ejercicio 2: el detalle, hija de "clases" → /clases/:id */}
          <Route path=":id" element={<PaginaClase />} />
        </Route>

        {/* Práctica 16: iniciar sesión y crear cuenta. */}
        <Route path="entrar" element={<PaginaEntrar />} />
        <Route path="registro" element={<PaginaRegistro />} />

        {/* Práctica 17: todo lo que va aquí adentro necesita sesión. */}
        <Route element={<RutaProtegida />}>
          <Route path="mis-inscripciones" element={<PaginaMisInscripciones />} />
        </Route>

        {/* Cualquier otra dirección: 404, dentro del layout. */}
        <Route path="*" element={<NoEncontrado />} />
      </Route>
    </Routes>
  )
}

export default App
