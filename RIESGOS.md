# Riesgos técnicos

Escala: probabilidad e impacto **Alta / Media / Baja**.

| # | Riesgo | Probabilidad | Impacto | Mitigación aplicada | Mitigación pendiente |
|---|---|---|---|---|---|
| R-01 | Mostrar o seleccionar un inmueble de otra búsqueda (repetición de INC-2026-1187) | Baja | Alta | Espera, cancelación y resultado asociado a su criterio (`useBuscarPolizas`); key póliza + certificado; prueba que reproduce el incidente | Validar en el servidor que la solicitud corresponde al inmueble mostrado (por ejemplo, con la matrícula) |
| R-02 | El asesor pierde lo diligenciado al cerrar o recargar la pestaña | Media | Media | Ante 401 los datos se conservan en memoria (D-13) | Aviso antes de salir (`beforeunload`) y aviso de sesión por vencer con "Seguir trabajando" |
| R-03 | Fugas de memoria que superen 200 MB por jornada | Baja | Alta | Sin listeners globales; todos los efectos con limpieza; páginas de 50 | Medir el heap en una jornada real con las herramientas del navegador; regla de lint `react-hooks/exhaustive-deps` |
| R-04 | Datos personales en la consola, la URL o el almacenamiento del navegador | Baja | Alta | Sin router (D-08), sin `console.log`, MSW en modo silencioso, `autoComplete="off"`, prueba que verifica URL y almacenamiento vacíos | Regla de lint `no-console` en CI |
| R-05 | Las búsquedas por `q` quedan en registros de proxies o del servidor, porque `q` viaja en la URL de la API | Media | Media | Ninguna desde el cliente: lo define el contrato (GET con `q`) | Proponer al equipo de API una búsqueda por POST, o enmascarar `q` en los registros del gateway |
| R-06 | La validación del cliente difiere de la del servidor | Media | Baja | Mismos códigos de error; los 422 se muestran junto a su campo | Compartir las reglas o pruebas de contrato contra la API real |
| R-07 | Fechas mal calculadas por zona horaria (fecha futura o avalúo vencido) | Baja | Media | `hoyLocal()` usa la fecha local, no UTC; `validarAjuste` recibe `hoy` como parámetro y se prueba con fechas fijas | Confirmar con negocio si el límite de 12 meses se cuenta en días o en meses calendario |
| R-08 | Diferencias entre navegadores (`input type="date"`, foco) | Media | Baja | HTML estándar; `noValidate` para mensajes propios iguales en todos | Pruebas end-to-end en Chrome, Edge y Firefox con Playwright |
| R-09 | La API simulada no refleja la API real (latencias, mensajes) | Media | Media | Handlers siguen el contrato 4.2 y las latencias del APM (línea 34) | Pruebas de contrato contra un entorno de pruebas de la API |
| R-10 | Accesibilidad que axe no detecta (contraste, orden de lectura, lector real) | Media | Media | axe en las dos pantallas; HTML semántico; contraste ≥ 4,5:1 elegido a mano | Prueba manual con NVDA y solo teclado; Lighthouse en navegador real |
| R-11 | Recorrer 50.000 registros página a página es poco práctico | Alta | Baja | La búsqueda es el camino principal; total y página visibles | Filtros por ciudad o estado, o ir a una página concreta |
| R-12 | Dependencias de desarrollo recientes (Vite 8, TypeScript 7, MSW 3) cambian de API | Media | Baja | Versiones fijadas en `package-lock.json` | Revisar notas de versión antes de actualizar |
