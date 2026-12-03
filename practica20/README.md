# Práctica 20 – El panel del gimnasio: signals, un servicio y el filtro

## Ejercicio 1: el servicio del catálogo

**¿Qué diferencia hay entre un signal y un computed, y cuál se parece a useState y cuál a useMemo?**

Un **signal** es un valor de estado que se puede cambiar: se lee llamándolo
(`categoria()`) y se cambia con `set()` o `update()`. Es la fuente de verdad. En
`Catalogo`, las clases, la categoría elegida y la clase seleccionada son signals. Se
parece a **`useState`**: un valor más la forma de cambiarlo, y cuando cambia, se repinta
lo que lo lee.

Un **computed** es un valor derivado y de solo lectura: no tiene `set()`, se calcula a
partir de otros signals. `visibles` sale de `clases` y `categoria`, y `minutosTotales`
sale de `visibles`. Angular guarda el resultado y solo lo vuelve a calcular cuando cambia
alguna de las señales que leyó. Se parece a **`useMemo`**, con una diferencia: no hay
arreglo de dependencias. El computed descubre solo qué señales leyó, así que no se le
puede olvidar ninguna.

## Ejercicio 2: el filtro y el detalle

**¿Qué pasa si el filtro hace `new Catalogo()` en lugar de `inject(Catalogo)`?**

El filtro tendría su **propio** catálogo, con sus propios signals, distinto al del
tablero. Al pulsar «Cardio», el filtro cambiaría la categoría de su copia y su botón se
marcaría como activo, pero el tablero sigue leyendo la instancia que le dio el
inyector, donde la categoría sigue en «todas». Las tarjetas y el resumen no cambiarían,
y no saldría ningún error: simplemente el filtro no filtraría nada.

`inject(Catalogo)` le pide la instancia al inyector de Angular. Como el servicio está
registrado en la raíz con `@Service()`, toda la app recibe la **misma** instancia, y
por eso el filtro y el tablero comparten el estado. Además, con inyección de
dependencias se puede cambiar esa instancia por otra (por ejemplo, una de prueba) sin
tocar los componentes, y con `new` no.
