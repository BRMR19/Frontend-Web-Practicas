// Hook que pide permiso de ubicación, lee el GPS y calcula a cuántos km
// estás del gimnasio. Es un hook como los de la Unidad III (estado +
// useEffect + limpieza): lo nativo no cambia la forma de React, sólo
// cambia de dónde salen los datos.
import { useEffect, useState } from 'react';
import * as Location from 'expo-location'; // el módulo de Expo que habla con el GPS

// Dónde está el gimnasio (ITSON Náinari, aproximado).
const GIMNASIO = { latitude: 27.4918, longitude: -109.9705 };

// Los cuatro casos posibles (unión discriminada): TypeScript no deja usar km
// o mensaje sin revisar antes el tipo.
type Estado =
  | { tipo: 'buscando' } // todavía no hay respuesta
  | { tipo: 'sin-permiso' } // el usuario dijo que no
  | { tipo: 'error'; mensaje: string } // el GPS falló
  | { tipo: 'listo'; km: number }; // ya tenemos la distancia

export function useDistancia() {
  const [estado, setEstado] = useState<Estado>({ tipo: 'buscando' });

  useEffect(() => {
    // Si la pantalla se desmonta antes de que el GPS responda, ya no se toca el estado.
    let vigente = true;

    async function medir() {
      // PASO 1 · Pedir permiso: Android enseña SU ventana. «Foreground» = sólo con la app abierta.
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // La app NO truena: sólo avisa y el catálogo sigue funcionando.
        if (vigente) setEstado({ tipo: 'sin-permiso' });
        return;
      }
      // PASO 2 · Leer la posición. Tarda (busca satélites): por eso existe «buscando».
      // Balanced = precisión de cuadra, gasta menos batería; para «a cuántos km» sobra.
      const posicion = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const km = distanciaKm(posicion.coords, GIMNASIO);
      if (vigente) setEstado({ tipo: 'listo', km });
    }

    // GPS apagado o sin señal.
    medir().catch(() => {
      if (vigente) setEstado({ tipo: 'error', mensaje: 'GPS no disponible' });
    });

    return () => {
      vigente = false;
    };
  }, []);

  return estado;
}

// Un punto en el mapa: latitud y longitud en grados.
type Punto = { latitude: number; longitude: number };

// Fórmula de haversine: distancia EN LÍNEA RECTA entre dos puntos de la
// Tierra (no la distancia en coche). Regresa kilómetros.
function distanciaKm(a: Punto, b: Punto): number {
  const rad = (g: number) => (g * Math.PI) / 180; // Math trabaja en radianes
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h)); // 6371 = radio de la Tierra en km
}
