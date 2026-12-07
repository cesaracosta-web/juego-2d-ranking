// Rutas HTTP de modos de juego.
//
//   GET /api/games/modes      200 lista de modos
//   GET /api/games/modes/:id  200 un modo · 404
import { Router } from 'express';
import { z } from 'zod';
import type { GameRepository } from './game.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createGameRouter(games: GameRepository): Router {
  const router = Router();

  router.get('/modes', async (_req, res) => {
    res.json(await games.listModes());
  });

  router.get('/modes/:id', async (req, res) => {
    const mode = await games.findModeById(IdParam.parse(req.params.id));
    if (!mode) {
      res.status(404).json({ error: 'Modo de juego no encontrado' });
      return;
    }
    res.json(mode);
  });

  return router;
}
