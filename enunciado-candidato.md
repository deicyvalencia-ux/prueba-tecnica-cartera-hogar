# Prueba técnica — Desarrollador de Software (front-end) — DS-FE-20261119-j2m9

## 1. Antes de empezar

- Tienes 120 minutos desde que abres este documento. Registra en DECISIONES.md la hora de inicio, la hora en que terminaste la Parte 1 y la hora de fin.
- Lee todo el enunciado antes de empezar. Las tres partes son obligatorias.
- Tiempo sugerido: Parte 1 30 min · Parte 2 25 min · Parte 3 20 min · DECISIONES.md 12 min.
- Si el tiempo no alcanza, trabaja en este orden: Parte 1, Parte 2, Parte 3. Entrega lo que tengas y explica en DECISIONES.md qué faltó y cómo lo resolverías.
- No se espera: back-end real; diseño visual propio de alta fidelidad; despliegue en la nube; integración con proveedores reales de autenticación; más endpoints, pantallas o entidades de los indicados.
- Si algo es ambiguo, no preguntes: decide, documenta el supuesto en DECISIONES.md y sigue.
- Se valora la solución más adecuada para el contexto descrito: rendimiento, seguridad, mantenibilidad y buenas prácticas. Que funcione no basta.

## 2. Contexto de negocio

Aseguradora Andina de Hogar vende seguros de vivienda por medio de corredores y de asesores de bancaseguros que atienden en sucursales de entidades aliadas. Buena parte de la cartera son pólizas colectivas de deudores hipotecarios: la entidad financiera es el tomador y cada inmueble que financió queda asegurado dentro de esa póliza. En las sucursales los asesores trabajan por turnos en equipos compartidos de 4 GB de RAM, y cada sucursal comparte un canal de 4 Mbps entre 10 y 15 puestos. Hoy usan Consulta de cartera v1, con un incidente abierto (sección 4.1), y piden por correo el ajuste del valor asegurado, con reprocesos por sobreseguro y por solicitudes sobre un inmueble distinto del esperado.

## 3. Objetivo

Construir el nuevo módulo del Portal de Intermediarios: la pantalla Cartera, para consultar y buscar los inmuebles asegurados, y la pantalla Ajuste de valor, con el formulario de solicitud. Usa Angular, React o Vue (TypeScript o JavaScript) y simula la API de la sección 4.2.

## 4. Datos iniciales y glosario

Estos son los únicos insumos de la prueba. No necesitas buscar información externa.

### 4.1 Datos de ejemplo

Respuesta de ejemplo de GET /api/hogar/v1/polizas?pagina=1&tamano=6 (montos en pesos colombianos, sin decimales; fechas AAAA-MM-DD):

```json
{
  "total": 50000,
  "pagina": 1,
  "tamano": 6,
  "items": [
    {"numeroPoliza": "VHI-2024-118230", "certificado": "00001", "tipo": "INDIVIDUAL",
     "tomador": "Martha Lucía Rengifo Cano", "asegurado": "Martha Lucía Rengifo Cano",
     "documentoAsegurado": "XXXXXX4821", "direccion": "Cl 45 # 13-08 Apto 402", "ciudad": "Bogotá",
     "matriculaInmobiliaria": "50C-1987345", "valorAsegurado": 385000000, "finVigencia": "2026-11-30", "estado": "VIGENTE"},
    {"numeroPoliza": "VHC-2019-004471", "certificado": "00418", "tipo": "COLECTIVA_DEUDORES",
     "tomador": "Banco Aliado del Norte S.A.", "asegurado": "Hernán González Rueda",
     "documentoAsegurado": "XXXXXX7730", "direccion": "Cra 7 # 140-22 Casa 3", "ciudad": "Bogotá",
     "matriculaInmobiliaria": "50N-20411876", "valorAsegurado": 612000000, "finVigencia": "2026-12-01", "estado": "VIGENTE"},
    {"numeroPoliza": "VHC-2019-004471", "certificado": "00419", "tipo": "COLECTIVA_DEUDORES",
     "tomador": "Banco Aliado del Norte S.A.", "asegurado": "Luz Dary Gómez Ortiz",
     "documentoAsegurado": "XXXXXX1904", "direccion": "Cl 63 Sur # 78F-15", "ciudad": "Bogotá",
     "matriculaInmobiliaria": "50S-40733120", "valorAsegurado": 198500000, "finVigencia": "2026-12-01", "estado": "EN_MORA"},
    {"numeroPoliza": "VHI-2025-020915", "certificado": "00001", "tipo": "INDIVIDUAL",
     "tomador": "Inversiones La Ceiba S.A.S.", "asegurado": "Inversiones La Ceiba S.A.S.",
     "documentoAsegurado": "XXXXXX3317", "direccion": "Av 4 Norte # 23N-51 Of 1203", "ciudad": "Cali",
     "matriculaInmobiliaria": "370-912004", "valorAsegurado": 1450000000, "finVigencia": "2026-12-04", "estado": "VIGENTE"},
    {"numeroPoliza": "VHC-2021-000932", "certificado": "02215", "tipo": "COLECTIVA_DEUDORES",
     "tomador": "Cooperativa Financiera del Valle", "asegurado": "Jhon Fredy Arango Mesa",
     "documentoAsegurado": "XXXXXX6652", "direccion": "Cl 10 # 43E-31 Int 201", "ciudad": "Medellín",
     "matriculaInmobiliaria": "001-1342275", "valorAsegurado": 254000000, "finVigencia": "2026-12-05", "estado": "VIGENTE"},
    {"numeroPoliza": "VHC-2019-004471", "certificado": "00420", "tipo": "COLECTIVA_DEUDORES",
     "tomador": "Banco Aliado del Norte S.A.", "asegurado": "Diana Marcela Pardo Sierra",
     "documentoAsegurado": "XXXXXX0287", "direccion": "Tv 22 # 59A-40", "ciudad": "Bogotá",
     "matriculaInmobiliaria": "50C-2103348", "valorAsegurado": 430000000, "finVigencia": "2026-12-07", "estado": "CANCELADA"}
  ]
}
```

Incidente INC-2026-1187 de Consulta de cartera v1 (React 18), reportado por la sucursal Chapinero: «Buscamos a un cliente por apellido y a veces la lista muestra pólizas de otra persona; un asesor casi pide el ajuste sobre el inmueble equivocado. Además, después de media hora de uso la pestaña se pone lenta». Registro reunido por soporte en el puesto CHA-07 (consola, red y métricas del navegador):

```text
01 [puesto] CHA-07 · Microsoft Edge 130 · 4 GB RAM · inicio de sesión 10:12:03
02 10:41:58.210 [red] -> GET /api/hogar/v1/polizas?q=gon&pagina=1&tamano=500 (#481)
03 10:41:58.402 [red] -> GET /api/hogar/v1/polizas?q=gonz&pagina=1&tamano=500 (#482)
04 10:41:58.590 [red] -> GET /api/hogar/v1/polizas?q=gonza&pagina=1&tamano=500 (#483)
05 10:41:58.771 [red] -> GET /api/hogar/v1/polizas?q=gonzal&pagina=1&tamano=500 (#484)
06 10:41:58.949 [red] -> GET /api/hogar/v1/polizas?q=gonzale&pagina=1&tamano=500 (#485)
07 10:41:59.130 [red] -> GET /api/hogar/v1/polizas?q=gonzalez&pagina=1&tamano=500 (#486)
08 10:41:59.388 [red] <- #486 200 · servidor 214 ms · 3 resultados · 4,1 KB
09 10:41:59.401 [ui] lista renderizada: 3 filas · texto en el campo: "gonzalez"
10 10:41:59.452 [red] <- #485 200 · servidor 231 ms · 3 resultados
11 10:41:59.460 [ui] lista renderizada: 3 filas · texto en el campo: "gonzalez"
12 10:41:59.611 [red] <- #484 429 Too Many Requests · Retry-After: 1
13 10:41:59.612 [consola] Uncaught (in promise) Error: HTTP 429 at buscarPolizas (cartera.js:88)
14 10:41:59.980 [red] <- #483 200 · servidor 1.120 ms · 41 resultados
15 10:41:59.991 [ui] lista renderizada: 41 filas · texto en el campo: "gonzalez"
16 10:42:00.874 [red] <- #482 200 · servidor 1.840 ms · 412 resultados · 538 KB
17 10:42:00.902 [ui] lista renderizada: 412 filas · texto en el campo: "gonzalez"
18 10:42:01.355 [red] <- #481 200 · servidor 2.290 ms · 500 resultados (total 3.874) · 651 KB
19 10:42:01.811 [rendimiento] tarea larga de 456 ms en el hilo principal (render de la lista)
20 10:42:01.812 [ui] lista renderizada: 500 filas · texto en el campo: "gonzalez"
21 10:42:15.020 [usuario] clic en la fila 1 -> abre Ajuste de valor de VHI-2023-087114 / 00001 (asegurado: Gonzalo Ortiz Peña)
22 10:42:31.640 [soporte] el asesor esperaba a Hernán González Rueda; la fila abierta pertenece a la respuesta de q=gon
23 10:44:02.118 [red] -> GET /api/hogar/v1/polizas?q=VHC-2019-004471&pagina=1&tamano=500 (#497)
24 10:44:02.380 [red] <- #497 200 · servidor 262 ms · 236 resultados
25 10:44:02.452 [consola] Warning: Encountered two children with the same key, `VHC-2019-004471`. (repetido 235 veces)
26 10:44:40.000 [soporte] el asesor no reportó problemas con esa búsqueda
27 10:15:00 [memoria] heap JS 142 MB · listeners de scroll en window: 3
28 10:30:00 [memoria] heap JS 318 MB · listeners de scroll en window: 61
29 10:45:00 [memoria] heap JS 586 MB · listeners de scroll en window: 118
30 10:45:00 [memoria] nodos DOM desacoplados: 41.230
31 [código] cartera.js:61  useEffect(() => { window.addEventListener('scroll', cargarMas); }, [resultados]);
32 [código] cartera.js:84  fetch(url).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(d => setResultados(d.items));
33 [código] cartera.js:112 onChange={e => { setTexto(e.target.value); buscarPolizas(e.target.value); }}
34 [servidor] APM del API gateway 10:00-11:00: p95 /polizas 240 ms · p95 con q de 3 letras 2.150 ms · errores 5xx 0,02 %
35 [consola] 10:12:05.330 Refused to load the script 'https://cdn.analitica-externa.com/tag.js' because it violates the Content-Security-Policy directive "script-src 'self'"
36 [consola] 10:12:05.902 GET /favicon.ico 404 (Not Found)
37 [red] 10:12:04 primera página de la cartera sin q (tamano=500): 651 KB · visible a los 6,8 s
38 [soporte] CHA-03 (Chrome 131) y CHA-11 (Firefox 132) reportan el mismo síntoma; los puestos de la sede principal (red de 100 Mbps) no lo reportan
39 [soporte] reiniciar el navegador quita la lentitud por un rato; la lista equivocada vuelve a aparecer
40 [soporte] versión desplegada cartera-v1 2026.10.2 · sin cambios en la API desde agosto
```

### 4.2 Contrato de API o sistema bajo prueba

Base: la API se publica en el mismo dominio del portal, con prefijo /api/hogar/v1. Formato JSON en UTF-8.

Sesión: el Portal de Intermediarios inicia la sesión y la guarda en una cookie HttpOnly que el navegador envía solo; el módulo no recibe ni maneja tokens. Cualquier petición autenticada renueva la sesión por 15 minutos. Sin sesión, toda petición responde 401 {"codigo": "SESION_VENCIDA"}; el asesor vuelve a iniciar sesión en el portal, en cualquier pestaña.

Protección: toda petición que cambia datos debe llevar el encabezado X-CSRF-Token con el valor de la cookie XSRF-TOKEN, que el módulo sí puede leer. Sin él: 403 {"codigo": "CSRF"}.

Límite: 10 peticiones por segundo por usuario; si se supera responde 429 con el encabezado Retry-After en segundos.

Errores: {"codigo": "...", "mensaje": "...", "campos": [{"campo": "...", "codigo": "..."}]}

Endpoint 1. GET /polizas?q=&pagina=&tamano=
- q (opcional): busca en asegurado, dirección, matrícula inmobiliaria o número de póliza, sin distinguir mayúsculas ni tildes. Sin q devuelve toda la cartera del intermediario, ordenada por finVigencia ascendente.
- pagina: desde 1. tamano: de 1 a 500; por defecto 50. Fuera de rango: 400.
- 200: {"total": n, "pagina": n, "tamano": n, "items": [...]} con los campos de la sección 4.1. Cada elemento de items pesa en promedio 1,3 KB.

Endpoint 2. GET /polizas/{numeroPoliza}/certificados/{certificado}
- 200: los campos del elemento de la lista más estos:

```json
{"valorAvaluoVigente": 640000000, "fechaAvaluoVigente": "2024-03-18",
 "saldoCredito": 287450000,
 "observacionesInspeccion": "Fachada con fisuras menores <2 mm> en muro norte; sin humedad visible."}
```

- saldoCredito es null en pólizas individuales. observacionesInspeccion es texto libre escrito por el inspector.
- 404 {"codigo": "NO_EXISTE"}.

Endpoint 3. POST /polizas/{numeroPoliza}/certificados/{certificado}/ajustes-valor

```json
{"valorAvaluoComercial": 702000000, "fechaAvaluo": "2026-10-28", "raaPerito": "AVAL-1023456789",
 "valorAseguradoSolicitado": 690000000, "correoNotificacion": "hgonzalez@correo.com.co",
 "autorizaTratamientoDatos": true}
```

- 201 {"numeroSolicitud": "AJV-2026-0031877", "estado": "RADICADA"}
- 422 con campos y códigos: SOBRESEGURO, INFERIOR_SALDO_CREDITO, AVALUO_VENCIDO, FECHA_FUTURA, RAA_INVALIDO, CORREO_INVALIDO, AUTORIZACION_REQUERIDA.
- 409 {"codigo": "SOLICITUD_EN_CURSO"} si ese inmueble ya tiene una solicitud sin resolver.

### 4.3 Glosario del dominio

- Tomador: quien contrata la póliza. En las pólizas colectivas de deudores es la entidad financiera.
- Asegurado: la persona dueña del inmueble cubierto.
- Póliza individual (VHI-...): asegura un solo inmueble; su certificado es siempre 00001.
- Póliza colectiva de deudores (VHC-...): una sola póliza de la entidad financiera que asegura todos los inmuebles que financió. Cada inmueble tiene su propio certificado; el número de póliza se repite en todos los certificados de esa póliza.
- Certificado: número que identifica cada inmueble asegurado dentro de una póliza.
- Matrícula inmobiliaria: identificador del inmueble en la Oficina de Registro de Instrumentos Públicos (por ejemplo 50C-1987345).
- Avalúo comercial: valor del inmueble según el informe de un perito avaluador. La aseguradora acepta avalúos de máximo 12 meses de antigüedad.
- RAA: Registro Abierto de Avaluadores; todo perito tiene un número con la forma AVAL- seguido de 8 a 10 dígitos.
- Valor asegurado: suma máxima que paga la aseguradora por el inmueble.
- Sobreseguro: valor asegurado mayor que el avalúo comercial. No se acepta.
- Saldo del crédito: lo que el asegurado aún debe a la entidad financiera. En pólizas colectivas de deudores el valor asegurado no puede ser menor que ese saldo.
- Estados: VIGENTE, EN_MORA (prima sin pagar, la cobertura sigue hasta 30 días) y CANCELADA.
- Radicar: registrar formalmente una solicitud; recibe un número de solicitud.


## 5. Lo que debes resolver

### 5.1 Parte 1: Aplicación y flujo de datos (30 min)

Construir desde cero la aplicación cliente, simular la API a partir del contrato de 3 endpoints y la pantalla de consulta con sus estados de carga, vacío y error, con pruebas de componentes.

Cartera usa el endpoint 1 y busca por asegurado, dirección, matrícula o número de póliza. Cada fila muestra póliza, certificado, asegurado, documento enmascarado, dirección, ciudad, valor asegurado en pesos y fin de vigencia; los estados en mora y cancelada no se distinguen solo por color. Seleccionar una fila abre Ajuste de valor con los datos de ese inmueble. La API simulada genera datos que respetan el contrato, incluidos sus errores.

Entregables de esta parte: código de la aplicación, API simulada, pruebas de componentes, README.md.

### 5.2 Parte 2: Formulario seguro y accesible (25 min)

Construir el formulario descrito, con datos sensibles, validación, manejo de la sesión, accesibilidad WCAG 2.2 AA y funcionamiento en Google Chrome, Microsoft Edge y Mozilla Firefox.

Ajuste de valor muestra solo para lectura el resumen del inmueble (endpoint 2) y el formulario (endpoint 3): valor del avalúo comercial, fecha del avalúo, RAA del perito, valor asegurado solicitado, correo de notificación del asegurado y autorización de tratamiento de datos. El valor solicitado no puede superar el avalúo ni, en pólizas colectivas, ser menor que el saldo del crédito; el avalúo no puede tener más de 12 meses ni fecha futura. Los errores de la API se muestran junto a su campo. Diligenciarlo toma entre 10 y 20 minutos mientras el asesor atiende al cliente, y la gerencia comercial pide que no vuelva a perder lo diligenciado cuando vence la sesión.

Entregables de esta parte: código del formulario, pruebas del formulario.

### 5.3 Parte 3: Rendimiento, incidente y extensión (20 min)

Mostrar los 50000 registros descritos sin degradar la experiencia, controlar las búsquedas concurrentes, analizar el incidente descrito, registrar los riesgos técnicos y dejar una guía para que un desarrollador junior agregue una pantalla.

Cartera debe permitir recorrer la cartera de la sucursal más grande, 50.000 inmuebles, y mostrar resultados mientras el asesor escribe; registra en DECISIONES.md la medición de rendimiento. INCIDENTE.md analiza el incidente INC-2026-1187 (sección 4.1): hipótesis, líneas que las confirman o descartan, causa raíz, impacto y cómo lo previene tu solución. RIESGOS.md: probabilidad, impacto y mitigación. La próxima pantalla será Solicitudes radicadas, la lista de solicitudes enviadas: GUIA-EXTENSION.md debe permitir que un desarrollador junior la agregue sin ayuda.

Entregables de esta parte: INCIDENTE.md, RIESGOS.md, GUIA-EXTENSION.md.


## 6. Requisitos no funcionales y restricciones

- Chrome, Edge y Firefox en sus dos últimas versiones, con pantalla de 1366 × 768.
- WCAG 2.2 AA: hay asesores con lector de pantalla o solo teclado.
- La primera página de resultados se ve en menos de 2 s (p75) con la red de sucursal y la pestaña no supera 200 MB en una jornada.
- La sesión vence tras 15 minutos de inactividad.
- Los datos del asegurado y del inmueble están cubiertos por la política de tratamiento de datos (Ley 1581 de 2012): solo existen en el cliente mientras la pestaña del trámite esté abierta; nunca en el almacenamiento del navegador, la dirección de la página o la consola.
- CSP: script-src 'self'.
- La API se simula con 50.000 inmuebles generados.

## 7. Verificación y calidad

Tu entrega debe incluir pruebas automatizadas que se ejecuten con un solo comando documentado en el README, y al menos una verificación no funcional: una revisión automática de accesibilidad y una medición de rendimiento de la vista con más registros. Indica en DECISIONES.md qué probaste, qué no y por qué.

## 8. Registro de decisiones

DECISIONES.md es obligatorio y se evalúa tanto como la solución. Registra cada decisión que tomes, no solo las grandes: tecnología, arquitectura, patrones, diseño, datos, seguridad, rendimiento, pruebas y lo que decidiste no hacer. Para cada una explica qué alternativas consideraste y por qué elegiste la tuya en este contexto. En la sustentación tendrás que defender cada decisión registrada.

```markdown
# Registro de decisiones — DS-FE-20261119-j2m9
Inicio: <hora> · Fin de la Parte 1: <hora> · Fin: <hora>

## Supuestos
| # | Supuesto | Por qué lo asumí | Qué cambiaría si es falso |
|---|---|---|---|

## Decisiones
### D-01 <Título corto>
- **Tema:** stack | arquitectura | patrón | diseño | datos | seguridad | rendimiento | pruebas | operación | proceso | otro
- **Contexto:** qué problema o restricción obliga a decidir.
- **Alternativas consideradas:** al menos dos, con pros y contras en este contexto.
- **Decisión:** qué elegí.
- **Por qué:** la razón determinante, con datos del enunciado si aplica.
- **Consecuencias y trade-offs:** qué gano, qué sacrifico, qué deuda acepto.
- **Dónde se ve:** archivo, componente, commit o artefacto.

(Una entrada por cada decisión: no solo las grandes. Incluye lo que decidiste no hacer.)

## Lo que dejé fuera y por qué

## Si tuviera más tiempo
```

## 9. Uso de IA

Puedes usar asistentes de IA durante la prueba. No necesitas entregar tus conversaciones con la IA.
Ten presente que la evaluación no termina con la entrega. En una sustentación de 30 minutos, sin asistencia de IA, tendrás que:
- explicar tu solución de memoria y recorrerla sin ayuda;
- defender cada decisión de DECISIONES.md y las alternativas que descartaste;
- adaptar tu solución en vivo a un cambio que se te planteará;
- responder por cualquier parte de lo que entregaste.

Lo que no puedas explicar o defender en la sustentación no cuenta como evidencia, aunque esté en la entrega. Usa la IA como apoyo, pero toma tú cada decisión y asegúrate de entender todo lo que entregas.

## 10. Criterio de completitud

Tu prueba está completa cuando se cumple todo lo siguiente:
- Parte 1: La pantalla de consulta funciona contra la API simulada en sus tres estados y las pruebas de componentes pasan con un solo comando.
- Parte 2: El formulario valida, protege los datos sensibles y la sesión, y pasa la revisión automática de accesibilidad.
- Parte 3: La vista maneja el volumen sin bloquear la interfaz, INCIDENTE.md tiene causa raíz con evidencia y GUIA-EXTENSION.md permite agregar una pantalla sin ayuda.
- DECISIONES.md registra cada decisión con sus alternativas y las tres horas.

Una parte incompleta se evalúa por lo que muestra; lo que no alcanzaste a hacer se explorará en la sustentación.

## 11. Entrega

Entrega un repositorio Git con commits pequeños y descriptivos (la historia de commits se revisa) y un README con los comandos para instalar, ejecutar y probar.

Archivos obligatorios:
- `README.md`
- `DECISIONES.md`
- `INCIDENTE.md`
- `RIESGOS.md`
- `GUIA-EXTENSION.md`
