// servicios/api.ts — RECURSO: se copia del código base (es el de la Práctica 14).
// UNA instancia de Axios para toda la app. Nadie más importa axios.
import axios from 'axios';

// Donde corre gimnasio-backend. VITE_API_URL sólo se usa al desplegar (tutorial de la Semana 10).
export const URL_API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const api = axios.create({
  baseURL: URL_API,
  timeout: 5000, // si en 5 s no responde, es error
});

// Interceptor de PETICIÓN: corre antes de que salga cada petición de `api`.
// Si hay token guardado, le pone el encabezado Authorization: Bearer <token>.
// Así ningún servicio tiene que acordarse de mandarlo.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// El nombre del aviso que se lanza cuando la API rechaza el token.
export const EVENTO_SESION_TERMINADA = 'sesion-terminada';

// Interceptor de RESPUESTA: corre cuando llega cada respuesta de `api`.
// Si la API responde 401 a una petición que llevaba token, ese token ya no
// sirve (vencido, falso o firmado con otro secreto): se cierra la sesión.
// api.ts no es un componente y no puede usar useSesion(), así que avisa con
// un evento del navegador; el ProveedorSesion lo escucha y pone usuario = null.
api.interceptors.response.use(
  (respuesta) => respuesta, // las exitosas pasan tal cual
  (error) => {
    const esLogin = error.config?.url === '/auth/login'; // ahí 401 = contraseña mala
    if (axios.isAxiosError(error) && error.response?.status === 401 && !esLogin && localStorage.getItem('token')) {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.dispatchEvent(new Event(EVENTO_SESION_TERMINADA));
    }
    return Promise.reject(error); // el error sigue su camino hasta quien hizo la petición
  },
);

// El sobre de la Práctica 9B: toda respuesta exitosa llega como { data, meta }.
export interface Sobre<T> {
  data: T;
}

// Las imágenes las sirve la API: /img/clase-01.jpg → http://localhost:3000/img/clase-01.jpg
export function urlImagen(ruta: string): string {
  return `${URL_API}${ruta}`;
}

// El mensaje que se le enseña a la persona cuando algo falla.
export function mensajeDeError(e: unknown, generico: string): string {
  if (axios.isAxiosError(e)) {
    if (e.response?.status === 401 && e.config?.url !== '/auth/login') {
      return 'Tu sesión terminó. Vuelve a entrar.';
    }
    const mensaje = e.response?.data?.message; // 400 trae un arreglo; 404 y 409, un texto
    if (Array.isArray(mensaje)) return mensaje.join('. ');
    if (typeof mensaje === 'string') return mensaje;
  }
  return generico;
}
