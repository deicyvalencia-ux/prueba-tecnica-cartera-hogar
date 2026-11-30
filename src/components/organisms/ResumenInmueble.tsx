import type { Poliza } from '../../domain/poliza';
import { DocumentoEnmascarado } from '../atoms/DocumentoEnmascarado';
import { EstadoPoliza } from '../atoms/EstadoPoliza';
import { formatearFecha, formatearPesos } from '../formato';

const TIPO: Record<Poliza['tipo'], string> = {
  INDIVIDUAL: 'Individual',
  COLECTIVA_DEUDORES: 'Colectiva de deudores',
};

/** Resumen de solo lectura del inmueble seleccionado. */
export function ResumenInmueble({ poliza }: { poliza: Poliza }) {
  return (
    <section className="resumen" aria-labelledby="titulo-resumen">
      <h2 id="titulo-resumen">Inmueble asegurado</h2>
      <dl>
        <div><dt>Póliza</dt><dd>{poliza.numeroPoliza}</dd></div>
        <div><dt>Certificado</dt><dd>{poliza.certificado}</dd></div>
        <div><dt>Tipo</dt><dd>{TIPO[poliza.tipo]}</dd></div>
        <div><dt>Tomador</dt><dd>{poliza.tomador}</dd></div>
        <div><dt>Asegurado</dt><dd>{poliza.asegurado}</dd></div>
        <div><dt>Documento</dt><dd><DocumentoEnmascarado documento={poliza.documentoAsegurado} /></dd></div>
        <div><dt>Dirección</dt><dd>{poliza.direccion}, {poliza.ciudad}</dd></div>
        <div><dt>Matrícula inmobiliaria</dt><dd>{poliza.matriculaInmobiliaria}</dd></div>
        <div><dt>Valor asegurado</dt><dd>{formatearPesos(poliza.valorAsegurado)}</dd></div>
        <div><dt>Fin de vigencia</dt><dd><time dateTime={poliza.finVigencia}>{formatearFecha(poliza.finVigencia)}</time></dd></div>
        <div><dt>Estado</dt><dd><EstadoPoliza estado={poliza.estado} /></dd></div>
      </dl>
    </section>
  );
}
