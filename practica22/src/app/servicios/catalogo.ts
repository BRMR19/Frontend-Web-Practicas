import { httpResource } from '@angular/common/http';
import { Service, computed, signal } from '@angular/core';
import { API_URL } from '../config';
import type { Categoria, Clase, Sobre } from '../modelos/clase';
import { mensajeDeApi } from './errores';

// El estado del catálogo, compartido por toda la app con inject(Catalogo).
// Práctica 21: las clases ya no son datos locales, vienen de GET /clases.
@Service()
export class Catalogo {
  // httpResource hace la petición y expone la respuesta como SEÑALES: value(),
  // isLoading() y error(). La respuesta llega en el sobre { data, meta }. El
  // tipo entre <> es una promesa nuestra: Angular no revisa que el JSON sea así.
  private readonly recurso = httpResource<Sobre<Clase[]>>(() => `${API_URL}/clases`);

  // Las clases, ya sin el sobre. Mientras carga (o si falla), un arreglo vacío.
  // Antes era signal(CLASES_LOCALES); ahora es un computed de la respuesta.
  private readonly clases = computed(() => this.recurso.value()?.data ?? []);

  readonly cargando = computed(() => this.recurso.isLoading());
  readonly error = computed(() => {
    const e = this.recurso.error();
    return e ? mensajeDeApi(e) : null;
  });

  readonly categoria = signal<Categoria | 'todas'>('todas');
  readonly seleccionada = signal<Clase | null>(null);

  // --- lo derivado: igual que en la Práctica 20 ------------------------------
  readonly visibles = computed(() => {
    const cat = this.categoria();
    const todas = this.clases();
    return cat === 'todas' ? todas : todas.filter((c) => c.categoria === cat);
  });

  readonly minutosTotales = computed(() =>
    this.visibles().reduce((suma, c) => suma + c.duracionMin, 0),
  );

  readonly clasesLargas = computed(() => this.visibles().filter((c) => c.duracionMin >= 60).length);

  // --- las acciones: igual que en la Práctica 20 -----------------------------
  filtrar(categoria: Categoria | 'todas'): void {
    this.categoria.set(categoria);
    // Si la clase elegida ya no se ve con el filtro nuevo, se suelta.
    const elegida = this.seleccionada();
    if (elegida && !this.visibles().some((c) => c.id === elegida.id)) {
      this.seleccionada.set(null);
    }
  }

  // Clic en una tarjeta: la elige; clic otra vez en la misma: la suelta.
  seleccionar(clase: Clase): void {
    this.seleccionada.update((actual) => (actual?.id === clase.id ? null : clase));
  }

  // Volver a pedir GET /clases (el botón Reintentar).
  // Después de crear, editar o eliminar: se vuelve a pedir la lista y se
  // suelta la selección, que podría ser una clase vieja o que ya no existe.
  recargar(): void {
    this.seleccionada.set(null);
    this.recurso.reload();
  }
}
