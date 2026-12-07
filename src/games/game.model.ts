// Modelo de la funcionalidad "games": modos de juego y futuro bucle 2D con requestAnimationFrame.
import { z } from 'zod';

/** Modos de juego soportados en el bucle principal con requestAnimationFrame. */
export const GameModeCode = z.enum(['classic', 'endless', 'time_attack']);
export type GameModeCode = z.infer<typeof GameModeCode>;

/** Configuración inicial enviada al iniciar una partida 2D. */
export const GameSessionInput = z.object({
  mode: GameModeCode.default('classic'),
  playerName: z.string().trim().min(2, 'Mínimo 2 caracteres').max(30, 'Máximo 30 caracteres'),
});
export type GameSessionInput = z.infer<typeof GameSessionInput>;

/** Datos públicos de un modo de juego disponible. */
export type GameMode = {
  id: number;
  code: GameModeCode;
  title: string;
  description: string;
  author: string;
  supportsGamepad: boolean;
  supportsTouch: boolean;
};
