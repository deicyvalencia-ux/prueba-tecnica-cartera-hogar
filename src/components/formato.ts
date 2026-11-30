const pesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});
const numero = new Intl.NumberFormat('es-CO');

/** 385000000 -> "$ 385.000.000" (pesos colombianos, sin decimales). */
export function formatearPesos(valor: number): string {
  return pesos.format(valor);
}

export function formatearNumero(valor: number): string {
  return numero.format(valor);
}

/** "2026-11-30" -> "30/11/2026", sin pasar por Date para evitar desfases de zona horaria. */
export function formatearFecha(iso: string): string {
  const [anio, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${anio}`;
}
