# Práctica 22 – El panel del gimnasio: crear y editar clases

## Ejercicio 1: guardar con POST

**Si el formulario ya valida, ¿por qué también valida el servidor?**

Porque la validación del formulario corre en el navegador, y el navegador es del
usuario, no nuestro. Cualquiera puede quitar un `Validators` desde DevTools o mandar
el POST con curl o Postman sin pasar por el formulario. La validación de Angular es
**comodidad**: avisa al momento y ahorra un viaje a la API. La del servidor (el DTO
con `class-validator` y el `ValidationPipe` de Nest) es la **regla de verdad**, porque
es la última puerta antes de la base de datos, y además la comparten todos los
clientes: el panel, la tienda de React o un script.

Se ve al quitar los Validators de nombre y duración: el formulario deja pasar
nombre vacío y 5 minutos, y la API responde **400** con un mensaje por cada regla rota
(«El nombre es obligatorio», «La duración mínima es de 10 minutos»). El formulario
los pinta como lista.

**¿Por qué httpResource para leer y HttpClient para crear, editar y eliminar?**

`httpResource` es **declarativo**: se le dice *qué* URL leer, y él hace la petición
solo, la vuelve a hacer cuando cambia una signal de la que depende (como el `id` del
detalle) y expone el resultado como signals (`value`, `isLoading`, `error`). Eso
sirve para leer, porque leer se puede repetir sin problema.

Crear, editar y eliminar son **acciones**: tienen efectos en el servidor, deben pasar
exactamente una vez y en el momento que decide el usuario (al dar clic en Guardar),
no cuando cambia una signal. Por eso van con `HttpClient`, que hace la petición solo
cuando se le pide, y deja manejar en ese momento la respuesta y el error: navegar,
recargar el catálogo y mostrar los mensajes del 400.

**¿Qué pasa si se olvida el `subscribe()`?**

No pasa nada, y eso es lo peligroso. `http.post(...)` no manda la petición: regresa un
**Observable frío**, una receta de la petición. Hasta que alguien hace
`subscribe()`, no sale nada a la red. No hay error ni aviso: el botón no hace nada y
la pestaña Red queda vacía. (Si se hiciera `subscribe()` dos veces, saldrían dos
POST y se crearían dos clases.)

## Ejercicio 2: el login, los interceptores y el guardia

**¿A qué pieza de React corresponden las rutas hijas (`children`), el interceptor y el guardia?**

| Angular | React (Prácticas 15–17) |
|---|---|
| Ruta `''` con `component: Panel` y `children` | La ruta de layout `<Route element={<Layout />}>` con rutas anidadas; el `<router-outlet />` del Panel es el `<Outlet />` |
| Interceptores `conToken` y `alFallar` | Los interceptores de la instancia de Axios: `api.interceptors.request.use` (mete el `Authorization: Bearer`) y `api.interceptors.response.use` (un 401 cierra la sesión) |
| Guardia `soloAdmin` (`canActivate`) | `<RutaProtegida>`: si no hay sesión, `<Navigate to="/login" />`; aquí, `createUrlTree(['/login'])` |

**¿Cuándo se ejecuta el guardia y por qué `salir()` tiene que navegar al login?**

El guardia `canActivate` se ejecuta **sólo al navegar hacia la ruta**, antes de
entrar. Como está en la ruta padre del Panel, se revisa al entrar a cualquiera de sus
hijas desde fuera, por ejemplo al abrir la app, al recargar o al escribir una URL.
No vigila la sesión mientras uno ya está dentro.

Por eso `salir()` tiene que navegar. Borrar la sesión cambia las signals (el nombre
de la barra desaparece), pero nadie vuelve a preguntarle al guardia: la página se
queda donde estaba, con el panel visible y sin token. Al hacer
`router.navigate(['/login'])` se sale del panel. Si se intenta volver, el guardia
corre y ya no deja pasar.

Además, el guardia **no es seguridad**: se puede saltar desde el navegador. Lo que
protege de verdad es el `@Roles(Rol.admin)` del backend. Por eso una cuenta de
miembro, aunque tenga token, recibe «Esta cuenta no es de administrador» en el login,
y la API le respondería 403.

## Ejercicio 3: editar, eliminar y la guarda de salida

**¿Cómo decide un mismo formulario, con dos rutas, si manda POST o PATCH?**

Por el `id`. Las dos rutas, `clases/nueva` y `clases/:id/editar`, cargan el mismo
componente con `loadComponent`. Con `withComponentInputBinding()`, el `:id` de la URL
llega como `input()`. En `/clases/nueva` no hay `:id`, así que `id()` es `undefined`.
En `guardar()`:

```ts
const peticion = id ? this.api.actualizar(Number(id), datos) : this.api.crear(datos);
```

Con `id` es PATCH a `/clases/:id`, y sin `id` es POST a `/clases`. El mismo `id`
decide también el título, si se llena el formulario con `patchValue` en `ngOnInit` y
si aparece el botón Eliminar.

**¿Por qué el estado del formulario no se puede observar con un `computed()`?**

Porque `computed()` sólo se recalcula cuando cambia una **signal** que leyó, y los
formularios reactivos no están hechos de signals. `form.dirty`, `form.valid` y
`form.value` son propiedades normales de `FormGroup`. Sus cambios se avisan con
Observables (`valueChanges`, `statusChanges`). Un
`computed(() => this.form.dirty)` se calcularía una vez y se quedaría con ese valor
para siempre, porque no hay ninguna signal que le avise que el usuario escribió.

Por eso la guarda pregunta `puedeSalir()` como método normal, en el momento de salir,
que es justo cuando hace falta el valor. Para tenerlo como signal habría que
convertirlo con `toSignal(form.valueChanges)` o usar los Signal Forms.

**¿Qué diferencia hay entre `canActivate` y `canDeactivate`, y qué casos no cubre la guarda de salida?**

- `canActivate` corre **al entrar** a una ruta: decide si se puede llegar a ella
  (¿hay sesión de admin?). Recibe la ruta destino y puede redirigir con un `UrlTree`.
- `canDeactivate` corre **al salir** de una ruta: decide si se puede dejar la página
  actual. Recibe la **instancia del componente**, por eso puede preguntarle
  `formulario.puedeSalir()`. Si regresa `false`, la navegación se cancela y uno se
  queda en el formulario.

La guarda de salida sólo ve las **navegaciones del router de Angular**: un
`routerLink`, `router.navigate` o los botones Atrás y Adelante dentro de la app. No
cubre:

- **recargar** la página (F5);
- **cerrar** la pestaña o el navegador;
- **escribir otra URL** en la barra o ir a otro sitio.

Las tres descargan la app completa sin pasar por el router; para esas haría falta el
evento `beforeunload` del navegador. Y al revés: después de guardar o eliminar, el
formulario sigue `dirty` y la guarda también frenaría ese `navigate`. Por eso existe
la bandera `terminado`, que le avisa que ya no hay nada que perder.

**¿Por qué la ruta de crear va antes que la del id?**

Porque el router revisa las rutas en orden y se queda con la primera que coincide.
`clases/:id` coincide con **cualquier** segmento después de `clases/`, incluida la
palabra `nueva`. Si `clases/:id` estuviera primero, `/clases/nueva` abriría el
detalle con `id = "nueva"`, y la API respondería 400 por el `ParseIntPipe`. Con
`clases/nueva` arriba, la ruta fija gana, y `:id` sólo recibe lo demás:
`/clases/3`.
