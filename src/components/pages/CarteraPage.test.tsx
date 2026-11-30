import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Poliza } from '../../domain/poliza';
import { obtenerCartera } from '../../infrastructure/mocks/generador';
import { servidorPruebas } from '../../infrastructure/mocks/servidorNode';
import { vencerSesion } from '../../infrastructure/mocks/servidorSimulado';
import { revisarAccesibilidad } from '../../test/accesibilidad';
import { renderizar } from '../../test/renderizar';
import { CarteraPage } from './CarteraPage';

const URL_POLIZAS = '*/api/hogar/v1/polizas';

/** Envoltorio con el estado que en la app real vive en App.tsx. */
function CarteraConEstado({ onSeleccionar = () => {} }: { onSeleccionar?: (p: Poliza) => void }) {
  const [texto, setTexto] = useState('');
  const [pagina, setPagina] = useState(1);
  return (
    <CarteraPage
      texto={texto}
      pagina={pagina}
      onCambiarTexto={(t) => {
        setTexto(t);
        setPagina(1);
      }}
      onCambiarPagina={setPagina}
      onSeleccionar={onSeleccionar}
    />
  );
}

function filasDeDatos() {
  return within(screen.getByRole('table')).getAllByRole('row').slice(1);
}

const estado = () => screen.getByRole('status');

afterEach(() => vi.restoreAllMocks());

describe('CarteraPage', () => {
  it('muestra el estado de carga y luego la primera página de 50 inmuebles', async () => {
    renderizar(<CarteraConEstado />);

    expect(estado()).toHaveTextContent('Cargando inmuebles…');
    expect(await screen.findByRole('table', { name: 'Inmuebles asegurados' })).toBeInTheDocument();
    expect(filasDeDatos()).toHaveLength(50);
    expect(estado()).toHaveTextContent('Mostrando 1–50 de 50.000 inmuebles.');
  });

  it('muestra en cada fila los campos pedidos, con valor en pesos y fecha legible', async () => {
    renderizar(<CarteraConEstado />);
    await screen.findByRole('table');

    const fila = filasDeDatos()[1];
    const celdas = within(fila).getAllByRole('cell');
    expect(celdas[0]).toHaveTextContent('VHC-2019-004471');
    expect(celdas[1]).toHaveTextContent('00418');
    expect(celdas[2]).toHaveTextContent('Hernán González Rueda');
    expect(celdas[3]).toHaveTextContent('terminado en 7730');
    expect(celdas[4]).toHaveTextContent('Cra 7 # 140-22 Casa 3');
    expect(celdas[5]).toHaveTextContent('Bogotá');
    expect(celdas[6].textContent).toMatch(/\$\s?612\.000\.000/);
    expect(celdas[7]).toHaveTextContent('01/12/2026');
  });

  it('distingue los estados en mora y cancelada con texto, no solo con color', async () => {
    renderizar(<CarteraConEstado />);
    await screen.findByRole('table');

    expect(within(filasDeDatos()[2]).getByText('En mora')).toBeInTheDocument();
    expect(within(filasDeDatos()[5]).getByText('Cancelada')).toBeInTheDocument();
  });

  it('usa póliza + certificado como key: sin advertencias de React con pólizas colectivas', async () => {
    const consola = vi.spyOn(console, 'error').mockImplementation(() => {});
    const usuario = userEvent.setup();
    renderizar(<CarteraConEstado />);

    await usuario.type(screen.getByRole('searchbox', { name: 'Buscar inmueble' }), 'VHC-2019-004471');
    await waitFor(() => expect(estado()).toHaveTextContent('de 236 inmuebles'));

    // React avisa por console.error "Encountered two children with the same key" (línea 25 del log).
    expect(consola).not.toHaveBeenCalled();
  });

  it('muestra el estado vacío cuando la búsqueda no tiene resultados', async () => {
    const usuario = userEvent.setup();
    renderizar(<CarteraConEstado />);

    await usuario.type(screen.getByRole('searchbox'), 'zzzzzz');

    await waitFor(() => expect(estado()).toHaveTextContent('No hay inmuebles que coincidan con «zzzzzz».'));
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('no consulta con menos de 3 caracteres', async () => {
    const usuario = userEvent.setup();
    renderizar(<CarteraConEstado />);
    await screen.findByRole('table');

    await usuario.type(screen.getByRole('searchbox'), 'go');

    expect(estado()).toHaveTextContent('Escribe al menos 3 caracteres para buscar.');
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('muestra el estado de error y permite reintentar', async () => {
    servidorPruebas.use(
      http.get(URL_POLIZAS, () => HttpResponse.json({ codigo: 'ERROR_INTERNO' }, { status: 500 }), { once: true }),
    );
    const usuario = userEvent.setup();
    renderizar(<CarteraConEstado />);

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo consultar la cartera.');
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('explica cómo seguir si la sesión venció (401)', async () => {
    vencerSesion();
    renderizar(<CarteraConEstado />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Tu sesión venció');
  });

  it('indica cuánto esperar cuando la API responde 429', async () => {
    servidorPruebas.use(
      http.get(URL_POLIZAS, () =>
        HttpResponse.json({ codigo: 'DEMASIADAS_PETICIONES' }, { status: 429, headers: { 'Retry-After': '2' } }),
      ),
    );
    renderizar(<CarteraConEstado />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Espera 2 s');
  });

  it('INC-2026-1187: una respuesta lenta de una búsqueda anterior no reemplaza la actual', async () => {
    const [gonzalo, hernan] = [
      obtenerCartera()[10].poliza,
      obtenerCartera()[1].poliza, // Hernán González Rueda
    ];
    servidorPruebas.use(
      http.get(URL_POLIZAS, async ({ request }) => {
        const q = new URL(request.url).searchParams.get('q');
        if (q === 'gon') {
          await delay(600); // como #481 en el log: la búsqueda corta tarda más
          return HttpResponse.json({ total: 1, pagina: 1, tamano: 50, items: [{ ...gonzalo, asegurado: 'Gonzalo Ortiz Peña' }] });
        }
        if (q === 'gonzalez') {
          return HttpResponse.json({ total: 1, pagina: 1, tamano: 50, items: [hernan] });
        }
        return HttpResponse.json({ total: 0, pagina: 1, tamano: 50, items: [] });
      }),
    );
    const usuario = userEvent.setup();
    renderizar(<CarteraConEstado />);
    const campo = screen.getByRole('searchbox');

    await usuario.type(campo, 'gon');
    await new Promise((r) => setTimeout(r, 350)); // pasa el debounce: sale la petición lenta de "gon"
    await usuario.type(campo, 'zalez');

    expect(await screen.findByText('Hernán González Rueda')).toBeInTheDocument();
    await new Promise((r) => setTimeout(r, 700)); // da tiempo a que "gon" habría respondido

    expect(screen.queryByText('Gonzalo Ortiz Peña')).not.toBeInTheDocument();
    expect(filasDeDatos()).toHaveLength(1);
  });

  it('al seleccionar una fila entrega exactamente ese inmueble', async () => {
    const onSeleccionar = vi.fn();
    const usuario = userEvent.setup();
    renderizar(<CarteraConEstado onSeleccionar={onSeleccionar} />);
    await screen.findByRole('table');

    await usuario.click(
      screen.getByRole('button', { name: 'Ajustar valor de VHC-2019-004471 certificado 00419, Luz Dary Gómez Ortiz' }),
    );

    expect(onSeleccionar).toHaveBeenCalledWith(
      expect.objectContaining({ numeroPoliza: 'VHC-2019-004471', certificado: '00419' }),
    );
  });

  it('pasa la revisión automática de accesibilidad (axe) con la tabla cargada', async () => {
    const { container } = renderizar(<CarteraConEstado />);
    await screen.findByRole('table');

    expect(await revisarAccesibilidad(container)).toEqual([]);
  });

  it('pasa a la página siguiente', async () => {
    const usuario = userEvent.setup();
    renderizar(<CarteraConEstado />);
    await screen.findByRole('table');

    await usuario.click(screen.getByRole('button', { name: 'Siguiente' }));

    await waitFor(() => expect(estado()).toHaveTextContent('Mostrando 51–100 de 50.000 inmuebles.'));
    expect(screen.getByText('Página 2 de 1.000')).toBeInTheDocument();
  });
});
