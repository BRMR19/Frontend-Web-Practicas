import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// Los proveedores de toda la app: lo que en React envolvía a <App> en main.tsx.
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes), // el router: el BrowserRouter de React
    provideHttpClient(withFetch()), // HttpClient (y httpResource), usando fetch por dentro
  ],
};
