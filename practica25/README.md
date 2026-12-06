# Práctica 25 – El gimnasio de bolsillo: React Native y el APK

## Ejercicio 1: el catálogo

**¿En qué se diferencia una app de React Native de una página web dentro de una app?**

Una «página web dentro de una app», como una híbrida con Cordova o Capacitor, es un
**WebView**: un navegador escondido que pinta **HTML y CSS**. Todo lo que se ve es
una página web, con su DOM, su scroll y sus botones de web, aunque esté empaquetada
como app.

React Native **no tiene HTML ni navegador**. El código de React (componentes, props,
estado, hooks) corre en un motor de JavaScript dentro del teléfono (**Hermes**), y
cada `<View>`, `<Text>`, `<Image>` o `<Pressable>` se convierte en una **vista nativa
de Android**: la misma que usaría una app hecha en Kotlin. Por eso:

- las etiquetas cambian: no hay `<div>` ni `<p>`, sino `<View>` y `<Text>`; `onClick`
  es `onPress`; no hay CSS con cascada, sino `StyleSheet` con objetos, y `flex` es
  columna por omisión;
- el scroll, las listas (`FlatList`), el indicador de carga (`ActivityIndicator`) y
  el «jalar para recargar» son los **controles nativos** del sistema, con su
  rendimiento y su forma de moverse;
- el hardware (GPS con `expo-location`, vibración con `expo-haptics`) se usa con
  **módulos nativos** y permisos del sistema, no con las APIs limitadas de un
  navegador.

Se programa con React, pero el resultado es una **app nativa**, no una web metida en
una caja.

**¿Qué archivos de React se reusaron sin cambios y por qué se pudo?**

Se reusaron **sin cambiar una letra** respecto a la app de React del gimnasio (Prácticas
15–18):

- `src/tipos.ts`: las interfaces `Clase`, `Horario`, etc.;
- `src/servicios/gimnasio.ts`: las funciones que llaman a la API, como
  `obtenerClases()`;
- `src/hooks/useClases.ts`: el hook con `useState` + `useEffect` + limpieza, que da
  `clases`, `cargando`, `error` y `reintentar`.

Se pudo porque **ninguno dibuja pantalla**. Son TypeScript y React puros: tipos,
peticiones HTTP con axios y lógica de estado con hooks. No usan `<div>`, CSS ni nada
del DOM, y los hooks de React funcionan igual en el navegador y en React Native. Lo
único que cambia entre las dos plataformas es la capa visual (`App.tsx` y
`TarjetaClase.tsx`) y la URL de la API en `api.ts`, que en Expo se lee de
`EXPO_PUBLIC_API_URL`. Es la ventaja de separar la lógica de la vista: la lógica se
reusa entre web y móvil.

**¿Por qué en el celular no sirve `http://localhost:3000`?**

Porque `localhost` significa «**este mismo aparato**». En la computadora,
`localhost:3000` es el backend que corre ahí. Pero la app corre **en el celular**, y
para el celular `localhost` es el celular: busca un servidor en su puerto 3000, donde
no hay nada.

Por eso en `.env` va la **IP de la computadora en la red Wi‑Fi**
(`EXPO_PUBLIC_API_URL=http://192.168.1.61:3000`), y el celular tiene que estar en la
misma red. Además, el backend tiene que escuchar en `0.0.0.0` (todas las interfaces),
no sólo en `localhost`, y el firewall de Windows tiene que dejar pasar el puerto. Esa
IP queda **dentro del APK** al compilar: si se cambia de red, hay que cambiar `.env` y
volver a compilar.

## Ejercicio 2: el GPS y el APK

**¿Qué agregó `expo prebuild` al `AndroidManifest.xml` y de dónde lo sacó?**

`npx expo prebuild --platform android` generó la carpeta `android/`, un proyecto de
Android Studio de verdad, a partir de `app.json` y de los módulos instalados. En
`android/app/src/main/AndroidManifest.xml` agregó:

| Lo que agregó | De dónde salió |
|---|---|
| `ACCESS_FINE_LOCATION` y `ACCESS_COARSE_LOCATION` | Del **plugin `expo-location`** declarado en `app.json`. Su texto `locationWhenInUsePermission` es el mensaje del permiso. |
| `VIBRATE` | De **`expo-haptics`**, que necesita el motor de vibración para la tarjeta. |
| `INTERNET` | De la plantilla base de React Native/Expo: la app pide la API por la red. |
| `android:usesCleartextTraffic="true"` en `<application>` | Del plugin **`expo-build-properties`** de `app.json`. Deja usar una API `http://` sin la «s», que Android bloquea por omisión. |
| `READ/WRITE_EXTERNAL_STORAGE` (hasta SDK 32) y `SYSTEM_ALERT_WINDOW` | De la plantilla y los módulos de Expo (caché de archivos y la ventana de depuración). |

También creó `android/app/src/main/java/mx/itson/titanes/MainActivity.kt`, la pantalla
de Android que arranca React Native. La ruta sale del `package` de `app.json`
(`mx.itson.titanes`), y el nombre de la app (`Gimnasio Titanes`) sale de `name`.
Además dejó `android/gradlew.bat`, Gradle, con el que se compiló el APK release
mediante `gradlew.bat assembleRelease`.

Lo importante: **nadie escribió los permisos a mano**. Se declaran en `app.json` y en
los módulos, y `prebuild` los traduce al formato nativo de Android. Por eso `android/`
no se sube al repositorio: se puede regenerar en cualquier momento.

**¿Qué hace la app si se niega el permiso de ubicación y por qué es importante?**

`requestForegroundPermissionsAsync()` regresa un `status` distinto de `'granted'`, y
el hook `useDistancia` pasa al estado `{ tipo: 'sin-permiso' }` **sin intentar leer el
GPS**. En el encabezado aparece «**Sin permiso de ubicación**», y **el catálogo sigue
funcionando** normal: la lista, abrir tarjetas, vibrar y jalar para recargar. Si el GPS
falla por otra razón (apagado, sin señal), el `.catch` lo convierte en
«GPS no disponible». La app tampoco truena.

Es importante porque **el permiso es del usuario, no de la app**. Puede negarlo al
principio o quitarlo después desde Ajustes, y una app bien hecha tiene que
**degradarse con gracia**: perder sólo la función que depende del permiso, no toda la
app. Si truena o se queda en blanco sin GPS, el usuario la desinstala. Además, Google
Play revisa que las apps no castiguen a quien niega permisos. Por eso el patrón es
siempre **pedir permiso → revisar la respuesta → leer el dato**, con un estado para
cada caso.
