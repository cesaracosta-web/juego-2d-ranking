// Registro mínimo. `debug` solo escribe cuando DEBUG=true y NODE_ENV no es production
// (historia H2.2). En producción no debe aparecer ningún mensaje de depuración.

/**
 * Regla única de depuración, separada para poder probarla sin ensuciar la consola.
 * Se evalúa en cada llamada: cambiar el entorno en una prueba no deja el logger "pegado".
 */
export function isDebugEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.DEBUG === 'true' && env.NODE_ENV !== 'production';
}

function stamp(): string {
  return new Date().toISOString();
}

export const logger = {
  info(message: string): void {
    console.log(`${stamp()} INFO  ${message}`);
  },
  error(message: string, error?: unknown): void {
    console.error(`${stamp()} ERROR ${message}`, error ?? '');
  },
  debug(message: string): void {
    if (isDebugEnabled()) console.log(`${stamp()} DEBUG ${message}`);
  },
};
