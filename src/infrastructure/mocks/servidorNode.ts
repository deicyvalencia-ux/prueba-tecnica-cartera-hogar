import { setupServer } from 'msw/node';
import { handlers } from './handlers';

/** La misma API simulada, interceptando fetch en las pruebas (Node). */
export const servidorPruebas = setupServer(...handlers);
