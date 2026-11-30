// Núcleo del dominio: tipos del contrato (sección 4.2) sin dependencias de React ni de fetch.

export type TipoPoliza = 'INDIVIDUAL' | 'COLECTIVA_DEUDORES';
export type EstadoPoliza = 'VIGENTE' | 'EN_MORA' | 'CANCELADA';

/** Un inmueble asegurado: un certificado dentro de una póliza. */
export interface Poliza {
  numeroPoliza: string;
  certificado: string;
  tipo: TipoPoliza;
  tomador: string;
  asegurado: string;
  documentoAsegurado: string;
  direccion: string;
  ciudad: string;
  matriculaInmobiliaria: string;
  valorAsegurado: number;
  finVigencia: string; // AAAA-MM-DD
  estado: EstadoPoliza;
}

export interface PaginaPolizas {
  total: number;
  pagina: number;
  tamano: number;
  items: Poliza[];
}

export interface CriterioBusqueda {
  q?: string;
  pagina: number;
  tamano: number;
}

/** Detalle del endpoint 2: los campos de la lista más los del avalúo y el crédito. */
export interface DetalleInmueble extends Poliza {
  valorAvaluoVigente: number;
  fechaAvaluoVigente: string;
  saldoCredito: number | null;
  observacionesInspeccion: string;
}

export interface SolicitudAjuste {
  valorAvaluoComercial: number;
  fechaAvaluo: string;
  raaPerito: string;
  valorAseguradoSolicitado: number;
  correoNotificacion: string;
  autorizaTratamientoDatos: boolean;
}

export interface SolicitudRadicada {
  numeroSolicitud: string;
  estado: 'RADICADA';
}

/**
 * Identificador único de un inmueble. En pólizas colectivas el número de póliza
 * se repite en todos los certificados (INC-2026-1187, línea 25), por eso la clave
 * siempre combina póliza y certificado.
 */
export function claveInmueble(p: Pick<Poliza, 'numeroPoliza' | 'certificado'>): string {
  return `${p.numeroPoliza}/${p.certificado}`;
}

export function esColectiva(p: Pick<Poliza, 'tipo'>): boolean {
  return p.tipo === 'COLECTIVA_DEUDORES';
}
