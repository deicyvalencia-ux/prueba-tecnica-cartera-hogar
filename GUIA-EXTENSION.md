# Guía: agregar la pantalla «Solicitudes radicadas»

Esta guía explica, paso a paso, cómo agregar la lista de solicitudes de ajuste enviadas. Sigue los pasos en orden; al final de cada uno corre `npm test` y `npm run typecheck`.

## 0. Antes de empezar: cómo está organizado el proyecto

```
src/
  domain/          Tipos y reglas del negocio. No importa React ni fetch.
  application/     Casos de uso (hooks) y el "puerto" PolizasRepositorio.
  infrastructure/  Cómo se habla con la API (http/) y la API simulada (mocks/).
  components/      Interfaz, con Atomic Design: atoms/ molecules/ organisms/ pages/
```

Regla única: **las importaciones solo van hacia adentro**: `components → application → domain`. Un componente nunca llama a `fetch`; llama a un hook de `application`, que usa el repositorio.

**Endpoint supuesto.** El contrato actual no tiene un endpoint de solicitudes. Esta guía usa `GET /api/hogar/v1/ajustes-valor?pagina=&tamano=` con la misma forma de página que `/polizas`. **Confírmalo con el equipo de la API** antes de empezar; si cambia, solo cambian los pasos 2 y 3.

## 1. Tipos en `src/domain/poliza.ts`

```ts
export type EstadoSolicitud = 'RADICADA' | 'EN_ESTUDIO' | 'APROBADA' | 'RECHAZADA';

export interface SolicitudResumen {
  numeroSolicitud: string;      // AJV-2026-0031877
  numeroPoliza: string;
  certificado: string;
  asegurado: string;
  valorAseguradoSolicitado: number;
  fechaRadicacion: string;      // AAAA-MM-DD
  estado: EstadoSolicitud;
}

export interface PaginaSolicitudes {
  total: number;
  pagina: number;
  tamano: number;
  items: SolicitudResumen[];
}
```

## 2. Método en el puerto `src/application/ports/PolizasRepositorio.ts`

```ts
listarSolicitudes(pagina: number, tamano: number, signal?: AbortSignal): Promise<PaginaSolicitudes>;
```

TypeScript marcará error en `PolizasHttp` hasta que hagas el paso 3. Es normal.

## 3. Adaptador `src/infrastructure/http/PolizasHttp.ts`

```ts
listarSolicitudes(pagina: number, tamano: number, signal?: AbortSignal): Promise<PaginaSolicitudes> {
  const parametros = new URLSearchParams({ pagina: String(pagina), tamano: String(tamano) });
  return pedirJson<PaginaSolicitudes>(`/ajustes-valor?${parametros}`, { signal });
}
```

Usa **siempre** `pedirJson`: ya envía la cookie de sesión, agrega CSRF en POST y convierte los errores en `ErrorApi`. No uses `fetch` directo.

## 4. API simulada `src/infrastructure/mocks/handlers.ts`

Agrega un handler al arreglo `handlers`. Copia la estructura del de `/polizas`:

```ts
http.get(`${API}/ajustes-valor`, async ({ request }) => {
  const bloqueo = verificarAcceso();         // 401 y 429, igual que los demás
  if (bloqueo) return bloqueo;
  // ...lee pagina y tamano, valida rango (400) y devuelve { total, pagina, tamano, items }
}),
```

Para tener datos, guarda en `servidorSimulado.ts` cada solicitud radicada por el POST de `ajustes-valor` (hoy solo guarda la clave en `solicitudesEnCurso`).

## 5. Caso de uso `src/application/useSolicitudes.ts`

Copia la forma de `useBuscarPolizas.ts`, sin la parte del texto:

```ts
export function useSolicitudes(pagina: number) {
  const repositorio = useRepositorio();
  const [estado, setEstado] = useState<EstadoSolicitudes>({ tipo: 'cargando' });

  useEffect(() => {
    const control = new AbortController();
    setEstado({ tipo: 'cargando' });
    repositorio
      .listarSolicitudes(pagina, 50, control.signal)
      .then((r) => { if (!control.signal.aborted) setEstado(r.items.length ? { tipo: 'ok', resultado: r } : { tipo: 'vacio' }); })
      .catch((e) => { if (!control.signal.aborted && !esCancelacion(e)) setEstado({ tipo: 'error', error: e }); });
    return () => control.abort();            // OBLIGATORIO: cancela al cambiar de página o salir
  }, [repositorio, pagina]);

  return estado;
}
```

## 6. Componentes

Reutiliza lo que ya existe antes de crear algo nuevo:

| Necesitas | Usa |
|---|---|
| Botones | `atoms/Boton` |
| Mensajes de error | `atoms/Aviso` + `mensajeDeError()` de `components/mensajesError.ts` |
| Paginación | `molecules/Paginador` |
| Montos y fechas | `formatearPesos`, `formatearFecha` de `components/formato.ts` |

Crea:

- **`atoms/EstadoSolicitud.tsx`**: copia `EstadoPoliza.tsx`. Cada estado lleva **texto e ícono**, nunca solo color.
- **`organisms/TablaSolicitudes.tsx`**: copia `TablaPolizas.tsx`. `<caption>`, `<th scope="col">` y `key={s.numeroSolicitud}` (es único; **nunca** uses el número de póliza como key: se repite en las colectivas).
- **`pages/SolicitudesPage.tsx`**: copia `CarteraPage.tsx` sin el buscador. Debe tener: `<h1 tabIndex={-1}>` con `useEnfocarAlMontar`, la región `<p role="status">` con "Cargando…", "No hay solicitudes" o "Mostrando x–y de n", el `Aviso` de error con botón Reintentar, la tabla y el paginador.

## 7. Navegación en `src/App.tsx`

La app no usa router (los datos no pueden ir en la URL, Ley 1581). Agrega un estado de pantalla:

```tsx
const [pantalla, setPantalla] = useState<'cartera' | 'solicitudes'>('cartera');
```

Agrega en el encabezado dos botones (`Boton variante="secundario"`) «Cartera» y «Solicitudes radicadas» que cambien `pantalla`, con `aria-current="page"` en el activo, y renderiza `SolicitudesPage` cuando corresponda.

## 8. Pruebas `src/components/pages/SolicitudesPage.test.tsx`

Copia `CarteraPage.test.tsx` como base y cubre como mínimo:

1. Carga: muestra "Cargando…" y luego la tabla.
2. Vacío: con `servidorPruebas.use(...)` devuelve `items: []` y comprueba el mensaje.
3. Error: devuelve 500 y comprueba el `alert` y el botón Reintentar.
4. 401: `vencerSesion()` y comprueba el mensaje de sesión.
5. Accesibilidad: `expect(await revisarAccesibilidad(container)).toEqual([])`.

## 9. Lista de chequeo antes de abrir el pull request

- [ ] `npm test` y `npm run typecheck` pasan.
- [ ] Ningún componente importa de `infrastructure/` ni llama a `fetch`.
- [ ] Todo `useEffect` con petición, temporizador o listener devuelve su limpieza.
- [ ] Ningún `console.log`, `localStorage`, `sessionStorage` ni dato en la URL.
- [ ] Las keys de las listas son únicas.
- [ ] Los estados se distinguen con texto, no solo con color.
- [ ] Se navega con teclado: Tab llega a todo, el foco se ve y va al `<h1>` al cambiar de pantalla.
- [ ] Registraste en `DECISIONES.md` las decisiones nuevas (por ejemplo, el endpoint supuesto).
