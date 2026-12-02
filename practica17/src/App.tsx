import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './componentes/Layout.tsx'
import { NoEncontrado } from './componentes/NoEncontrado.tsx'
import { PaginaClases } from './paginas/PaginaClases.tsx'
import { PaginaClase } from './paginas/PaginaClase.tsx'
import PaginaEntrar from './paginas/PaginaEntrar.tsx'
import PaginaRegistro from './paginas/PaginaRegistro.tsx'
import PaginaMisInscripciones from './paginas/PaginaMisInscripciones.tsx'
import { RutaProtegida } from './componentes/RutaProtegida.tsx'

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
