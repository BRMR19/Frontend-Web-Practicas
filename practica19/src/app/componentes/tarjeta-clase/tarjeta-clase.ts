import { TitleCasePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import type { Clase } from '../../modelos/clase';

// <app-tarjeta-clase> — una clase del catálogo. Es la "TarjetaProducto" de React:
// recibe sus datos desde el padre y sólo los pinta.
@Component({
  imports: [TitleCasePipe],
  selector: 'app-tarjeta-clase',
  styleUrl: './tarjeta-clase.css',
  templateUrl: './tarjeta-clase.html',
})
export class TarjetaClase {
  // input.required(): el padre TIENE que pasarla ([clase]="..."); si no, error al compilar.
  // Es una señal: en el template se lee llamándola, clase().
  readonly clase = input.required<Clase>();
}
