// Datos de prueba (historia H10.3).  Ejecuta:  npm run seed
//
// El script es reproducible: vacía las tablas del producto y vuelve a cargar los mismos
// datos. Usa generate_series de PostgreSQL para insertar series completas con una sola
// consulta parametrizada, sin traer 10.000 filas a Node.js.
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const PLAYERS = 200;
const TAGS = [
  ['arcade', 'Arcade'],
  ['2d', '2D'],
  ['retro', 'Retro'],
  ['precision', 'Precisión'],
  ['endless', 'Sin fin'],
  ['speedrun', 'Speedrun'],
  ['casual', 'Casual'],
  ['competitivo', 'Competitivo'],
] as const;
const SCORES = 10_000;
const GAMEPAD_PROFILES = 100;

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  // Vacía en orden inverso a las dependencias y reinicia los contadores de los id.
  await client.query(
    `TRUNCATE game_mode_tags, scores, gamepad_profiles, tags, players, game_modes
     RESTART IDENTITY CASCADE`,
  );

  await client.query(
    `INSERT INTO players (username, role)
     SELECT 'jugador_' || lpad(n::text, 5, '0'),
            CASE WHEN n % 100 = 0 THEN 'admin' ELSE 'player' END
     FROM generate_series(1, $1::int) AS n`,
    [PLAYERS],
  );

  await client.query(
    `INSERT INTO game_modes (code, title, description, author, supports_gamepad, supports_touch)
     VALUES
       ('classic', 'Clásico', 'Sobrevive el mayor tiempo posible y suma puntos.', 'ArcadeRank', true, true),
       ('endless', 'Sin fin', 'La dificultad sube sin límite: ¿hasta dónde llegas?', 'ArcadeRank', true, true),
       ('time_attack', 'Contrarreloj', 'Sesenta segundos para conseguir el mejor puntaje.', 'ArcadeRank', true, false)`,
  );

  await client.query(
    `INSERT INTO tags (slug, label)
     SELECT * FROM unnest($1::text[], $2::text[])`,
    [TAGS.map(([slug]) => slug), TAGS.map(([, label]) => label)],
  );

  await client.query(
    `INSERT INTO game_mode_tags (game_mode_id, tag_id)
     SELECT gm.id, t.id
     FROM game_modes gm
     JOIN tags t ON
       (gm.code = 'classic' AND t.slug IN ('arcade', '2d', 'retro'))
       OR (gm.code = 'endless' AND t.slug IN ('arcade', '2d', 'endless', 'casual'))
       OR (gm.code = 'time_attack' AND t.slug IN ('arcade', 'competitivo', 'speedrun', 'precision'))`,
  );

  await client.query(
    `INSERT INTO gamepad_profiles (player_id, device_name, deadzone, invert_axis_x)
     SELECT n,
            'Mando ' || n,
            ((n % 40)::numeric / 100),
            n % 2 = 0
     FROM generate_series(1, $1::int) AS n`,
    [GAMEPAD_PROFILES],
  );

  // 10.000 puntajes repartidos entre 200 jugadores y 3 modos.
  await client.query(
    `INSERT INTO scores (player_id, game_mode_id, points, duration_ms, input_device, created_at)
     SELECT 1 + ((n * 37) % $2::int),
            1 + ((n * 13) % 3),
            (n * 7919) % 1000001,
            (n * 37) % 600000,
            (ARRAY['keyboard', 'gamepad', 'touch'])[1 + (n % 3)],
            now() - (n || ' minutes')::interval
     FROM generate_series(1, $1::int) AS n`,
    [SCORES, PLAYERS],
  );

  await client.query('COMMIT');

  const { rows } = await client.query<{
    players: string;
    modes: string;
    tags: string;
    scores: string;
    profiles: string;
  }>(
    `SELECT (SELECT count(*) FROM players)          AS players,
            (SELECT count(*) FROM game_modes)       AS modes,
            (SELECT count(*) FROM tags)             AS tags,
            (SELECT count(*) FROM scores)           AS scores,
            (SELECT count(*) FROM gamepad_profiles) AS profiles`,
  );
  const counts = rows[0]!;
  console.log(
    `Listo: ${Number(counts.scores).toLocaleString('es-VE')} puntajes, ` +
      `${Number(counts.players).toLocaleString('es-VE')} jugadores, ` +
      `${Number(counts.modes)} modos, ${Number(counts.tags)} etiquetas y ` +
      `${Number(counts.profiles)} perfiles de mando.`,
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exitCode = 1;
} finally {
  await client.end();
}
