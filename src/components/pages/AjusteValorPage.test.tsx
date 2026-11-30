import { screen, waitFor } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { Poliza } from '../../domain/poliza';
import { hoyLocal } from '../../domain/reglasAjuste';
import { obtenerCartera } from '../../infrastructure/mocks/generador';
import { servidorPruebas } from '../../infrastructure/mocks/servidorNode';
import { iniciarSesion, vencerSesion } from '../../infrastructure/mocks/servidorSimulado';
import { revisarAccesibilidad } from '../../test/accesibilidad';
import { renderizar } from '../../test/renderizar';
import { AjusteValorPage } from './AjusteValorPage';

const URL_AJUSTE = '*/api/hogar/v1/polizas/:numeroPoliza/certificados/:certificado/ajustes-valor';

function inmueble(numeroPoliza: string, certificado: string): Poliza {
  return obtenerCartera().find(
    (r) => r.poliza.numeroPoliza === numeroPoliza && r.poliza.certificado === certificado,
  )!.poliza;
}

// VHC-2019-004471/00418: colectiva, valor asegurado 612.000.000, saldo del crédito 287.450.000.
const HERNAN = inmueble('VHC-2019-004471', '00418');

async function abrir(poliza: Poliza = HERNAN) {
  const usuario = userEvent.setup();
  const vista = renderizar(<AjusteValorPage poliza={poliza} onVolver={() => {}} />);
  await screen.findByRole('form', { name: 'Solicitud de ajuste de valor' });
  return { usuario, ...vista };
}

async function diligenciar(usuario: UserEvent, cambios: Partial<Record<string, string>> = {}) {
  const valores = {
    avaluo: '702000000',
    fecha: hoyLocal(),
    raa: 'AVAL-1023456789',
    solicitado: '690000000',
    correo: 'hgonzalez@correo.com.co',
    ...cambios,
  };
  await usuario.type(screen.getByLabelText('Valor del avalúo comercial (pesos)'), valores.avaluo);
  await usuario.type(screen.getByLabelText('Fecha del avalúo'), valores.fecha);
  await usuario.type(screen.getByLabelText('RAA del perito'), valores.raa);
  await usuario.type(screen.getByLabelText('Valor asegurado solicitado (pesos)'), valores.solicitado);
  await usuario.type(screen.getByLabelText('Correo de notificación del asegurado'), valores.correo);
  await usuario.click(screen.getByLabelText(/autorizó el tratamiento de sus datos/));
}

const enviar = (usuario: UserEvent) => usuario.click(screen.getByRole('button', { name: 'Enviar solicitud' }));

describe('AjusteValorPage', () => {
  it('muestra el detalle del endpoint 2 de solo lectura, con las observaciones como texto', async () => {
    await abrir();

    expect(screen.getByText('$ 287.450.000', { normalizer: (t) => t.replace(/\s/g, ' ') })).toBeInTheDocument();
    // "<2 mm>" se ve literal: no se interpreta como HTML.
    expect(screen.getByText(/fisuras menores <2 mm> en muro norte/)).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Asegurado' })).not.toBeInTheDocument();
  });

  it('valida en el cliente y mueve el foco al primer campo con error', async () => {
    const { usuario } = await abrir();

    await enviar(usuario);

    const avaluo = screen.getByLabelText('Valor del avalúo comercial (pesos)');
    expect(avaluo).toHaveAttribute('aria-invalid', 'true');
    expect(avaluo).toHaveAccessibleDescription(/Este campo es obligatorio/);
    await waitFor(() => expect(avaluo).toHaveFocus());
    expect(screen.getByLabelText(/autorizó el tratamiento/)).toHaveAccessibleDescription(/Debes confirmar/);
  });

  it('rechaza sobreseguro y valor menor que el saldo del crédito antes de llamar a la API', async () => {
    const llamadas = vi.fn();
    servidorPruebas.events.on('request:start', llamadas);
    const { usuario } = await abrir();
    llamadas.mockClear();

    await diligenciar(usuario, { solicitado: '702000001' });
    await enviar(usuario);
    expect(screen.getByLabelText('Valor asegurado solicitado (pesos)')).toHaveAccessibleDescription(/sobreseguro/);

    const solicitado = screen.getByLabelText('Valor asegurado solicitado (pesos)');
    await usuario.clear(solicitado);
    await usuario.type(solicitado, '200000000');
    await enviar(usuario);
    expect(solicitado).toHaveAccessibleDescription(/menor que el saldo del crédito \(\$\s287\.450\.000\)/);

    expect(llamadas).not.toHaveBeenCalled();
    servidorPruebas.events.removeAllListeners();
  });

  it('radica la solicitud y muestra el número de radicado', async () => {
    const { usuario } = await abrir();

    await diligenciar(usuario);
    await enviar(usuario);

    expect(await screen.findByText(/Solicitud radicada con el número AJV-2026-\d{7}\./)).toBeInTheDocument();
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });

  it('muestra los errores 422 de la API junto a su campo', async () => {
    servidorPruebas.use(
      http.post(URL_AJUSTE, () =>
        HttpResponse.json(
          { codigo: 'VALIDACION', mensaje: '', campos: [{ campo: 'raaPerito', codigo: 'RAA_INVALIDO' }] },
          { status: 422 },
        ),
      ),
    );
    const { usuario } = await abrir();

    await diligenciar(usuario);
    await enviar(usuario);

    const raa = screen.getByLabelText('RAA del perito');
    await waitFor(() => expect(raa).toHaveAttribute('aria-invalid', 'true'));
    expect(raa).toHaveAccessibleDescription(/AVAL- seguido de 8 a 10 dígitos, por ejemplo/);
    await waitFor(() => expect(raa).toHaveFocus());
  });

  it('informa 409 cuando el inmueble ya tiene una solicitud en curso', async () => {
    const { usuario } = await abrir(inmueble('VHC-2019-004471', '00419')); // sembrada como "en curso"

    await diligenciar(usuario, { solicitado: '198500000', avaluo: '200000000' });
    await enviar(usuario);

    expect(await screen.findByRole('alert')).toHaveTextContent('ya tiene una solicitud de ajuste sin resolver');
  });

  it('si la sesión vence no pierde lo diligenciado y permite reenviar tras iniciar sesión', async () => {
    const { usuario } = await abrir();
    await diligenciar(usuario);

    vencerSesion();
    await enviar(usuario);

    expect(await screen.findByRole('alert')).toHaveTextContent('Tu sesión venció. Lo que diligenciaste sigue aquí');
    expect(screen.getByLabelText('Valor del avalúo comercial (pesos)')).toHaveValue('702000000');
    expect(screen.getByLabelText('Correo de notificación del asegurado')).toHaveValue('hgonzalez@correo.com.co');
    expect(screen.getByLabelText(/autorizó el tratamiento/)).toBeChecked();
    expect(localStorage.length + sessionStorage.length).toBe(0);

    iniciarSesion();
    await enviar(usuario);

    expect(await screen.findByText(/Solicitud radicada con el número AJV-2026-/)).toBeInTheDocument();
  });

  it('no muestra el formulario para pólizas canceladas', async () => {
    renderizar(<AjusteValorPage poliza={inmueble('VHC-2019-004471', '00420')} onVolver={() => {}} />);

    expect(await screen.findByText(/La póliza está cancelada/)).toBeInTheDocument();
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });

  it('pasa la revisión automática de accesibilidad (axe), también con errores visibles', async () => {
    const { usuario, container } = await abrir();
    expect(await revisarAccesibilidad(container)).toEqual([]);

    await enviar(usuario);
    expect(await revisarAccesibilidad(container)).toEqual([]);
  });
});
