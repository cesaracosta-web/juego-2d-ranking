// Pruebas de la compilación condicional del logger (H2.2).
import { describe, expect, it } from 'vitest';
import { isDebugEnabled } from '../../src/shared/logger.ts';

describe('isDebugEnabled', () => {
  it('activa la depuración solo con DEBUG=true en desarrollo', () => {
    expect(isDebugEnabled({ NODE_ENV: 'development', DEBUG: 'true' })).toBe(true);
    expect(isDebugEnabled({ NODE_ENV: 'development', DEBUG: 'false' })).toBe(false);
  });

  it('nunca activa la depuración en producción', () => {
    expect(isDebugEnabled({ NODE_ENV: 'production', DEBUG: 'true' })).toBe(false);
  });
});
