import { Component, type OnInit, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CATEGORIAS, type Categoria } from '../../modelos/clase';
import { multiploDe } from '../../validadores/multiplo-de';
import { API_URL } from '../../config';
import { Catalogo } from '../../servicios/catalogo';
import { ClasesApi } from '../../servicios/clases-api';
import { mensajeDeApi, mensajesDelCuerpo } from '../../servicios/errores';

// Las 8 imágenes que ya tiene la API: /img/clase-01.jpg … /img/clase-08.jpg
const IMAGENES = Array.from({ length: 8 }, (_, i) => `/img/clase-0${i + 1}.jpg`);

// UN formulario para DOS rutas: /clases/nueva (crear) y /clases/:id/editar.
// La diferencia es si llega o no el id de la URL.
@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-formulario-clase',
  styleUrl: './formulario-clase.css',
  templateUrl: './formulario-clase.html',
})
export class FormularioClase implements OnInit {
  private readonly api = inject(ClasesApi);
  private readonly catalogo = inject(Catalogo);
  private readonly router = inject(Router);

  protected readonly categorias = CATEGORIAS;
  protected readonly imagenes = IMAGENES;
  protected readonly apiUrl = API_URL;

  /** El :id de la URL (withComponentInputBinding). En /clases/nueva no llega. */
  readonly id = input<string>();

  protected readonly guardando = signal(false);
  protected readonly erroresServidor = signal<string[]>([]);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    categoria: ['fuerza' as Categoria, Validators.required],
    descripcion: ['', [Validators.required, Validators.maxLength(255)]],
    duracionMin: [45, [Validators.required, Validators.min(10), multiploDe(5)]],
    imagen: [IMAGENES[0], Validators.required],
  });

  /** true después de guardar o eliminar: ya no hay nada que perder al salir. */
  private terminado = false;

  protected get f() {
    return this.form.controls;
  }

  /** La pregunta que hace la guarda canDeactivate. */
  puedeSalir(): boolean {
    return this.terminado || !this.form.dirty;
  }

  ngOnInit(): void {
    const id = this.id();
    if (!id) return; // crear: el formulario se queda con sus valores iniciales

    // editar: se pide la clase y se llena el formulario. patchValue copia sólo
    // los campos que existen en el form (ignora id y horarios) y NO lo marca
    // como dirty: la guarda de salida no se activa por llenarlo.
    this.api.obtener(Number(id)).subscribe({
      next: (clase) => this.form.patchValue(clase),
      error: (e) => this.erroresServidor.set([mensajeDeApi(e)]),
    });
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.erroresServidor.set([]);

    const datos = this.form.getRawValue();
    const id = this.id();
    // La misma función: con id es PATCH, sin id es POST.
    const peticion = id ? this.api.actualizar(Number(id), datos) : this.api.crear(datos);

    // Sin subscribe() la petición NO sale: el Observable es frío.
    peticion.subscribe({
      next: () => {
        this.terminado = true;
        this.catalogo.recargar();
        this.router.navigate(['/clases']);
      },
      error: (e: HttpErrorResponse) => {
        // 400 = el ValidationPipe de Nest: trae un mensaje por regla rota.
        const mensajes = e.status === 400 ? mensajesDelCuerpo(e.error) : [];
        this.erroresServidor.set(mensajes.length ? mensajes : [mensajeDeApi(e)]);
        this.guardando.set(false);
      },
    });
  }

  protected eliminar(): void {
    const id = Number(this.id());
    if (!confirm(`¿Eliminar «${this.f.nombre.value}»? Se borran también sus horarios.`)) return;

    this.guardando.set(true);
    this.erroresServidor.set([]);
    this.api.eliminar(id).subscribe({
      next: () => {
        this.terminado = true;
        this.catalogo.recargar();
        this.router.navigate(['/clases']);
      },
      error: (e) => {
        this.erroresServidor.set([mensajeDeApi(e)]);
        this.guardando.set(false);
      },
    });
  }
}
