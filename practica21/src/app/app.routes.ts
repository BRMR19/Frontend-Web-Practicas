import { Routes } from '@angular/router';
import { ListaClases } from './paginas/lista-clases/lista-clases';
import { FormularioClase } from './paginas/formulario-clase/formulario-clase';
import { Horarios } from './paginas/horarios/horarios';
import { Miembros } from './paginas/miembros/miembros';

// El mapa de rutas del panel. El router prueba las rutas EN ORDEN y se queda
// con la primera que coincide.
export const routes: Routes = [
  { path: 'clases', component: ListaClases, title: 'Clases · Admin' },
  { path: 'clases/nueva', component: FormularioClase, title: 'Nueva clase · Admin' },
  { path: 'horarios', component: Horarios, title: 'Horarios · Admin' },
  { path: 'miembros', component: Miembros, title: 'Miembros · Admin' },

  // La ruta vacía ("/") manda al catálogo. pathMatch 'full': solo si la URL
  // completa está vacía (con 'prefix', '' sería prefijo de TODAS las URLs).
  { path: '', redirectTo: 'clases', pathMatch: 'full' },

  // El comodín coincide con cualquier cosa: va al final, o se comería las demás.
  { path: '**', redirectTo: 'clases' },
];
