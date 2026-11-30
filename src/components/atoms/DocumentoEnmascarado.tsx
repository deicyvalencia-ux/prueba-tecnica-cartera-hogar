/**
 * Muestra el documento tal como llega enmascarado de la API. Al lector de pantalla
 * le dice "terminado en 4821" en lugar de deletrear "X X X X X X 4 8 2 1".
 */
export function DocumentoEnmascarado({ documento }: { documento: string }) {
  return (
    <>
      <span aria-hidden="true">{documento}</span>
      <span className="sr-only">terminado en {documento.slice(-4)}</span>
    </>
  );
}
