// Llamadas del frontend a la API de jugadores. Comparte los tipos con el servidor.
import { request } from '../shared/http-client.ts';
import type { Player, PlayerInput } from './user.model.ts';

export const userApi = {
  list: () => request<Player[]>('/users'),
  find: (id: number) => request<Player>(`/users/${id}`),
  create: (input: PlayerInput) =>
    request<Player>('/users', { method: 'POST', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/users/${id}`, { method: 'DELETE' }),
};
