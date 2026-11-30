import type { PolizasRepositorio } from '../../application/ports/PolizasRepositorio';
import type {
  CriterioBusqueda,
  DetalleInmueble,
  PaginaPolizas,
  SolicitudAjuste,
  SolicitudRadicada,
} from '../../domain/poliza';
import { pedirJson } from './clienteHttp';

/** Adaptador HTTP del puerto PolizasRepositorio (contrato de la sección 4.2). */
export class PolizasHttp implements PolizasRepositorio {
  buscar(criterio: CriterioBusqueda, signal?: AbortSignal): Promise<PaginaPolizas> {
    const parametros = new URLSearchParams({
      pagina: String(criterio.pagina),
      tamano: String(criterio.tamano),
    });
    if (criterio.q) parametros.set('q', criterio.q);
    return pedirJson<PaginaPolizas>(`/polizas?${parametros}`, { signal });
  }

  obtenerDetalle(
    numeroPoliza: string,
    certificado: string,
    signal?: AbortSignal,
  ): Promise<DetalleInmueble> {
    return pedirJson<DetalleInmueble>(rutaCertificado(numeroPoliza, certificado), { signal });
  }

  radicarAjuste(
    numeroPoliza: string,
    certificado: string,
    solicitud: SolicitudAjuste,
  ): Promise<SolicitudRadicada> {
    return pedirJson<SolicitudRadicada>(
      `${rutaCertificado(numeroPoliza, certificado)}/ajustes-valor`,
      { metodo: 'POST', cuerpo: solicitud },
    );
  }
}

function rutaCertificado(numeroPoliza: string, certificado: string): string {
  return `/polizas/${encodeURIComponent(numeroPoliza)}/certificados/${encodeURIComponent(certificado)}`;
}
