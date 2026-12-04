import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// App ya sólo es el hueco del router. La barra se mudó al Panel, que es una
// ruta más: así el login se pinta sin barra y el panel con ella.
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class App {}
