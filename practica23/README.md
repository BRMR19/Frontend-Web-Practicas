# Práctica 23 – El panel del gimnasio: el buscador con RxJS

## Ejercicio 1: el tubo de búsqueda

**¿Qué diferencia hay entre un signal y un Observable?**

| | Signal | Observable |
|---|---|---|
| Qué es | Un **valor** que cambia con el tiempo | Una **secuencia de eventos** en el tiempo |
| ¿Tiene valor ahora? | Siempre: se lee con `clases()` en cualquier momento | No necesariamente: hay que suscribirse y esperar a que emita |
| Cómo se consume | Se **lee**; el template y los `computed` se enteran solos | Se **suscribe** (`subscribe()`), y hay que desuscribirse para no dejar fugas |
| ¿Trabaja si nadie lo usa? | Guarda su valor, aunque nadie lo lea | Los fríos (como `http.get`) no hacen nada hasta el `subscribe()` |
| Tiempo y cancelación | No sabe de tiempo: sólo tiene el valor actual | Tiene operadores de tiempo y cancelación: `debounceTime`, `switchMap`, `takeUntil` |
| Para qué sirve | **Estado** que pinta la pantalla | **Flujos**: teclas, peticiones HTTP, eventos |

Por eso el buscador usa los dos. El texto que llega tecla por tecla y las peticiones
que hay que esperar, cancelar o atrapar son un flujo, así que van con **RxJS**:
`BehaviorSubject → switchMap → catchError → startWith`. El resultado se convierte con
`toSignal` en un **signal**, que es lo que leen el template y los `computed`
(`visibles`, `minutosTotales`). Así los componentes siguen leyendo `cargando()`,
`error()` y `visibles()` igual que antes, sin saber que por dentro hay un Observable.

## Ejercicio 2: la caja de búsqueda

**¿Qué problema evita switchMap y qué pasaría con mergeMap?**

`switchMap` evita las **respuestas fuera de orden**. Cada texto nuevo cancela la
petición anterior que seguía en vuelo, porque se desuscribe de ella y `HttpClient`
aborta la petición. En la pestaña Red aparece como *(canceled)*. Siempre se pinta la
respuesta del **último** texto.

Con `mergeMap` no se cancela nada: todas las peticiones siguen vivas y cada respuesta
se pinta cuando llega. Si se escribe `y`, se espera y luego se escribe `yoga`, salen
dos peticiones. Con `RETARDO_MS` o una red lenta, la de `y` puede llegar **después**
que la de `yoga`. Entonces la pantalla muestra los resultados de `y` aunque la caja
diga `yoga`, y además se desperdician peticiones y trabajo del servidor.
(`concatMap` las haría en fila, lento; `exhaustMap` ignoraría las nuevas mientras haya
una en vuelo.)

`debounceTime(300)` y `distinctUntilChanged()` ayudan antes de llegar ahí. Si se
escribe «yoga» de corrido sale **una sola** petición, no cuatro, y si el texto no
cambió no se vuelve a buscar.

**¿Qué pasa si se quita catchError y la API se apaga?**

El error de `HttpClient` sube por el `switchMap` hasta el tubo principal, y en RxJS
**un error termina el Observable para siempre**: el `BehaviorSubject` ya no tiene a
quién mandarle los textos. Como `toSignal` no tiene a nadie que maneje el error, lo
**relanza** al leer el signal: la página truena con el error en la consola, sin el
aviso «No se pudo contactar la API», y aunque se vuelva a prender la API, ni el
buscador ni «Reintentar» vuelven a funcionar hasta recargar la página.

Con `catchError` **dentro** del `switchMap`, el error se convierte en un valor normal
(`{ error: '…', clases: [] }`). Sólo muere esa petición, el tubo sigue vivo, la
pantalla muestra el aviso, y la siguiente búsqueda o «Reintentar» vuelve a preguntar.

