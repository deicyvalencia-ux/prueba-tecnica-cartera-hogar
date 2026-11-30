import { describe, expect, it } from 'vitest';
import { aPesos, haceDoceMeses, validarAjuste, type ValoresAjuste } from './reglasAjuste';

const HOY = '2026-11-30';
const colectiva = { tipo: 'COLECTIVA_DEUDORES' as const, saldoCredito: 287_450_000 };
const individual = { tipo: 'INDIVIDUAL' as const, saldoCredito: null };

const validos: ValoresAjuste = {
  valorAvaluoComercial: '702.000.000',
  fechaAvaluo: '2026-10-28',
  raaPerito: 'AVAL-1023456789',
  valorAseguradoSolicitado: '690000000',
  correoNotificacion: 'hgonzalez@correo.com.co',
  autorizaTratamientoDatos: true,
};

describe('validarAjuste', () => {
  it('acepta el ejemplo del contrato', () => {
    expect(validarAjuste(validos, colectiva, HOY)).toEqual({});
  });

  it('marca como requeridos los campos vacíos y la autorización', () => {
    const errores = validarAjuste(
      { ...validos, valorAvaluoComercial: '', fechaAvaluo: '', raaPerito: ' ', valorAseguradoSolicitado: '', correoNotificacion: '', autorizaTratamientoDatos: false },
      individual,
      HOY,
    );
    expect(errores).toEqual({
      valorAvaluoComercial: 'REQUERIDO',
      fechaAvaluo: 'REQUERIDO',
      raaPerito: 'REQUERIDO',
      valorAseguradoSolicitado: 'REQUERIDO',
      correoNotificacion: 'REQUERIDO',
      autorizaTratamientoDatos: 'AUTORIZACION_REQUERIDA',
    });
  });

  it('rechaza el sobreseguro: valor solicitado mayor que el avalúo', () => {
    const errores = validarAjuste({ ...validos, valorAseguradoSolicitado: '702000001' }, individual, HOY);
    expect(errores.valorAseguradoSolicitado).toBe('SOBRESEGURO');
  });

  it('acepta un valor solicitado igual al avalúo', () => {
    expect(validarAjuste({ ...validos, valorAseguradoSolicitado: '702000000' }, individual, HOY)).toEqual({});
  });

  it('en colectivas rechaza un valor menor que el saldo del crédito', () => {
    const valores = { ...validos, valorAseguradoSolicitado: '287449999' };
    expect(validarAjuste(valores, colectiva, HOY).valorAseguradoSolicitado).toBe('INFERIOR_SALDO_CREDITO');
    // En individuales el saldo no aplica.
    expect(validarAjuste(valores, individual, HOY)).toEqual({});
  });

  it('rechaza fechas futuras y avalúos de más de 12 meses; acepta exactamente 12 meses', () => {
    expect(validarAjuste({ ...validos, fechaAvaluo: '2026-12-01' }, individual, HOY).fechaAvaluo).toBe('FECHA_FUTURA');
    expect(validarAjuste({ ...validos, fechaAvaluo: '2025-11-29' }, individual, HOY).fechaAvaluo).toBe('AVALUO_VENCIDO');
    expect(validarAjuste({ ...validos, fechaAvaluo: '2025-11-30' }, individual, HOY)).toEqual({});
    expect(validarAjuste({ ...validos, fechaAvaluo: HOY }, individual, HOY)).toEqual({});
  });

  it('valida el RAA: AVAL- seguido de 8 a 10 dígitos', () => {
    const raa = (valor: string) => validarAjuste({ ...validos, raaPerito: valor }, individual, HOY).raaPerito;
    expect(raa('AVAL-12345678')).toBeUndefined();
    expect(raa('AVAL-1234567890')).toBeUndefined();
    expect(raa('AVAL-1234567')).toBe('RAA_INVALIDO');
    expect(raa('AVAL-12345678901')).toBe('RAA_INVALIDO');
    expect(raa('aval-12345678')).toBe('RAA_INVALIDO');
  });

  it('valida el correo', () => {
    expect(validarAjuste({ ...validos, correoNotificacion: 'hgonzalez@correo' }, individual, HOY).correoNotificacion).toBe(
      'CORREO_INVALIDO',
    );
  });
});

describe('utilidades', () => {
  it('aPesos ignora puntos, espacios y el signo de pesos', () => {
    expect(aPesos('$ 702.000.000')).toBe(702_000_000);
    expect(aPesos('')).toBeNull();
  });

  it('haceDoceMeses resta un año', () => {
    expect(haceDoceMeses('2026-11-30')).toBe('2025-11-30');
  });
});
