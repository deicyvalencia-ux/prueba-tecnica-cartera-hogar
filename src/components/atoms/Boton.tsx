import type { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primario' | 'secundario';
}

export function Boton({ variante = 'primario', className = '', type = 'button', ...resto }: Props) {
  return <button type={type} className={`boton boton--${variante} ${className}`.trim()} {...resto} />;
}
