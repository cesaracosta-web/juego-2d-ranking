// Arma la aplicación Express: conecta las rutas de cada funcionalidad del producto.
// Recibe sus dependencias (el pool de la base de datos) en lugar de crearlas: así las
// pruebas de integración pueden pasar la base de pruebas.
import { existsSync } from 'node:fs';
import path from 'node:path';
import express, { type ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';
import { createCatalogRepository } from '../catalogs/catalog.repository.ts';
import { createCatalogRouter } from '../catalogs/catalog.routes.ts';
import { createGamepadRepository } from '../gamepads/gamepad.repository.ts';
import { createGamepadRouter } from '../gamepads/gamepad.routes.ts';
import { createGameRepository } from '../games/game.repository.ts';
import { createGameRouter } from '../games/game.routes.ts';
import { createRankingRepository } from '../rankings/ranking.repository.ts';
import { createRankingRouter } from '../rankings/ranking.routes.ts';
import type { Pool } from '../shared/db.ts';
import { logger } from '../shared/logger.ts';
import { createUserRepository } from '../users/user.repository.ts';
import { createUserRouter } from '../users/user.routes.ts';

const webDist = path.resolve(import.meta.dirname, '../../dist/web');

/** Códigos de error de PostgreSQL que traducimos a respuestas HTTP claras. */
type DatabaseError = Error & { code?: string; constraint?: string };

function isDatabaseError(error: unknown): error is DatabaseError {
  return error instanceof Error && 'code' in error;
}

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Datos no válidos', issues: error.issues });
    return;
  }

  if (isDatabaseError(error)) {
    // 23505 = unique_violation, 23503 = foreign_key_violation, 23514 = check_violation.
    if (error.code === '23505') {
      res.status(409).json({ error: 'El registro ya existe (valor único duplicado)' });
      return;
    }
    if (error.code === '23503') {
      res.status(400).json({ error: 'El jugador o el modo de juego indicado no existe' });
      return;
    }
    if (error.code === '23514') {
      res.status(400).json({ error: 'Los datos no cumplen una restricción de la base de datos' });
      return;
    }
  }

  logger.error('Error no controlado', error);
  res.status(500).json({ error: 'Error interno del servidor' });
};

export function createApp({ pool }: { pool: Pool }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.use((req, _res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
  });

  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ status: 'ok' });
  });

  // Una línea por funcionalidad del producto (screaming architecture).
  app.use('/api/users', createUserRouter(createUserRepository(pool)));
  app.use('/api/games', createGameRouter(createGameRepository(pool)));
  app.use('/api/gamepads', createGamepadRouter(createGamepadRepository(pool)));
  app.use('/api/catalogs', createCatalogRouter(createCatalogRepository(pool)));
  app.use('/api/rankings', createRankingRouter(createRankingRepository(pool)));

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
  });

  // En producción el mismo servidor entrega el frontend ya construido (npm run build).
  if (existsSync(webDist)) {
    app.use(express.static(webDist));
    app.get(/^\/(?!api\/).*/, (_req, res) => {
      res.sendFile(path.join(webDist, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
