// Modelo de la funcionalidad "rankings": tipos y validación Zod para puntuaciones.
import { z } from 'zod';

/** Entrada enviada al finalizar una partida para registrar un puntaje en el ranking. */
export const ScoreInput = z.object({
  playerId: z.number().int().positive(),
  gameModeId: z.number().int().positive(),
  points: z.number().int().min(0, 'El puntaje no puede ser negativo').max(1_000_000),
  durationMs: z.number().int().min(0).default(0),
  inputDevice: z.enum(['keyboard', 'gamepad', 'touch']).default('keyboard'),
});
export type ScoreInput = z.infer<typeof ScoreInput>;

/** Fila devuelta por la API en la tabla de puntuaciones. */
export type RankingEntry = {
  id: number;
  playerId: number;
  username: string;
  gameModeId: number;
  modeTitle: string;
  points: number;
  durationMs: number;
  inputDevice: 'keyboard' | 'gamepad' | 'touch';
  createdAt: string;
};
