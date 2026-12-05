import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_URL } from '../config';
import type { Clase, ClaseConHorarios, ClaseNueva, Sobre } from '../modelos/clase';

// Las ESCRITURAS del catálogo, con HttpClient. Cada método regresa un
// Observable «frío»: no sale ninguna petición hasta que alguien hace subscribe().
// El token no aparece aquí: lo pone el interceptor conToken.
@Service()
export class ClasesApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/clases`;

  /** GET /clases?q=yoga — sin texto, GET /clases (todas). */
  listar(q = '') {
    const params = q ? { q } : undefined;
    return this.http.get<Sobre<Clase[]>>(this.url, { params }).pipe(map((r) => r.data));
  }

  crear(datos: ClaseNueva) {
    return this.http.post<Sobre<Clase>>(this.url, datos).pipe(map((r) => r.data));
  }

  obtener(id: number) {
    return this.http.get<Sobre<ClaseConHorarios>>(`${this.url}/${id}`).pipe(map((r) => r.data));
  }

  actualizar(id: number, datos: ClaseNueva) {
    return this.http.patch<Sobre<Clase>>(`${this.url}/${id}`, datos).pipe(map((r) => r.data));
  }

  eliminar(id: number) {
    return this.http.delete<Sobre<Clase>>(`${this.url}/${id}`).pipe(map((r) => r.data));
  }
}
