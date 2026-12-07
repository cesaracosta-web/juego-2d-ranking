// Llamadas del frontend a la API de perfiles de mando.
import { request } from '../shared/http-client.ts';
import type { GamepadProfile, GamepadProfileDraft } from './gamepad.model.ts';

export const gamepadApi = {
  list: (playerId: number) => request<GamepadProfile[]>(`/gamepads?playerId=${playerId}`),
  find: (id: number) => request<GamepadProfile>(`/gamepads/${id}`),
  create: (input: GamepadProfileDraft) =>
    request<GamepadProfile>('/gamepads', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: GamepadProfileDraft) =>
    request<GamepadProfile>(`/gamepads/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/gamepads/${id}`, { method: 'DELETE' }),
};
