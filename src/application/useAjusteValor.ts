import { useCallback, useEffect, useState } from 'react';
import type { DetalleInmueble, SolicitudRadicada } from '../domain/poliza';
import {
  aSolicitud,
  hoyLocal,
  validarAjuste,
  VALORES_VACIOS,
  type CampoAjuste,
  type CodigoError,
  type ErroresAjuste,
  type ValoresAjuste,
} from '../domain/reglasAjuste';
import { ERROR_RED, ErrorApi, esCancelacion } from './errores';
import { useRepositorio } from './RepositorioContext';

export type EstadoDetalle =
  | { tipo: 'cargando' }
  | { tipo: 'ok'; detalle: DetalleInmueble }
  | { tipo: 'error'; error: ErrorApi };

/** Problema del envío que no pertenece a un campo concreto. */
export type ErrorGeneral = 'SESION_VENCIDA' | 'SOLICITUD_EN_CURSO' | 'CSRF' | 'LIMITE' | 'OTRO';

const CAMPOS: CampoAjuste[] = [
  'valorAvaluoComercial',
  'fechaAvaluo',
  'raaPerito',
  'valorAseguradoSolicitado',
  'correoNotificacion',
  'autorizaTratamientoDatos',
];

/**
 * Caso de uso "solicitar ajuste de valor".
 * Lo diligenciado vive solo en el estado de React (memoria de la pestaña): nunca en
 * localStorage, sessionStorage ni la URL (Ley 1581). Si la sesión vence (401), los
 * valores NO se borran: el asesor inicia sesión en el portal y pulsa Reintentar.
 */
export function useAjusteValor(numeroPoliza: string, certificado: string) {
  const repositorio = useRepositorio();
  const [estadoDetalle, setEstadoDetalle] = useState<EstadoDetalle>({ tipo: 'cargando' });
  const [valores, setValores] = useState<ValoresAjuste>(VALORES_VACIOS);
  const [errores, setErrores] = useState<ErroresAjuste>({});
  const [errorGeneral, setErrorGeneral] = useState<ErrorGeneral | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [radicada, setRadicada] = useState<SolicitudRadicada | null>(null);
  /** Aumenta en cada intento de envío con errores, para mover el foco al primero. */
  const [intentosFallidos, setIntentosFallidos] = useState(0);

  // Endpoint 2: detalle del inmueble (se cancela si se sale de la pantalla).
  useEffect(() => {
    const control = new AbortController();
    setEstadoDetalle({ tipo: 'cargando' });
    repositorio
      .obtenerDetalle(numeroPoliza, certificado, control.signal)
      .then((detalle) => setEstadoDetalle({ tipo: 'ok', detalle }))
      .catch((error: unknown) => {
        if (control.signal.aborted || esCancelacion(error)) return;
        setEstadoDetalle({
          tipo: 'error',
          error: error instanceof ErrorApi ? error : new ErrorApi({ status: 0, codigo: ERROR_RED }),
        });
      });
    return () => control.abort();
  }, [repositorio, numeroPoliza, certificado]);

  const cambiar = useCallback(<K extends CampoAjuste>(campo: K, valor: ValoresAjuste[K]) => {
    setValores((anteriores) => ({ ...anteriores, [campo]: valor }));
    // Al corregir un campo se quita su error para no confundir al asesor.
    setErrores((anteriores) => ({ ...anteriores, [campo]: undefined }));
  }, []);

  const enviar = useCallback(async () => {
    if (estadoDetalle.tipo !== 'ok' || enviando) return;

    const erroresLocales = validarAjuste(valores, estadoDetalle.detalle, hoyLocal());
    setErrorGeneral(null);
    if (Object.keys(erroresLocales).length > 0) {
      setErrores(erroresLocales);
      setIntentosFallidos((n) => n + 1);
      return;
    }

    setEnviando(true);
    try {
      const respuesta = await repositorio.radicarAjuste(numeroPoliza, certificado, aSolicitud(valores));
      setRadicada(respuesta);
      setValores(VALORES_VACIOS); // Radicada: ya no hace falta conservar los datos.
      setErrores({});
    } catch (error) {
      const e = error instanceof ErrorApi ? error : new ErrorApi({ status: 0, codigo: ERROR_RED });
      if (e.status === 422) {
        setErrores(erroresDeApi(e));
        setIntentosFallidos((n) => n + 1);
      } else {
        setErrorGeneral(errorGeneralDe(e));
      }
    } finally {
      setEnviando(false);
    }
  }, [estadoDetalle, enviando, valores, repositorio, numeroPoliza, certificado]);

  return {
    estadoDetalle,
    valores,
    errores,
    errorGeneral,
    enviando,
    radicada,
    intentosFallidos,
    cambiar,
    enviar,
  };
}

/** Errores 422 de la API -> errores por campo, para mostrarlos junto a su campo. */
function erroresDeApi(error: ErrorApi): ErroresAjuste {
  const resultado: ErroresAjuste = {};
  for (const { campo, codigo } of error.campos) {
    if ((CAMPOS as string[]).includes(campo)) {
      resultado[campo as CampoAjuste] = codigo as CodigoError;
    }
  }
  return resultado;
}

function errorGeneralDe(error: ErrorApi): ErrorGeneral {
  if (error.status === 401) return 'SESION_VENCIDA';
  if (error.status === 409) return 'SOLICITUD_EN_CURSO';
  if (error.status === 403) return 'CSRF';
  if (error.status === 429) return 'LIMITE';
  return 'OTRO';
}
