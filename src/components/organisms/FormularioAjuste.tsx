import { useEffect, useRef, type FormEvent } from 'react';
import type { ErrorGeneral } from '../../application/useAjusteValor';
import { hoyLocal, type CampoAjuste, type ErroresAjuste, type ValoresAjuste } from '../../domain/reglasAjuste';
import { Aviso } from '../atoms/Aviso';
import { Boton } from '../atoms/Boton';
import { mensajeDeCampo, mensajeGeneral } from '../mensajesAjuste';
import { CampoTexto } from '../molecules/CampoTexto';

interface Props {
  valores: ValoresAjuste;
  errores: ErroresAjuste;
  errorGeneral: ErrorGeneral | null;
  enviando: boolean;
  intentosFallidos: number;
  saldoCredito: number | null;
  onCambiar: <K extends CampoAjuste>(campo: K, valor: ValoresAjuste[K]) => void;
  onEnviar: () => void;
}

export function FormularioAjuste({
  valores,
  errores,
  errorGeneral,
  enviando,
  intentosFallidos,
  saldoCredito,
  onCambiar,
  onEnviar,
}: Props) {
  const formulario = useRef<HTMLFormElement>(null);

  // Tras un envío con errores, el foco va al primer campo inválido (WCAG 3.3.1).
  useEffect(() => {
    if (intentosFallidos > 0) {
      formulario.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    }
  }, [intentosFallidos]);

  const error = (campo: CampoAjuste) => {
    const codigo = errores[campo];
    return codigo ? mensajeDeCampo(codigo, saldoCredito) : undefined;
  };

  const alEnviar = (evento: FormEvent) => {
    evento.preventDefault();
    onEnviar();
  };

  return (
    // noValidate: los mensajes son los nuestros y se ven igual en Chrome, Edge y Firefox.
    <form ref={formulario} className="formulario" onSubmit={alEnviar} noValidate aria-labelledby="titulo-formulario">
      <h2 id="titulo-formulario">Solicitud de ajuste de valor</h2>
      <p className="ayuda">Todos los campos son obligatorios.</p>

      {errorGeneral && (
        <Aviso tipo="error">
          <p>{mensajeGeneral(errorGeneral)}</p>
        </Aviso>
      )}

      <CampoTexto
        id="valorAvaluoComercial"
        etiqueta="Valor del avalúo comercial (pesos)"
        ayuda="Según el informe del perito. Solo números, sin decimales."
        inputMode="numeric"
        autoComplete="off"
        required
        value={valores.valorAvaluoComercial}
        onChange={(e) => onCambiar('valorAvaluoComercial', e.target.value)}
        error={error('valorAvaluoComercial')}
      />
      <CampoTexto
        id="fechaAvaluo"
        etiqueta="Fecha del avalúo"
        ayuda="Máximo 12 meses de antigüedad y no posterior a hoy."
        type="date"
        max={hoyLocal()}
        required
        value={valores.fechaAvaluo}
        onChange={(e) => onCambiar('fechaAvaluo', e.target.value)}
        error={error('fechaAvaluo')}
      />
      <CampoTexto
        id="raaPerito"
        etiqueta="RAA del perito"
        ayuda="Registro Abierto de Avaluadores: AVAL- seguido de 8 a 10 dígitos."
        autoComplete="off"
        spellCheck={false}
        required
        value={valores.raaPerito}
        onChange={(e) => onCambiar('raaPerito', e.target.value)}
        error={error('raaPerito')}
      />
      <CampoTexto
        id="valorAseguradoSolicitado"
        etiqueta="Valor asegurado solicitado (pesos)"
        ayuda={
          saldoCredito === null
            ? 'No puede superar el avalúo comercial.'
            : 'No puede superar el avalúo comercial ni ser menor que el saldo del crédito.'
        }
        inputMode="numeric"
        autoComplete="off"
        required
        value={valores.valorAseguradoSolicitado}
        onChange={(e) => onCambiar('valorAseguradoSolicitado', e.target.value)}
        error={error('valorAseguradoSolicitado')}
      />
      <CampoTexto
        id="correoNotificacion"
        etiqueta="Correo de notificación del asegurado"
        type="email"
        // El correo es del asegurado: no se guarda en el autocompletado del equipo compartido.
        autoComplete="off"
        required
        value={valores.correoNotificacion}
        onChange={(e) => onCambiar('correoNotificacion', e.target.value)}
        error={error('correoNotificacion')}
      />

      <div className="campo campo--casilla">
        <input
          id="autorizaTratamientoDatos"
          type="checkbox"
          required
          checked={valores.autorizaTratamientoDatos}
          onChange={(e) => onCambiar('autorizaTratamientoDatos', e.target.checked)}
          aria-invalid={errores.autorizaTratamientoDatos ? true : undefined}
          aria-describedby={errores.autorizaTratamientoDatos ? 'autorizaTratamientoDatos-error' : undefined}
        />
        <label htmlFor="autorizaTratamientoDatos">
          El asegurado autorizó el tratamiento de sus datos personales (Ley 1581 de 2012).
        </label>
        {errores.autorizaTratamientoDatos && (
          <p id="autorizaTratamientoDatos-error" className="error-campo">
            <span aria-hidden="true">⚠ </span>
            {error('autorizaTratamientoDatos')}
          </p>
        )}
      </div>

      {/* aria-disabled en vez de disabled: el botón no pierde el foco mientras se envía. */}
      <Boton type="submit" aria-disabled={enviando || undefined}>
        {enviando ? 'Enviando…' : 'Enviar solicitud'}
      </Boton>
    </form>
  );
}
