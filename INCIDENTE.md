# INC-2026-1187 · Consulta de cartera v1

**Reporte (sucursal Chapinero):** al buscar por apellido, a veces la lista muestra pólizas de otra persona; un asesor casi pide el ajuste sobre el inmueble equivocado. Además, después de media hora de uso la pestaña se pone lenta.

Hay **dos síntomas con causas distintas**: (1) lista equivocada y (2) lentitud progresiva. Las líneas citadas son las del registro del puesto CHA-07 (sección 4.1 del enunciado).

## Hipótesis y evidencia

| # | Hipótesis | Líneas que la confirman o descartan | Veredicto |
|---|---|---|---|
| H1 | **Condición de carrera:** se lanza una petición por tecla y la respuesta que llega última reemplaza a las demás, aunque sea de una búsqueda vieja | 33: `onChange` llama `buscarPolizas` en cada tecla, sin espera. 2-7: seis peticiones en 0,9 s (`gon` … `gonzalez`). 8-20: llegan en orden inverso (#486 primero, #481 al final) y **cada una** se renderiza (líneas 9, 11, 15, 17, 20), con el campo siempre en "gonzalez". 32: `.then(d => setResultados(d.items))` aplica cualquier respuesta sin comprobar a qué búsqueda pertenece. 21-22: el asesor abre la fila 1, que era de `q=gon` (Gonzalo Ortiz Peña), cuando buscaba a Hernán González Rueda | **Confirmada. Causa raíz del síntoma 1** |
| H2 | La red lenta de la sucursal hace visible la carrera | 34: con `q` de 3 letras el p95 es 2.150 ms frente a 240 ms en general: las búsquedas cortas (las primeras teclas) son las más lentas y llegan al final. 37: 651 KB tardan 6,8 s. 38: Chrome y Firefox fallan igual en la sucursal; en la sede principal (100 Mbps) no se reporta, porque allí las respuestas llegan antes de la siguiente tecla | **Confirmada como factor agravante**, no como causa: con red rápida el defecto sigue en el código |
| H3 | **Fuga de memoria por listeners de scroll** | 31: `useEffect(() => { window.addEventListener('scroll', cargarMas); }, [resultados])` agrega un listener cada vez que cambian los resultados y no tiene función de limpieza. 27-29: listeners 3 → 61 → 118 y heap 142 → 318 → 586 MB en 30 min. 30: 41.230 nodos DOM desacoplados (cada listener retiene el cierre con la lista anterior). 39: reiniciar el navegador quita la lentitud por un rato | **Confirmada. Causa raíz del síntoma 2** |
| H4 | Respuestas y listas demasiado grandes | 2-7 y 37: `tamano=500` en todas las consultas. 16 y 18: 538 KB y 651 KB. 19: tarea larga de 456 ms en el hilo principal al renderizar 500 filas | **Confirmada como agravante** de ambos síntomas: alarga la ventana de la carrera y bloquea la interfaz. Además incumple el objetivo de primera página en menos de 2 s |
| H5 | `key` duplicada en la lista provoca filas mezcladas | 25: "two children with the same key `VHC-2019-004471`" ×235 (se usa el número de póliza como key, que se repite en las colectivas). 26: el asesor no reportó problemas con esa búsqueda | **Defecto real pero no es la causa del incidente**: puede hacer que React reutilice mal las filas, pero en esta búsqueda no hubo síntoma visible y la fila equivocada de la línea 21 se explica por H1 |
| H6 | Errores no manejados (429) | 12: #484 responde 429 con `Retry-After: 1`. 13: `Uncaught (in promise)`: nadie captura el error | **Defecto secundario**: es consecuencia de H1 (seis peticiones por segundo por puesto) y deja al asesor sin mensaje |
| H7 | Falla del servidor o cambio en la API | 34: 5xx de 0,02 %. 40: sin cambios en la API desde agosto | **Descartada** |
| H8 | Problema de un navegador concreto | 1, 38: Edge 130, Chrome 131 y Firefox 132 tienen el mismo síntoma | **Descartada** |
| H9 | CSP o recursos faltantes | 35: se bloquea un script de analítica externa (comportamiento correcto de la CSP). 36: falta `favicon.ico` | **Descartada: ruido** sin relación con los síntomas |

## Causa raíz

1. **Lista equivocada:** el componente de búsqueda dispara una petición por cada tecla (línea 33) y aplica la respuesta que llegue, sin cancelar las anteriores ni comprobar que corresponda al texto actual (línea 32). Las búsquedas cortas son las más lentas (línea 34), así que llegan al final y sobrescriben los resultados correctos.
2. **Lentitud progresiva:** el efecto que registra el listener de scroll no tiene limpieza y se vuelve a ejecutar con cada cambio de resultados (línea 31). Los listeners y la memoria que retienen crecen sin límite (líneas 27-30).

## Impacto

- **Negocio y riesgo legal:** solicitudes de ajuste sobre un inmueble distinto del esperado (líneas 21-22), que es uno de los reprocesos que ya reporta el área (sección 2), y exposición de datos de un asegurado a quien atiende a otro cliente (Ley 1581).
- **Operación:** con 586 MB a los 33 minutos de sesión, la pestaña supera por mucho el límite de 200 MB por jornada en equipos de 4 GB; los asesores reinician el navegador para seguir (línea 39).
- **Red:** cada tecla descarga hasta 651 KB por un canal de 4 Mbps compartido por 10 a 15 puestos, y genera 429.

## Cómo lo previene esta solución

| Causa | Prevención | Dónde | Prueba |
|---|---|---|---|
| H1 Petición por tecla | Espera de 300 ms sin teclear y mínimo 3 caracteres | `useValorDiferido.ts`, `useBuscarPolizas.ts` | "no consulta con menos de 3 caracteres" |
| H1 Respuestas viejas | `AbortController` cancela la petición anterior al cambiar el criterio, y cada resultado guarda el criterio que lo produjo: solo se muestra si coincide con el texto y la página actuales. Mientras no coinciden se muestra "Cargando", nunca filas de otra búsqueda | `useBuscarPolizas.ts` | "INC-2026-1187: una respuesta lenta de una búsqueda anterior no reemplaza la actual" |
| H3 Listeners sin limpieza | No hay scroll infinito ni listeners globales; todo efecto con suscripción o temporizador devuelve su limpieza | `useBuscarPolizas.ts`, `useValorDiferido.ts`, `useAjusteValor.ts` | Revisión de código (ver RIESGOS.md, R-03) |
| H4 Payload y render grandes | Páginas de 50 (18 KB en la API simulada; unos 65 KB con 1,3 KB por ítem del contrato) y tabla de 50 filas con `memo` | `TAMANO_PAGINA`, `TablaPolizas.tsx` | `TablaPolizas.rendimiento.test.tsx` |
| H5 Key duplicada | `key` = póliza + certificado | `claveInmueble()` en `domain/poliza.ts` | "usa póliza + certificado como key" |
| H6 429 sin manejar | Todo error se convierte en `ErrorApi` y se muestra con mensaje y botón Reintentar, incluido el tiempo de `Retry-After` | `clienteHttp.ts`, `CarteraPage.tsx` | "indica cuánto esperar cuando la API responde 429" |

Además, el botón de cada fila nombra la póliza, el certificado y el asegurado, y la pantalla de Ajuste repite esos datos en el título y el resumen, para que el asesor confirme el inmueble antes de diligenciar.
