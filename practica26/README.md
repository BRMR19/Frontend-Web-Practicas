# Práctica 26 – Mi credencial del gimnasio: Ionic, Capacitor y el APK

## Ejercicio 1: la credencial

**¿Qué hace Ionic y qué hace Capacitor? ¿Por qué se necesitan los dos?**

| | Ionic | Capacitor |
|---|---|---|
| Qué es | Una **librería de componentes** visuales: `<ion-header>`, `<ion-toolbar>`, `<ion-input>`, `<ion-select>`, `<ion-button>`, `<ion-card>`, `<ion-avatar>`… | La herramienta que **mete la web dentro de una app nativa** (Android/iOS) y le da **plugins** para el hardware |
| Qué resuelve | Que la página de Angular **se vea y se sienta como una app**: barra superior, campos con etiqueta flotante, listas, ripple al tocar, estilo Material (`mode: 'md'`) | Que esa página **sea una app instalable**: genera el proyecto de Android con un WebView que carga la web, y con plugins (`@capacitor/camera`, `@capacitor/preferences`) le da acceso a la cámara y al almacenamiento del teléfono |
| Lo que NO hace | No instala nada ni toca el hardware: es sólo la **vista** (HTML y CSS con componentes web) | No dibuja pantallas: no trae botones ni estilos |

Se necesitan los dos porque cada uno cubre la mitad. Con sólo Ionic tendríamos una
página web con aspecto de app, pero seguiría siendo una página: sin APK y sin cámara
nativa. Con sólo Capacitor tendríamos un APK, pero adentro se vería como una página
web cualquiera. Juntos, con **Angular** para la lógica (signals y el formulario
reactivo de la Unidad IV), dan una **app híbrida**: por fuera se instala como
cualquier app, y por dentro es la web de Angular con cara de app y acceso al
teléfono.

**¿Qué hace `Preferences.set` en el navegador y qué hace en Android?**

Es **la misma llamada** en las dos plataformas, `Preferences.set({ key: 'credencial', value: JSON.stringify(c) })`,
pero cada plataforma tiene su propia implementación del plugin:

- **En el navegador** (`ng serve`) usa la implementación web, que guarda en
  **`localStorage`** con el prefijo del plugin. En DevTools → Application → Local
  Storage → `http://localhost:4200` aparece la clave **`CapacitorStorage.credencial`**
  con el JSON `{"nombre":"…","membresia":"…","foto":"data:image/jpeg;base64,…"}`.
- **En Android** usa la implementación nativa en Java/Kotlin, que guarda en las
  **`SharedPreferences`** de la app: un archivo XML privado dentro del almacenamiento
  interno de la app, `/data/data/mx.itson.credencial/shared_prefs/CapacitorStorage.xml`.
  Otras apps no lo pueden leer, sobrevive a cerrar y reabrir la app, y sólo se borra
  al desinstalarla o al borrar sus datos.

En los dos casos sólo se guarda **texto**. Por eso el objeto `Credencial` se convierte
con `JSON.stringify` al guardar y con `JSON.parse` en `cargar()`. Y en los dos casos el
dato está **en el dispositivo**: no hay servidor.

**¿En qué se diferencia de la app de React Native (Práctica 25)?**

| | Práctica 25 · React Native (Expo) | Práctica 26 · Angular + Ionic + Capacitor |
|---|---|---|
| Tipo de app | **Nativa**: cada `<View>` y `<Text>` se convierte en una vista nativa de Android | **Híbrida**: la app es un **WebView** que muestra una página web |
| Qué corre adentro | Tu JavaScript en el motor **Hermes**; no hay HTML ni CSS | Tu Angular compilado (HTML + CSS + JS), igual que en un navegador |
| Cómo se escribe la vista | Componentes propios de RN (`View`, `Text`, `Image`, `Pressable`, `FlatList`) y `StyleSheet` | HTML de siempre con componentes de Ionic (`ion-…`) y CSS normal |
| Se prueba en | El celular con **Expo Go** | El **navegador** con `ng serve`: la cámara abre la webcam gracias a `pwa-elements` |
| Hardware | Módulos de Expo (`expo-location`, `expo-haptics`) | Plugins de Capacitor (`@capacitor/camera`, `@capacitor/preferences`) |
| El APK | `expo prebuild` + Gradle compila código nativo (C++/CMake). Hubo que compilar **release** para que trajera el JS | Capacitor **copia la web** a `assets/public`, y Gradle sólo empaqueta. El APK **debug** ya trae la web |
| Rendimiento y aspecto | De app nativa: listas y animaciones del sistema | Muy cerca, pero sigue siendo una web en un WebView |

En corto, React Native **traduce** React a vistas nativas, y Capacitor **envuelve** la
web en una app nativa. Capacitor reusa casi todo lo web, el mismo Angular corre en el
navegador y en el teléfono, y React Native da una experiencia más nativa a cambio de
otro modo de escribir la vista.

## Ejercicio 2: el APK

**¿Qué hay en `android/app/src/main/assets/public/` y de dónde salió?**

Está **la web compilada de Angular**: `index.html`, los `main-*.js` y `chunk-*.js`,
`styles-*.css`, `favicon.ico` y `avatar.svg`. Es exactamente lo que generó `ng build`
en `dist/credencial/browser/`, que es el `webDir` de `capacitor.config.ts`.

`npx cap add android`, y después cada `npx cap sync` o `npx cap copy`, **copia** esa
carpeta a `android/app/src/main/assets/public/`. Al abrir la app, el `BridgeActivity`
de Capacitor levanta un WebView y carga ese `index.html` desde los *assets* del APK,
servido como `https://localhost`. Por eso la app **no necesita internet ni un
servidor**: la web viaja **dentro** del APK.

Junto a `public/` quedan `capacitor.config.json` (el `capacitor.config.ts` convertido a
JSON: `appId`, `appName`, `webDir`) y `capacitor.plugins.json` (la lista de plugins
para el puente nativo: Camera y Preferences). El `AndroidManifest.xml` sólo pide
`INTERNET`. La cámara se abre con la app de cámara del sistema y Preferences guarda en
el almacenamiento privado de la app, así que no necesita más permisos.

**¿Por qué hay que correr `npx cap sync` después de cambiar el código?**

Porque el proyecto de Android **no lee** `src/` ni `dist/`: sólo tiene su **copia** en
`assets/public/`. Si se cambia el código y sólo se corre `ng build`, `dist/` se
actualiza, pero la copia de Android sigue siendo la vieja, y el APK que se genere
tendría la versión anterior.

La secuencia es siempre:

1. `ng build` compila Angular a `dist/credencial/browser/`.
2. `npx cap sync` **copia** esa web a `android/app/src/main/assets/public/` y además
   **actualiza los plugins nativos**: si se instaló o quitó un plugin de Capacitor,
   lo registra en el proyecto de Android (`capacitor.plugins.json`, dependencias de
   Gradle). Por eso `sync` y no sólo `copy`.
3. Volver a generar el APK en Android Studio.
