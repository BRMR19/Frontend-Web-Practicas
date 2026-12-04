import { TitleCasePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import type { Clase } from '../../modelos/clase';
import { API_URL } from '../../config';

// <app-tarjeta-clase> — una clase del catálogo. Recibe sus datos por input()
// y avisa hacia arriba por output(): no sabe qué hace el padre con el clic.
@Component({
  imports: [TitleCasePipe],
  selector: 'app-tarjeta-clase',
  styleUrl: './tarjeta-clase.css',
  templateUrl: './tarjeta-clase.html',
})
export class TarjetaClase {
  // input.required(): el padre TIENE que pasarla. Es una señal: se lee con clase().
  readonly clase = input.required<Clase>();

  // input() con valor por defecto: si el padre no la pasa, la tarjeta no está activa.
  readonly activa = input(false);

  // output(): el "onAgregar" de React. El padre escucha con (seleccionar)="...".
  readonly seleccionar = output<Clase>();

  // Práctica 21: las imágenes las sirve la API (http://localhost:3000/img/...).
  protected readonly apiUrl = API_URL;
}
