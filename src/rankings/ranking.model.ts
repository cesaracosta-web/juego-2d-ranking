// Modelo de la funcionalidad "rankings": tipos y validación Zod de la entidad principal.
// Este archivo es el contrato compartido entre la API (repository/routes) y la pantalla.
import { z } from 'zod';
import { GameModeCode } from '../games/game.model.ts';

/** Dispositivo con el que se jugó la partida. */
export const InputDevice = z.enum(['keyboard', 'gamepad', 'touch']);
export type InputDevice = z.infer<typeof InputDevice>;

/** Entrada enviada al finalizar una partida para registrar un puntaje en el ranking. */
export const ScoreInput = z.object({
  playerId: z.number().int().positive('El jugador es obligatorio'),
  gameModeId: z.number().int().positive('El modo de juego es obligatorio'),
  points: z
    .number()
    .int('Los puntos deben ser un número entero')
    .min(0, 'El puntaje no puede ser negativo')
    .max(1_000_000, 'El puntaje máximo es 1.000.000'),
  durationMs: z
    .number()
    .int()
    .min(0, 'La duración no puede ser negativa')
    .max(86_400_000, 'La duración máxima es 24 horas')
    .default(0),
  inputDevice: InputDevice.default('keyboard'),
});
export type ScoreInput = z.infer<typeof ScoreInput>;
/** Borrador que envía el frontend antes de que Zod aplique los valores por defecto. */
export type ScoreDraft = z.input<typeof ScoreInput>;

/** Un PUT reemplaza todos los campos editables del puntaje. */
export const ScoreUpdateInput = ScoreInput;
export type ScoreUpdateInput = z.infer<typeof ScoreUpdateInput>;

/** Filtros de la tabla de posiciones. `mode` es opcional: sin él se listan todos los modos. */
export const RankingFilterInput = z.object({
  mode: GameModeCode.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type RankingFilterInput = z.infer<typeof RankingFilterInput>;

/** Fila devuelta por la API: incluye los datos del jugador y del modo resueltos con JOIN. */
export type RankingEntry = {
  id: number;
  playerId: number;
  username: string;
  gameModeId: number;
  modeCode: GameModeCode;
  modeTitle: string;
  points: number;
  durationMs: number;
  inputDevice: InputDevice;
  createdAt: string;
};
