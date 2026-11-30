import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { servidorPruebas } from '../infrastructure/mocks/servidorNode';
import {
  configuracionMock,
  emitirCookieCsrf,
  reiniciarServidorSimulado,
} from '../infrastructure/mocks/servidorSimulado';

// Sin latencia simulada en las pruebas; cada prueba que la necesite la define.
configuracionMock.latenciaMs = 0;
configuracionMock.latenciaBusquedaCortaMs = 0;

beforeAll(() => servidorPruebas.listen({ onUnhandledFrame: 'error' }));

beforeEach(() => {
  reiniciarServidorSimulado();
  emitirCookieCsrf();
});

afterEach(() => {
  cleanup();
  servidorPruebas.resetHandlers();
});

afterAll(() => servidorPruebas.close());
