import type { ErrorGeneral } from '../application/useAjusteValor';
import type { CodigoError } from '../domain/reglasAjuste';
import { formatearPesos } from './formato';

/** Texto de cada código de error (los mismos de la validación local y del 422 de la API). */
export function mensajeDeCampo(codigo: CodigoError | string, saldoCredito: number | null): string {
  switch (codigo) {
    case 'REQUERIDO':
      return 'Este campo es obligatorio.';
    case 'SOBRESEGURO':
      return 'El valor solicitado no puede ser mayor que el avalúo comercial (sobreseguro).';
    case 'INFERIOR_SALDO_CREDITO':
      return saldoCredito === null
        ? 'El valor solicitado no puede ser menor que el saldo del crédito.'
        : `El valor solicitado no puede ser menor que el saldo del crédito (${formatearPesos(saldoCredito)}).`;
    case 'AVALUO_VENCIDO':
      return 'El avalúo tiene más de 12 meses. Se necesita un avalúo más reciente.';
    case 'FECHA_FUTURA':
      return 'La fecha del avalúo no puede ser posterior a hoy.';
    case 'RAA_INVALIDO':
      return 'Escribe AVAL- seguido de 8 a 10 dígitos, por ejemplo AVAL-1023456789.';
    case 'CORREO_INVALIDO':
      return 'Escribe un correo válido, por ejemplo nombre@dominio.com.';
    case 'AUTORIZACION_REQUERIDA':
      return 'Debes confirmar que el asegurado autorizó el tratamiento de sus datos.';
    default:
      return 'Revisa este campo.';
  }
}

export function mensajeGeneral(error: ErrorGeneral): string {
  switch (error) {
    case 'SESION_VENCIDA':
      return 'Tu sesión venció. Lo que diligenciaste sigue aquí: inicia sesión en el Portal de Intermediarios (puede ser en otra pestaña) y pulsa «Enviar solicitud» de nuevo.';
    case 'SOLICITUD_EN_CURSO':
      return 'Este inmueble ya tiene una solicitud de ajuste sin resolver. No se puede radicar otra hasta que se resuelva.';
    case 'CSRF':
      return 'No se pudo verificar la seguridad de la petición. Pulsa «Enviar solicitud» de nuevo; si continúa, comunícate con soporte.';
    case 'LIMITE':
      return 'Se hicieron demasiadas peticiones seguidas. Espera un segundo y pulsa «Enviar solicitud» de nuevo.';
    case 'OTRO':
      return 'No se pudo enviar la solicitud. Lo que diligenciaste sigue aquí; inténtalo de nuevo.';
  }
}
