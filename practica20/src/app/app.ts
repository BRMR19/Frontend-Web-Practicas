import { Component, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { TarjetaClase } from './componentes/tarjeta-clase/tarjeta-clase';
import { FiltroCategoria } from './componentes/filtro-categoria/filtro-categoria';
import { Catalogo } from './servicios/catalogo';

// El tablero. Ya no tiene estado propio: todo lo lee del servicio Catalogo.
@Component({
  imports: [TarjetaClase, FiltroCategoria, TitleCasePipe],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly catalogo = inject(Catalogo);
}
