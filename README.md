# Portal de Intermediarios · Módulo Hogar

Pantalla **Cartera** (consulta y búsqueda de inmuebles asegurados) y pantalla **Ajuste de valor**.
React 18 + TypeScript + Vite. La API se simula con MSW (Mock Service Worker); no hay back-end real.

## Requisitos

- Node.js 20 o superior y npm.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Servidor de desarrollo en http://localhost:5173 con la API simulada |
| `npm test` | Ejecuta **todas las pruebas** una vez (Vitest) |
| `npm run test:watch` | Pruebas en modo observación |
| `npm run typecheck` | Verifica los tipos de TypeScript |
| `npm run build` | Compila para producción en `dist/` (incluye la CSP `script-src 'self'`) |
| `npm run preview` | Sirve el build en http://localhost:4173 para probar con la CSP activa |

La API simulada está activa por defecto. Para desactivarla (por ejemplo, para apuntar a una API real
en el mismo dominio) usa `VITE_API_SIMULADA=false`.

## Probar la sesión vencida a mano

En la consola del navegador (solo con la API simulada): `portalSimulado.vencerSesion()` hace que la
siguiente petición responda 401, y `portalSimulado.iniciarSesion()` simula volver a iniciar sesión.

## Arquitectura

Arquitectura hexagonal en el núcleo y Atomic Design en la interfaz. Las dependencias solo apuntan
hacia adentro: `components → application → domain`; `infrastructure` implementa los puertos de `application`.

```
src/
  domain/            Tipos y reglas del negocio, sin React ni fetch
  application/       Casos de uso (hooks), puerto PolizasRepositorio y errores
    ports/
  infrastructure/
    http/            Adaptador HTTP del puerto (fetch, cookie de sesión, CSRF, errores)
    mocks/           API simulada: 50.000 inmuebles, sesión, límite de 10 peticiones/s, CSRF
  components/        Atomic Design
    atoms/ molecules/ organisms/ pages/
  test/              Configuración de pruebas
```

Las decisiones y sus alternativas están en [DECISIONES.md](DECISIONES.md).

## API simulada

Cumple el contrato de la sección 4.2 del enunciado: 3 endpoints, cartera de 50.000 inmuebles
generada con semilla (siempre los mismos datos), sesión de 15 minutos (401), `X-CSRF-Token` (403),
límite de 10 peticiones por segundo (429 con `Retry-After`), paginación fuera de rango (400),
y para el ajuste: 201, 409 y los 422 con sus códigos.

## Estado de la entrega

- Parte 1: hecha (Cartera, API simulada, pruebas de componentes).
- Parte 2: hecha (formulario de Ajuste de valor, validación, sesión vencida sin pérdida de datos, revisión con axe).
- Parte 3: hecha (paginación de 50, búsqueda concurrente controlada, medición de rendimiento,
  [INCIDENTE.md](INCIDENTE.md), [RIESGOS.md](RIESGOS.md), [GUIA-EXTENSION.md](GUIA-EXTENSION.md)).

## Qué cubren las pruebas

`npm test` ejecuta pruebas unitarias de las reglas del ajuste, pruebas del adaptador HTTP contra la
API simulada (400, 401, 403, 404, 429) y pruebas de componentes de las dos pantallas, incluida la
revisión automática de accesibilidad con axe-core.
