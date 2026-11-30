import type {
  CriterioBusqueda,
  DetalleInmueble,
  PaginaPolizas,
  SolicitudAjuste,
  SolicitudRadicada,
} from '../../domain/poliza';

/**
 * Puerto de salida: lo que la aplicación necesita de la cartera, sin saber cómo
 * se obtiene. El adaptador HTTP (infrastructure/http) lo implementa; en pruebas
 * se puede reemplazar por un repositorio falso.
 *
 * Todas las operaciones fallan con ErrorApi (application/errores.ts).
 */
export interface PolizasRepositorio {
  buscar(criterio: CriterioBusqueda, signal?: AbortSignal): Promise<PaginaPolizas>;
  obtenerDetalle(
    numeroPoliza: string,
    certificado: string,
    signal?: AbortSignal,
  ): Promise<DetalleInmueble>;
  radicarAjuste(
    numeroPoliza: string,
    certificado: string,
    solicitud: SolicitudAjuste,
  ): Promise<SolicitudRadicada>;
}
