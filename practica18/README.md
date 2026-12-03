# Práctica 18 – El gimnasio: lazy loading, el build y Zustand

## Ejercicio 1: partir por ruta y medir

**¿Cuánto se ahorró y por qué el ahorro es pequeño en esta aplicación?**
El archivo principal pasó de 328.41 kB a 323.15 kB: **5.26 kB menos (1.6 %)**. Con gzip,
que es lo que realmente viaja por la red, de 106.19 kB a 105.47 kB: **0.72 kB menos**.

Es poco porque las páginas son muy chicas: entre 1.3 y 2.4 kB cada una, unos 8.7 kB
entre todas. Casi todo el archivo principal son las bibliotecas: React, React DOM,
React Router y Axios. Esas las necesita cualquier página, así que no se pueden separar
y se bajan siempre al entrar. Partir por ruta conviene cuando una página es pesada o usa
una biblioteca que las demás no necesitan, por ejemplo un panel de administración con
gráficas o un editor de texto. Aquí, además, cada página partida cuesta una petición
extra la primera vez que se visita.

**¿Por qué falla la API si el preview corre en el puerto 4173?**
Por CORS. `vite preview` usa el puerto 4173 si no se le indica otro, así que la página
corre en el origen `http://localhost:4173`. El backend solo permite
`http://localhost:5173` (`enableCors` en su `main.ts`). La API sí recibe la petición y
responde 200 con los datos, pero sin el encabezado `Access-Control-Allow-Origin` para
ese origen. El navegador no lo encuentra y bloquea la respuesta: la consola muestra
`blocked by CORS policy` y la página dice que no se pudo conectar con el gimnasio. Se
arregla sirviendo el preview en el 5173 (`npm run preview -- --port 5173`) o agregando
ese origen en el backend. Al desplegar, para eso existe la variable `FRONTEND_URL`.

## Ejercicio 2: un store para las inscripciones

**¿Cuándo conviene un contexto y cuándo un store?**
Un **contexto** conviene para datos que muchos componentes leen pero que cambian poco y
que pertenecen a una parte del árbol de React. La sesión es el caso típico: cambia solo
al entrar o al salir. También sirve para el tema o el idioma. Su costo es que, cuando el
valor cambia, se vuelven a pintar todos los componentes que usan el contexto, aunque
solo les importe una parte, y además necesita un Provider que envuelva a la app.

Un **store** (Zustand) conviene para datos que cambian seguido y que leen componentes
alejados entre sí. Las inscripciones las leen el encabezado (el contador), el detalle de
la clase (el «✓ Inscrito») y Mis inscripciones, y cambian cada vez que la persona se
inscribe. Con selectores, cada componente se suscribe solo a lo que usa: el encabezado
lee `estado.lista.length` y solo se repinta si ese número cambia. No necesita Provider y
se puede usar fuera de React con `getState()`, como hace `SesionContext` para llenarlo
al entrar y vaciarlo al salir.

En esta app se usan los dos: la sesión vive en un contexto y las inscripciones en un
store.
