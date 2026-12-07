// Rutas HTTP de perfiles de mando.
//
//   GET    /api/gamepads?playerId=1  200 perfiles del jugador
//   GET    /api/gamepads/:id         200 un perfil · 404
//   POST   /api/gamepads             201 creado · 400
//   PUT    /api/gamepads/:id         200 editado · 400 · 404
//   DELETE /api/gamepads/:id         204 · 404
import { Router } from 'express';
import { z } from 'zod';
import { GamepadProfileInput } from './gamepad.model.ts';
import type { GamepadRepository } from './gamepad.repository.ts';

const IdParam = z.coerce.number().int().positive();
const PlayerQuery = z.object({ playerId: z.coerce.number().int().positive() });

export function createGamepadRouter(gamepads: GamepadRepository): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    const { playerId } = PlayerQuery.parse(req.query);
    res.json(await gamepads.listByPlayer(playerId));
  });

  router.get('/:id', async (req, res) => {
    const profile = await gamepads.findById(IdParam.parse(req.params.id));
    if (!profile) {
      res.status(404).json({ error: 'Perfil de mando no encontrado' });
      return;
    }
    res.json(profile);
  });

  router.post('/', async (req, res) => {
    const input = GamepadProfileInput.parse(req.body);
    res.status(201).json(await gamepads.create(input));
  });

  router.put('/:id', async (req, res) => {
    const profile = await gamepads.update(
      IdParam.parse(req.params.id),
      GamepadProfileInput.parse(req.body),
    );
    if (!profile) {
      res.status(404).json({ error: 'Perfil de mando no encontrado' });
      return;
    }
    res.json(profile);
  });

  router.delete('/:id', async (req, res) => {
    const removed = await gamepads.remove(IdParam.parse(req.params.id));
    res.status(removed ? 204 : 404).end();
  });

  return router;
}
