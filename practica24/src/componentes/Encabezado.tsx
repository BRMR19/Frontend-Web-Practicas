// <Encabezado> — RECURSO: la marca, los enlaces y el botón de Entrar.
// NavLink es un <Link> que además sabe si su ruta es la actual: así se
// pinta el enlace activo sin una línea de JavaScript propio.
import { Link, NavLink } from 'react-router';
import { useSesion } from '../sesion/SesionContext.tsx';
import { useInscripciones } from '../estado/inscripciones.ts';
import { useInstalar } from '../hooks/useInstalar.ts';

// La clase del enlace según si está activo o no.
function claseEnlace({ isActive }: { isActive: boolean }) {
  return isActive ? 'barra__enlace barra__enlace--activo' : 'barra__enlace';
}

export function Encabezado() {
  // El encabezado lee la sesión del contexto: nadie se la pasa por props.
  const { usuario, salir } = useSesion();
  // Práctica 18: del store, solo el número. Con un selector, el encabezado se
  // repinta únicamente cuando cambia cuántas inscripciones hay.
  const total = useInscripciones((estado) => estado.lista.length);
  // Práctica 24: ¿el navegador ofrece instalar la app?
  const { puedeInstalar, instalar } = useInstalar();

  return (
    <header className="barra">
      <div className="barra__interior">
        <Link to="/" className="barra__marca">
          <img src="/logo.svg" alt="" />
          Gimnasio Titanes
        </Link>

        <nav>
          <ul className="barra__enlaces">
            <li><NavLink to="/clases" className={claseEnlace}>Clases</NavLink></li>
            <li>
              <NavLink to="/mis-inscripciones" className={claseEnlace}>
                Mis inscripciones
                {usuario && <span className="barra__contador">{total}</span>}
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Con sesión: el nombre y Salir. Sin sesión: Entrar. */}
        <div className="barra__sesion">
          {/* Sólo sale si el navegador ofreció instalar; ya instalada o en Safari, no. */}
          {puedeInstalar && (
            <button className="boton boton--secundario boton--chico" onClick={instalar}>
              Instalar app
            </button>
          )}
          {usuario ? (
            <>
              <span className="barra__usuario">Hola, {usuario.nombre}</span>
              <button className="boton boton--secundario boton--chico" onClick={salir}>Salir</button>
            </>
          ) : (
            <Link to="/entrar" className="boton boton--chico">Entrar</Link>
          )}
        </div>
      </div>
    </header>
  );
}
