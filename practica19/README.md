# Práctica 19 – El panel del gimnasio: el tablero en Angular


## Ejercicio 1: el proyecto y el tablero

**¿Qué archivo de Angular hace el papel de `main.tsx`, de `App.tsx` y de `vite.config.ts`?**

| React + Vite | Angular | Qué hace |
|---|---|---|
| `main.tsx` | `src/main.ts` | Arranca la app: `bootstrapApplication(App, appConfig)` hace lo mismo que `createRoot(...).render(<App />)`. En lugar de `<div id="root">`, `index.html` trae la etiqueta `<app-root>`, que es el `selector` del componente raíz. Los proveedores que en React envolvían a `<App>` (como `BrowserRouter` o `ProveedorSesion`) aquí van en `src/app/app.config.ts`. |
| `App.tsx` | `src/app/app.ts` | El componente raíz. Angular lo reparte en tres archivos: la clase con la lógica (`app.ts`), el template (`app.html`) y los estilos (`app.css`). En React, todo eso iba en el mismo `.tsx`. |
| `vite.config.ts` | `angular.json` | La configuración del build y del servidor de desarrollo: el builder (`@angular/build:application`, que por dentro usa esbuild y Vite), la carpeta `public/`, los estilos globales y la carpeta de salida. Se usa con `ng serve` y `ng build`. |

## Ejercicio 2: la tarjeta de una clase

**¿Por qué `clase()` lleva paréntesis y para qué sirve `track`?**

`input.required<Clase>()` no crea una propiedad normal, crea una **señal** (`InputSignal`).
Una señal es una función que regresa su valor actual, así que se lee llamándola:
`clase()`. Al leerla dentro del template, Angular anota que esa parte depende de la señal.
Cuando el padre pasa una clase distinta, la señal cambia y Angular vuelve a pintar solo
lo que la lee. Lo mismo pasa en el componente raíz con `clases()`, `minutosTotales()` y
`clasesLargas()`, que son `signal` y `computed`. Sin los paréntesis se pintaría la
función, no la clase.

`track` es el equivalente a `key` en React. Le dice a Angular cómo reconocer cada
elemento de la lista entre una pintada y otra (aquí, por `clase.id`). Si la lista cambia,
reutiliza el DOM de las tarjetas que siguen ahí y solo crea o destruye las que entraron o
salieron, en lugar de volver a dibujar todas. En `@for` es obligatorio: si se quita,
Angular no compila y marca el error NG5002. Conviene usar un dato único y estable como
el `id`. `track $index` funcionaría, pero al reordenar la lista Angular confundiría las
tarjetas.

