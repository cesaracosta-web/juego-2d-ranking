// Modelo de la funcionalidad "gamepads": perfiles y lectura de mandos con la Gamepad API.
import { z } from 'zod';

/** Acciones lógicas del juego 2D independientes del dispositivo físico. */
export const GameAction = z.enum(['move_left', 'move_right', 'boost', 'pause', 'restart']);
export type GameAction = z.infer<typeof GameAction>;

/** Perfil de configuración de sensibilidad y zona muerta de un mando. */
export const GamepadProfileInput = z.object({
  playerId: z.number().int().positive('El jugador es obligatorio'),
  deviceName: z.string().trim().min(1, 'El nombre del mando es obligatorio').max(80),
  deadzone: z
    .number()
    .min(0, 'La zona muerta mínima es 0')
    .max(0.5, 'La zona muerta máxima es 0.5')
    .default(0.15),
  invertAxisX: z.boolean().default(false),
});
export type GamepadProfileInput = z.infer<typeof GamepadProfileInput>;
/** Borrador que envía el frontend antes de que Zod aplique los valores por defecto. */
export type GamepadProfileDraft = z.input<typeof GamepadProfileInput>;

/** Perfil guardado en PostgreSQL y devuelto por la API. */
export type GamepadProfile = {
  id: number;
  playerId: number;
  username: string;
  deviceName: string;
  deadzone: number;
  invertAxisX: boolean;
  updatedAt: string;
};

/** Estado normalizado de entrada en cada frame del bucle principal. */
export type InputSnapshot = {
  axisX: number;
  boost: boolean;
  pause: boolean;
  source: 'keyboard' | 'gamepad' | 'touch';
};
