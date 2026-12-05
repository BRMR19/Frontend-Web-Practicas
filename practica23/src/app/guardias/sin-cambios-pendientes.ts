import type { CanDeactivateFn } from '@angular/router';
import type { FormularioClase } from '../paginas/formulario-clase/formulario-clase';

// canDeactivate: se pregunta al SALIR de la ruta. Si el formulario tiene
// cambios sin guardar, pide confirmación; false cancela la navegación.
export const sinCambiosPendientes: CanDeactivateFn<FormularioClase> = (formulario) =>
  formulario.puedeSalir() || confirm('Hay cambios sin guardar. ¿Salir de todos modos?');
