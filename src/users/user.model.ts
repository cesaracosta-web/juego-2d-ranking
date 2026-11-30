// Modelo de la funcionalidad "users": registro básico de jugadores para asociar puntajes.
import { z } from 'zod';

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
  role: 'player' | 'admin';
  createdAt: string;
};
