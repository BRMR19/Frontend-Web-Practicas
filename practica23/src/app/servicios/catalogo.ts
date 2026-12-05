import { Service, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, catchError, map, of, startWith, switchMap } from 'rxjs';
import type { Categoria, Clase } from '../modelos/clase';
import { ClasesApi } from './clases-api';
import { mensajeDeApi } from './errores';

/** Lo que produce cada búsqueda: los tres estados de toda petición juntos. */
interface Resultado {
  cargando: boolean;
  error: string | null;
  clases: Clase[];
}

// El estado del catálogo, compartido por toda la app con inject(Catalogo).
// Práctica 23: el httpResource se cambió por un TUBO de RxJS que pregunta a la
// API con ?q= cada vez que cambia el texto de búsqueda.
@Service()
export class Catalogo {
  private readonly api = inject(ClasesApi);

  // El texto de búsqueda como Observable. BehaviorSubject porque arranca con un
  // valor ('' = todas) y lo recuerda: recargar() lo vuelve a mandar.
  private readonly busquedas = new BehaviorSubject<string>('');

  private readonly resultado = toSignal(
    this.busquedas.pipe(
      // Por cada texto, UNA petición. Si llega otro texto antes de que responda,
      // switchMap se desuscribe de la anterior: HttpClient la cancela.
      switchMap((q) =>
        this.api.listar(q).pipe(
          map((clases): Resultado => ({ cargando: false, error: null, clases })),
          // El error se atrapa DENTRO del switchMap: muere esta petición, no el
          // tubo. La siguiente búsqueda funciona aunque esta haya fallado.
          catchError((e) => of<Resultado>({ cargando: false, error: mensajeDeApi(e), clases: [] })),
          // Antes de que responda, «cargando».
          startWith<Resultado>({ cargando: true, error: null, clases: [] }),
        ),
      ),
    ),
    // toSignal convierte el Observable en signal; una signal siempre tiene valor.
    { initialValue: { cargando: true, error: null, clases: [] } as Resultado },
  );

  // La misma cara pública de antes: los componentes no se enteran del cambio.
  private readonly clases = computed(() => this.resultado().clases);
  readonly cargando = computed(() => this.resultado().cargando);
  readonly error = computed(() => this.resultado().error);

  readonly categoria = signal<Categoria | 'todas'>('todas');
  readonly seleccionada = signal<Clase | null>(null);

  /** El último texto buscado (para el mensaje «no hay coincidencias»). */
  private readonly _texto = signal('');
  readonly texto = this._texto.asReadonly();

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

  // --- las acciones ----------------------------------------------------------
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

  /** Mete un texto nuevo al tubo. */
  buscar(texto: string): void {
    this._texto.set(texto);
    this.seleccionada.set(null);
    this.busquedas.next(texto);
  }

  // Después de guardar o eliminar (y en Reintentar): se vuelve a mandar el
  // mismo texto, y switchMap hace la petición otra vez.
  recargar(): void {
    this.seleccionada.set(null);
    this.busquedas.next(this.busquedas.value);
  }
}
