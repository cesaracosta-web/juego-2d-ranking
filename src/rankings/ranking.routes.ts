// Rutas HTTP de la entidad principal: puntajes del ranking (CRUD completo).
//
//   GET    /api/rankings?mode=classic&limit=50   200 tabla de posiciones
//   GET    /api/rankings/:id                     200 un puntaje · 404
//   POST   /api/rankings                         201 creado · 400
//   PUT    /api/rankings/:id                     200 editado · 400 · 404
//   DELETE /api/rankings/:id                     204 · 404
import { Router } from 'express';
import { z } from 'zod';
import { RankingFilterInput, ScoreInput } from './ranking.model.ts';
import type { RankingRepository } from './ranking.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createRankingRouter(rankings: RankingRepository): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await rankings.list(RankingFilterInput.parse(req.query)));
  });

  router.get('/:id', async (req, res) => {
    const entry = await rankings.findById(IdParam.parse(req.params.id));
    if (!entry) {
      res.status(404).json({ error: 'Puntaje no encontrado' });
      return;
    }
    res.json(entry);
  });

  router.post('/', async (req, res) => {
    const input = ScoreInput.parse(req.body);
    res.status(201).json(await rankings.create(input));
  });

  router.put('/:id', async (req, res) => {
    const entry = await rankings.update(IdParam.parse(req.params.id), ScoreInput.parse(req.body));
    if (!entry) {
      res.status(404).json({ error: 'Puntaje no encontrado' });
      return;
    }
    res.json(entry);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await rankings.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}
