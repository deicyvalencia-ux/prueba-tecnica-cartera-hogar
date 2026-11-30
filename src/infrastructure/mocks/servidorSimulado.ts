// Estado del servidor simulado: sesión, límite de peticiones, CSRF y solicitudes en curso.
// Solo existe en desarrollo y pruebas; no forma parte de la aplicación real.

export const configuracionMock = {
  /** Latencia de una consulta normal (APM, línea 34: p95 240 ms). */
  latenciaMs: 240,
  /** Latencia con q de 3 letras (APM, línea 34: p95 2.150 ms). */
  latenciaBusquedaCortaMs: 2150,
};

const DURACION_SESION_MS = 15 * 60 * 1000;
const LIMITE_POR_SEGUNDO = 10;

let sesionActiva = true;
let ultimaActividad = Date.now();
let marcasPeticiones: number[] = [];

export let tokenCsrf = crypto.randomUUID();

export const solicitudesEnCurso = new Set<string>();
let consecutivoSolicitud = 31877;

const EN_CURSO_INICIAL = ['VHC-2019-004471/00419'];

/** Devuelve false si la sesión venció; si está activa, la renueva (cualquier petición la renueva). */
export function renovarSesion(): boolean {
  const ahora = Date.now();
  if (!sesionActiva || ahora - ultimaActividad > DURACION_SESION_MS) {
    sesionActiva = false;
    return false;
  }
  ultimaActividad = ahora;
  return true;
}

export function vencerSesion(): void {
  sesionActiva = false;
}

export function iniciarSesion(): void {
  sesionActiva = true;
  ultimaActividad = Date.now();
}

/** Ventana deslizante de 1 s: true si la petición supera 10 por segundo. */
export function superaLimite(): boolean {
  const ahora = Date.now();
  marcasPeticiones = marcasPeticiones.filter((marca) => ahora - marca < 1000);
  if (marcasPeticiones.length >= LIMITE_POR_SEGUNDO) return true;
  marcasPeticiones.push(ahora);
  return false;
}

export function siguienteNumeroSolicitud(): string {
  consecutivoSolicitud += 1;
  return `AJV-2026-${String(consecutivoSolicitud).padStart(7, '0')}`;
}

/** Simula la cookie XSRF-TOKEN que el portal entrega (legible por el módulo). */
export function emitirCookieCsrf(): void {
  document.cookie = `XSRF-TOKEN=${encodeURIComponent(tokenCsrf)}; path=/; SameSite=Strict`;
}

/** Deja el servidor simulado en su estado inicial (se usa entre pruebas). */
export function reiniciarServidorSimulado(): void {
  sesionActiva = true;
  ultimaActividad = Date.now();
  marcasPeticiones = [];
  tokenCsrf = crypto.randomUUID();
  solicitudesEnCurso.clear();
  EN_CURSO_INICIAL.forEach((clave) => solicitudesEnCurso.add(clave));
  consecutivoSolicitud = 31877;
}

reiniciarServidorSimulado();
