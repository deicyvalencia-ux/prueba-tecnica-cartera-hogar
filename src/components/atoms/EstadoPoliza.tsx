import type { EstadoPoliza as Estado } from '../../domain/poliza';

// El estado se comunica con texto e ícono, no solo con color (WCAG 1.4.1).
const PRESENTACION: Record<Estado, { texto: string; icono: string }> = {
  VIGENTE: { texto: 'Vigente', icono: '✓' },
  EN_MORA: { texto: 'En mora', icono: '!' },
  CANCELADA: { texto: 'Cancelada', icono: '✕' },
};

export function EstadoPoliza({ estado }: { estado: Estado }) {
  const { texto, icono } = PRESENTACION[estado];
  return (
    <span className={`estado estado--${estado.toLowerCase()}`}>
      <span aria-hidden="true">{icono}</span> {texto}
    </span>
  );
}
