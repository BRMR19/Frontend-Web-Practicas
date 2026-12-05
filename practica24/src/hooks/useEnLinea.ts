import { useEffect, useState } from 'react';

// ¿Hay red? Regresa true/false y se actualiza solo cuando cambia.
// Mismo patrón que useInstalar: estado + suscribirse a eventos de window en un
// efecto + quitarlos en la limpieza.
export function useEnLinea(): boolean {
  // El valor inicial es el de este instante.
  const [enLinea, setEnLinea] = useState(() => navigator.onLine);

  useEffect(() => {
    const conRed = () => setEnLinea(true);
    const sinRed = () => setEnLinea(false);
    window.addEventListener('online', conRed);
    window.addEventListener('offline', sinRed);
    return () => {
      window.removeEventListener('online', conRed);
      window.removeEventListener('offline', sinRed);
    };
  }, []); // una sola suscripción por montaje

  return enLinea;
}
