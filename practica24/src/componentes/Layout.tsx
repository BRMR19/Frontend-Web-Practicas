// <Layout> — RECURSO: el marco que comparten todas las páginas.
// Es el mismo <Layout> de la tienda, con una diferencia: en lugar de
// {children} lleva <Outlet />. Outlet es el HUECO donde React Router pinta
// la ruta hija que coincide con la URL.
import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { Cargando } from './Cargando.tsx';
import { Encabezado } from './Encabezado.tsx';
import { PiePagina } from './PiePagina.tsx';
import { useEnLinea } from '../hooks/useEnLinea.ts';

export function Layout() {
  const enLinea = useEnLinea();

  return (
    <div className="disposicion">
      <Encabezado />
      {/* Práctica 24: sin red la app abre igual (la sirve el service worker);
          la franja avisa que lo que se ve es lo último que se guardó. */}
      {!enLinea && (
        <p className="aviso aviso--sin-red">
          Sin conexión · estás viendo lo último que se guardó en este dispositivo.
        </p>
      )}
      <main className="disposicion__contenido">
        {/* Práctica 18: mientras baja el archivo de una página lazy, se muestra
            <Cargando /> SOLO en el hueco: el encabezado y el pie no parpadean. */}
        <Suspense fallback={<Cargando />}>
          <Outlet />
        </Suspense>
      </main>
      <PiePagina />
    </div>
  );
}
