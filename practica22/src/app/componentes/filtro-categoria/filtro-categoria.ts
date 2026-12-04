import { Component, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { CATEGORIAS } from '../../modelos/clase';
import { Catalogo } from '../../servicios/catalogo';

// <app-filtro-categoria> — los botones de categoría. No recibe nada por input
// ni avisa por output: habla directo con el servicio que comparte con el tablero.
@Component({
  imports: [TitleCasePipe],
  selector: 'app-filtro-categoria',
  styleUrl: './filtro-categoria.css',
  templateUrl: './filtro-categoria.html',
})
export class FiltroCategoria {
  // inject() pide al inyector LA MISMA instancia que usa el tablero.
  protected readonly catalogo = inject(Catalogo);

  protected readonly opciones = ['todas' as const, ...CATEGORIAS];
}
