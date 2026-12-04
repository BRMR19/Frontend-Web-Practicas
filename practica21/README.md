# Práctica 21 – El panel del gimnasio: rutas, la API y el formulario

## Ejercicio 1: el router y las páginas

**¿Qué pieza de React Router corresponde a `router-outlet`, a `routerLink` y a `routerLinkActive`?**

| Angular | React Router | Qué hace |
|---|---|---|
| `<router-outlet />` | `<Outlet />` | El hueco donde se pinta la página de la ruta actual. La barra queda fija alrededor, como el `Layout` de la tienda. |
| `routerLink="/horarios"` | `<Link to="/horarios">` | Cambia la URL y la página sin recargar el documento. |
| `routerLinkActive="barra__enlace--activo"` | `<NavLink>` (`className` con `isActive`) | Le pone una clase al enlace cuando su ruta es la actual. Así se marca «Horarios» en la barra. |

`provideRouter(routes)` en `app.config.ts` hace el papel de `<BrowserRouter>`, y el
arreglo de `app.routes.ts`, el de `<Routes>` con sus `<Route>`.

**¿Por qué la ruta comodín (`**`) va al final y la ruta vacía necesita `pathMatch: 'full'`?**

El router de Angular revisa las rutas **en orden** y se queda con la primera que
coincide. `**` coincide con cualquier URL. Si estuviera arriba, se quedaría con
`/horarios`, `/miembros` y todas las demás, y nunca se llegaría a sus páginas. Al
final solo atrapa lo que ninguna otra ruta reconoció.

Por defecto, una ruta coincide por **prefijo** (`pathMatch: 'prefix'`): basta con que la
URL *empiece* con su `path`. La cadena vacía `''` es prefijo de **todas** las URLs, así
que sin `'full'` la redirección se aplicaría también a `/horarios` y a cualquier otra
dirección. Con `pathMatch: 'full'` solo redirige cuando la URL completa está vacía, es
decir, en `/`.

## Ejercicio 2: el formulario de nueva clase

**¿Dónde vive el valor de un campo en un formulario reactivo y en qué se diferencia del `useState` de React?**

Vive en el **modelo del formulario**, dentro de la clase del componente: `form` es un
`FormGroup` y cada campo es un `FormControl` (`form.controls.nombre.value`). El HTML no
guarda nada: `formControlName="nombre"` solo conecta el `<input>` con su control, y la
directiva lo mantiene sincronizado en los dos sentidos.

Con `useState`, cada campo era un estado suelto, y había que cablear a mano
`value={correo}` y `onChange={(e) => setCorreo(e.target.value)}`. Cada tecla volvía a
pintar todo el componente, y la validación y los errores eran más estados que había que
manejar aparte. En Angular, el `FormControl` ya trae juntos el valor, sus validadores,
sus errores y su estado: `touched`, `dirty`, `valid`. Con eso se decide cuándo mostrar
cada mensaje sin escribir estado propio. Y el valor completo del formulario se obtiene
de una sola vez con `form.getRawValue()`.

**¿Qué regresa un validador propio cuando el valor es válido y cuando no, y cómo se relaciona con `hasError`?**

Un validador es una función que recibe el control y regresa:

- `null` cuando el valor es **válido**: no hay error;
- un **objeto** cuando no lo es. `multiploDe(5)` regresa `{ multiploDe: { n: 5, valor: 47 } }`.

Angular junta lo que regresan todos los validadores del campo en `control.errors`. El
control es válido solo si ninguno regresó error. `hasError('multiploDe')` pregunta si en
ese objeto existe la llave `multiploDe`. Por eso el nombre que se le da a la llave en el
validador es el mismo que se escribe en el template. Con 47 minutos aparece «La duración
va en bloques de 5 minutos», y con 45 desaparece.

## Ejercicio 3: el catálogo desde la API

**¿Qué cambió en el servicio del catálogo y por qué ningún componente se enteró?**

Cambió de dónde salen las clases. Antes eran `signal(CLASES_LOCALES)`; ahora hay un
`httpResource` contra `GET /clases`, y `clases` es un `computed` que saca la lista del
sobre (`recurso.value()?.data ?? []`). Se agregaron `cargando`, `error` y `recargar()`,
y se borró la carpeta `datos/`.

Los componentes no se enteraron porque nunca tocaron las clases directamente: `clases`
es **privada**. Lo que usan es la cara pública del servicio, que sigue igual: `visibles()`,
`minutosTotales()`, `categoria`, `seleccionada`, `filtrar()` y `seleccionar()`, con los
mismos nombres y los mismos tipos de señal. Como `visibles` es un `computed` que lee
`clases`, cuando llega la respuesta de la API se recalcula solo y repinta a quien lo
lee. El filtro no cambió en nada. Lo único nuevo en la página son los estados de
cargando y error, que antes no existían porque los datos estaban siempre listos.

**¿Por qué no hizo falta iniciar sesión para leer el catálogo?**

Porque en `gimnasio-backend`, `GET /clases` está marcado con `@Publico()`. El
`JwtAuthGuard` global protege todas las rutas, pero se salta las que llevan ese
decorador. Es la misma regla de la tienda en React: el catálogo lo puede ver cualquiera.
Lo que sí necesita token, y además rol de admin, es crear, editar y borrar clases (la
Unidad IV), así que el formulario todavía no manda nada. Lo que sí hizo falta fue
actualizar el backend: el anterior solo aceptaba CORS desde el puerto 5173, y el panel
corre en el 4200.
