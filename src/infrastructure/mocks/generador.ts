import { claveInmueble, type DetalleInmueble, type EstadoPoliza, type Poliza } from '../../domain/poliza';

export const TOTAL_INMUEBLES = 50_000;
const SEMILLA = 20261119;

/** Generador pseudoaleatorio con semilla (mulberry32): mismos datos en cada ejecución. */
export function crearAzar(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Minúsculas y sin tildes: la búsqueda no distingue mayúsculas ni tildes (endpoint 1). */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Los 6 registros de ejemplo de la sección 4.1, tal cual.
const MUESTRA: Poliza[] = [
  { numeroPoliza: 'VHI-2024-118230', certificado: '00001', tipo: 'INDIVIDUAL', tomador: 'Martha Lucía Rengifo Cano', asegurado: 'Martha Lucía Rengifo Cano', documentoAsegurado: 'XXXXXX4821', direccion: 'Cl 45 # 13-08 Apto 402', ciudad: 'Bogotá', matriculaInmobiliaria: '50C-1987345', valorAsegurado: 385000000, finVigencia: '2026-11-30', estado: 'VIGENTE' },
  { numeroPoliza: 'VHC-2019-004471', certificado: '00418', tipo: 'COLECTIVA_DEUDORES', tomador: 'Banco Aliado del Norte S.A.', asegurado: 'Hernán González Rueda', documentoAsegurado: 'XXXXXX7730', direccion: 'Cra 7 # 140-22 Casa 3', ciudad: 'Bogotá', matriculaInmobiliaria: '50N-20411876', valorAsegurado: 612000000, finVigencia: '2026-12-01', estado: 'VIGENTE' },
  { numeroPoliza: 'VHC-2019-004471', certificado: '00419', tipo: 'COLECTIVA_DEUDORES', tomador: 'Banco Aliado del Norte S.A.', asegurado: 'Luz Dary Gómez Ortiz', documentoAsegurado: 'XXXXXX1904', direccion: 'Cl 63 Sur # 78F-15', ciudad: 'Bogotá', matriculaInmobiliaria: '50S-40733120', valorAsegurado: 198500000, finVigencia: '2026-12-01', estado: 'EN_MORA' },
  { numeroPoliza: 'VHI-2025-020915', certificado: '00001', tipo: 'INDIVIDUAL', tomador: 'Inversiones La Ceiba S.A.S.', asegurado: 'Inversiones La Ceiba S.A.S.', documentoAsegurado: 'XXXXXX3317', direccion: 'Av 4 Norte # 23N-51 Of 1203', ciudad: 'Cali', matriculaInmobiliaria: '370-912004', valorAsegurado: 1450000000, finVigencia: '2026-12-04', estado: 'VIGENTE' },
  { numeroPoliza: 'VHC-2021-000932', certificado: '02215', tipo: 'COLECTIVA_DEUDORES', tomador: 'Cooperativa Financiera del Valle', asegurado: 'Jhon Fredy Arango Mesa', documentoAsegurado: 'XXXXXX6652', direccion: 'Cl 10 # 43E-31 Int 201', ciudad: 'Medellín', matriculaInmobiliaria: '001-1342275', valorAsegurado: 254000000, finVigencia: '2026-12-05', estado: 'VIGENTE' },
  { numeroPoliza: 'VHC-2019-004471', certificado: '00420', tipo: 'COLECTIVA_DEUDORES', tomador: 'Banco Aliado del Norte S.A.', asegurado: 'Diana Marcela Pardo Sierra', documentoAsegurado: 'XXXXXX0287', direccion: 'Tv 22 # 59A-40', ciudad: 'Bogotá', matriculaInmobiliaria: '50C-2103348', valorAsegurado: 430000000, finVigencia: '2026-12-07', estado: 'CANCELADA' },
];

// Detalle del ejemplo del endpoint 2.
const DETALLE_MUESTRA: Record<string, Omit<DetalleInmueble, keyof Poliza>> = {
  'VHC-2019-004471/00418': {
    valorAvaluoVigente: 640000000,
    fechaAvaluoVigente: '2024-03-18',
    saldoCredito: 287450000,
    observacionesInspeccion: 'Fachada con fisuras menores <2 mm> en muro norte; sin humedad visible.',
  },
};

// La consulta del incidente con q=VHC-2019-004471 devuelve 236 certificados (línea 24).
const CERTIFICADOS_VHC_2019_004471 = 236;

const COLECTIVAS = [
  { numero: 'VHC-2021-000932', tomador: 'Cooperativa Financiera del Valle', inicio: 3000 },
  { numero: 'VHC-2020-001250', tomador: 'Banco de la Sabana S.A.', inicio: 1 },
  { numero: 'VHC-2022-003318', tomador: 'Banco Cafetero Aliado S.A.', inicio: 1 },
  { numero: 'VHC-2023-000417', tomador: 'Financiera Costa Caribe S.A.', inicio: 1 },
  { numero: 'VHC-2018-007702', tomador: 'Banco Andino de Vivienda S.A.', inicio: 1 },
];

const NOMBRES = ['Martha Lucía', 'Hernán', 'Luz Dary', 'Jhon Fredy', 'Diana Marcela', 'Gonzalo', 'Carlos Andrés', 'María Fernanda', 'Juan Pablo', 'Ana María', 'Luis Eduardo', 'Paola Andrea', 'Jorge Iván', 'Sandra Milena', 'Andrés Felipe', 'Claudia Patricia', 'Óscar Javier', 'Natalia', 'Camilo', 'Ángela María'];
const APELLIDOS = ['González', 'Gómez', 'Rodríguez', 'Martínez', 'López', 'García', 'Pérez', 'Sánchez', 'Ramírez', 'Torres', 'Díaz', 'Vargas', 'Castro', 'Ortiz', 'Rueda', 'Peña', 'Muñoz', 'Rengifo', 'Arango', 'Pardo', 'Sierra', 'Cano', 'Mesa', 'Gonzalez'];
const EMPRESAS = ['Inversiones El Roble S.A.S.', 'Inmobiliaria Los Andes S.A.S.', 'Constructora Altamira S.A.S.'];
const CIUDADES = [
  { ciudad: 'Bogotá', prefijos: ['50C', '50N', '50S'], peso: 0.4 },
  { ciudad: 'Medellín', prefijos: ['001'], peso: 0.2 },
  { ciudad: 'Cali', prefijos: ['370'], peso: 0.15 },
  { ciudad: 'Barranquilla', prefijos: ['040'], peso: 0.1 },
  { ciudad: 'Bucaramanga', prefijos: ['300'], peso: 0.08 },
  { ciudad: 'Cartagena', prefijos: ['060'], peso: 0.07 },
];
const VIAS = ['Cl', 'Cra', 'Av', 'Tv', 'Dg'];
const COMPLEMENTOS = ['', ' Apto 302', ' Casa 4', ' Int 101', ' Torre 2 Apto 1104', ' Apto 501'];
const OBSERVACIONES = [
  'Sin novedades en la inspección.',
  'Fachada con fisuras menores <2 mm> en muro norte; sin humedad visible.',
  'Humedad leve en baño social; cubierta en buen estado.',
  'Inmueble remodelado en 2023; instalaciones eléctricas certificadas.',
  '<b>Pendiente</b> verificar cerramiento del parqueadero.',
];

export interface RegistroCartera {
  poliza: Poliza;
  indice: string; // texto normalizado para buscar
}

let cache: RegistroCartera[] | null = null;

/** Cartera completa ordenada por finVigencia ascendente. Se genera una sola vez y bajo demanda. */
export function obtenerCartera(): RegistroCartera[] {
  if (!cache) {
    cache = generar().map((poliza) => ({
      poliza,
      indice: normalizar(
        `${poliza.asegurado} ${poliza.direccion} ${poliza.matriculaInmobiliaria} ${poliza.numeroPoliza}`,
      ),
    }));
  }
  return cache;
}

function generar(): Poliza[] {
  const azar = crearAzar(SEMILLA);
  const elegir = <T,>(lista: readonly T[]): T => lista[Math.floor(azar() * lista.length)];
  const entre = (min: number, max: number) => min + Math.floor(azar() * (max - min + 1));
  const contadores = COLECTIVAS.map((c) => c.inicio);

  const polizas: Poliza[] = [...MUESTRA];
  const faltantes = TOTAL_INMUEBLES - MUESTRA.length;

  for (let i = 0; i < faltantes; i++) {
    const ubicacion = elegirPonderado(CIUDADES, azar());
    const nombre = `${elegir(NOMBRES)} ${elegir(APELLIDOS)} ${elegir(APELLIDOS)}`;
    const valorAsegurado = Math.round((80_000_000 + azar() ** 2 * 1_400_000_000) / 100_000) * 100_000;
    const r = azar();
    const estado: EstadoPoliza = r < 0.85 ? 'VIGENTE' : r < 0.95 ? 'EN_MORA' : 'CANCELADA';

    let numeroPoliza: string;
    let certificado: string;
    let tomador: string;
    let tipo: Poliza['tipo'];
    let asegurado = nombre;

    if (i < CERTIFICADOS_VHC_2019_004471 - 3) {
      // Completa la póliza colectiva del incidente (00418-00420 ya vienen en la muestra).
      tipo = 'COLECTIVA_DEUDORES';
      numeroPoliza = 'VHC-2019-004471';
      certificado = String(421 + i).padStart(5, '0');
      tomador = 'Banco Aliado del Norte S.A.';
    } else if (azar() < 0.6) {
      const c = Math.floor(azar() * COLECTIVAS.length);
      tipo = 'COLECTIVA_DEUDORES';
      numeroPoliza = COLECTIVAS[c].numero;
      certificado = String(contadores[c]++).padStart(5, '0');
      tomador = COLECTIVAS[c].tomador;
    } else {
      tipo = 'INDIVIDUAL';
      numeroPoliza = `VHI-${2018 + (i % 8)}-${String(200_000 + i).padStart(6, '0')}`;
      certificado = '00001';
      if (azar() < 0.05) asegurado = elegir(EMPRESAS);
      tomador = asegurado;
    }

    polizas.push({
      numeroPoliza,
      certificado,
      tipo,
      tomador,
      asegurado,
      documentoAsegurado: `XXXXXX${String(entre(0, 9999)).padStart(4, '0')}`,
      direccion: `${elegir(VIAS)} ${entre(1, 180)} # ${entre(1, 120)}-${entre(1, 99)}${elegir(COMPLEMENTOS)}`,
      ciudad: ubicacion.ciudad,
      matriculaInmobiliaria: `${elegir(ubicacion.prefijos)}-${entre(100_000, 49_999_999)}`,
      valorAsegurado,
      finVigencia: sumarDias('2026-12-08', entre(0, 364)),
      estado,
    });
  }

  // sort es estable: los registros de la muestra (fechas anteriores) quedan primero y en su orden.
  return polizas.sort((a, b) => a.finVigencia.localeCompare(b.finVigencia));
}

/** Detalle determinista del endpoint 2 para cualquier inmueble de la cartera. */
export function generarDetalle(poliza: Poliza): DetalleInmueble {
  const clave = claveInmueble(poliza);
  const ejemplo = DETALLE_MUESTRA[clave];
  if (ejemplo) return { ...poliza, ...ejemplo };

  const azar = crearAzar(hash(clave));
  const colectiva = poliza.tipo === 'COLECTIVA_DEUDORES';
  return {
    ...poliza,
    valorAvaluoVigente: Math.round((poliza.valorAsegurado * (1 + azar() * 0.2)) / 1_000_000) * 1_000_000,
    fechaAvaluoVigente: sumarDias('2023-01-01', Math.floor(azar() * 1400)),
    saldoCredito: colectiva ? Math.round((poliza.valorAsegurado * (0.2 + azar() * 0.6)) / 1000) * 1000 : null,
    observacionesInspeccion: OBSERVACIONES[Math.floor(azar() * OBSERVACIONES.length)],
  };
}

function elegirPonderado<T extends { peso: number }>(opciones: readonly T[], r: number): T {
  let acumulado = 0;
  for (const opcion of opciones) {
    acumulado += opcion.peso;
    if (r < acumulado) return opcion;
  }
  return opciones[opciones.length - 1];
}

function sumarDias(fechaIso: string, dias: number): string {
  const fecha = new Date(`${fechaIso}T00:00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() + dias);
  return fecha.toISOString().slice(0, 10);
}

function hash(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}
