import { ERROR_RED, ErrorApi, esCancelacion, type ErrorCampo } from '../../application/errores';

export const BASE_API = '/api/hogar/v1';

const METODOS_SEGUROS = new Set(['GET', 'HEAD', 'OPTIONS']);

/** Lee la cookie XSRF-TOKEN (no es HttpOnly: el contrato permite leerla). */
export function leerTokenCsrf(cookies: string = document.cookie): string | null {
  const par = cookies
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith('XSRF-TOKEN='));
  return par ? decodeURIComponent(par.slice('XSRF-TOKEN='.length)) : null;
}

interface OpcionesPeticion {
  metodo?: 'GET' | 'POST';
  cuerpo?: unknown;
  signal?: AbortSignal;
}

/**
 * Único punto que llama a fetch. Se encarga de:
 * - enviar la cookie de sesión del portal (credentials: 'same-origin'); el módulo no maneja tokens;
 * - agregar X-CSRF-Token en peticiones que cambian datos;
 * - convertir cualquier respuesta no exitosa en ErrorApi (incluido Retry-After del 429).
 * No escribe nada en la consola: las URL llevan datos del asegurado (Ley 1581).
 */
export async function pedirJson<T>(ruta: string, opciones: OpcionesPeticion = {}): Promise<T> {
  const metodo = opciones.metodo ?? 'GET';
  const encabezados: Record<string, string> = { Accept: 'application/json' };

  if (opciones.cuerpo !== undefined) {
    encabezados['Content-Type'] = 'application/json; charset=utf-8';
  }
  if (!METODOS_SEGUROS.has(metodo)) {
    const token = leerTokenCsrf();
    if (token) encabezados['X-CSRF-Token'] = token;
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(new URL(BASE_API + ruta, window.location.origin), {
      method: metodo,
      headers: encabezados,
      body: opciones.cuerpo === undefined ? undefined : JSON.stringify(opciones.cuerpo),
      credentials: 'same-origin',
      signal: opciones.signal,
    });
  } catch (error) {
    if (esCancelacion(error)) throw error;
    throw new ErrorApi({ status: 0, codigo: ERROR_RED, mensaje: 'Sin conexión con el servidor' });
  }

  if (!respuesta.ok) {
    throw await aErrorApi(respuesta);
  }
  return (await respuesta.json()) as T;
}

async function aErrorApi(respuesta: Response): Promise<ErrorApi> {
  let cuerpo: { codigo?: string; mensaje?: string; campos?: ErrorCampo[] } = {};
  try {
    cuerpo = await respuesta.json();
  } catch {
    // Cuerpo vacío o no JSON: se conserva solo el status.
  }
  const retryAfter = Number(respuesta.headers.get('Retry-After'));
  return new ErrorApi({
    status: respuesta.status,
    codigo: cuerpo.codigo ?? `HTTP_${respuesta.status}`,
    mensaje: cuerpo.mensaje,
    campos: Array.isArray(cuerpo.campos) ? cuerpo.campos : [],
    reintentarEn: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
  });
}
