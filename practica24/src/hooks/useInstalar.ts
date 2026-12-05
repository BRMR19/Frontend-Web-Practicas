import { useEffect, useState } from 'react';

// TypeScript no trae el tipo de este evento (aún no es estándar): lo declaramos.
interface EventoInstalar extends Event {
  prompt: () => Promise<void>; // abre el diálogo nativo de «Instalar»
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>; // si aceptó o canceló
}

// Dice si el navegador ofrece instalar la app y da la función para hacerlo
// desde un botón propio. Chrome, Edge y Android disparan beforeinstallprompt
// cuando la app es instalable; Safari y Firefox no: ahí el botón no sale.
export function useInstalar() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null); // null = no se ofrece

  useEffect(() => {
    const guardar = (e: Event) => {
      e.preventDefault(); // sin la mini barra automática: el botón es nuestro
      setEvento(e as EventoInstalar); // se guarda para usarlo en el clic
    };
    const instalada = () => setEvento(null); // ya se instaló: el botón desaparece
    window.addEventListener('beforeinstallprompt', guardar);
    window.addEventListener('appinstalled', instalada);
    return () => {
      // Limpieza al desmontar: sin ella queda un listener colgado de window.
      window.removeEventListener('beforeinstallprompt', guardar);
      window.removeEventListener('appinstalled', instalada);
    };
  }, []);

  async function instalar() {
    if (!evento) return;
    await evento.prompt(); // sólo funciona dentro de un clic del usuario
    await evento.userChoice; // espera a que acepte o cancele
    setEvento(null); // el evento se usa UNA sola vez
  }

  return { puedeInstalar: evento !== null, instalar };
}
