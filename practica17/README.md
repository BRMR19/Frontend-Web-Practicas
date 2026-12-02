# Práctica 17 – El gimnasio: rutas protegidas e inscripciones

## Ejercicio 1: mis inscripciones, sólo con sesión

**¿La ruta protegida hace segura la aplicación? ¿Qué es lo que de verdad protege los datos?**
No. `<RutaProtegida>` es código que corre en el navegador, y el navegador lo controla el
usuario. Solo revisa si hay un `usuario` en el contexto, que sale de `localStorage`.
Cualquiera puede abrir DevTools y escribir un `usuario` inventado, o saltarse el frontend y
llamar a la API con curl o Postman. La ruta protegida sirve para la experiencia: no
enseñar una página que no va a funcionar y mandar a la persona a iniciar sesión.

Lo que de verdad protege los datos es el backend. En cada petición, `JwtAuthGuard` revisa
que el token exista y que su firma coincida con `JWT_SECRET`; si no, responde 401.
`RolesGuard` revisa el rol y responde 403. Además, `GET /inscripciones/mias` toma al
miembro del token, no de la URL. Aunque alguien engañe a la ruta protegida, la API no le
regresa nada: responde 401, el interceptor cierra la sesión y la persona termina en
`/entrar`.


## Ejercicio 2: inscribirse y el 401

**¿Por qué no se manda el miembroId al inscribirse?**
Porque el servidor ya sabe quién es: lo saca del token, del claim `miembroId`, que viene
firmado con `JWT_SECRET`. El cuerpo de la petición lo controla el cliente. Si la API
confiara en un `miembroId` del cuerpo, cualquiera podría cambiarlo y, por ejemplo, Karla
podría inscribir a Omar. El token no se puede modificar sin romper la firma. Por eso el
servicio solo manda `{ horarioId }`. Si alguien mandara un `miembroId` distinto al suyo,
el backend responde 403 `Solo puedes inscribirte a ti mismo`. Además, el frontend ni
siquiera tiene el `miembroId`: el usuario guardado solo trae `correo`, `nombre` y `rol`.

**¿Qué diferencia hay entre un 401 y un 403?**
- **401 Unauthorized**: la API no sabe quién eres. No hay token, o es falso, o ya venció.
  La solución es volver a iniciar sesión. Por eso el interceptor de respuesta borra la
  sesión cuando llega un 401: ese token ya no sirve para nada.
- **403 Forbidden**: la API sí sabe quién eres (el token es válido), pero no tienes
  permiso para esa acción. Por ejemplo, Ana es entrenadora y al pulsar Inscribirme la
  API responde `Tu cuenta no es de un miembro del gimnasio`. Con un 403 no se cierra la
  sesión, porque volver a entrar con la misma cuenta no cambiaría nada; solo se muestra
  el mensaje.
