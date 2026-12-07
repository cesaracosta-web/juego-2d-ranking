# Changelog

Todos los cambios importantes de este proyecto. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y versiones con [Versionado Semántico](https://semver.org/lang/es/).

## [0.2.0] — 2026-12-07 · Sprint 2

### Agregado

- **H2.1** · `src/` organizado por funcionalidades (`rankings`, `users`, `games`, `gamepads`, `catalogs`); se retiró `src/tasks`.
- **H2.2** · Configuración por entorno y `DEBUG` que solo escribe fuera de producción, con pruebas unitarias.
- **H2.3** · Build de Vite documentado en `docs/build.md`, con el detalle de tree-shaking, minificación y assets con hash.
- **H2.4** · Tipos y esquemas Zod compartidos en cada `*.model.ts`; `npm run typecheck` en verde y guía en `docs/typescript.md`.
- **H5.1** · API REST con CRUD completo de puntajes, SQL parametrizado, validación Zod, pruebas de integración y E2E.
- **H10.1** · Modelo entidad-relación de 6 tablas y una relación muchos a muchos, documentado en `docs/PRD.md`.
- **H10.2** · Migración `002_rankings.sql` con PK, FK, `NOT NULL`, `UNIQUE`, `CHECK` e índices; `003_drop_tasks.sql` retira el ejemplo.
- **H10.3** · Semilla reproducible con 10.000 puntajes, 200 jugadores, 3 modos, 8 etiquetas y 100 perfiles de mando.
- **H11.3** · Revisión OWASP Top 10 en `docs/seguridad.md`; `npm audit --omit=dev` sin vulnerabilidades.
- Dashboard de ArcadeRank con catálogo, alta de jugadores, tabla de posiciones editable, modos y estado de la Gamepad API.
- `docs/api.md` con endpoints, códigos HTTP y ejemplos.
- `docs/video-sprint-2.md` con el guion del video de 2 minutos.

### Corregido

- `body-parser` actualizado a 2.4.0 para cerrar la vulnerabilidad alta de denegación de servicio (GHSA-27r3-jxmh-p828).

## [0.0.0] — 2026-11-30 · Sprint 0

### Agregado

- Proyecto creado desde la plantilla del curso.
- `docs/PRD.md`: problema, usuarios, objetivo y métricas, alcance del MVP, RF/RNF y modelo de datos inicial.
- `docs/arquitectura.md` y `docs/adr/`: arquitectura modular (screaming architecture) y decisiones iniciales.
- Estructura base: migraciones SQL, Docker, CI, pruebas y funcionalidad de ejemplo.
- Primeras pantallas de la recreación en `clon/` con marca propia ArcadeRank.
- `docs/issue-aprobacion-prd.md`: texto del Issue de aprobación, publicado como [#1](https://github.com/cesaracosta-web/juego-2d-ranking/issues/1).

## [0.1.0] — 2026-11-30 · Sprint 1

### Agregado

- `clon/`: 3 pantallas (`index.html`, `listado.html`, `detalle.html`) con marca ArcadeRank, responsive a 375 px y 1280 px.
- `docs/ingenieria-inversa.md`: 14 hallazgos medidos con DevTools, capturas en `docs/img/` y Lighthouse antes/después.
- `src/catalogs/`, `src/games/`, `src/gamepads/`, `src/rankings/`, `src/users/`: carpetas de funcionalidad con modelos Zod iniciales.
- `docs/PRD.md`: modelo de datos con 4 tablas PostgreSQL y diagrama Mermaid.
- `docs/arquitectura.md`: sección con funcionalidades del producto.
- `.env` creado desde `.env.example`.
- `docs/img/`: 13 capturas del original y del clon a 375 px y 1280 px.
- `docs/lighthouse/`: reportes JSON/HTML del original y de las 3 pantallas del clon.
- `docs/issue-aprobacion-prd.md`: texto del Issue de aprobación (H0.3), publicado como [#1](https://github.com/cesaracosta-web/juego-2d-ranking/issues/1).
- `clon/game-demo.html`: demo local de Plane Rush con Canvas 2D y Gamepad API.
- `scripts/`: servidor estático, captura de pantallas y verificación responsive.

### Corregido

- Contraste de la paleta y nombres accesibles: Lighthouse pasa de 81/100/50 a 100/100/100.
- Desbordamiento horizontal a 375 px en inicio y detalle (tablas dentro de `.table-scroll`).
- Filtros del listado sin recarga y juego local accesible en vez de un iframe de terceros.

