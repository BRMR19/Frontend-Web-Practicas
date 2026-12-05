import { Component, computed, input } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { API_URL } from '../../config';
import type { ClaseConHorarios, Sobre } from '../../modelos/clase';
import { mensajeDeApi } from '../../servicios/errores';

// /clases/:id — la clase con sus horarios (GET /clases/:id ya los trae).
// Es una LECTURA, así que va con httpResource: cuando cambia el id, se vuelve
// a pedir solo.
@Component({
  imports: [RouterLink, TitleCasePipe],
  selector: 'app-detalle-clase',
  template: `
    <a routerLink="/clases">← Catálogo</a>

    @if (error(); as e) {
      <div class="aviso aviso--error" style="margin-top: 1rem">{{ e }}</div>
    } @else if (clase(); as c) {
      <div class="encabezado" style="margin-top: 0.8rem">
        <div>
          <h1>{{ c.nombre }}</h1>
          <p>{{ c.categoria | titlecase }} · {{ c.duracionMin }} min</p>
        </div>
        <a class="boton" [routerLink]="['/clases', c.id, 'editar']">Editar</a>
      </div>

      <div class="tarjeta">
        <p style="margin-top: 0">{{ c.descripcion }}</p>
        <h2>Horarios</h2>
        <ul class="horarios">
          @for (h of c.horarios; track h.id) {
            <li class="horario">
              <span class="horario__cuando">{{ h.dia }} · {{ h.horaInicio }}</span>
              <span class="horario__quien">
                {{ h.entrenador }} · {{ h.disponibles }} de {{ h.cupoMaximo }} lugares libres
              </span>
            </li>
          } @empty {
            <li class="vacio">Esta clase todavía no tiene horarios.</li>
          }
        </ul>
      </div>
    } @else {
      <div class="esqueleto" style="margin-top: 1rem"></div>
    }
  `,
})
export class DetalleClase {
  readonly id = input.required<string>();

  private readonly recurso = httpResource<Sobre<ClaseConHorarios>>(
    () => `${API_URL}/clases/${this.id()}`,
  );

  protected readonly clase = computed(() => this.recurso.value()?.data ?? null);
  protected readonly error = computed(() => {
    const e = this.recurso.error();
    return e ? mensajeDeApi(e) : null;
  });
}
