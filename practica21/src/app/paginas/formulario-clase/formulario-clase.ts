import { Component, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CATEGORIAS, type Categoria, type ClaseNueva } from '../../modelos/clase';
import { multiploDe } from '../../validadores/multiplo-de';
import { API_URL } from '../../config';

// Las 8 imágenes que ya tiene la API: /img/clase-01.jpg … /img/clase-08.jpg
const IMAGENES = Array.from({ length: 8 }, (_, i) => `/img/clase-0${i + 1}.jpg`);

// La página /clases/nueva: un formulario REACTIVO. El modelo del formulario
// vive en esta clase (form), no en el HTML; el template solo se conecta a él.
@Component({
  imports: [ReactiveFormsModule, RouterLink, JsonPipe],
  selector: 'app-formulario-clase',
  styleUrl: './formulario-clase.css',
  templateUrl: './formulario-clase.html',
})
export class FormularioClase {
  protected readonly categorias = CATEGORIAS;
  protected readonly imagenes = IMAGENES;
  protected readonly apiUrl = API_URL;

  // El objeto que se mandaría a la API (Práctica 22). null = todavía nada.
  protected readonly listo = signal<ClaseNueva | null>(null);

  // nonNullable: al reiniciar, cada campo vuelve a su valor inicial (no a null).
  // Cada campo: [valor inicial, validadores].
  protected readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(80)]],
    categoria: ['fuerza' as Categoria, Validators.required],
    descripcion: ['', [Validators.required, Validators.maxLength(255)]],
    duracionMin: [45, [Validators.required, Validators.min(10), multiploDe(5)]],
    imagen: [IMAGENES[0], Validators.required],
  });

  // Atajo para el template: f.nombre en lugar de form.controls.nombre.
  protected get f() {
    return this.form.controls;
  }

  protected guardar(): void {
    if (this.form.invalid) {
      // Marca todo como tocado: así aparecen TODOS los mensajes en rojo.
      this.form.markAllAsTouched();
      this.listo.set(null);
      return;
    }
    // getRawValue(): el valor completo y tipado. Todavía NO se manda nada.
    const datos: ClaseNueva = this.form.getRawValue();
    console.log('Esto se mandaría a la API:', datos);
    this.listo.set(datos);
  }
}
