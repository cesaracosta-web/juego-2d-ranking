// Rutas HTTP de jugadores. Valida con Zod y responde con el código correcto.
//
//   GET    /api/users       200 lista
//   GET    /api/users/:id   200 un jugador · 404
//   POST   /api/users       201 creado · 400 · 409 si el alias ya existe
//   DELETE /api/users/:id   204 · 404
import { Router } from 'express';
import { z } from 'zod';
import { PlayerInput } from './user.model.ts';
import type { UserRepository } from './user.repository.ts';

const IdParam = z.coerce.number().int().positive();

export function createUserRouter(users: UserRepository): Router {
  const router = Router();

  router.get('/', async (_req, res) => {
    res.json(await users.list());
  });

  router.get('/:id', async (req, res) => {
    const player = await users.findById(IdParam.parse(req.params.id));
    if (!player) {
      res.status(404).json({ error: 'Jugador no encontrado' });
      return;
    }
    res.json(player);
  });

  router.post('/', async (req, res) => {
    const input = PlayerInput.parse(req.body);
    res.status(201).json(await users.create(input));
  });

  router.delete('/:id', async (req, res) => {
    const removed = await users.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}
