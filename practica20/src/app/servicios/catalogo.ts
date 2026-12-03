import { Service, computed, signal } from '@angular/core';
import { CLASES_LOCALES } from '../datos/clases-locales';
import type { Categoria, Clase } from '../modelos/clase';

// El estado del tablero, fuera de los componentes. @Service() lo registra en el
// inyector raíz: toda la app comparte UNA sola instancia, y cada componente la
// pide con inject(Catalogo). Es el "store" de Angular, hecho con signals.
@Service()
export class Catalogo {
  // signal: un valor que se puede leer y cambiar. Privada: solo el servicio la cambia.
  private readonly clases = signal<Clase[]>(CLASES_LOCALES);

  readonly categoria = signal<Categoria | 'todas'>('todas');
  readonly seleccionada = signal<Clase | null>(null);

  // computed: un valor DERIVADO. Se recalcula solo cuando cambian las señales que
  // lee (clases o categoria) y se guarda en memoria mientras no cambien.
  readonly visibles = computed(() => {
    const cat = this.categoria();
    const todas = this.clases();
    return cat === 'todas' ? todas : todas.filter((c) => c.categoria === cat);
  });

  readonly minutosTotales = computed(() =>
    this.visibles().reduce((suma, c) => suma + c.duracionMin, 0),
  );

  readonly clasesLargas = computed(() => this.visibles().filter((c) => c.duracionMin >= 60).length);

  filtrar(categoria: Categoria | 'todas'): void {
    this.categoria.set(categoria);
    this.soltarSiNoSeVe();
  }

  // Clic en una tarjeta: la elige; clic otra vez en la misma: la suelta.
  seleccionar(clase: Clase): void {
    this.seleccionada.update((actual) => (actual?.id === clase.id ? null : clase));
  }

  vaciar(): void {
    this.clases.set([]);
    this.soltarSiNoSeVe();
  }

  restaurar(): void {
    this.clases.set(CLASES_LOCALES);
  }

  // Si la clase elegida ya no está entre las visibles (otro filtro, o catálogo
  // vacío), el panel lateral no debe seguir mostrándola.
  private soltarSiNoSeVe(): void {
    const elegida = this.seleccionada();
    if (elegida && !this.visibles().some((c) => c.id === elegida.id)) {
      this.seleccionada.set(null);
    }
  }
}
