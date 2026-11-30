import { useEffect, useState } from 'react';

/** Devuelve `valor` solo cuando deja de cambiar durante `esperaMs` (debounce). */
export function useValorDiferido<T>(valor: T, esperaMs: number): T {
  const [diferido, setDiferido] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setDiferido(valor), esperaMs);
    // Limpieza: si el valor cambia antes de tiempo, se descarta el temporizador anterior.
    return () => clearTimeout(temporizador);
  }, [valor, esperaMs]);

  return diferido;
}
