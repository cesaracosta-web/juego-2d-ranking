// Pruebas de integración: la API completa contra un PostgreSQL REAL (base app_test).
// Requisito: la base debe estar corriendo →  docker compose up -d
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.ts';
import { createPool } from '../../src/shared/db.ts';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const pool = createPool(process.env.TEST_DATABASE_URL!);
const app = createApp({ pool });

async function loadFixture(): Promise<void> {
  await pool.query(
    `TRUNCATE game_mode_tags, scores, gamepad_profiles, tags, players, game_modes
     RESTART IDENTITY CASCADE`,
  );
  await pool.query(
    `INSERT INTO players (username, role) VALUES ('ana', 'player'), ('bruno', 'admin')`,
  );
  await pool.query(
    `INSERT INTO game_modes (code, title, description, author, supports_gamepad, supports_touch)
     VALUES
       ('classic', 'Clásico', 'Sobrevive y suma puntos.', 'ArcadeRank', true, true),
       ('endless', 'Sin fin', 'La dificultad sube sin límite.', 'ArcadeRank', true, true),
       ('time_attack', 'Contrarreloj', 'Sesenta segundos.', 'ArcadeRank', true, false)`,
  );
  await pool.query(`INSERT INTO tags (slug, label) VALUES ('arcade', 'Arcade'), ('retro', 'Retro')`);
  await pool.query(
    `INSERT INTO game_mode_tags (game_mode_id, tag_id)
     SELECT gm.id, t.id
     FROM game_modes gm
     JOIN tags t ON
       (gm.code = 'classic' AND t.slug IN ('arcade', 'retro'))
       OR (gm.code = 'endless' AND t.slug = 'arcade')`,
  );
}

beforeEach(loadFixture);

afterAll(async () => {
  await pool.end();
});

describe('API /api/health y /api/users', () => {
  it('GET /api/health responde ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('lista y crea jugadores', async () => {
    const list = await request(app).get('/api/users');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(2);

    const created = await request(app).post('/api/users').send({ username: 'cesar_1' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ id: 3, username: 'cesar_1', role: 'player' });

    const one = await request(app).get('/api/users/3');
    expect(one.status).toBe(200);
    expect(one.body.username).toBe('cesar_1');
  });

  it('rechaza un alias duplicado con 409 y uno inválido con 400', async () => {
    const duplicate = await request(app).post('/api/users').send({ username: 'ana' });
    expect(duplicate.status).toBe(409);

    const invalid = await request(app).post('/api/users').send({ username: 'ana acosta' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error).toBe('Datos no válidos');
  });

  it('elimina un jugador y luego responde 404', async () => {
    expect((await request(app).delete('/api/users/1')).status).toBe(204);
    expect((await request(app).get('/api/users/1')).status).toBe(404);
  });
});

describe('API /api/rankings (CRUD de la entidad principal)', () => {
  it('crea un puntaje, lo lista y lo consulta por id', async () => {
    const created = await request(app).post('/api/rankings').send({
      playerId: 1,
      gameModeId: 1,
      points: 1000,
      durationMs: 1200,
      inputDevice: 'gamepad',
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      id: 1,
      playerId: 1,
      username: 'ana',
      gameModeId: 1,
      modeCode: 'classic',
      modeTitle: 'Clásico',
      points: 1000,
      durationMs: 1200,
      inputDevice: 'gamepad',
    });
    expect(typeof created.body.createdAt).toBe('string');

    const list = await request(app).get('/api/rankings');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const one = await request(app).get('/api/rankings/1');
    expect(one.status).toBe(200);
    expect(one.body.username).toBe('ana');
  });

  it('aplica los valores por defecto de duración y dispositivo', async () => {
    const created = await request(app).post('/api/rankings').send({
      playerId: 1,
      gameModeId: 2,
      points: 250,
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ durationMs: 0, inputDevice: 'keyboard' });
  });

  it('edita un puntaje existente', async () => {
    await request(app)
      .post('/api/rankings')
      .send({ playerId: 1, gameModeId: 1, points: 500, inputDevice: 'keyboard' });

    const updated = await request(app).put('/api/rankings/1').send({
      playerId: 2,
      gameModeId: 2,
      points: 2000,
      durationMs: 900,
      inputDevice: 'touch',
    });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({
      playerId: 2,
      username: 'bruno',
      modeCode: 'endless',
      points: 2000,
      durationMs: 900,
      inputDevice: 'touch',
    });
  });

  it('elimina un puntaje y luego responde 404', async () => {
    await request(app)
      .post('/api/rankings')
      .send({ playerId: 1, gameModeId: 1, points: 500 });

    expect((await request(app).delete('/api/rankings/1')).status).toBe(204);
    expect((await request(app).get('/api/rankings/1')).status).toBe(404);
  });

  it('filtra por modo y ordena por puntos descendente', async () => {
    await request(app)
      .post('/api/rankings')
      .send({ playerId: 1, gameModeId: 1, points: 100 });
    await request(app)
      .post('/api/rankings')
      .send({ playerId: 2, gameModeId: 1, points: 900 });
    await request(app)
      .post('/api/rankings')
      .send({ playerId: 1, gameModeId: 2, points: 500 });

    const classic = await request(app).get('/api/rankings').query({ mode: 'classic' });
    expect(classic.status).toBe(200);
    expect(classic.body).toHaveLength(2);
    expect(classic.body.map((entry: { points: number }) => entry.points)).toEqual([900, 100]);
  });

  it('rechaza datos inválidos con 400', async () => {
    const negative = await request(app)
      .post('/api/rankings')
      .send({ playerId: 1, gameModeId: 1, points: -5 });
    expect(negative.status).toBe(400);

    const unknownDevice = await request(app)
      .post('/api/rankings')
      .send({ playerId: 1, gameModeId: 1, points: 10, inputDevice: 'mouse' });
    expect(unknownDevice.status).toBe(400);

    const missingPlayer = await request(app)
      .post('/api/rankings')
      .send({ playerId: 999, gameModeId: 1, points: 10 });
    expect(missingPlayer.status).toBe(400);
  });

  it('responde 404 para un id inexistente', async () => {
    expect((await request(app).get('/api/rankings/999')).status).toBe(404);
  });

  it('no permite inyección SQL en los filtros', async () => {
    const injection = "'; DROP TABLE scores; --";
    const res = await request(app).get('/api/rankings').query({ mode: injection });
    expect(res.status).toBe(400); // Zod rechaza un modo que no es classic/endless/time_attack

    const table = await pool.query<{ name: string | null }>(
      `SELECT to_regclass('public.scores')::text AS name`,
    );
    expect(table.rows[0]?.name).toBe('scores');
  });
});

describe('API /api/games y /api/catalogs', () => {
  it('lista los modos de juego y consulta uno por id', async () => {
    const list = await request(app).get('/api/games/modes');
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(3);
    expect(list.body[0]).toMatchObject({ code: 'classic', title: 'Clásico' });

    expect((await request(app).get('/api/games/modes/1')).status).toBe(200);
    expect((await request(app).get('/api/games/modes/999')).status).toBe(404);
  });

  it('devuelve las etiquetas de la relación muchos a muchos y filtra por etiqueta', async () => {
    const all = await request(app).get('/api/catalogs');
    expect(all.status).toBe(200);
    expect(all.body).toHaveLength(3);

    const classic = all.body.find((item: { slug: string }) => item.slug === 'classic');
    expect(classic.tags).toEqual(['arcade', 'retro']);

    const retro = await request(app).get('/api/catalogs').query({ tag: 'retro' });
    expect(retro.status).toBe(200);
    expect(retro.body).toHaveLength(1);
    expect(retro.body[0].slug).toBe('classic');
  });

  it('filtra por soporte de entrada y calcula el mejor puntaje', async () => {
    await request(app)
      .post('/api/rankings')
      .send({ playerId: 1, gameModeId: 1, points: 777 });

    const catalog = await request(app).get('/api/catalogs').query({ inputSupport: 'touch' });
    expect(catalog.status).toBe(200);
    expect(catalog.body).toHaveLength(2);

    const classic = catalog.body.find((item: { slug: string }) => item.slug === 'classic');
    expect(classic.bestScore).toBe(777);
  });

  it('no permite inyección SQL en la búsqueda del catálogo', async () => {
    const res = await request(app)
      .get('/api/catalogs')
      .query({ query: "'; DROP TABLE game_modes; --" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);

    const table = await pool.query<{ name: string | null }>(
      `SELECT to_regclass('public.game_modes')::text AS name`,
    );
    expect(table.rows[0]?.name).toBe('game_modes');
  });
});

describe('API /api/gamepads', () => {
  it('crea, lista, edita y elimina un perfil de mando', async () => {
    const created = await request(app).post('/api/gamepads').send({
      playerId: 1,
      deviceName: 'Mando USB',
      deadzone: 0.2,
      invertAxisX: true,
    });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      playerId: 1,
      username: 'ana',
      deviceName: 'Mando USB',
      deadzone: 0.2,
      invertAxisX: true,
    });

    const list = await request(app).get('/api/gamepads').query({ playerId: 1 });
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);

    const updated = await request(app).put('/api/gamepads/1').send({
      playerId: 1,
      deviceName: 'Mando Pro',
      deadzone: 0.3,
      invertAxisX: false,
    });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ deviceName: 'Mando Pro', deadzone: 0.3 });

    expect((await request(app).delete('/api/gamepads/1')).status).toBe(204);
    expect((await request(app).get('/api/gamepads/1')).status).toBe(404);
  });

  it('rechaza una zona muerta fuera de rango con 400', async () => {
    const res = await request(app).post('/api/gamepads').send({
      playerId: 1,
      deviceName: 'Mando USB',
      deadzone: 0.9,
    });
    expect(res.status).toBe(400);
  });
});
