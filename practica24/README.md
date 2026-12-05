# Práctica 24 – El gimnasio instalable: PWA

## Ejercicio 1: instalable y sin red

**¿Cuáles son los tres requisitos de una PWA y qué hace cada uno?**

| Requisito | Qué hace |
|---|---|
| **Manifiesto** (`manifest.webmanifest`) | Un JSON que describe la app para instalarla: nombre (`Gimnasio Titanes`) y nombre corto (`Titanes`), íconos de 192 y 512 (y el *maskable*), colores (`theme_color`, `background_color`), `start_url` y `display: 'standalone'`, para que abra en su propia ventana sin la barra del navegador. Sin él, el navegador no sabe cómo instalarla. |
| **Service worker** (`sw.js`) | Un script que el navegador instala **aparte** de la página y que se pone **en medio de cada petición**. Al instalarse guarda los archivos de la app (*precache*), y después contesta cada petición desde la red o desde su caché, según la estrategia. Es lo que hace que la app abra sin internet. |
| **HTTPS** | Conexión segura. El service worker puede interceptar y responder **todas** las peticiones de la app, así que el navegador sólo lo permite en un origen seguro: HTTPS, o `localhost` mientras se desarrolla, que es donde corre `npm run preview`. En el celular hace falta la app desplegada con HTTPS (Netlify); por `http://192.168…` no se instala. |

**¿Qué archivos generó vite-plugin-pwa en `dist/` y para qué sirve cada uno?**

| Archivo | Para qué sirve |
|---|---|
| `manifest.webmanifest` | El bloque `manifest` de `vite.config.ts` convertido en JSON. Es lo que lee DevTools → Application → Manifest y lo que usa el diálogo de «Instalar». |
| `sw.js` | El service worker que escribió **Workbox** a partir del bloque `workbox`. Trae la lista del **precache** (20 archivos, con su hash para saber cuándo cambian) y las reglas de `runtimeCaching` para la API. |
| `workbox-57884417.js` | La librería Workbox que usa `sw.js`: las estrategias `NetworkFirst` y `CacheFirst`, el manejo de cachés y el `navigateFallback`. |
| `registerSW.js` | El paso **register**: al cargar la página llama a `navigator.serviceWorker.register('/sw.js', { scope: '/' })`. |
| `index.html` | El mismo, pero el plugin le agregó `<link rel="manifest" href="/manifest.webmanifest">` y `<script src="/registerSW.js">`. |

**¿Por qué las clases usan NetworkFirst y las imágenes CacheFirst?**

Depende de **qué tanto cambia** cada cosa y de qué tan grave es mostrar algo viejo.

- **Las clases cambian**: los lugares disponibles bajan con cada inscripción y el
  administrador puede editar o borrar clases desde el panel. Mostrar datos viejos
  sería un error, por ejemplo decir que hay lugar cuando ya está lleno. Por eso
  `NetworkFirst`: **primero la red**, para tener siempre lo más nuevo. La caché sólo
  se usa si no hay red, o si la red tarda más de 4 s (`networkTimeoutSeconds`). Así
  la app sigue abriendo sin conexión, con lo último que se vio.
- **Las imágenes casi nunca cambian**: `/img/clase-01.jpg` es siempre la misma foto.
  Pedirla a la red cada vez gasta datos y tiempo. Por eso `CacheFirst`: **primero lo
  guardado**, y sólo se va a la red la primera vez. Carga instantánea y ahorro de
  datos, que en el celular importa.

**¿Qué diferencia hay entre una PWA y una aplicación híbrida?**

| | PWA | Aplicación híbrida (Ionic + Capacitor, Cordova) |
|---|---|---|
| Qué es | **Una página web** con manifiesto y service worker | Una **app nativa** (APK / IPA) que por dentro muestra la web en un *WebView* |
| Cómo se instala | Desde el navegador, sin tienda: «Instalar app» o «Agregar a pantalla de inicio» | Desde la **Play Store / App Store**, con su revisión y su cuenta de desarrollador |
| Actualizaciones | Al instante: se sube la versión nueva y el service worker la baja (`autoUpdate`) | Hay que compilar, subir y esperar a que la tienda apruebe y el usuario actualice |
| Acceso al teléfono | Sólo lo que dejan las APIs web del navegador: compartir, vibrar, cámara, ubicación… y con diferencias (en iPhone no hay `vibrate`) | Casi todo, con **plugins nativos**: contactos, Bluetooth, NFC, archivos, notificaciones completas |
| Código | Un solo código web, para PC, Android y iPhone | Web por dentro, pero empaquetado por plataforma |

En corto, la PWA **sigue siendo una web** que el navegador deja instalar, y la híbrida
es una **app nativa** que contiene una web.

## Ejercicio 2: sin red y funciones del teléfono

**¿Por qué en `npm run dev` no hay service worker?**

Porque **estorbaría mientras se programa**. El servidor de desarrollo de Vite sirve
cada archivo **sin compilar**, al momento, y los recarga con HMR en cuanto se guarda un
cambio. Si un service worker estuviera en medio, contestaría desde **su caché** con la
versión vieja: se editaría el código y no se vería el cambio hasta limpiar la caché o
desregistrarlo.

Además, el service worker que genera el plugin **no existe hasta el build**. Workbox
arma la lista del precache con los archivos finales de `dist/` (con su hash), y en
`dev` esos archivos no existen. Por eso la PWA se prueba con
`npm run build && npm run preview` (puerto 4173), que sirve exactamente lo que se
desplegaría. Si hiciera falta probarlo en dev, el plugin tiene la opción
`devOptions: { enabled: true }`, pero viene apagada a propósito.
