import { Boton } from '../atoms/Boton';
import { formatearNumero } from '../formato';

interface Props {
  pagina: number;
  tamano: number;
  total: number;
  onCambiar: (pagina: number) => void;
}

export function Paginador({ pagina, tamano, total, onCambiar }: Props) {
  const totalPaginas = Math.max(1, Math.ceil(total / tamano));
  return (
    <nav className="paginador" aria-label="Paginación de resultados">
      <Boton variante="secundario" onClick={() => onCambiar(pagina - 1)} disabled={pagina <= 1}>
        Anterior
      </Boton>
      <span>
        Página {formatearNumero(pagina)} de {formatearNumero(totalPaginas)}
      </span>
      <Boton
        variante="secundario"
        onClick={() => onCambiar(pagina + 1)}
        disabled={pagina >= totalPaginas}
      >
        Siguiente
      </Boton>
    </nav>
  );
}
