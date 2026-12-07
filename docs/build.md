# Entorno, DEBUG y build de producción (H2.2 y H2.3)

## Configuración por entorno

Node.js lee `.env` con `--env-file-if-exists=.env` (ver `package.json`) y Docker pasa las variables
desde `docker-compose.yml`. En el código, `src/shared/config.ts` es el único lugar que interpreta el
entorno:

| Variable | Para qué sirve | Valor por defecto |
| --- | --- | --- |
| `PORT` | Puerto de la API | `3000` |
| `DATABASE_URL` | Conexión a PostgreSQL (obligatoria) | — |
| `TEST_DATABASE_URL` | Base que borran las pruebas de integración y E2E | — |
| `DEBUG` | Muestra los mensajes de `logger.debug` | `false` |
| `NODE_ENV` | `production` desactiva la depuración | — |

`loadConfig()` recibe el entorno como parámetro para que las pruebas simulen desarrollo y producción
sin modificar el proceso real. Si falta `DATABASE_URL`, falla al arrancar con un mensaje claro.

## DEBUG solo en desarrollo

`src/shared/logger.ts` aplica una sola regla:

```ts
export function isDebugEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.DEBUG === 'true' && env.NODE_ENV !== 'production';
}
```

Es el equivalente moderno de la compilación condicional de C: con `DEBUG=true` en desarrollo se ve
cada petición (`GET /api/rankings`), pero en producción la condición siempre es falsa. Docker define
`NODE_ENV=production` y `DEBUG=false`; además, aunque alguien ponga `DEBUG=true` en producción, la
regla lo ignora. Las pruebas están en `tests/unit/config.test.ts` y `tests/unit/logger.test.ts`.

## Qué hace Vite con el código

`npm run build` ejecuta `vite build`. Vite:

1. Lee `src/app/web/index.html` como entrada.
2. Sigue los `import` de `main.ts` y de cada `*.view.ts` / `*.api.ts`, y arma el grafo de módulos.
3. **Borra los tipos** de TypeScript (Vite no compila tipos: eso lo revisa `npm run typecheck`).
4. **Elimina código muerto** (tree-shaking): si una función o un modelo no se usa en el frontend, no
   llega al paquete.
5. **Minifica** JavaScript y CSS y **genera nombres con hash** (`index-CJs3R6T3.js`) para que el
   navegador pueda cachearlos para siempre sin servir una versión vieja.
6. Copia el HTML, reescribe las rutas de los assets y deja todo en `dist/web/`.

Resultado medido en este Sprint 2:

```
dist/web/index.html                 7.21 kB │ gzip: 2.08 kB
dist/web/assets/index-BqyBv8GC.css  4.80 kB │ gzip: 1.72 kB
dist/web/assets/index-CJs3R6T3.js   9.06 kB │ gzip: 3.10 kB
```

Como el frontend usa imports estáticos, hoy hay **un solo chunk** de JavaScript. Si en el futuro se
usa `import()` dinámico (por ejemplo, para cargar el motor del juego solo al pulsar “Jugar”), Vite
creará chunks separados y los descargará bajo demanda.

## Cómo probar el build

```bash
npm run build
npm start        # Express sirve dist/web y la API en http://localhost:3000
```

En producción el mismo servidor entrega el HTML, el CSS y el JavaScript ya empaquetados
(`src/app/create-app.ts` monta `express.static(dist/web)`). El Dockerfile hace el build en una etapa
y copia solo `dist/`, `src/`, `db/` y las dependencias de producción a la imagen final.
