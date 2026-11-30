import type { DetalleInmueble, Poliza } from '../../domain/poliza';
import { DocumentoEnmascarado } from '../atoms/DocumentoEnmascarado';
import { EstadoPoliza } from '../atoms/EstadoPoliza';
import { formatearFecha, formatearPesos } from '../formato';

const TIPO: Record<Poliza['tipo'], string> = {
  INDIVIDUAL: 'Individual',
  COLECTIVA_DEUDORES: 'Colectiva de deudores',
};

interface Props {
  poliza: Poliza;
  /** Detalle del endpoint 2; mientras llega se muestran los datos de la fila. */
  detalle?: DetalleInmueble;
}

/** Resumen de solo lectura del inmueble seleccionado. */
export function ResumenInmueble({ poliza, detalle }: Props) {
  const p = detalle ?? poliza;
  return (
    <section className="resumen" aria-labelledby="titulo-resumen">
      <h2 id="titulo-resumen">Inmueble asegurado</h2>
      <dl>
        <div><dt>Póliza</dt><dd>{p.numeroPoliza}</dd></div>
        <div><dt>Certificado</dt><dd>{p.certificado}</dd></div>
        <div><dt>Tipo</dt><dd>{TIPO[p.tipo]}</dd></div>
        <div><dt>Tomador</dt><dd>{p.tomador}</dd></div>
        <div><dt>Asegurado</dt><dd>{p.asegurado}</dd></div>
        <div><dt>Documento</dt><dd><DocumentoEnmascarado documento={p.documentoAsegurado} /></dd></div>
        <div><dt>Dirección</dt><dd>{p.direccion}, {p.ciudad}</dd></div>
        <div><dt>Matrícula inmobiliaria</dt><dd>{p.matriculaInmobiliaria}</dd></div>
        <div><dt>Valor asegurado actual</dt><dd>{formatearPesos(p.valorAsegurado)}</dd></div>
        <div><dt>Fin de vigencia</dt><dd><time dateTime={p.finVigencia}>{formatearFecha(p.finVigencia)}</time></dd></div>
        <div><dt>Estado</dt><dd><EstadoPoliza estado={p.estado} /></dd></div>
        {detalle && (
          <>
            <div>
              <dt>Avalúo vigente</dt>
              <dd>
                {formatearPesos(detalle.valorAvaluoVigente)} ({formatearFecha(detalle.fechaAvaluoVigente)})
              </dd>
            </div>
            {detalle.saldoCredito !== null && (
              <div><dt>Saldo del crédito</dt><dd>{formatearPesos(detalle.saldoCredito)}</dd></div>
            )}
            <div className="resumen__ancho">
              <dt>Observaciones de la inspección</dt>
              {/* Texto libre del inspector: se muestra como texto (React lo escapa); nunca como HTML. */}
              <dd>{detalle.observacionesInspeccion}</dd>
            </div>
          </>
        )}
      </dl>
    </section>
  );
}
