# Práctica 16 – El gimnasio: sesión con contexto y JWT

## Ejercicio 1: el contexto de sesión

**¿Por qué se usa un contexto y no props para la sesión?**
Porque la sesión la necesitan componentes que están en lugares muy distintos del árbol: el
`<Encabezado>` (dentro del `<Layout>`), `<PaginaEntrar>`, `<PaginaRegistro>` y, en la
siguiente práctica, las rutas protegidas. Con props habría que crear la sesión en `App` y
pasarla nivel por nivel, aunque los componentes de en medio no la usen. Por ejemplo,
`<Layout>` tendría que recibirla solo para dársela al `<Encabezado>`, y las páginas que
pinta el `<Outlet />` no reciben props de `<Layout>`. Con el contexto, `<ProveedorSesion>`
envuelve a toda la app una sola vez en `main.tsx`, y cualquier componente la lee con
`useSesion()`. Cuando la sesión cambia (entrar o salir), React vuelve a pintar todos los
componentes que la leen, así que el encabezado cambia de «Entrar» a «Hola, Karla» sin que
nadie se lo avise.

**¿Qué pasa si un componente usa la sesión fuera del proveedor?**
`useContext` no encuentra ningún `<ProveedorSesion>` arriba y regresa el valor por defecto
del contexto, que es `null` (`createContext<ValorSesion | null>(null)`). El hook
`useSesion()` lo revisa y lanza el error
`useSesion() tiene que usarse dentro de <ProveedorSesion>`. La app se cae (pantalla en
blanco) y la consola muestra ese mensaje, que dice exactamente qué falta. Sin esa revisión,
el error sería algo como `Cannot destructure property 'usuario' of null`, que no explica
la causa. Por eso los componentes nunca usan `useContext(SesionContext)` directo, siempre
`useSesion()`.

## Ejercicio 2: entrar y mandar el token

**¿Dónde se guarda el token y qué riesgo tiene ese lugar?**
En `localStorage`, con la llave `token`, y junto a él el usuario (`usuario`). Ahí sobrevive
a recargar la página y a cerrar el navegador. El interceptor de `api.ts` lo lee de ahí
antes de cada petición.

El riesgo es que cualquier JavaScript que corra en la página puede leer `localStorage`. Si
un atacante logra meter un script (XSS), por ejemplo con una dependencia comprometida o
con HTML que se pinte sin escapar, le basta `localStorage.getItem('token')` para robar el
token y mandarlo a su servidor. Con él puede hacerse pasar por el usuario hasta que el
token venza (en este backend, una hora: `exp - iat = 3600`). Además, en una computadora
compartida el token se queda guardado si la persona no pulsa Salir. La alternativa es una
cookie `httpOnly`, que JavaScript no puede leer, aunque obliga a protegerse de CSRF. React
reduce el riesgo de XSS porque escapa todo lo que se pinta con `{}`, pero no lo elimina.
