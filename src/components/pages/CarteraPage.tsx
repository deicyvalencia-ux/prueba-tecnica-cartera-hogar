import { TAMANO_PAGINA, useBuscarPolizas, type EstadoBusqueda } from '../../application/useBuscarPolizas';
import type { Poliza } from '../../domain/poliza';
import { Aviso } from '../atoms/Aviso';
import { Boton } from '../atoms/Boton';
import { formatearNumero } from '../formato';
import { mensajeDeError } from '../mensajesError';
import { Buscador } from '../molecules/Buscador';
import { Paginador } from '../molecules/Paginador';
import { TablaPolizas } from '../organisms/TablaPolizas';
import { useEnfocarAlMontar } from '../useEnfocarAlMontar';

interface Props {
  texto: string;
  pagina: number;
  onCambiarTexto: (texto: string) => void;
  onCambiarPagina: (pagina: number) => void;
  onSeleccionar: (poliza: Poliza) => void;
  enfocarTitulo?: boolean;
}

export function CarteraPage({
  texto,
  pagina,
  onCambiarTexto,
  onCambiarPagina,
  onSeleccionar,
  enfocarTitulo = false,
}: Props) {
  const titulo = useEnfocarAlMontar<HTMLHeadingElement>(enfocarTitulo);
  const { estado, criterio, reintentar } = useBuscarPolizas(texto, pagina);

  return (
    <>
      <h1 ref={titulo} tabIndex={-1}>Cartera</h1>
      <Buscador valor={texto} onCambiar={onCambiarTexto} />

      {/* Región viva siempre presente: el lector anuncia cada cambio de estado sin mover el foco. */}
      <p className="estado-busqueda" role="status" aria-live="polite">
        {textoDeEstado(estado, criterio)}
      </p>

      {estado.tipo === 'error' && (
        <Aviso tipo="error">
          <p>{mensajeDeError(estado.error)}</p>
          <Boton onClick={reintentar}>Reintentar</Boton>
        </Aviso>
      )}

      {estado.tipo === 'ok' && (
        <>
          <TablaPolizas polizas={estado.resultado.items} onSeleccionar={onSeleccionar} />
          <Paginador
            pagina={estado.resultado.pagina}
            tamano={TAMANO_PAGINA}
            total={estado.resultado.total}
            onCambiar={onCambiarPagina}
          />
        </>
      )}
    </>
  );
}

function textoDeEstado(estado: EstadoBusqueda, criterio: string): string {
  switch (estado.tipo) {
    case 'cargando':
      return 'Cargando inmuebles…';
    case 'corto':
      return 'Escribe al menos 3 caracteres para buscar.';
    case 'vacio':
      return criterio
        ? `No hay inmuebles que coincidan con «${criterio}».`
        : 'No hay inmuebles en la cartera.';
    case 'error':
      return '';
    case 'ok': {
      const { pagina, tamano, total, items } = estado.resultado;
      const desde = (pagina - 1) * tamano + 1;
      const hasta = desde + items.length - 1;
      return `Mostrando ${formatearNumero(desde)}–${formatearNumero(hasta)} de ${formatearNumero(total)} inmuebles.`;
    }
  }
}
