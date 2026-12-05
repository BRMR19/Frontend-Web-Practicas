import { Routes } from '@angular/router';
import { Login } from './paginas/login/login';
import { Panel } from './paginas/panel/panel';
import { ListaClases } from './paginas/lista-clases/lista-clases';
import { Horarios } from './paginas/horarios/horarios';
import { Miembros } from './paginas/miembros/miembros';
import { soloAdmin } from './sesion/solo-admin';
import { sinCambiosPendientes } from './guardias/sin-cambios-pendientes';

// El formulario se carga con loadComponent: su código va en un archivo aparte
// que sólo se descarga al entrar a crear o editar (el React.lazy de la P18).
const formulario = () =>
  import('./paginas/formulario-clase/formulario-clase').then((m) => m.FormularioClase);

export const routes: Routes = [
  { path: 'login', component: Login, title: 'Entrar · Admin' },
  {
    // El Panel es el marco (barra + router-outlet) y el guardia lo protege a
    // él y a todas sus hijas de una vez.
    path: '',
    component: Panel,
    canActivate: [soloAdmin],
    children: [
      { path: 'clases', component: ListaClases, title: 'Clases · Admin' },
      // «nueva» va ANTES que «:id»: si no, :id se quedaría con la palabra «nueva».
      {
        path: 'clases/nueva',
        loadComponent: formulario,
        title: 'Nueva clase · Admin',
        canDeactivate: [sinCambiosPendientes],
      },
      {
        path: 'clases/:id/editar',
        loadComponent: formulario,
        title: 'Editar clase · Admin',
        canDeactivate: [sinCambiosPendientes],
      },
      {
        path: 'clases/:id',
        loadComponent: () =>
          import('./paginas/detalle-clase/detalle-clase').then((m) => m.DetalleClase),
        title: 'Detalle · Admin',
      },
      { path: 'horarios', component: Horarios, title: 'Horarios · Admin' },
      { path: 'miembros', component: Miembros, title: 'Miembros · Admin' },
      { path: '', redirectTo: 'clases', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: '' },
];
