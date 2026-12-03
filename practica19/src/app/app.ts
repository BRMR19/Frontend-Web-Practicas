import { Component, computed, signal } from '@angular/core';
import { CLASES_LOCALES } from './datos/clases-locales';
import type { Clase } from './modelos/clase';
import { TarjetaClase } from './componentes/tarjeta-clase/tarjeta-clase';

// El componente raíz: el tablero del panel. Por ahora con datos locales
// (Práctica 19); en la Práctica 21 vendrán de la API.
@Component({
  // Standalone: cada componente declara lo que usa su template. Sin esto,
  // <app-tarjeta-clase> sería una etiqueta desconocida (error NG8001).
  imports: [TarjetaClase],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  // Una señal: cuando cambia, Angular vuelve a pintar lo que la lee.
  protected readonly clases = signal<Clase[]>(CLASES_LOCALES);

  // computed: se recalcula sola cuando cambia la señal de la que depende.
  protected readonly minutosTotales = computed(() =>
    this.clases().reduce((suma, c) => suma + c.duracionMin, 0),
  );
  protected readonly clasesLargas = computed(
    () => this.clases().filter((c) => c.duracionMin >= 60).length,
  );

  protected vaciar(): void {
    this.clases.set([]);
  }

  protected restaurar(): void {
    this.clases.set(CLASES_LOCALES);
  }
}
