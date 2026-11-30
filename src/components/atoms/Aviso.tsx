import type { ReactNode } from 'react';

interface Props {
  tipo: 'info' | 'error';
  children: ReactNode;
}

/** Mensaje destacado. Los errores usan role="alert" para que el lector los anuncie de inmediato. */
export function Aviso({ tipo, children }: Props) {
  return (
    <div className={`aviso aviso--${tipo}`} role={tipo === 'error' ? 'alert' : undefined}>
      {children}
    </div>
  );
}
