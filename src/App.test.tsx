import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from './App';
import { renderizar } from './test/renderizar';

describe('App', () => {
  it('al seleccionar una fila abre Ajuste de valor con los datos de ese inmueble', async () => {
    const usuario = userEvent.setup();
    renderizar(<App />);
    await screen.findByRole('table');

    await usuario.click(
      screen.getByRole('button', { name: /Ajustar valor de VHC-2019-004471 certificado 00418/ }),
    );

    const titulo = screen.getByRole('heading', { level: 1, name: /Ajuste de valor · VHC-2019-004471 \/ 00418/ });
    expect(titulo).toHaveFocus();
    expect(screen.getByText('Hernán González Rueda')).toBeInTheDocument();
    expect(screen.getByText('50N-20411876')).toBeInTheDocument();
  });

  it('al volver conserva la búsqueda y enfoca el título de Cartera', async () => {
    const usuario = userEvent.setup();
    renderizar(<App />);
    await usuario.type(screen.getByRole('searchbox'), 'gonzalez rueda');
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/^Mostrando .* de \d+ inmuebles\.$/));
    await usuario.click(screen.getByRole('button', { name: /Hernán González Rueda/ }));

    await usuario.click(screen.getByRole('button', { name: 'Volver a Cartera' }));

    expect(screen.getByRole('heading', { level: 1, name: 'Cartera' })).toHaveFocus();
    expect(screen.getByRole('searchbox')).toHaveValue('gonzalez rueda');
    expect(await screen.findByRole('button', { name: /Hernán González Rueda/ })).toBeInTheDocument();
  });

  it('no guarda datos en la dirección de la página ni en el almacenamiento del navegador', async () => {
    const usuario = userEvent.setup();
    const urlInicial = window.location.href;
    renderizar(<App />);
    await usuario.type(screen.getByRole('searchbox'), 'gonzalez');
    await usuario.click((await screen.findAllByRole('button', { name: /Ajustar valor/ }))[0]);

    expect(window.location.href).toBe(urlInicial);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });
});
