import { useId } from 'react';
import { MIN_CARACTERES } from '../../application/useBuscarPolizas';

interface Props {
  valor: string;
  onCambiar: (valor: string) => void;
}

export function Buscador({ valor, onCambiar }: Props) {
  const id = useId();
  const idAyuda = `${id}-ayuda`;
  return (
    <div className="buscador">
      <label htmlFor={id}>Buscar inmueble</label>
      <input
        id={id}
        type="search"
        value={valor}
        onChange={(e) => onCambiar(e.target.value)}
        aria-describedby={idAyuda}
        // Evita que el navegador guarde nombres o direcciones en su historial de autocompletado (Ley 1581).
        autoComplete="off"
        spellCheck={false}
      />
      <p id={idAyuda} className="ayuda">
        Asegurado, dirección, matrícula inmobiliaria o número de póliza. Mínimo {MIN_CARACTERES} caracteres.
      </p>
    </div>
  );
}
