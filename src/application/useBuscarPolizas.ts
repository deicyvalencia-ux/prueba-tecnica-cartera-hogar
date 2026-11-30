import { useCallback, useEffect, useState } from 'react';
import type { PaginaPolizas } from '../domain/poliza';
import { ERROR_RED, ErrorApi, esCancelacion } from './errores';
import { useRepositorio } from './RepositorioContext';
import { useValorDiferido } from './useValorDiferido';

export const TAMANO_PAGINA = 50;
export const MIN_CARACTERES = 3;
export const ESPERA_BUSQUEDA_MS = 300;

export type EstadoBusqueda =
  | { tipo: 'cargando' }
  | { tipo: 'corto' } // texto de 1 o 2 caracteres: no se consulta
  | { tipo: 'vacio' }
  | { tipo: 'ok'; resultado: PaginaPolizas }
  | { tipo: 'error'; error: ErrorApi };

type Resultado = Exclude<EstadoBusqueda, { tipo: 'cargando' } | { tipo: 'corto' }>;

/**
 * Caso de uso "buscar en la cartera". Previene INC-2026-1187:
 * 1. Espera ESPERA_BUSQUEDA_MS sin teclear antes de consultar (no una petición por tecla).
 * 2. Cancela la petición anterior con AbortController al cambiar el criterio.
 * 3. Cada resultado guarda el criterio que lo produjo y solo se muestra si coincide
 *    con el texto y la página actuales: nunca se ven filas de otra búsqueda,
 *    ni siquiera durante un render intermedio.
 */
export function useBuscarPolizas(
  texto: string,
  pagina: number,
  esperaMs: number = ESPERA_BUSQUEDA_MS,
) {
  const repositorio = useRepositorio();
  const textoActual = texto.trim();
  const q = useValorDiferido(textoActual, esperaMs);
  const [intento, setIntento] = useState(0);
  const [ultimo, setUltimo] = useState<{ criterio: string; estado: Resultado } | null>(null);

  const criterio = claveCriterio(q, pagina, intento);
  const esCorto = (t: string) => t.length > 0 && t.length < MIN_CARACTERES;

  useEffect(() => {
    if (esCorto(q)) return;

    const control = new AbortController();
    const guardar = (estado: Resultado) => {
      if (!control.signal.aborted) setUltimo({ criterio, estado });
    };

    repositorio
      .buscar({ q: q || undefined, pagina, tamano: TAMANO_PAGINA }, control.signal)
      .then((resultado) =>
        guardar(resultado.items.length === 0 ? { tipo: 'vacio' } : { tipo: 'ok', resultado }),
      )
      .catch((error: unknown) => {
        if (esCancelacion(error)) return;
        guardar({
          tipo: 'error',
          error: error instanceof ErrorApi ? error : new ErrorApi({ status: 0, codigo: ERROR_RED }),
        });
      });

    return () => control.abort();
  }, [repositorio, q, pagina, criterio]);

  const reintentar = useCallback(() => setIntento((n) => n + 1), []);

  let estado: EstadoBusqueda;
  if (esCorto(textoActual)) {
    estado = { tipo: 'corto' };
  } else if (textoActual === q && ultimo?.criterio === criterio) {
    estado = ultimo.estado;
  } else {
    estado = { tipo: 'cargando' };
  }

  return { estado, criterio: q, reintentar };
}

function claveCriterio(q: string, pagina: number, intento: number): string {
  return JSON.stringify([q, pagina, intento]);
}
