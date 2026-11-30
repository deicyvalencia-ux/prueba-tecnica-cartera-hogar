import { esColectiva, type DetalleInmueble, type SolicitudAjuste } from './poliza';

/** Lo que el asesor escribe en el formulario (todo texto, como llega de los inputs). */
export interface ValoresAjuste {
  valorAvaluoComercial: string;
  fechaAvaluo: string; // AAAA-MM-DD (input type="date")
  raaPerito: string;
  valorAseguradoSolicitado: string;
  correoNotificacion: string;
  autorizaTratamientoDatos: boolean;
}

export type CampoAjuste = keyof ValoresAjuste;

/** Mismos códigos que devuelve la API en el 422, más REQUERIDO para campos vacíos. */
export type CodigoError =
  | 'REQUERIDO'
  | 'SOBRESEGURO'
  | 'INFERIOR_SALDO_CREDITO'
  | 'AVALUO_VENCIDO'
  | 'FECHA_FUTURA'
  | 'RAA_INVALIDO'
  | 'CORREO_INVALIDO'
  | 'AUTORIZACION_REQUERIDA';

export type ErroresAjuste = Partial<Record<CampoAjuste, CodigoError>>;

export const VALORES_VACIOS: ValoresAjuste = {
  valorAvaluoComercial: '',
  fechaAvaluo: '',
  raaPerito: '',
  valorAseguradoSolicitado: '',
  correoNotificacion: '',
  autorizaTratamientoDatos: false,
};

const PATRON_RAA = /^AVAL-\d{8,10}$/;
const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** "702.000.000" o "$ 702000000" -> 702000000. Vacío -> null. */
export function aPesos(texto: string): number | null {
  const digitos = texto.replace(/\D/g, '');
  return digitos ? Number(digitos) : null;
}

/** Fecha de hace 12 meses en AAAA-MM-DD (la aseguradora acepta avalúos de máximo 12 meses). */
export function haceDoceMeses(hoy: string): string {
  const [anio, mes, dia] = hoy.split('-');
  return `${Number(anio) - 1}-${mes}-${dia}`;
}

/**
 * Reglas del ajuste de valor (sección 5.2 y glosario). Función pura: no depende
 * de React ni de la fecha del sistema, por eso `hoy` llega como parámetro.
 */
export function validarAjuste(
  valores: ValoresAjuste,
  inmueble: Pick<DetalleInmueble, 'tipo' | 'saldoCredito'>,
  hoy: string,
): ErroresAjuste {
  const errores: ErroresAjuste = {};
  const avaluo = aPesos(valores.valorAvaluoComercial);
  const solicitado = aPesos(valores.valorAseguradoSolicitado);

  if (avaluo === null || avaluo === 0) errores.valorAvaluoComercial = 'REQUERIDO';

  if (!valores.fechaAvaluo) errores.fechaAvaluo = 'REQUERIDO';
  else if (valores.fechaAvaluo > hoy) errores.fechaAvaluo = 'FECHA_FUTURA';
  else if (valores.fechaAvaluo < haceDoceMeses(hoy)) errores.fechaAvaluo = 'AVALUO_VENCIDO';

  if (!valores.raaPerito.trim()) errores.raaPerito = 'REQUERIDO';
  else if (!PATRON_RAA.test(valores.raaPerito.trim())) errores.raaPerito = 'RAA_INVALIDO';

  if (solicitado === null || solicitado === 0) {
    errores.valorAseguradoSolicitado = 'REQUERIDO';
  } else if (avaluo !== null && solicitado > avaluo) {
    errores.valorAseguradoSolicitado = 'SOBRESEGURO';
  } else if (esColectiva(inmueble) && inmueble.saldoCredito !== null && solicitado < inmueble.saldoCredito) {
    errores.valorAseguradoSolicitado = 'INFERIOR_SALDO_CREDITO';
  }

  if (!valores.correoNotificacion.trim()) errores.correoNotificacion = 'REQUERIDO';
  else if (!PATRON_CORREO.test(valores.correoNotificacion.trim())) errores.correoNotificacion = 'CORREO_INVALIDO';

  if (!valores.autorizaTratamientoDatos) errores.autorizaTratamientoDatos = 'AUTORIZACION_REQUERIDA';

  return errores;
}

/** Convierte lo diligenciado al cuerpo del endpoint 3 (solo se llama si no hay errores). */
export function aSolicitud(valores: ValoresAjuste): SolicitudAjuste {
  return {
    valorAvaluoComercial: aPesos(valores.valorAvaluoComercial) ?? 0,
    fechaAvaluo: valores.fechaAvaluo,
    raaPerito: valores.raaPerito.trim(),
    valorAseguradoSolicitado: aPesos(valores.valorAseguradoSolicitado) ?? 0,
    correoNotificacion: valores.correoNotificacion.trim(),
    autorizaTratamientoDatos: valores.autorizaTratamientoDatos,
  };
}

/** Fecha local de hoy en AAAA-MM-DD (no se usa toISOString porque devuelve la fecha UTC). */
export function hoyLocal(fecha: Date = new Date()): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}
