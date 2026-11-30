import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';
import { emitirCookieCsrf, iniciarSesion, vencerSesion } from './servidorSimulado';

/**
 * Arranca la API simulada en el navegador (Service Worker servido desde el mismo
 * dominio: compatible con CSP script-src 'self').
 * quiet: true evita que MSW escriba las peticiones en la consola, porque las URL
 * de búsqueda llevan nombres y direcciones de asegurados (Ley 1581).
 */
export async function iniciarApiSimulada(): Promise<void> {
  emitirCookieCsrf();
  await setupWorker(...handlers).start({ quiet: true, onUnhandledFrame: 'bypass' });

  // Controles de demostración para probar el vencimiento de sesión desde la consola.
  Object.assign(window, { portalSimulado: { vencerSesion, iniciarSesion } });
}
