# Changelog

Todos los cambios importantes de este proyecto. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y versiones con [Versionado Semántico](https://semver.org/lang/es/).

## [0.1.0] — 2026-11-30 · Sprint 1

### Agregado

- `clon/`: 3 pantallas (`index.html`, `listado.html`, `detalle.html`) con marca ArcadeRank, responsive a 375 px y 1280 px.
- `docs/ingenieria-inversa.md`: 14 hallazgos medidos con DevTools, capturas en `docs/img/` y Lighthouse antes/después.
- `src/catalogs/`, `src/games/`, `src/gamepads/`, `src/rankings/`, `src/users/`: carpetas de funcionalidad con modelos Zod iniciales.
- `docs/PRD.md`: modelo de datos con 4 tablas PostgreSQL y diagrama Mermaid.
- `docs/arquitectura.md`: sección con funcionalidades del producto.
- `docs/img/`: carpeta para capturas de pantalla.
- `.env` creado desde `.env.example`.
- `docs/img/`: 13 capturas del original y del clon a 375 px y 1280 px.
- `docs/lighthouse/`: reportes JSON/HTML del original y de las 3 pantallas del clon.
- `docs/issue-aprobacion-prd.md`: borrador del Issue de aprobación (H0.3).
- `clon/game-demo.html`: demo local de Plane Rush con Canvas 2D y Gamepad API.
- `scripts/`: servidor estático, captura de pantallas y verificación responsive.

### Corregido

- Contraste de la paleta y nombres accesibles: Lighthouse pasa de 81/100/50 a 100/100/100.
- Desbordamiento horizontal a 375 px en inicio y detalle (tablas dentro de `.table-scroll`).
- Filtros del listado sin recarga y juego local accesible en vez de un iframe de terceros.

## [Sin publicar]

### Agregado

- Proyecto creado desde la plantilla del curso.
