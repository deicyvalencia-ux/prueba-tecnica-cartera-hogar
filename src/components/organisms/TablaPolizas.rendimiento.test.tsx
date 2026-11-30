import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TAMANO_PAGINA } from '../../application/useBuscarPolizas';
import { normalizar, obtenerCartera } from '../../infrastructure/mocks/generador';
import { TablaPolizas } from './TablaPolizas';

/**
 * Medición de rendimiento de la vista con más registros (sección 7).
 * Compara la página de 50 de esta solución con la de 500 de la v1 (INC-2026-1187, línea 37).
 * jsdom no pinta ni calcula estilos: los tiempos sirven para comparar, no son los del navegador.
 * Los resultados se imprimen para registrarlos en DECISIONES.md.
 */
function medirRender(cantidad: number): number {
  const filas = obtenerCartera()
    .slice(0, cantidad)
    .map((r) => r.poliza);
  const inicio = performance.now();
  const { unmount } = render(<TablaPolizas polizas={filas} onSeleccionar={() => {}} />);
  const duracion = performance.now() - inicio;
  unmount();
  return duracion;
}

function mediana(valores: number[]): number {
  const orden = [...valores].sort((a, b) => a - b);
  return orden[Math.floor(orden.length / 2)];
}

describe('rendimiento de la vista Cartera', () => {
  it('renderiza la página de 50 filas muy por debajo de la de 500 de la v1', () => {
    medirRender(TAMANO_PAGINA); // calentamiento
    const ms50 = mediana(Array.from({ length: 5 }, () => medirRender(TAMANO_PAGINA)));
    const ms500 = mediana(Array.from({ length: 5 }, () => medirRender(500)));

    const items = obtenerCartera().slice(0, TAMANO_PAGINA).map((r) => r.poliza);
    const kb50 = new Blob([JSON.stringify({ total: 50000, pagina: 1, tamano: 50, items })]).size / 1024;

    process.stdout.write(
      `\n[rendimiento] render 50 filas: ${ms50.toFixed(1)} ms · 500 filas: ${ms500.toFixed(1)} ms · ` +
        `respuesta de 50 items: ${kb50.toFixed(1)} KB\n`,
    );

    expect(ms50).toBeLessThan(ms500);
    expect(ms50).toBeLessThan(200); // por debajo del umbral de tarea larga que se vio en la v1 (456 ms)
  });

  it('la búsqueda sobre los 50.000 inmuebles de la API simulada tarda pocos milisegundos', () => {
    const cartera = obtenerCartera();
    const q = normalizar('gonzalez');
    const inicio = performance.now();
    const coincidencias = cartera.filter((r) => r.indice.includes(q)).length;
    const duracion = performance.now() - inicio;

    process.stdout.write(`[rendimiento] filtrar 50.000 por "gonzalez": ${duracion.toFixed(1)} ms · ${coincidencias} coincidencias\n`);
    expect(duracion).toBeLessThan(100);
  });
});
