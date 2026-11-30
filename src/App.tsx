import { useCallback, useState } from 'react';
import type { Poliza } from './domain/poliza';
import { AjusteValorPage } from './components/pages/AjusteValorPage';
import { CarteraPage } from './components/pages/CarteraPage';

/**
 * Navegación por estado en memoria (sin router): ningún dato del inmueble ni de la
 * búsqueda queda en la dirección de la página ni en el historial (Ley 1581).
 * El criterio de búsqueda vive aquí para conservarlo al volver de Ajuste de valor.
 */
export default function App() {
  const [texto, setTexto] = useState('');
  const [pagina, setPagina] = useState(1);
  const [seleccion, setSeleccion] = useState<Poliza | null>(null);
  const [haNavegado, setHaNavegado] = useState(false);

  const cambiarTexto = useCallback((valor: string) => {
    setTexto(valor);
    setPagina(1);
  }, []);

  const seleccionar = useCallback((poliza: Poliza) => {
    setSeleccion(poliza);
    setHaNavegado(true);
  }, []);

  return (
    <>
      <a className="saltar" href="#contenido">
        Saltar al contenido
      </a>
      <header className="encabezado">
        <p>Aseguradora Andina de Hogar · Portal de Intermediarios</p>
      </header>
      <main id="contenido" className="contenido">
        {seleccion ? (
          <AjusteValorPage poliza={seleccion} onVolver={() => setSeleccion(null)} />
        ) : (
          <CarteraPage
            texto={texto}
            pagina={pagina}
            onCambiarTexto={cambiarTexto}
            onCambiarPagina={setPagina}
            onSeleccionar={seleccionar}
            enfocarTitulo={haNavegado}
          />
        )}
      </main>
    </>
  );
}
