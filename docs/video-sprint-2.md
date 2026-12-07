# Guion del video · Sprint 2 (2 minutos)

Objetivo: mostrar la API REST funcionando y las tablas en PostgreSQL. Graba la pantalla completa y
habla mientras haces cada paso. No hace falta editar: con ensayar dos veces alcanza.

## Antes de grabar

```bash
docker compose up -d --wait
npm run db:reset
npm run seed
npm run migrate          # no hace falta si acabas de hacer db:reset, pero confirma que está al día
npm run dev
```

Deja abiertas tres ventanas:

1. La terminal con `npm run dev`.
2. El navegador en `http://localhost:5173`.
3. Adminer en `http://localhost:8080` (`docker compose --profile tools up -d`) o una terminal con
   `psql`.

## 0:00 – 0:20 · Presentación

> “Hola, soy Cesar Acosta Chang. Este es ArcadeRank, un juego 2D con ranking. En el Sprint 2 conecté
> el producto a PostgreSQL y construí su API REST. Voy a mostrar las tablas y el CRUD funcionando.”

Muestra `src/` y di que hay una carpeta por funcionalidad: `rankings`, `users`, `games`, `gamepads` y
`catalogs`, no carpetas `controllers` ni `models`.

## 0:20 – 0:45 · Tablas y 10.000 registros

En Adminer o `psql`:

```sql
\dt
SELECT count(*) FROM scores;
SELECT gm.title, count(*) FROM scores s JOIN game_modes gm ON gm.id = s.game_mode_id GROUP BY gm.title;
```

> “La migración 002 crea seis tablas con claves primarias, foráneas, NOT NULL, UNIQUE y CHECK. Esta es
> la relación muchos a muchos: `game_mode_tags` une modos con etiquetas. La semilla cargó 10.000
> puntajes.”

Muestra `db/migrations/002_rankings.sql` y `db/seed.ts` durante unos segundos.

## 0:45 – 1:25 · API REST

En el navegador, abre `http://localhost:3000/api/rankings?limit=3`. Luego muestra:

- `GET /api/rankings?mode=classic&limit=5`
- `GET /api/users`
- `GET /api/catalogs`
- `GET /api/games/modes`

> “El CRUD está en `src/rankings`: listar, ver, crear, editar y borrar. Todo el SQL está en
> `ranking.repository.ts` y usa `$1`, `$2`: nunca concateno texto del usuario. Las rutas validan con
> Zod y responden 200, 201, 204, 400, 404 o 409 según corresponda.”

Opcional en terminal (si tienes `curl`):

```bash
# Git Bash / macOS / Linux
curl -X POST http://localhost:3000/api/rankings \
  -H 'Content-Type: application/json' \
  -d '{"playerId":1,"gameModeId":1,"points":123456,"inputDevice":"gamepad"}'
```

```powershell
# Windows PowerShell
curl.exe -X POST http://localhost:3000/api/rankings `
  -H 'Content-Type: application/json' `
  -d '{\"playerId\":1,\"gameModeId\":1,\"points\":123456,\"inputDevice\":\"gamepad\"}'
```

> Si `curl` te da problemas, muestra el POST desde el dashboard: es el mismo endpoint.

## 1:25 – 1:45 · Dashboard

En `http://localhost:5173`:

1. Crea un jugador con alias `video_demo`.
2. Selecciona ese jugador, el modo “Clásico”, escribe `1000000` puntos y guarda.
3. Muestra la fila nueva en la tabla.
4. Pulsa **Editar**, cambia los puntos y guarda.
5. Pulsa **Eliminar** (o muestra el `DELETE` con curl).

> “El frontend usa los mismos tipos del `ranking.model.ts` que la API. Por eso TypeScript me avisa si
> cambio un campo en un solo lado.”

## 1:45 – 2:00 · Cierre

> “También dejé pruebas de integración contra PostgreSQL real y una prueba E2E en Chromium. La
> configuración por entorno y el modo DEBUG están documentados en `docs/build.md`, y la revisión OWASP
> en `docs/seguridad.md`. Gracias.”

Muestra brevemente el resultado de:

```bash
npm run check
npm run test:integration
npm run test:e2e
```

## Checklist antes de publicar el video

- [ ] Se ve la URL y la hora del sistema.
- [ ] Se ven las 6 tablas y el `count(*)` de 10.000.
- [ ] Se ve el CRUD completo (crear, listar, editar, borrar).
- [ ] Se ve `002_rankings.sql` y `ranking.repository.ts` con `$1`.
- [ ] El video dura 2 minutos o menos.
- [ ] Súbelo a YouTube (no listado) o Google Drive y pega el enlace en el release `v0.2.0`.
