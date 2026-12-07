# API REST · ArcadeRank (H5.1)

La API está hecha con Node.js, Express y PostgreSQL. El SQL vive en el `*.repository.ts` de cada
funcionalidad y **todas** las consultas son parametrizadas (`$1`, `$2`…). Los cuerpos se validan con
los esquemas Zod del `*.model.ts` de cada funcionalidad.

Base: `http://localhost:3000/api` · En desarrollo, Vite reenvía `/api` desde `http://localhost:5173/api`.

## Entidad principal · puntajes

| Método | Ruta | Qué hace | Códigos |
| --- | --- | --- | --- |
| `GET` | `/rankings?mode=classic&limit=50` | Lista la tabla de posiciones. `mode` es opcional; `limit` va de 1 a 100 | 200 · 400 |
| `GET` | `/rankings/:id` | Devuelve un puntaje con el alias del jugador y el título del modo | 200 · 404 |
| `POST` | `/rankings` | Crea un puntaje | 201 · 400 |
| `PUT` | `/rankings/:id` | Reemplaza los campos editables de un puntaje | 200 · 400 · 404 |
| `DELETE` | `/rankings/:id` | Borra un puntaje | 204 · 404 |

Cuerpo para crear o editar:

```json
{
  "playerId": 1,
  "gameModeId": 1,
  "points": 12500,
  "durationMs": 45000,
  "inputDevice": "gamepad"
}
```

`durationMs` y `inputDevice` son opcionales: Zod aplica `0` y `"keyboard"`. `points` debe ser un
entero entre 0 y 1.000.000. `inputDevice` solo admite `keyboard`, `gamepad` o `touch`.

## Jugadores

| Método | Ruta | Qué hace | Códigos |
| --- | --- | --- | --- |
| `GET` | `/users` | Lista hasta 500 jugadores ordenados por alias | 200 |
| `GET` | `/users/:id` | Un jugador | 200 · 404 |
| `POST` | `/users` | Crea un jugador | 201 · 400 · 409 si el alias existe |
| `DELETE` | `/users/:id` | Borra el jugador y, en cascada, sus puntajes | 204 · 404 |

El alias acepta entre 2 y 30 caracteres: letras, números, guion y guion bajo.

## Modos de juego

| Método | Ruta | Qué hace | Códigos |
| --- | --- | --- | --- |
| `GET` | `/games/modes` | Lista los modos disponibles | 200 |
| `GET` | `/games/modes/:id` | Un modo | 200 · 404 |

## Catálogo

| Método | Ruta | Qué hace | Códigos |
| --- | --- | --- | --- |
| `GET` | `/catalogs?query=&tag=&inputSupport=all` | Tarjetas con etiquetas (relación muchos a muchos) y mejor puntaje | 200 · 400 |

`inputSupport` admite `all`, `keyboard`, `gamepad` o `touch`. `query` busca en título, descripción y
autor. `tag` filtra por el `slug` de una etiqueta.

## Perfiles de mando

| Método | Ruta | Qué hace | Códigos |
| --- | --- | --- | --- |
| `GET` | `/gamepads?playerId=1` | Perfiles del jugador | 200 · 400 |
| `GET` | `/gamepads/:id` | Un perfil | 200 · 404 |
| `POST` | `/gamepads` | Crea un perfil | 201 · 400 |
| `PUT` | `/gamepads/:id` | Edita un perfil | 200 · 400 · 404 |
| `DELETE` | `/gamepads/:id` | Borra un perfil | 204 · 404 |

La zona muerta (`deadzone`) va de 0 a 0.5.

## Salud

`GET /health` responde `{ "status": "ok" }` después de ejecutar `SELECT 1` contra PostgreSQL.

## Errores

| Código | Cuándo | Cuerpo |
| --- | --- | --- |
| 400 | Zod rechaza la entrada, un CHECK de PostgreSQL falla o una clave foránea no existe | `{ "error": "Datos no válidos", "issues": [...] }` |
| 404 | El recurso no existe o la ruta `/api/...` no está montada | `{ "error": "…" }` |
| 409 | Un valor `UNIQUE` ya existe (por ejemplo, un alias repetido) | `{ "error": "El registro ya existe…" }` |
| 500 | Error no controlado (se registra en el log del servidor) | `{ "error": "Error interno del servidor" }` |

## Pruebas

- `tests/integration/rankings.api.test.ts`: CRUD, validación, claves foráneas, filtros, relación
  muchos a muchos e intentos de inyección SQL contra PostgreSQL real.
- `tests/e2e/ranking.spec.ts`: un navegador crea un jugador y guarda un puntaje.

```bash
docker compose up -d --wait
npm run test:integration
npm run test:e2e
```
