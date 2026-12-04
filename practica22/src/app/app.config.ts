import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { alFallar, conToken } from './sesion/interceptores';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // withComponentInputBinding: el :id de la URL llega como input() al componente.
    provideRouter(routes, withComponentInputBinding()),
    // Los interceptores ven pasar TODAS las peticiones, en este orden.
    provideHttpClient(withFetch(), withInterceptors([conToken, alFallar])),
  ],
};
