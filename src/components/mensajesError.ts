import type { ErrorApi } from '../application/errores';

/** Traduce un ErrorApi a un mensaje para el asesor. Nunca muestra detalles técnicos ni datos personales. */
export function mensajeDeError(error: ErrorApi): string {
  switch (error.status) {
    case 0:
      return 'No hay conexión con el servidor. Revisa la red e inténtalo de nuevo.';
    case 401:
      return 'Tu sesión venció. Inicia sesión en el Portal de Intermediarios (puede ser en otra pestaña) y pulsa Reintentar.';
    case 403:
      return 'No se pudo verificar la seguridad de la petición. Recarga el portal e inténtalo de nuevo.';
    case 429:
      return `Se hicieron demasiadas consultas seguidas. Espera ${error.reintentarEn ?? 1} s y pulsa Reintentar.`;
    default:
      return 'No se pudo consultar la cartera. Inténtalo de nuevo en unos momentos.';
  }
}
