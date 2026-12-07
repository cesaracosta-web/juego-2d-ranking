# Arquitectura · Screaming architecture

Este proyecto usa **screaming architecture** (arquitectura que grita): al abrir `src/` se entiende
**de qué trata el producto**, no con qué tecnología está hecho. Cada carpeta de primer nivel es una
**funcionalidad del negocio**, y cada funcionalidad contiene todo lo suyo: modelo, SQL, API y pantalla.

> El término viene de Robert C. Martin: así como el plano de una casa "grita" *cocina*, *dormitorio*,
> *baño*, la estructura de un sistema debe gritar *ventas*, *inventario*, *clientes*, no
> *controllers*, *models*, *services*.

## Estructura

```
src/
├── games/                  modos de juego y futuro bucle 2D con requestAnimationFrame
│   ├── game.model.ts       tipos + validación Zod
│   ├── game.repository.ts  SQL escrito a mano y parametrizado
│   ├── game.routes.ts      endpoints HTTP
│   ├── game.api.ts         llamadas del frontend
│   └── game.view.ts        pantalla (DOM)
├── gamepads/               perfiles y estado de mandos con la Gamepad API
│   ├── gamepad.model.ts
│   ├── gamepad.repository.ts
│   ├── gamepad.routes.ts
│   ├── gamepad.api.ts
│   └── gamepad.view.ts
├── rankings/               entidad principal: puntajes y tabla de posiciones
│   ├── ranking.model.ts
│   ├── ranking.repository.ts
│   ├── ranking.routes.ts
│   ├── ranking.api.ts
│   └── ranking.view.ts
├── users/                  jugadores y roles básicos
│   ├── user.model.ts
│   ├── user.repository.ts
│   ├── user.routes.ts
│   ├── user.api.ts
│   └── user.view.ts
├── catalogs/               catálogo y ficha de juego estilo itch.io
│   ├── catalog.model.ts
│   ├── catalog.repository.ts
│   ├── catalog.routes.ts
│   ├── catalog.api.ts
│   └── catalog.view.ts
├── shared/                 lo técnico y reutilizable, sin reglas de ningún negocio
│   ├── config.ts  db.ts  logger.ts  http-client.ts  operation-log.ts
│   ├── structures/         tus estructuras de datos (E3): pila, lista, cola, tabla hash
│   └── algorithms/         tus algoritmos (E4): ordenamiento, búsqueda, benchmark
└── app/                    arranque: conecta las funcionalidades
    ├── server.ts           arranca la API y maneja las señales (SIGINT, SIGTERM)
    ├── create-app.ts       monta las rutas de cada funcionalidad
    └── web/                index.html, main.ts (arranca las pantallas), styles.css
```

La funcionalidad de ejemplo `src/tasks` de la plantilla **se retiró en H2.1**. Ya no hay una carpeta
`src/tasks`, `src/controllers`, `src/models` ni `src/services`.

## Cómo se ve en un producto real

Ejemplo, proyecto 1 · *Punto de venta para bodega*:

```
src/
├── products/      catálogo, código de barras, precios
├── inventory/     existencias, entradas, ajustes
├── sales/         venta, carrito, deshacer (usa shared/structures/stack.ts)
├── customers/     clientes y su historial
├── reports/       reporte de ventas con JOIN y gráfico en Canvas
├── auth/          registro, inicio de sesión y roles
├── shared/
└── app/
```

Sin leer una línea de código se sabe que es un sistema de ventas. Con capas técnicas
(`controllers/`, `models/`, `services/`) podría ser cualquier cosa.

## Reglas

| Regla | Por qué |
| --- | --- |
| Una carpeta por funcionalidad, con nombre del negocio en inglés y en plural (`rankings`, `users`) | La estructura cuenta qué hace el producto |
| Cada funcionalidad tiene su `*.model.ts` | Sus tipos son el contrato entre API, base de datos y pantalla |
| Prohibidas en `src/` las carpetas por capa técnica: `controllers`, `models`, `services`, `routes`, `views`, `utils`, `lib`, `server`, `web`… | Repartirían una funcionalidad en cinco lugares |
| El SQL vive en el `*.repository.ts` de la funcionalidad | Un solo lugar para revisar consultas y parámetros |
| `shared/` no importa nada de ninguna funcionalidad | Lo compartido no puede depender del negocio |
| Las funcionalidades no importan nada de `app/` | `app/` conecta las funcionalidades, no al revés |
| En el backend, una funcionalidad no importa las rutas de otra; en el frontend puede usar su `*.model.ts` y su `*.api.ts` | El acoplamiento se ve y se controla |
| Las migraciones viven en `db/migrations/` | PostgreSQL necesita un único orden de migraciones |

`tests/unit/architecture.test.ts` comprueba estas reglas en cada `npm test` y en la CI. Si alguien crea
`src/controllers/`, la CI queda en rojo.

## Cómo agregar una funcionalidad nueva

1. Crea la carpeta: `src/sales/`.
2. `sale.model.ts`: tipos y esquema Zod.
3. Migración `db/migrations/00N_sales.sql` con sus tablas.
4. `sale.repository.ts`: el SQL parametrizado.
5. `sale.routes.ts`: los endpoints. Móntalos en `src/app/create-app.ts`: `app.use('/api/sales', …)`.
6. `sale.api.ts` y `sale.view.ts`: la pantalla. Arráncala en `src/app/web/main.ts`.
7. Pruebas en `tests/integration/sales.api.test.ts`.

## Diagrama

```mermaid
flowchart LR
  U[Navegador] -->|HTTP| W[app/web<br/>main.ts]
  W --> V[funcionalidad/*.view.ts<br/>*.api.ts]
  V -->|fetch /api| R[funcionalidad/*.routes.ts]
  R --> P[funcionalidad/*.repository.ts]
  P -->|SQL parametrizado| D[(PostgreSQL)]
  R -. usa .-> S[shared/<br/>config · logger]
```

## Funcionalidades de `juego-2d-ranking`

| Carpeta | Responsabilidad | Entidad principal |
| --- | --- | --- |
| `src/rankings` | Registrar, listar, editar y borrar puntajes; tabla de posiciones | `scores` |
| `src/users` | Identificar jugadores y roles básicos | `players` |
| `src/games` | Modos de juego y futuro bucle 2D con `requestAnimationFrame` | `game_modes` |
| `src/gamepads` | Perfiles de mando y lectura de la Gamepad API | `gamepad_profiles` |
| `src/catalogs` | Catálogo estilo itch.io con etiquetas y mejor puntaje | `tags` + `game_mode_tags` |

El modelo entidad-relación completo (6 tablas y una relación muchos a muchos) está en
[`PRD.md`](PRD.md#8-modelo-de-datos). Los endpoints, códigos HTTP y ejemplos están en
[`api.md`](api.md). Los tipos compartidos y las reglas de TypeScript estricto están en
[`typescript.md`](typescript.md). La configuración por entorno, la regla de `DEBUG` y lo que Vite hace
con el código están en [`build.md`](build.md).
