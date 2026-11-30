import { memo } from 'react';
import { claveInmueble, type Poliza } from '../../domain/poliza';
import { Boton } from '../atoms/Boton';
import { DocumentoEnmascarado } from '../atoms/DocumentoEnmascarado';
import { EstadoPoliza } from '../atoms/EstadoPoliza';
import { formatearFecha, formatearPesos } from '../formato';

interface Props {
  polizas: Poliza[];
  onSeleccionar: (poliza: Poliza) => void;
}

function TablaPolizasBase({ polizas, onSeleccionar }: Props) {
  return (
    <div className="tabla-contenedor">
      <table className="tabla">
        <caption className="sr-only">Inmuebles asegurados</caption>
        <thead>
          <tr>
            <th scope="col">Póliza</th>
            <th scope="col">Certificado</th>
            <th scope="col">Asegurado</th>
            <th scope="col">Documento</th>
            <th scope="col">Dirección</th>
            <th scope="col">Ciudad</th>
            <th scope="col" className="numero">Valor asegurado</th>
            <th scope="col">Fin de vigencia</th>
            <th scope="col">Estado</th>
            <th scope="col"><span className="sr-only">Acción</span></th>
          </tr>
        </thead>
        <tbody>
          {polizas.map((p) => (
            // Póliza + certificado: el número de póliza se repite en las colectivas (INC-2026-1187, línea 25).
            <tr key={claveInmueble(p)}>
              <td>{p.numeroPoliza}</td>
              <td>{p.certificado}</td>
              <td>{p.asegurado}</td>
              <td><DocumentoEnmascarado documento={p.documentoAsegurado} /></td>
              <td>{p.direccion}</td>
              <td>{p.ciudad}</td>
              <td className="numero">{formatearPesos(p.valorAsegurado)}</td>
              <td><time dateTime={p.finVigencia}>{formatearFecha(p.finVigencia)}</time></td>
              <td><EstadoPoliza estado={p.estado} /></td>
              <td>
                <Boton
                  variante="secundario"
                  onClick={() => onSeleccionar(p)}
                  aria-label={`Ajustar valor de ${p.numeroPoliza} certificado ${p.certificado}, ${p.asegurado}`}
                >
                  Ajustar valor
                </Boton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** memo: no se vuelve a renderizar la tabla si las filas no cambian (p. ej. al escribir). */
export const TablaPolizas = memo(TablaPolizasBase);
