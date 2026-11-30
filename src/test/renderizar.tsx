import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { ProveedorRepositorio } from '../application/RepositorioContext';
import type { PolizasRepositorio } from '../application/ports/PolizasRepositorio';
import { PolizasHttp } from '../infrastructure/http/PolizasHttp';

/**
 * Renderiza con el adaptador HTTP real contra la API simulada (MSW), o con un
 * repositorio falso si la prueba lo pasa.
 */
export function renderizar(ui: ReactElement, repositorio: PolizasRepositorio = new PolizasHttp()) {
  return render(<ProveedorRepositorio repositorio={repositorio}>{ui}</ProveedorRepositorio>);
}
