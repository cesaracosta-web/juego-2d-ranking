# TypeScript estricto y tipos compartidos (H2.4)

El proyecto usa TypeScript en modo `strict`. `tsconfig.json` activa además
`noImplicitOverride`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax` y
`erasableSyntaxOnly`. `npm run typecheck` revisa todo `src/`, `db/` y `tests/` sin generar archivos:
Node.js ejecuta el backend borrando los tipos y Vite empaqueta el frontend.

## Una sola fuente de verdad por funcionalidad

Cada carpeta de `src/` tiene su `*.model.ts`. Ese archivo contiene:

1. **Esquemas Zod** que validan la entrada en tiempo de ejecución (la API no confía en el cliente).
2. **Tipos TypeScript** derivados con `z.infer<typeof Esquema>`, para no repetir la misma forma dos veces.
3. **Tipos de salida** (`Player`, `RankingEntry`, `CatalogItem`…) que describen lo que devuelve la API.

```
src/rankings/ranking.model.ts
  ScoreInput      → lo que envía el cliente (Zod)
  RankingEntry    → lo que devuelve la API (JOIN con players y game_modes)
  RankingFilterInput → filtros de la tabla de posiciones

src/users/user.model.ts       PlayerInput, Player, PlayerRole
src/games/game.model.ts       GameModeCode, GameSessionInput, GameMode
src/catalogs/catalog.model.ts CatalogFilterInput, CatalogItem
src/gamepads/gamepad.model.ts GamepadProfileInput, GamepadProfile, InputSnapshot
```

El backend importa el modelo para validar y tipar; el frontend importa el mismo modelo para construir
el cuerpo de la petición y leer la respuesta. Si un campo cambia, `npm run typecheck` avisa en ambos
lados antes de llegar a producción.

## Reglas de estilo

- Nada de `any`: ESLint lo marca como error.
- Los imports locales llevan la extensión `.ts` (`import { ScoreInput } from './ranking.model.ts'`).
- Solo sintaxis que Node.js pueda ejecutar directamente: nada de `enum`, `namespace` ni propiedades
  en parámetros de constructor. Los enums se modelan con `z.enum` y uniones de literales.
- Los tipos que solo existen en tiempo de compilación se importan con `import type`.

Las pruebas de los modelos están en `tests/unit/models.test.ts` y se ejecutan con `npm test`.
