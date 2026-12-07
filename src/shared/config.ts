// Configuración por entorno (Unidad 1).
// Equivale a la "compilación condicional" de C: el mismo código se comporta
// distinto según las variables de entorno, sin cambiar una línea.

export type Config = {
  port: number;
  databaseUrl: string;
  debug: boolean;
  isProduction: boolean;
};

function required(name: string, env: NodeJS.ProcessEnv): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Falta la variable de entorno ${name}. Copia .env.example a .env y revisa sus valores.`);
  }
  return value;
}

/**
 * Lee la configuración. Recibe el entorno como parámetro (por defecto process.env)
 * para que las pruebas puedan simular desarrollo y producción sin tocar el proceso.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const isProduction = env.NODE_ENV === 'production';
  return {
    port: Number(env.PORT ?? 3000),
    databaseUrl: required('DATABASE_URL', env),
    // DEBUG solo se activa fuera de producción: equivale a la compilación condicional.
    debug: env.DEBUG === 'true' && !isProduction,
    isProduction,
  };
}
