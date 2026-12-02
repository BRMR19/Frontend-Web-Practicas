# Práctica 15 – El gimnasio: rutas y layout

## Ejercicio 1: el router y el catálogo

**¿Por qué el 404 sí tiene encabezado y pie?**
Porque la ruta `*` es hija de la ruta de layout. React Router pinta primero `<Layout>`, que
trae `<Encabezado>` y `<PiePagina>`, y en su `<Outlet />` mete la ruta hija que coincide con
la URL. Para una dirección que no existe esa hija es `<NoEncontrado>`, así que el 404 queda
dentro del marco como cualquier otra página. `NoEncontrado` no importa ni el encabezado ni
el pie. Si la ruta `*` estuviera fuera de la ruta de layout, el 404 saldría sin encabezado
ni pie.

**¿Qué cambia en la pestaña Red si usas `<a href>` en lugar de `Link`?**
Con `Link`, al hacer clic en una tarjeta no se pide ningún documento nuevo. React Router
cambia la URL con la History API y solo cambia el componente del `<Outlet />`. En Red
aparecen solo las peticiones a la API `GET /clases/1` (tipo xhr): 2 peticiones y 2.1 kB.
Son dos porque `StrictMode` monta el componente dos veces en desarrollo. El encabezado y el
pie no se vuelven a pintar.

Con `<a href>` el navegador hace una navegación completa. Primero pide el documento
`/clases/1` (tipo *document*). Después vuelve a descargar todo: `main.tsx`, los módulos de
React y React Router, `index.css`, `App.tsx`, `Layout.tsx`, cada página y el websocket de
Vite. Al final vuelve a llamar a la API. En total son 33 peticiones y 16.5 kB, y la app
arranca desde cero, así que se pierde cualquier estado que hubiera en memoria. Esto se ve
en las capturas `Red link.png` y `Link con href.png`.

## Ejercicio 2: el detalle de una clase

**¿En qué tipo de dato llega el id de la URL y qué pasa si no lo conviertes?**
Llega como texto. `useParams()` regresa `{ id: "2" }` y su tipo es `string | undefined`,
porque todo lo que viene de la URL es texto. Si no se convierte, TypeScript marca un error
al pasarlo a `traerClase(id: number)`. Si se forzara, en ejecución las comparaciones
fallarían sin avisar: `"2" === 2` es `false`, y `id + 1` daría `"21"` en lugar de `3`. Por
eso se hace `Number(id)` y se revisa con `Number.isInteger`. Con una dirección como
`/clases/abc` el resultado es `NaN`, así que se muestra el 404 en lugar de pedirle a la API
una clase que no existe.

**¿Qué pasa al ir de `/clases/1` a `/clases/2` si el id no está en las dependencias del efecto?**
La página se queda mostrando la clase 1 aunque la URL ya diga `/clases/2`. Las dos
direcciones coinciden con la misma ruta `:id`, así que React Router no desmonta
`<PaginaClase>`: reutiliza el mismo componente y solo cambia lo que regresa `useParams`. El
efecto solo corre de nuevo cuando cambia algo de su arreglo de dependencias. Si `id` no
está ahí, no se vuelve a pedir la clase, y la clase 1 se queda en pantalla hasta recargar
la página. Con `[id, intento]`, al cambiar el id el efecto se repite. La limpieza
(`vigente = false`) descarta la respuesta de la clase anterior si llega tarde.
