import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// Validador propio: el valor tiene que ser múltiplo de n (las clases van en
// bloques de 5 minutos). Es una función que REGRESA el validador, para poder
// configurarlo: multiploDe(5), multiploDe(15)...
//
// Un validador regresa:
//   - null si el valor es válido (no hay error);
//   - un objeto { nombreDelError: detalles } si no lo es. La llave de ese objeto
//     es la que se pregunta en el template con hasError('multiploDe').
export function multiploDe(n: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    // Vacío no es asunto de este validador: para eso está Validators.required.
    if (control.value === null || control.value === '') return null;
    const valor = Number(control.value);
    return valor % n === 0 ? null : { multiploDe: { n, valor } };
  };
}
