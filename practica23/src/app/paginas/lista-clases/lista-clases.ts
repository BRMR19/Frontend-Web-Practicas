import { Component, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import { TarjetaClase } from '../../componentes/tarjeta-clase/tarjeta-clase';
import { FiltroCategoria } from '../../componentes/filtro-categoria/filtro-categoria';
import { Catalogo } from '../../servicios/catalogo';
import { API_URL } from '../../config';

// La página /clases: el tablero, ahora con la caja de búsqueda.
@Component({
  imports: [TarjetaClase, FiltroCategoria, TitleCasePipe, RouterLink, ReactiveFormsModule],
  selector: 'app-lista-clases',
  styleUrl: './lista-clases.css',
  templateUrl: './lista-clases.html',
})
export class ListaClases {
  protected readonly catalogo = inject(Catalogo);
  protected readonly apiUrl = API_URL; // las imágenes las sirve la API

  // La caja de búsqueda. Arranca con lo último que se buscó, por si se
  // regresa del formulario.
  protected readonly busqueda = new FormControl(this.catalogo.texto(), { nonNullable: true });

  constructor() {
    // valueChanges es un Observable: emite en CADA tecla.
    this.busqueda.valueChanges
      .pipe(
        debounceTime(300), // espera a que se dejen de teclear 300 ms
        map((t) => t.trim()), // «yoga » y «yoga» son lo mismo
        distinctUntilChanged(), // si el texto no cambió, no se busca otra vez
        // Se desuscribe solo cuando se destruye la página. Necesita el contexto
        // de inyección: va en el constructor (fuera de él da el error NG0203).
        takeUntilDestroyed(),
      )
      .subscribe((texto) => this.catalogo.buscar(texto));
  }
}
