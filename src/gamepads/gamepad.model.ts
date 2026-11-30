// Modelo de la funcionalidad "gamepads": mapeo de controles teclado/mando con la Gamepad API.
import { z } from 'zod';

/** Acciones lógicas del juego 2D independientes del dispositivo físico. */
export const GameAction = z.enum(['move_left', 'move_right', 'boost', 'pause', 'restart']);
export type GameAction = z.infer<typeof GameAction>;

/** Perfil de configuración de sensibilidad y zona muerta de un mando. */
export const GamepadProfileInput = z.object({
  deviceName: z.string().trim().min(1, 'El nombre del mando es obligatorio').max(80),
  deadzone: z.number().min(0).max(0.5).default(0.15),
  invertAxisX: z.boolean().default(false),
});
export type GamepadProfileInput = z.infer<typeof GamepadProfileInput>;

/** Estado normalizado de entrada en cada frame del bucle principal. */
export type InputSnapshot = {
  axisX: number;
  boost: boolean;
  pause: boolean;
  source: 'keyboard' | 'gamepad' | 'touch';
};
