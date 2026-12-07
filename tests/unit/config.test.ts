// Pruebas de la configuración por entorno (H2.2).
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../../src/shared/config.ts';

describe('loadConfig', () => {
  it('lee el puerto, la base y activa DEBUG en desarrollo', () => {
    const config = loadConfig({
      NODE_ENV: 'development',
      PORT: '4100',
      DATABASE_URL: 'postgres://app:app@localhost:5433/app',
      DEBUG: 'true',
    });
    expect(config).toEqual({
      port: 4100,
      databaseUrl: 'postgres://app:app@localhost:5433/app',
      debug: true,
      isProduction: false,
    });
  });

  it('usa el puerto 3000 por defecto', () => {
    const config = loadConfig({ DATABASE_URL: 'postgres://localhost/app' });
    expect(config.port).toBe(3000);
    expect(config.debug).toBe(false);
  });

  it('desactiva DEBUG en producción aunque la variable valga true', () => {
    const config = loadConfig({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgres://localhost/app',
      DEBUG: 'true',
    });
    expect(config.debug).toBe(false);
    expect(config.isProduction).toBe(true);
  });

  it('falla con un mensaje claro si falta DATABASE_URL', () => {
    expect(() => loadConfig({})).toThrow('Falta la variable de entorno DATABASE_URL');
  });
});
