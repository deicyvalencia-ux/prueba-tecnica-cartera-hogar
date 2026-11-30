export interface ErrorCampo {
  campo: string;
  codigo: string;
}

/**
 * Error normalizado que devuelve cualquier adaptador. La interfaz decide qué
 * mostrar según `status` y `codigo`, sin conocer detalles de HTTP.
 * Nunca incluye datos del asegurado en el mensaje (Ley 1581).
 */
export class ErrorApi extends Error {
  readonly status: number;
  readonly codigo: string;
  readonly campos: ErrorCampo[];
  /** Segundos que pide esperar el servidor (encabezado Retry-After en 429). */
  readonly reintentarEn: number | null;

  constructor(opciones: {
    status: number;
    codigo: string;
    mensaje?: string;
    campos?: ErrorCampo[];
    reintentarEn?: number | null;
  }) {
    super(opciones.mensaje ?? `Error ${opciones.status} (${opciones.codigo})`);
    this.name = 'ErrorApi';
    this.status = opciones.status;
    this.codigo = opciones.codigo;
    this.campos = opciones.campos ?? [];
    this.reintentarEn = opciones.reintentarEn ?? null;
  }
}

/** status 0: no hubo respuesta (sin red, servidor caído). */
export const ERROR_RED = 'RED';

export function esCancelacion(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}
