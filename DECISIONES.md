# Registro de decisiones — DS-FE-20261119-j2m9
Inicio: 2026-11-30 10:11 · Fin de la Parte 1: 2026-11-30 11:01 · Fin de la Parte 2: 2026-11-30 11:34 · Fin: 2026-11-30 11:55

## Supuestos
| # | Supuesto | Por qué lo asumí | Qué cambiaría si es falso |
|---|---|---|---|
| 1 | La búsqueda exige mínimo 3 caracteres | El APM muestra que las consultas de 1 a 3 letras son las más lentas (p95 2,15 s) y devuelven demasiados resultados para ser útiles | Se quitaría el mínimo y se confiaría solo en el debounce |
| 2 | El ordenamiento por finVigencia es ascendente también con `q` | El enunciado lo define sin `q`; con `q` no dice nada | Se ordenaría por relevancia |
| 3 | La cartera del intermediario es la misma para todos los usuarios simulados | No hay perfiles de intermediario en el contrato | Habría que filtrar por intermediario en el servidor |
| 4 | La sesión la renueva cualquier petición, incluida una búsqueda | Contrato: "cualquier petición autenticada renueva la sesión" | Habría que enviar una petición de latido |
| 5 | Una póliza CANCELADA no admite ajuste de valor; EN_MORA sí | El glosario dice que en mora la cobertura sigue hasta 30 días; cancelada no tiene cobertura | Se mostraría el formulario también para canceladas (D-16) |
| 6 | "Máximo 12 meses" significa que un avalúo de hace exactamente 12 meses todavía se acepta | El enunciado dice "máximo", que incluye el límite | Se cambiaría `<` por `<=` en `validarAjuste` |

## Decisiones

### D-01 React 18 con Vite y TypeScript
- **Tema:** stack
- **Contexto:** hay que construir la aplicación cliente desde cero; el enunciado permite Angular, React o Vue, con TypeScript o JavaScript.
- **Alternativas consideradas:**
  - Create React App: fue la herramienta estándar, pero está descontinuada y su servidor de desarrollo y build son lentos.
  - Next.js: aporta renderizado en servidor y enrutamiento, que este módulo no necesita porque no hay back-end real; suma complejidad.
  - JavaScript sin tipos: menos configuración, pero los contratos de la API (sección 4.2) no quedan verificados al compilar.
- **Decisión:** React 18.3 + Vite + TypeScript en modo estricto.
- **Por qué:** Vite arranca y compila rápido, genera un bundle estático compatible con `script-src 'self'` y es el punto de partida recomendado hoy para React. TypeScript permite tipar las respuestas de los 3 endpoints.
- **Consecuencias y trade-offs:** gano tipado del contrato y builds rápidos; acepto escribir tipos para los datos de la API.
- **Dónde se ve:** `package.json`, `vite.config.ts`, `tsconfig.json`.

### D-02 Vitest, Testing Library y jsdom para las pruebas
- **Tema:** pruebas
- **Contexto:** las pruebas deben ejecutarse con un solo comando documentado (sección 7) y cubrir componentes.
- **Alternativas consideradas:**
  - Jest + ts-jest o Babel: muy usado, pero exige configurar la transformación de TypeScript y JSX aparte de Vite, y es más lento.
  - Pruebas end-to-end con Playwright o Cypress: prueban en navegadores reales, pero son más lentas de escribir y ejecutar para el tiempo disponible.
- **Decisión:** Vitest con entorno jsdom, React Testing Library y los matchers de jest-dom.
- **Por qué:** Vitest reutiliza la configuración de Vite, ejecuta TypeScript sin pasos extra y Testing Library prueba lo que ve el usuario (roles y etiquetas accesibles), que ayuda también con WCAG.
- **Consecuencias y trade-offs:** jsdom no es un navegador real: no mide layout ni rendimiento real de Chrome, Edge o Firefox.
- **Dónde se ve:** `vite.config.ts` (bloque `test`), `src/test/setup.ts`, script `npm test`.

### D-03 Arquitectura: hexagonal en el núcleo y Atomic Design en la interfaz
- **Tema:** arquitectura
- **Contexto:** hay reglas de negocio (sobreseguro, saldo del crédito, avalúo de 12 meses), un contrato HTTP con muchos casos de error y un incidente cuya causa está en cómo la interfaz mezcla `fetch` con el estado. Además, la pantalla "Solicitudes radicadas" la agregará un desarrollador junior.
- **Alternativas consideradas:**
  - Carpetas por funcionalidad (`cartera/`, `ajuste/`): la más simple, pero deja las reglas y las llamadas HTTP mezcladas con los componentes.
  - Carpetas por capas técnicas (`components/`, `services/`, `hooks/`): conocida, pero obliga a tocar varias carpetas por pantalla y no separa el dominio.
  - Clean Architecture completa: desacopla más, pero agrega capas (entidades, casos de uso, presentadores) que no se justifican en 2 horas.
  - Feature-Sliced Design: pensada para front-end, pero tiene reglas propias que no podría defender sin haberla usado antes.
- **Decisión:** `domain` (tipos y reglas puras), `application` (hooks de casos de uso y el puerto `PolizasRepositorio`), `infrastructure` (adaptador HTTP y API simulada) y `components` dividida en átomos, moléculas, organismos y páginas. Sin nivel "templates": hay solo 2 pantallas con el mismo diseño.
- **Por qué:** la interfaz depende de una interfaz (`PolizasRepositorio`) y no de `fetch`, así que las pruebas pueden usar la API simulada o un repositorio falso; las reglas del negocio se prueban sin renderizar; y los átomos (`Boton`, `EstadoPoliza`, `Aviso`) resuelven la accesibilidad una vez y se reutilizan.
- **Consecuencias y trade-offs:** más archivos y carpetas que una estructura plana; el puerto tiene una sola implementación real, así que su valor es aislar y probar, no intercambiar el back-end.
- **Dónde se ve:** `src/domain`, `src/application`, `src/infrastructure`, `src/components`.

### D-04 API simulada con MSW en lugar de un módulo falso
- **Tema:** pruebas
- **Contexto:** hay que simular 3 endpoints con sesión, CSRF, límite de peticiones y errores del contrato.
- **Alternativas consideradas:**
  - Módulo con funciones falsas y `setTimeout`: simple, pero no prueba encabezados, códigos HTTP, cookies ni cancelación con `AbortController`.
  - json-server o servidor Express local: es HTTP real, pero obliga a levantar otro proceso y complica el comando único de pruebas.
  - MSW: intercepta `fetch` en el navegador (Service Worker) y en las pruebas (Node) con los mismos handlers.
- **Decisión:** MSW 3 con handlers compartidos entre `npm run dev` y `npm test`.
- **Por qué:** el código de producción llama a `fetch` real y los mismos handlers sirven para desarrollo y pruebas. El Service Worker se sirve desde el mismo dominio, compatible con `script-src 'self'`.
- **Consecuencias y trade-offs:** una dependencia más en desarrollo (no entra en el bundle de producción: se importa de forma diferida). MSW 3 cambió algunas opciones frente a la versión 2 (`onUnhandledFrame`).
- **Dónde se ve:** `src/infrastructure/mocks/`, `src/test/setup.ts`.

### D-05 Datos simulados: 50.000 inmuebles con semilla fija
- **Tema:** datos
- **Contexto:** el enunciado exige 50.000 inmuebles que respeten el contrato y el glosario.
- **Alternativas consideradas:**
  - Datos aleatorios en cada ejecución: pruebas no repetibles.
  - Archivo JSON de 50.000 registros (unos 30 MB en el repositorio): pesado y difícil de revisar.
  - Generador con semilla (mulberry32): mismos datos siempre, sin archivo grande.
- **Decisión:** generador con semilla que empieza con los 6 registros de la sección 4.1, completa la póliza colectiva VHC-2019-004471 hasta 236 certificados (como en el incidente, línea 24) y cumple las reglas del glosario (individuales con certificado 00001, documento enmascarado, saldo de crédito solo en colectivas).
- **Por qué:** reproduce la condición que causó la advertencia de `key` repetida y permite pruebas deterministas.
- **Consecuencias y trade-offs:** la primera consulta tarda unos cientos de ms en generar la cartera (se hace una sola vez). Los datos son plausibles, no reales.
- **Dónde se ve:** `src/infrastructure/mocks/generador.ts` y su prueba.

### D-06 Búsqueda concurrente: espera, cancelación y descarte de respuestas viejas
- **Tema:** patrón
- **Contexto:** INC-2026-1187: una petición por tecla (líneas 2-7), respuestas que llegan en otro orden (8-20) y la última en llegar pisa a las demás, mostrando filas de otra búsqueda (21-22).
- **Alternativas consideradas:**
  - Solo debounce: reduce peticiones, pero una respuesta lenta anterior aún puede llegar después.
  - TanStack Query: resuelve cancelación y caché, pero es una dependencia más que explicar y oculta la causa del incidente.
  - Debounce + `AbortController` + resultado asociado al criterio que lo produjo.
- **Decisión:** `useBuscarPolizas`: espera 300 ms sin teclear; cancela la petición anterior al cambiar el criterio; guarda cada resultado junto al criterio que lo originó y solo lo muestra si coincide con el texto y la página actuales. Con 1 o 2 caracteres no consulta (en el APM la búsqueda de 3 letras tenía p95 de 2,15 s).
- **Por qué:** cada capa cubre un fallo distinto: el debounce reduce la carga y el 429, el abort libera la red y el criterio garantiza que nunca se vean filas ajenas aunque el abort falle.
- **Consecuencias y trade-offs:** 300 ms de espera antes de que empiece cada búsqueda; sin caché, repetir una búsqueda vuelve a consultar.
- **Dónde se ve:** `src/application/useBuscarPolizas.ts`, prueba "INC-2026-1187" en `CarteraPage.test.tsx`.

### D-07 Volumen: paginación en el servidor de 50 en 50
- **Tema:** rendimiento
- **Contexto:** 50.000 inmuebles, 4 GB de RAM y 4 Mbps compartidos entre 10 y 15 puestos; la v1 pedía 500 por página (651 KB, visible a los 6,8 s).
- **Alternativas consideradas:**
  - Lista virtualizada con scroll infinito: moderna, pero las tablas virtualizadas son difíciles de hacer accesibles y la memoria crece con el scroll.
  - Páginas de 500: es lo que causó el problema (651 KB y una tarea de 456 ms).
  - Paginación de 50 con botones Anterior y Siguiente.
- **Decisión:** páginas de 50 (unos 65 KB por página con 1,3 KB por elemento), con "Mostrando 1–50 de 50.000" y "Página x de 1.000".
- **Por qué:** memoria constante, DOM de 50 filas, buena accesibilidad con teclado y lector de pantalla, y fácil de explicar. La estimación de red (65 KB con la proporción de la v1) queda por debajo de 2 s; la medición real se registra en la Parte 3.
- **Consecuencias y trade-offs:** recorrer 50.000 registros es lento si no se filtra, pero la búsqueda es el camino principal; no hay "ir a la página N".
- **Dónde se ve:** `TAMANO_PAGINA` en `useBuscarPolizas.ts`, `src/components/molecules/Paginador.tsx`.

### D-08 Navegación por estado, sin router
- **Tema:** seguridad
- **Contexto:** los datos del asegurado y del inmueble no pueden estar en la dirección de la página (sección 6).
- **Alternativas consideradas:**
  - React Router con `/ajuste/:poliza/:certificado`: da botón atrás y enlaces, pero deja el inmueble en la URL y el historial.
  - Router con identificadores opacos: requiere una tabla de traducción que no existe.
  - Estado en `App` (`seleccion`) sin cambiar la URL.
- **Decisión:** estado en memoria en `App.tsx`; el texto de búsqueda y la página también viven allí para conservarlos al volver.
- **Por qué:** cumple la restricción de privacidad con el menor código posible.
- **Consecuencias y trade-offs:** el botón atrás del navegador sale del módulo y no hay enlaces directos a una pantalla.
- **Dónde se ve:** `src/App.tsx`, prueba "no guarda datos en la dirección de la página" en `App.test.tsx`.

### D-09 Capa HTTP única con errores normalizados
- **Tema:** seguridad
- **Contexto:** sesión por cookie HttpOnly (el módulo no maneja tokens), CSRF en peticiones que cambian datos, 429 con `Retry-After` y un formato de error común.
- **Alternativas consideradas:** llamar `fetch` en cada componente (duplica CSRF y manejo de errores), usar axios (dependencia nueva sin necesidad), o una función `pedirJson`.
- **Decisión:** `pedirJson` usa `credentials: 'same-origin'`, agrega `X-CSRF-Token` leído de la cookie `XSRF-TOKEN` solo en métodos que cambian datos y convierte toda falla en `ErrorApi` (`status`, `codigo`, `campos`, `reintentarEn`). No escribe en la consola.
- **Por qué:** un solo lugar para las reglas de seguridad y para las pruebas del contrato.
- **Consecuencias y trade-offs:** `ErrorApi` es parte del puerto, así que cualquier adaptador nuevo debe lanzarlo.
- **Dónde se ve:** `src/infrastructure/http/clienteHttp.ts`, `src/application/errores.ts`.

### D-10 Accesibilidad de la tabla y los estados
- **Tema:** diseño
- **Contexto:** WCAG 2.2 AA, asesores con lector de pantalla o solo teclado; mora y cancelada no pueden distinguirse solo por color.
- **Alternativas consideradas:** `div` con roles ARIA (más trabajo y más fallos), tabla de datos nativa, o cuadrícula interactiva (`role="grid"`, sobredimensionada).
- **Decisión:** tabla `<table>` nativa con `<caption>`, `<th scope="col">`, estado con texto e ícono, documento leído como "terminado en 4821", botón "Ajustar valor" por fila con nombre accesible que incluye póliza, certificado y asegurado, región `role="status"` con los conteos, foco al `<h1>` al cambiar de pantalla, enlace "Saltar al contenido" y botones de 36 px.
- **Por qué:** el HTML semántico da gran parte de la accesibilidad sin código extra.
- **Consecuencias y trade-offs:** no se hace toda la fila clicable; la acción es el botón (mejor para teclado y lector).
- **Dónde se ve:** `src/components/organisms/TablaPolizas.tsx`, `src/components/atoms/`, `src/components/estilos.css`.

### D-11 CSP solo en el build
- **Tema:** seguridad
- **Contexto:** el portal exige `script-src 'self'`; el servidor de desarrollo de Vite inyecta un script inline que esa política bloquearía.
- **Alternativas consideradas:** CSP también en desarrollo (rompería el recargado en caliente), no incluir CSP (no se podría verificar), o plugin que la agrega solo al compilar.
- **Decisión:** plugin que agrega la meta CSP al `index.html` del build; en producción el portal debe enviarla como encabezado HTTP.
- **Por qué:** `npm run preview` permite comprobar que no hay scripts externos ni inline.
- **Consecuencias y trade-offs:** en `npm run dev` la CSP no está activa. MSW (Service Worker) también funciona con esa política, pero solo se usa con la API simulada.
- **Dónde se ve:** `vite.config.ts`.

### D-12 Formulario con useState y una función de validación pura
- **Tema:** patrón
- **Contexto:** 6 campos con reglas cruzadas (sobreseguro, saldo del crédito solo en colectivas, avalúo de máximo 12 meses y no futuro, RAA, correo, autorización).
- **Alternativas consideradas:**
  - react-hook-form + zod: menos código repetido, pero dos librerías con API propia que hay que explicar.
  - Validación nativa del navegador (`required`, `pattern`): los mensajes cambian entre Chrome, Edge y Firefox y no cubre reglas cruzadas.
  - `useState` + `validarAjuste(valores, inmueble, hoy)` en `domain`.
- **Decisión:** la tercera. `hoy` llega como parámetro para que la función sea pura y se pruebe con fechas fijas; el formulario usa `noValidate` para mostrar siempre nuestros mensajes.
- **Por qué:** las reglas del negocio quedan en un solo archivo, sin React, con 10 pruebas unitarias; los códigos de error son los mismos del 422 de la API, así un solo mapa de mensajes sirve para los dos.
- **Consecuencias y trade-offs:** el servidor vuelve a validar (no se confía en el cliente). Los montos se escriben sin formato mientras se digitan.
- **Dónde se ve:** `src/domain/reglasAjuste.ts`, `src/application/useAjusteValor.ts`.

### D-13 Sesión vencida sin perder lo diligenciado
- **Tema:** seguridad
- **Contexto:** diligenciar toma 10 a 20 minutos, la sesión vence a los 15 de inactividad y la gerencia pide no perder lo diligenciado. La Ley 1581 prohíbe guardar los datos en el almacenamiento del navegador.
- **Alternativas consideradas:**
  - Guardar un borrador en sessionStorage o localStorage: sobrevive a recargas, pero viola la sección 6.
  - Mantener la sesión viva con peticiones periódicas: anula el vencimiento por seguridad en equipos compartidos.
  - Conservar los valores en el estado de React y, ante un 401, avisar y permitir reenviar.
- **Decisión:** la tercera. El 401 no limpia el formulario; el mensaje dice que los datos siguen ahí y que hay que iniciar sesión en el portal (en cualquier pestaña) y pulsar «Enviar solicitud» de nuevo.
- **Por qué:** cumple las dos restricciones a la vez: nada sale de la memoria de la pestaña y nada se pierde por el vencimiento.
- **Consecuencias y trade-offs:** si el asesor cierra o recarga la pestaña, pierde lo diligenciado (es lo que exige la ley). Falta un aviso antes del vencimiento (ver "Lo que dejé fuera").
- **Dónde se ve:** `useAjusteValor.ts` (rama 401), prueba "si la sesión vence no pierde lo diligenciado".

### D-14 Accesibilidad del formulario y revisión automática con axe-core
- **Tema:** pruebas
- **Contexto:** WCAG 2.2 AA y una revisión automática de accesibilidad obligatoria (sección 7).
- **Alternativas consideradas:** jest-axe o vitest-axe (envoltorios con un matcher extra), Lighthouse manual (no se ejecuta con `npm test`), axe-core directo.
- **Decisión:** axe-core directo con las reglas WCAG 2.0 a 2.2 A y AA, en Cartera y en el formulario (también con errores visibles). Cada campo es una molécula `CampoTexto` con `label`, ayuda, `aria-invalid` y `aria-describedby` hacia el error; tras un envío con errores el foco va al primer campo inválido; el botón usa `aria-disabled` para no perder el foco mientras se envía.
- **Por qué:** una dependencia menos y la prueba corre con el comando único.
- **Consecuencias y trade-offs:** jsdom no calcula contraste de color; esa regla se desactiva en la prueba y los colores se eligieron con contraste ≥ 4,5:1.
- **Dónde se ve:** `src/test/accesibilidad.ts`, `src/components/molecules/CampoTexto.tsx`, pruebas de las dos páginas.

### D-15 Datos sensibles en el formulario
- **Tema:** seguridad
- **Contexto:** equipos compartidos por turnos; datos del asegurado protegidos; `observacionesInspeccion` es texto libre (el ejemplo trae `<2 mm>`).
- **Alternativas consideradas:** confiar en los valores por defecto del navegador, o restringir explícitamente.
- **Decisión:** `autoComplete="off"` en los campos con datos del asegurado (el autocompletado quedaría guardado en el equipo compartido); observaciones mostradas como texto, sin `dangerouslySetInnerHTML`; al radicar se limpian los valores; ningún `console.log`.
- **Por qué:** evita que los datos queden en el navegador y bloquea la inyección de HTML.
- **Consecuencias y trade-offs:** el asesor no tiene sugerencias de autocompletado.
- **Dónde se ve:** `FormularioAjuste.tsx`, `ResumenInmueble.tsx`, prueba "observaciones como texto".

### D-16 Pólizas canceladas no muestran el formulario
- **Tema:** diseño
- **Contexto:** el enunciado no dice si una póliza cancelada admite ajuste.
- **Alternativas consideradas:** mostrar el formulario y dejar que la API rechace, o bloquearlo en el cliente.
- **Decisión:** se muestra el resumen y un aviso "La póliza está cancelada: no admite solicitudes de ajuste". EN_MORA sí lo permite (la cobertura sigue hasta 30 días).
- **Por qué:** evita que el asesor pierda 10 a 20 minutos diligenciando algo que no procede.
- **Consecuencias y trade-offs:** si el negocio sí los admite, basta con quitar la condición en `AjusteValorPage.tsx`. Registrado como supuesto 5.
- **Dónde se ve:** `src/components/pages/AjusteValorPage.tsx`.

### D-17 Medición de rendimiento con una prueba automatizada
- **Tema:** rendimiento
- **Contexto:** la sección 7 pide una medición de rendimiento de la vista con más registros y la 5.3 pide registrarla aquí.
- **Alternativas consideradas:**
  - Lighthouse o el panel Performance en un navegador real: números reales, pero manual y no repetible con `npm test`.
  - Pruebas end-to-end con Playwright y red limitada a 4 Mbps: la más fiel a la sucursal, pero no cabía en el tiempo.
  - Prueba con `performance.now()` en jsdom que compara 50 filas contra las 500 de la v1.
- **Decisión:** la tercera: `TablaPolizas.rendimiento.test.tsx` mide la mediana de 5 renders y el tamaño de la respuesta, y también el filtro de la API simulada sobre los 50.000 inmuebles.
- **Resultados (equipo de desarrollo, jsdom, 30/11/2026):**

  | Medida | Resultado |
  |---|---|
  | Render de 50 filas (esta solución) | 13,6 ms |
  | Render de 500 filas (como la v1) | 103,8 ms |
  | Respuesta de una página de 50 en la API simulada | 18,0 KB |
  | Respuesta de 50 con el promedio del contrato (1,3 KB por ítem) | unos 65 KB |
  | Filtro de 50.000 inmuebles por "gonzalez" en la API simulada | 3,5 ms (7.822 coincidencias) |

- **Estimación de red:** la v1 tardó 6,8 s en mostrar 651 KB en la sucursal (línea 37), unos 96 KB/s efectivos. Con 65 KB la primera página tardaría alrededor de 0,7 s más la latencia del servidor (p95 240 ms): cerca de 1 s, por debajo del objetivo de 2 s (p75).
- **Por qué:** se ejecuta con el comando único y detecta regresiones (falla si 50 filas pasan de 200 ms).
- **Consecuencias y trade-offs:** jsdom no pinta ni calcula estilos: los tiempos sirven para comparar, no son los del navegador del asesor. Falta medir en Edge con 4 GB de RAM y red limitada.
- **Dónde se ve:** `src/components/organisms/TablaPolizas.rendimiento.test.tsx`.

## Qué probé, qué no y por qué

**Probé (automático, `npm test`, 50 pruebas):**
- Reglas del ajuste como función pura: sobreseguro, saldo del crédito solo en colectivas, avalúo futuro y de más de 12 meses (con el límite exacto), RAA, correo, campos requeridos.
- Adaptador HTTP contra la API simulada: paginación, búsqueda sin tildes ni mayúsculas, 400, 401, 403 (CSRF), 404, 429 con `Retry-After`, 201.
- Generador: 50.000 inmuebles, claves únicas, orden por fin de vigencia, reglas del glosario.
- Cartera: estados de carga, vacío y error; reintentar; 401 y 429; mínimo de 3 caracteres; key sin advertencias; paginación; selección de la fila correcta; reproducción del incidente INC-2026-1187.
- Ajuste de valor: detalle de solo lectura con observaciones como texto, validación con foco en el primer error, 422 junto al campo, 409, radicación, sesión vencida sin perder datos y reenvío, póliza cancelada.
- Navegación: los datos no quedan en la URL ni en el almacenamiento del navegador.
- Accesibilidad automática con axe-core en las dos pantallas (también con errores visibles).
- Rendimiento: D-17.

**No probé, y por qué:**
- Navegadores reales (Chrome, Edge, Firefox): requiere Playwright o pruebas manuales; no cabía en el tiempo. El código usa solo HTML y APIs estándar.
- Contraste de color: jsdom no calcula estilos; los colores se eligieron con contraste ≥ 4,5:1, sin medirlos con herramienta.
- Lector de pantalla real (NVDA) y recorrido completo con teclado: solo se cubre con axe y con las pruebas de foco.
- Memoria en una jornada completa (límite de 200 MB): no hay listeners globales ni scroll infinito, pero no medí el heap.
- La CSP en `npm run preview` con el Service Worker de MSW activo.

## Lo que dejé fuera y por qué
- Aviso de sesión por vencer con cuenta regresiva y botón "Seguir trabajando" (WCAG 2.2.1): el 401 ya no pierde datos (D-13); el aviso sería la mejora siguiente.
- Router y enlaces directos a pantallas (D-08).
- Caché de búsquedas (D-06): evita complejidad de invalidación con datos que cambian por sesión.
- Pruebas end-to-end en navegadores reales: el tiempo se dedica a pruebas de componentes y de contrato.

- Lista virtualizada (D-07): la paginación cumple con menos riesgo de accesibilidad.
- Filtros adicionales (ciudad, estado): el enunciado pide no agregar más pantallas ni funciones de las indicadas.

## Si tuviera más tiempo
1. Aviso de sesión por vencer hacia el minuto 13, con cuenta regresiva accesible y botón "Seguir trabajando" que haga una petición para renovar la sesión.
2. Pruebas end-to-end con Playwright en Chrome, Edge y Firefox a 1366 × 768, con la red limitada a la de la sucursal, para medir la primera página en el navegador real.
3. Medir el heap durante una sesión larga con las herramientas del navegador.
4. Prueba manual con NVDA y solo teclado.
5. ESLint con `react-hooks/exhaustive-deps` y `no-console`, y un pipeline de CI que ejecute `npm test`.
6. Formato de miles en los campos de montos mientras se escriben.

