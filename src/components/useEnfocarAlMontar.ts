import { useEffect, useRef } from 'react';

/**
 * Mueve el foco al elemento (normalmente el <h1> de la página) al montarse, para
 * que quien usa lector de pantalla o teclado sepa que cambió la pantalla.
 */
export function useEnfocarAlMontar<T extends HTMLElement>(activo = true) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (activo) ref.current?.focus();
  }, [activo]);
  return ref;
}
