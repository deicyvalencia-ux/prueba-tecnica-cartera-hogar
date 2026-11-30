import { delay, http, HttpResponse } from 'msw';
import { claveInmueble, type SolicitudAjuste } from '../../domain/poliza';
import { generarDetalle, normalizar, obtenerCartera } from './generador';
import {
  configuracionMock,
  renovarSesion,
  siguienteNumeroSolicitud,
  solicitudesEnCurso,
  superaLimite,
  tokenCsrf,
} from './servidorSimulado';

const API = '*/api/hogar/v1';

type CampoError = { campo: string; codigo: string };

function error(status: number, codigo: string, mensaje: string, campos: CampoError[] = [], headers?: HeadersInit) {
  return HttpResponse.json({ codigo, mensaje, campos }, { status, headers });
}

/** Controles comunes del contrato: límite de 10 peticiones/s y sesión de 15 minutos. */
function verificarAcceso() {
  if (superaLimite()) {
    return error(429, 'DEMASIADAS_PETICIONES', 'Límite de 10 peticiones por segundo', [], { 'Retry-After': '1' });
  }
  if (!renovarSesion()) {
    return error(401, 'SESION_VENCIDA', 'La sesión venció');
  }
  return null;
}

function enteroPositivo(valor: string | null, porDefecto: number): number | null {
  if (valor === null) return porDefecto;
  return /^\d+$/.test(valor) ? Number(valor) : null;
}

function buscarInmueble(numeroPoliza: string, certificado: string) {
  return obtenerCartera().find(
    (r) => r.poliza.numeroPoliza === numeroPoliza && r.poliza.certificado === certificado,
  )?.poliza;
}

export const handlers = [
  // Endpoint 1. GET /polizas?q=&pagina=&tamano=
  http.get(`${API}/polizas`, async ({ request }) => {
    const bloqueo = verificarAcceso();
    if (bloqueo) return bloqueo;

    const url = new URL(request.url);
    const pagina = enteroPositivo(url.searchParams.get('pagina'), 1);
    const tamano = enteroPositivo(url.searchParams.get('tamano'), 50);
    const campos: CampoError[] = [];
    if (pagina === null || pagina < 1) campos.push({ campo: 'pagina', codigo: 'FUERA_DE_RANGO' });
    if (tamano === null || tamano < 1 || tamano > 500) campos.push({ campo: 'tamano', codigo: 'FUERA_DE_RANGO' });
    if (campos.length > 0 || pagina === null || tamano === null) {
      return error(400, 'PARAMETRO_INVALIDO', 'Parámetros fuera de rango', campos);
    }

    const q = normalizar(url.searchParams.get('q')?.trim() ?? '');
    await delay(q.length > 0 && q.length <= 3 ? configuracionMock.latenciaBusquedaCortaMs : configuracionMock.latenciaMs);

    const cartera = obtenerCartera();
    const coincidencias = q ? cartera.filter((r) => r.indice.includes(q)) : cartera;
    const inicio = (pagina - 1) * tamano;

    return HttpResponse.json({
      total: coincidencias.length,
      pagina,
      tamano,
      items: coincidencias.slice(inicio, inicio + tamano).map((r) => r.poliza),
    });
  }),

  // Endpoint 2. GET /polizas/{numeroPoliza}/certificados/{certificado}
  http.get(`${API}/polizas/:numeroPoliza/certificados/:certificado`, async ({ params }) => {
    const bloqueo = verificarAcceso();
    if (bloqueo) return bloqueo;
    await delay(configuracionMock.latenciaMs);

    const poliza = buscarInmueble(String(params.numeroPoliza), String(params.certificado));
    if (!poliza) return error(404, 'NO_EXISTE', 'El certificado no existe');
    return HttpResponse.json(generarDetalle(poliza));
  }),

  // Endpoint 3. POST /polizas/{numeroPoliza}/certificados/{certificado}/ajustes-valor
  http.post(`${API}/polizas/:numeroPoliza/certificados/:certificado/ajustes-valor`, async ({ request, params }) => {
    const bloqueo = verificarAcceso();
    if (bloqueo) return bloqueo;
    if (request.headers.get('X-CSRF-Token') !== tokenCsrf) {
      return error(403, 'CSRF', 'Falta o no coincide el encabezado X-CSRF-Token');
    }
    await delay(configuracionMock.latenciaMs);

    const poliza = buscarInmueble(String(params.numeroPoliza), String(params.certificado));
    if (!poliza) return error(404, 'NO_EXISTE', 'El certificado no existe');

    const clave = claveInmueble(poliza);
    if (solicitudesEnCurso.has(clave)) {
      return error(409, 'SOLICITUD_EN_CURSO', 'El inmueble ya tiene una solicitud sin resolver');
    }

    let cuerpo: Partial<SolicitudAjuste>;
    try {
      cuerpo = (await request.json()) as Partial<SolicitudAjuste>;
    } catch {
      return error(400, 'SOLICITUD_INVALIDA', 'El cuerpo no es JSON válido');
    }

    const campos = validarSolicitud(cuerpo, generarDetalle(poliza).saldoCredito, poliza.tipo);
    if (campos.length > 0) {
      return error(422, 'VALIDACION', 'La solicitud tiene errores', campos);
    }

    solicitudesEnCurso.add(clave);
    return HttpResponse.json({ numeroSolicitud: siguienteNumeroSolicitud(), estado: 'RADICADA' }, { status: 201 });
  }),
];

/** Validaciones del servidor (independientes de las del cliente, como en un back-end real). */
function validarSolicitud(
  s: Partial<SolicitudAjuste>,
  saldoCredito: number | null,
  tipo: string,
): CampoError[] {
  const campos: CampoError[] = [];
  const hoy = new Date().toISOString().slice(0, 10);
  const limite = new Date();
  limite.setFullYear(limite.getFullYear() - 1);
  const haceUnAnio = limite.toISOString().slice(0, 10);

  const avaluo = Number(s.valorAvaluoComercial);
  const solicitado = Number(s.valorAseguradoSolicitado);

  if (Number.isFinite(avaluo) && Number.isFinite(solicitado) && solicitado > avaluo) {
    campos.push({ campo: 'valorAseguradoSolicitado', codigo: 'SOBRESEGURO' });
  }
  if (tipo === 'COLECTIVA_DEUDORES' && saldoCredito !== null && solicitado < saldoCredito) {
    campos.push({ campo: 'valorAseguradoSolicitado', codigo: 'INFERIOR_SALDO_CREDITO' });
  }
  if (typeof s.fechaAvaluo === 'string') {
    if (s.fechaAvaluo > hoy) campos.push({ campo: 'fechaAvaluo', codigo: 'FECHA_FUTURA' });
    else if (s.fechaAvaluo < haceUnAnio) campos.push({ campo: 'fechaAvaluo', codigo: 'AVALUO_VENCIDO' });
  }
  if (!/^AVAL-\d{8,10}$/.test(s.raaPerito ?? '')) {
    campos.push({ campo: 'raaPerito', codigo: 'RAA_INVALIDO' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.correoNotificacion ?? '')) {
    campos.push({ campo: 'correoNotificacion', codigo: 'CORREO_INVALIDO' });
  }
  if (s.autorizaTratamientoDatos !== true) {
    campos.push({ campo: 'autorizaTratamientoDatos', codigo: 'AUTORIZACION_REQUERIDA' });
  }
  return campos;
}
