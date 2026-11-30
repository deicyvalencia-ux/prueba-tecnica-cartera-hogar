import { createContext, useContext, type ReactNode } from 'react';
import type { PolizasRepositorio } from './ports/PolizasRepositorio';

// Inyección de dependencias: la interfaz recibe el puerto, no el adaptador concreto.
const RepositorioContext = createContext<PolizasRepositorio | null>(null);

export function ProveedorRepositorio({
  repositorio,
  children,
}: {
  repositorio: PolizasRepositorio;
  children: ReactNode;
}) {
  return <RepositorioContext.Provider value={repositorio}>{children}</RepositorioContext.Provider>;
}

export function useRepositorio(): PolizasRepositorio {
  const repositorio = useContext(RepositorioContext);
  if (!repositorio) {
    throw new Error('useRepositorio debe usarse dentro de <ProveedorRepositorio>');
  }
  return repositorio;
}
