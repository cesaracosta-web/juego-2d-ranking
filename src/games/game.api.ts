// Llamadas del frontend a la API de modos de juego.
import { request } from '../shared/http-client.ts';
import type { GameMode } from './game.model.ts';

export const gameApi = {
  listModes: () => request<GameMode[]>('/games/modes'),
  findMode: (id: number) => request<GameMode>(`/games/modes/${id}`),
};
