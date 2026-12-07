// Modelo de la funcionalidad "users": jugadores que aparecen en la tabla de puntuaciones.
import { z } from 'zod';

/** Roles soportados por el MVP. El administrador puede limpiar puntajes. */
export const PlayerRole = z.enum(['player', 'admin']);
export type PlayerRole = z.infer<typeof PlayerRole>;

/** Datos de entrada para crear o identificar a un jugador. */
export const PlayerInput = z.object({
  username: z
    .string()
    .trim()
    .min(2, 'El alias debe tener al menos 2 caracteres')
    .max(30, 'Máximo 30 caracteres')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Solo letras, números, guion y guion bajo'),
});
export type PlayerInput = z.infer<typeof PlayerInput>;

/** Jugador registrado en el sistema. */
export type Player = {
  id: number;
  username: string;
  role: PlayerRole;
  createdAt: string;
};
