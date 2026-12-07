-- Migración 002 · Modelo de datos de ArcadeRank (H10.1 y H10.2).
--
-- Seis tablas con claves primarias y foráneas, NOT NULL, UNIQUE y CHECK.
-- La relación muchos a muchos está en game_mode_tags: un modo de juego tiene varias
-- etiquetas y una etiqueta puede pertenecer a varios modos.
--
-- Orden de creación: primero las tablas sin dependencias (players, game_modes, tags)
-- y después las que las referencian.

-- Jugadores registrados. El alias es único y solo admite letras, números, guion y guion bajo.
CREATE TABLE players (
  id         integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  username   text        NOT NULL UNIQUE
                         CHECK (char_length(username) BETWEEN 2 AND 30)
                         CHECK (username ~ '^[a-zA-Z0-9_-]+$'),
  role       text        NOT NULL DEFAULT 'player'
                         CHECK (role IN ('player', 'admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Modos de juego disponibles. El código es estable y lo usan la API y el catálogo.
CREATE TABLE game_modes (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  code             text    NOT NULL UNIQUE
                           CHECK (code IN ('classic', 'endless', 'time_attack')),
  title            text    NOT NULL
                           CHECK (char_length(title) BETWEEN 2 AND 80),
  description      text    NOT NULL DEFAULT '',
  author           text    NOT NULL DEFAULT 'ArcadeRank'
                           CHECK (char_length(author) BETWEEN 1 AND 80),
  supports_gamepad boolean NOT NULL DEFAULT true,
  supports_touch   boolean NOT NULL DEFAULT true
);

-- Etiquetas del catálogo estilo itch.io (por ejemplo: arcade, 2d, retro).
CREATE TABLE tags (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug  text    NOT NULL UNIQUE
                CHECK (slug ~ '^[a-z0-9-]{2,40}$'),
  label text    NOT NULL
                CHECK (char_length(label) BETWEEN 2 AND 40)
);

-- Puntajes: entidad principal del producto.
CREATE TABLE scores (
  id           integer     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  player_id    integer     NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  game_mode_id integer     NOT NULL REFERENCES game_modes(id) ON DELETE RESTRICT,
  points       integer     NOT NULL CHECK (points BETWEEN 0 AND 1000000),
  duration_ms  integer     NOT NULL DEFAULT 0 CHECK (duration_ms >= 0),
  input_device text        NOT NULL DEFAULT 'keyboard'
                           CHECK (input_device IN ('keyboard', 'gamepad', 'touch')),
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- Perfiles de mando por jugador (zona muerta y eje X invertido).
CREATE TABLE gamepad_profiles (
  id            integer      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  player_id     integer      NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  device_name   text         NOT NULL
                             CHECK (char_length(device_name) BETWEEN 1 AND 80),
  deadzone      numeric(4,2) NOT NULL DEFAULT 0.15
                             CHECK (deadzone >= 0 AND deadzone <= 0.50),
  invert_axis_x boolean      NOT NULL DEFAULT false,
  updated_at    timestamptz  NOT NULL DEFAULT now()
);

-- Relación muchos a muchos entre modos de juego y etiquetas.
-- La clave primaria compuesta impide repetir la misma pareja.
CREATE TABLE game_mode_tags (
  game_mode_id integer NOT NULL REFERENCES game_modes(id) ON DELETE CASCADE,
  tag_id       integer NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (game_mode_id, tag_id)
);

-- Índices para las consultas reales del producto.
CREATE INDEX idx_scores_mode_points ON scores (game_mode_id, points DESC);
CREATE INDEX idx_scores_player_created ON scores (player_id, created_at DESC);
CREATE INDEX idx_scores_created_at ON scores (created_at DESC);
CREATE INDEX idx_gamepad_profiles_player ON gamepad_profiles (player_id);
CREATE INDEX idx_game_mode_tags_tag ON game_mode_tags (tag_id);
