import { useAjusteValor } from '../../application/useAjusteValor';
import type { Poliza } from '../../domain/poliza';
import { Aviso } from '../atoms/Aviso';
import { Boton } from '../atoms/Boton';
import { mensajeDeError } from '../mensajesError';
import { FormularioAjuste } from '../organisms/FormularioAjuste';
import { ResumenInmueble } from '../organisms/ResumenInmueble';
import { useEnfocarAlMontar } from '../useEnfocarAlMontar';

interface Props {
  poliza: Poliza;
  onVolver: () => void;
}

export function AjusteValorPage({ poliza, onVolver }: Props) {
  const titulo = useEnfocarAlMontar<HTMLHeadingElement>();
  const ajuste = useAjusteValor(poliza.numeroPoliza, poliza.certificado);
  const { estadoDetalle } = ajuste;

  return (
    <>
      <Boton variante="secundario" onClick={onVolver}>
        Volver a Cartera
      </Boton>
      <h1 ref={titulo} tabIndex={-1}>
        Ajuste de valor · {poliza.numeroPoliza} / {poliza.certificado}
      </h1>

      <ResumenInmueble poliza={poliza} detalle={estadoDetalle.tipo === 'ok' ? estadoDetalle.detalle : undefined} />

      <p role="status" className="estado-busqueda">
        {estadoDetalle.tipo === 'cargando' && 'Cargando datos del inmueble…'}
        {ajuste.radicada && `Solicitud radicada con el número ${ajuste.radicada.numeroSolicitud}.`}
      </p>

      {estadoDetalle.tipo === 'error' && (
        <Aviso tipo="error">
          <p>
            {estadoDetalle.error.status === 404
              ? 'Este inmueble ya no está en la cartera. Vuelve a Cartera y búscalo de nuevo.'
              : mensajeDeError(estadoDetalle.error)}
          </p>
        </Aviso>
      )}

      {estadoDetalle.tipo === 'ok' && !ajuste.radicada && estadoDetalle.detalle.estado === 'CANCELADA' && (
        <Aviso tipo="info">
          <p>La póliza está cancelada: no admite solicitudes de ajuste de valor.</p>
        </Aviso>
      )}

      {estadoDetalle.tipo === 'ok' && !ajuste.radicada && estadoDetalle.detalle.estado !== 'CANCELADA' && (
        <FormularioAjuste
          valores={ajuste.valores}
          errores={ajuste.errores}
          errorGeneral={ajuste.errorGeneral}
          enviando={ajuste.enviando}
          intentosFallidos={ajuste.intentosFallidos}
          saldoCredito={estadoDetalle.detalle.saldoCredito}
          onCambiar={ajuste.cambiar}
          onEnviar={ajuste.enviar}
        />
      )}
    </>
  );
}
