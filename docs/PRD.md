# PRD · <Nombre juego-2d-ranking>

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno | |
| Proyecto n.º | |
| Sitio de referencia | |
| Compañero revisor | |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema

¿Qué problema real resuelve y a quién le duele? (3 a 5 líneas)

Los jugadores que quieren probar un juego 2D rápido en el navegador suelen encontrar juegos pesados o difíciles de controlar con un mando. Falta una opción sencilla tipo itch.io con un bucle fluido usando requestAnimationFrame, soporte para mando con Gamepad API y una tabla básica de puntajes.

## 2. Usuarios

- **Usuario principal:** quién es, qué necesita, desde qué dispositivo entra.

- Usuario principal: Jugador que entra desde el navegador de su PC o teléfono para jugar una partida 2D rápida con teclado o mando y ver su puntaje en el ranking.
- Usuario secundario: Administrador básico que revisa o limpia registros de puntajes si hace falta.

- **Usuario secundario:**

## 3. Objetivo y métrica de éxito

Un jugador abre el juego en el navegador, juega una partida 2D usando teclado o mando con requestAnimationFrame y ve su puntaje guardado en el ranking al terminar.

## 4. Alcance del MVP

Entre 5 y 8 funcionalidades que SÍ entran este semestre.

1. **Juego 2D (src/games):** Bucle simple con requestAnimationFrame, movimiento básico, colisiones sencillas y contador de puntos.
2. **Controles / Gamepad (src/gamespad):** Lectura básica de botones/ejes con Gamepad API y soporte de teclado.
3. **Ranking (src/rankings):** Guardar y listar puntajes de partidas.
4. **Usuarios (src/users):** Acceso sencillo y registro de jugador/puntaje.
5. **Vista tipo itch.io (src/catalog):** Pantalla principal sencilla con datos del juego, instrucciones y ranking.

### Funcionalidades → carpetas de `src/` (screaming architecture)

Cada funcionalidad del alcance será una carpeta en `src/`. Nómbralas en inglés y en plural.

| Funcionalidad | Carpeta |
| --- | --- |
| Juego 2D | src/games |
| Controles | src/gamepads |
| Ranking | src/rankings |
| Usuarios | src/users |
| Vista tipo itch.io | src/catalogs |

## 5. Fuera de alcance

- Multijugador en línea en tiempo real.
- Gráficos 3D o animaciones pesadas.
- Pagos o tiendas dentro del juego.

## 6. Requisitos funcionales

| ID | Requisito | Prioridad (alta, media, baja) |
| --- | --- | --- |
| RF-01 | Jugar una partida 2D básica y sumar puntos con requestAnimationFrame | alta |
| RF-02 | Mover y accionar controles desde teclado y mando con la Gamepad API | alta |
| RF-03 | Guardar y mostrar puntajes en una tabla de ranking sencilla | media |
| RF-04 | Ver la información del juego y controles en una vista tipo itch.io | media |

## 7. Requisitos no funcionales

- Editar documentación, texto y archivos ligeros en el equipo actual (32 bits, 2 GB de RAM) sin que el editor o el sistema se congelen.
- Diseñar y verificar el comportamiento completo del proyecto (Docker, PostgreSQL local, pruebas con 10.000 registros y auditorías como Lighthouse) en un entorno con soporte de 64 bits y memoria suficiente.
- Mantener la interfaz responsive (375 px y 1280 px) y sin errores en consola cuando se ejecute el entorno completo.


## 8. Modelo de datos

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones.
GitHub dibuja diagramas Mermaid; edita este ejemplo:

```mermaid
erDiagram
  PLAYER ||--o{ SCORE : registers
  GAME_MODE ||--o{ SCORE : has
  PLAYER {
    int id PK
    text username
    text created_at
  }
  GAME_MODE {
    int id PK
    text title
  }
  SCORE {
    int id PK
    int player_id FK
    int game_mode_id FK
    int points
    timestamptz created_at
  }
```

## 9. Reto técnico distintivo

El que te tocó en el catálogo y cómo piensas resolverlo.

Bucle de juego con requestAnimationFrame + Gamepad API: usar requestAnimationFrame para actualizar y dibujar el juego 2D de forma ligera, y leer botones/ejes de un mando físico mediante la Gamepad API (con respaldo en teclado).

## 10. Riesgos y preguntas abiertas

-- Mi equipo actual (Canaima con Windows de 32 bits y 2 GB de RAM) no es compatible con Docker Desktop ni garantiza correr cómodamente Node.js 24, bases de datos locales ni cargas pesadas; necesito coordinar un equipo de 64 bits para ejecutar y probar el proyecto completo, el examen práctico y la defensa.
