import type { Poliza } from '../../domain/poliza';
import { Boton } from '../atoms/Boton';
import { ResumenInmueble } from '../organisms/ResumenInmueble';
import { useEnfocarAlMontar } from '../useEnfocarAlMontar';

interface Props {
  poliza: Poliza;
  onVolver: () => void;
}

/** Parte 1: muestra el inmueble seleccionado. La Parte 2 agrega el detalle (endpoint 2) y el formulario. */
export function AjusteValorPage({ poliza, onVolver }: Props) {
  const titulo = useEnfocarAlMontar<HTMLHeadingElement>();
  return (
    <>
      <Boton variante="secundario" onClick={onVolver}>
        Volver a Cartera
      </Boton>
      <h1 ref={titulo} tabIndex={-1}>
        Ajuste de valor · {poliza.numeroPoliza} / {poliza.certificado}
      </h1>
      <ResumenInmueble poliza={poliza} />
    </>
  );
}
