import { Injectable, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

export type Membresia = 'basica' | 'plus' | 'premium';

export interface Credencial {
  nombre: string;
  membresia: Membresia;
  foto: string | null; // la foto como data URL (base64); null = sin foto
}

// La llave con la que se guarda. En el navegador aparece como
// «CapacitorStorage.credencial» en Local Storage.
const LLAVE = 'credencial';

// Guarda la credencial EN EL TELÉFONO con el plugin Preferences.
// Preferences sólo guarda texto: el objeto se convierte con JSON.stringify
// al guardar y con JSON.parse al leer.
@Injectable({ providedIn: 'root' })
export class Almacen {
  /** La credencial guardada. null = todavía no hay. La pantalla la lee como signal. */
  readonly credencial = signal<Credencial | null>(null);

  // (viene del README) Lee la llave al abrir la app.
  async cargar(): Promise<void> {
    const { value } = await Preferences.get({ key: LLAVE });
    this.credencial.set(value ? (JSON.parse(value) as Credencial) : null);
  }

  // Escribe la credencial y actualiza la signal: la pantalla cambia sola a la tarjeta.
  async guardar(c: Credencial): Promise<void> {
    await Preferences.set({ key: LLAVE, value: JSON.stringify(c) });
    this.credencial.set(c);
  }

  // Quita la llave del almacenamiento y regresa al formulario.
  async borrar(): Promise<void> {
    await Preferences.remove({ key: LLAVE });
    this.credencial.set(null);
  }
}
