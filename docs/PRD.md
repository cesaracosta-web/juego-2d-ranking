# PRD · juego-2d-ranking

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno | Cesar Acosta Chang |
| Proyecto n.º | 28 |
| Sitio de referencia | https://slecornu.itch.io/paper-plane |
| Compañero revisor | (pendiente de asignar en GitHub) |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema

¿Qué problema real resuelve y a quién le duele? (3 a 5 líneas)

Los jugadores que quieren probar un juego 2D rápido en el navegador suelen encontrar juegos pesados o difíciles de controlar con un mando. Falta una opción sencilla tipo itch.io con un bucle fluido usando requestAnimationFrame, soporte para mando con Gamepad API y una tabla básica de puntajes.

## 2. Usuarios

- **Usuario principal:** jugador que entra desde el navegador de su PC o teléfono (375 px y 1280 px), quiere una partida 2D rápida con teclado, mando o pantalla táctil y quiere ver su puntaje en el ranking al terminar.
- **Usuario secundario:** administrador básico que revisa, ordena o limpia registros de puntajes si hace falta.

## 3. Objetivo y métrica de éxito

Un jugador abre el juego en el navegador, juega una partida 2D usando teclado o mando con `requestAnimationFrame` y ve su puntaje guardado en el ranking al terminar.

**Métricas de éxito del MVP:**

1. El 90 % de las partidas terminadas quedan registradas en `scores` y aparecen en el ranking en menos de 1 s.
2. La interfaz pasa las verificaciones a 375 px y 1280 px sin desbordamiento horizontal ni errores en consola.
3. Lighthouse del clon: Accesibilidad, Buenas prácticas y SEO ≥ 90 (medido: 100/100/100).
4. La partida mantiene una animación fluida usando `requestAnimationFrame` sin bloquear la interfaz.

## 4. Alcance del MVP

Entre 5 y 8 funcionalidades que SÍ entran este semestre.

1. **Juego 2D (src/games):** Bucle simple con `requestAnimationFrame`, movimiento básico, colisiones sencillas y contador de puntos.
2. **Controles / Gamepad (src/gamepads):** Lectura básica de botones/ejes con Gamepad API y soporte de teclado/táctil.
3. **Ranking (src/rankings):** Guardar y listar puntajes de partidas.
4. **Usuarios (src/users):** Acceso sencillo y registro de jugador/puntaje.
5. **Vista tipo itch.io (src/catalogs):** Pantalla principal sencilla con datos del juego, instrucciones y ranking.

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

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones iniciales (base para la migración `002` en Sprint 2):

```mermaid
erDiagram
  PLAYERS ||--o{ SCORES : registers
  GAME_MODES ||--o{ SCORES : categorizes
  PLAYERS ||--o{ GAMEPAD_PROFILES : configures

  PLAYERS {
    integer id PK
    text username UK "2..30 chars"
    text role "player | admin"
    timestamptz created_at
  }
  GAME_MODES {
    integer id PK
    text code UK "classic | endless | time_attack"
    text title "2..80 chars"
    text description
  }
  SCORES {
    integer id PK
    integer player_id FK
    integer game_mode_id FK
    integer points "CHECK >= 0"
    integer duration_ms "CHECK >= 0"
    text input_device "keyboard | gamepad | touch"
    timestamptz created_at
  }
  GAMEPAD_PROFILES {
    integer id PK
    integer player_id FK
    text device_name
    numeric deadzone "CHECK 0..0.5"
    boolean invert_axis_x
    timestamptz updated_at
  }
```

### Restricciones clave en PostgreSQL

- **`players`**: `id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY`, `username text NOT NULL UNIQUE CHECK (char_length(username) BETWEEN 2 AND 30)`, `role text NOT NULL DEFAULT 'player' CHECK (role IN ('player', 'admin'))`, `created_at timestamptz NOT NULL DEFAULT now()`.
- **`game_modes`**: `id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY`, `code text NOT NULL UNIQUE`, `title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 80)`, `description text NOT NULL DEFAULT ''`.
- **`scores`**: `id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY`, `player_id integer NOT NULL REFERENCES players(id) ON DELETE CASCADE`, `game_mode_id integer NOT NULL REFERENCES game_modes(id) ON DELETE RESTRICT`, `points integer NOT NULL CHECK (points BETWEEN 0 AND 1000000)`, `duration_ms integer NOT NULL DEFAULT 0 CHECK (duration_ms >= 0)`, `input_device text NOT NULL DEFAULT 'keyboard' CHECK (input_device IN ('keyboard', 'gamepad', 'touch'))`, `created_at timestamptz NOT NULL DEFAULT now()`.
- **`gamepad_profiles`**: `id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY`, `player_id integer NOT NULL REFERENCES players(id) ON DELETE CASCADE`, `device_name text NOT NULL CHECK (char_length(device_name) BETWEEN 1 AND 80)`, `deadzone numeric(4,2) NOT NULL DEFAULT 0.15 CHECK (deadzone >= 0 AND deadzone <= 0.50)`, `invert_axis_x boolean NOT NULL DEFAULT false`, `updated_at timestamptz NOT NULL DEFAULT now()`.

**Índices iniciales previstos para la migración `002`:**

| Índice | Columnas | Para qué sirve |
| --- | --- | --- |
| `idx_scores_mode_points` | `scores(game_mode_id, points DESC)` | Top 10 por modo de juego sin ordenar toda la tabla |
| `idx_scores_player_created` | `scores(player_id, created_at DESC)` | Historial de partidas de un jugador |
| `idx_gamepad_profiles_player` | `gamepad_profiles(player_id)` | Perfiles de mando de un jugador |

**Explicación:** `game_mode_id` va primero porque el ranking siempre filtra por modo y luego
ordena por puntos; crear el índice compuesto evita un `sort` completo cuando hay 10 000 registros.
Toda consulta irá parametrizada (`$1`, `$2`) en un archivo `*.repository.ts`, sin concatenar texto del usuario.

## 9. Reto técnico distintivo

Bucle de juego con `requestAnimationFrame` + Gamepad API: usar `requestAnimationFrame` para actualizar y dibujar el juego 2D de forma ligera, y leer botones/ejes de un mando físico mediante la Gamepad API (con respaldo en teclado y táctil). Ya hay una prueba conceptual de este bucle en `clon/game-demo.html`.

## 10. Riesgos y preguntas abiertas

- Mi equipo actual (Canaima con Windows de 32 bits y 2 GB de RAM) no es compatible con Docker Desktop ni garantiza correr cómodamente Node.js 24, bases de datos locales ni cargas pesadas; necesito coordinar un equipo de 64 bits para ejecutar y probar el proyecto completo, el examen práctico y la defensa.
- El Sitio de referencia carga en ~12 s en este entorno y depende de `static.itch.io` y Google Analytics; por eso el clon no copia sus recursos y usa solo archivos propios.
- Pregunta abierta: ¿el ranking debe ser global o por modo de juego? El modelo de datos ya soporta ambas opciones con `game_mode_id`.

## 11. Aprobación (H0.3)

Estado: **pendiente de aprobación del profesor / revisor**.
Borrador del Issue listo en [`issue-aprobacion-prd.md`](issue-aprobacion-prd.md).
El Issue se publicará con la cuenta `cesaracosta-web` cuando se confirme la sesión de GitHub;
no se publicó automáticamente desde esta sesión (la CLI está autenticada como `libia25`).
