import { describe, expect, it } from 'vitest';
import { claveInmueble } from '../../domain/poliza';
import { generarDetalle, normalizar, obtenerCartera, TOTAL_INMUEBLES } from './generador';

describe('generador de la cartera simulada', () => {
  const cartera = obtenerCartera().map((r) => r.poliza);

  it('genera 50.000 inmuebles con clave póliza/certificado única', () => {
    expect(cartera).toHaveLength(TOTAL_INMUEBLES);
    expect(new Set(cartera.map(claveInmueble)).size).toBe(TOTAL_INMUEBLES);
  });

  it('ordena por fin de vigencia ascendente y empieza con los ejemplos de la sección 4.1', () => {
    for (let i = 1; i < cartera.length; i++) {
      expect(cartera[i - 1].finVigencia <= cartera[i].finVigencia).toBe(true);
    }
    expect(cartera.slice(0, 6).map(claveInmueble)).toEqual([
      'VHI-2024-118230/00001',
      'VHC-2019-004471/00418',
      'VHC-2019-004471/00419',
      'VHI-2025-020915/00001',
      'VHC-2021-000932/02215',
      'VHC-2019-004471/00420',
    ]);
  });

  it('respeta las reglas del glosario: individuales con certificado 00001 y colectivas repetidas', () => {
    const individuales = cartera.filter((p) => p.tipo === 'INDIVIDUAL');
    expect(individuales.every((p) => p.certificado === '00001' && p.numeroPoliza.startsWith('VHI-'))).toBe(true);
    expect(cartera.filter((p) => p.numeroPoliza === 'VHC-2019-004471')).toHaveLength(236);
    expect(cartera.every((p) => /^X{6}\d{4}$/.test(p.documentoAsegurado))).toBe(true);
  });

  it('el detalle tiene saldo de crédito solo en pólizas colectivas', () => {
    const individual = cartera.find((p) => p.tipo === 'INDIVIDUAL')!;
    const colectiva = cartera.find((p) => p.tipo === 'COLECTIVA_DEUDORES')!;
    expect(generarDetalle(individual).saldoCredito).toBeNull();
    expect(generarDetalle(colectiva).saldoCredito).toEqual(expect.any(Number));
  });

  it('normaliza sin tildes ni mayúsculas', () => {
    expect(normalizar('Hernán GONZÁLEZ')).toBe('hernan gonzalez');
  });
});
