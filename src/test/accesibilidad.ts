import axe from 'axe-core';

/**
 * Revisión automática de accesibilidad con axe-core (reglas WCAG 2.0, 2.1 y 2.2, niveles A y AA).
 * Devuelve las violaciones encontradas en forma legible para que la prueba muestre cuáles fallan.
 * En jsdom no se puede medir el contraste de color (no hay render real): esa regla se revisa a mano.
 */
export async function revisarAccesibilidad(contenedor: Element): Promise<string[]> {
  const resultado = await axe.run(contenedor, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    rules: { 'color-contrast': { enabled: false } },
  });
  return resultado.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`);
}
