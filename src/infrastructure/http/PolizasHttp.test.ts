import { describe, expect, it } from 'vitest';
import { ErrorApi } from '../../application/errores';
import { vencerSesion } from '../mocks/servidorSimulado';
import { PolizasHttp } from './PolizasHttp';

// Prueba el adaptador HTTP contra la API simulada: valida a la vez el cliente y el contrato del mock.
const repositorio = new PolizasHttp();

async function capturarError(promesa: Promise<unknown>): Promise<ErrorApi> {
  try {
    await promesa;
  } catch (error) {
    if (error instanceof ErrorApi) return error;
    throw error;
  }
  throw new Error('Se esperaba un ErrorApi');
}

describe('PolizasHttp contra la API simulada', () => {
  it('pagina la cartera sin q (total 50.000)', async () => {
    const pagina = await repositorio.buscar({ pagina: 1, tamano: 6 });
    expect(pagina.total).toBe(50000);
    expect(pagina.items).toHaveLength(6);
    expect(pagina.items[0].numeroPoliza).toBe('VHI-2024-118230');
  });

  it('busca sin distinguir mayúsculas ni tildes', async () => {
    const pagina = await repositorio.buscar({ q: 'GONZALEZ rueda', pagina: 1, tamano: 50 });
    expect(pagina.items.map((p) => p.asegurado)).toContain('Hernán González Rueda');
  });

  it('busca por matrícula inmobiliaria y por número de póliza', async () => {
    const porMatricula = await repositorio.buscar({ q: '50N-20411876', pagina: 1, tamano: 50 });
    expect(porMatricula.items[0].certificado).toBe('00418');
    const porPoliza = await repositorio.buscar({ q: 'VHC-2019-004471', pagina: 1, tamano: 500 });
    expect(porPoliza.total).toBe(236);
  });

  it('responde 400 si el tamaño está fuera de rango', async () => {
    const error = await capturarError(repositorio.buscar({ pagina: 1, tamano: 501 }));
    expect(error.status).toBe(400);
  });

  it('devuelve el detalle del ejemplo y 404 si el certificado no existe', async () => {
    const detalle = await repositorio.obtenerDetalle('VHC-2019-004471', '00418');
    expect(detalle.saldoCredito).toBe(287450000);
    const error = await capturarError(repositorio.obtenerDetalle('VHC-2019-004471', '99999'));
    expect(error).toMatchObject({ status: 404, codigo: 'NO_EXISTE' });
  });

  it('responde 401 SESION_VENCIDA cuando no hay sesión', async () => {
    vencerSesion();
    const error = await capturarError(repositorio.buscar({ pagina: 1, tamano: 10 }));
    expect(error).toMatchObject({ status: 401, codigo: 'SESION_VENCIDA' });
  });

  it('responde 429 con Retry-After al superar 10 peticiones por segundo', async () => {
    const peticiones = Array.from({ length: 11 }, () =>
      repositorio.buscar({ pagina: 1, tamano: 1 }).then(
        () => null,
        (e: unknown) => e,
      ),
    );
    const errores = (await Promise.all(peticiones)).filter((e): e is ErrorApi => e instanceof ErrorApi);
    expect(errores).toHaveLength(1);
    expect(errores[0]).toMatchObject({ status: 429, reintentarEn: 1 });
  });

  it('envía X-CSRF-Token y rechaza con 403 si falta', async () => {
    const solicitud = {
      valorAvaluoComercial: 702000000,
      fechaAvaluo: new Date().toISOString().slice(0, 10),
      raaPerito: 'AVAL-1023456789',
      valorAseguradoSolicitado: 690000000,
      correoNotificacion: 'hgonzalez@correo.com.co',
      autorizaTratamientoDatos: true,
    };
    const radicada = await repositorio.radicarAjuste('VHC-2019-004471', '00418', solicitud);
    expect(radicada.estado).toBe('RADICADA');

    document.cookie = 'XSRF-TOKEN=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    const error = await capturarError(repositorio.radicarAjuste('VHI-2024-118230', '00001', solicitud));
    expect(error).toMatchObject({ status: 403, codigo: 'CSRF' });
  });
});
