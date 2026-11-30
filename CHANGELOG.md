# Changelog

Todos los cambios importantes de este proyecto. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y versiones con [Versionado Semántico](https://semver.org/lang/es/).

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

