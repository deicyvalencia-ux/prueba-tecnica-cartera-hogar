import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ProveedorRepositorio } from './application/RepositorioContext';
import { PolizasHttp } from './infrastructure/http/PolizasHttp';
import './components/estilos.css';

async function iniciar() {
  // No hay back-end real: la API simulada se activa salvo que VITE_API_SIMULADA=false.
  if (import.meta.env.VITE_API_SIMULADA !== 'false') {
    const { iniciarApiSimulada } = await import('./infrastructure/mocks/navegador');
    await iniciarApiSimulada();
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <ProveedorRepositorio repositorio={new PolizasHttp()}>
        <App />
      </ProveedorRepositorio>
    </React.StrictMode>,
  );
}

void iniciar();
