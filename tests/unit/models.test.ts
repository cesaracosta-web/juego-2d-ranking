// Pruebas de los modelos compartidos (H2.4). Cada funcionalidad define sus tipos y su
// validación Zod en su *.model.ts; aquí comprobamos los límites que usa la API.
import { describe, expect, it } from 'vitest';
import { CatalogFilterInput } from '../../src/catalogs/catalog.model.ts';
import { GameSessionInput } from '../../src/games/game.model.ts';
import { GamepadProfileInput } from '../../src/gamepads/gamepad.model.ts';
import { RankingFilterInput, ScoreInput } from '../../src/rankings/ranking.model.ts';
import { PlayerInput } from '../../src/users/user.model.ts';

describe('modelo de puntajes', () => {
  it('aplica los valores por defecto de duración y dispositivo', () => {
    const score = ScoreInput.parse({ playerId: 1, gameModeId: 2, points: 1500 });
    expect(score).toEqual({
      playerId: 1,
      gameModeId: 2,
      points: 1500,
      durationMs: 0,
      inputDevice: 'keyboard',
    });
  });

  it('rechaza puntos negativos o por encima del máximo', () => {
    expect(() => ScoreInput.parse({ playerId: 1, gameModeId: 1, points: -1 })).toThrow();
    expect(() => ScoreInput.parse({ playerId: 1, gameModeId: 1, points: 1_000_001 })).toThrow();
  });

  it('rechaza un dispositivo desconocido', () => {
    expect(() =>
      ScoreInput.parse({ playerId: 1, gameModeId: 1, points: 10, inputDevice: 'mouse' }),
    ).toThrow();
  });

  it('convierte y limita el filtro del ranking', () => {
    expect(RankingFilterInput.parse({ limit: '25' })).toEqual({ limit: 25 });
    expect(RankingFilterInput.parse({ mode: 'classic' })).toEqual({ mode: 'classic', limit: 50 });
    expect(() => RankingFilterInput.parse({ limit: '500' })).toThrow();
  });
});

describe('modelo de jugadores', () => {
  it('normaliza el alias con trim', () => {
    expect(PlayerInput.parse({ username: '  cesar_1  ' })).toEqual({ username: 'cesar_1' });
  });

  it('rechaza espacios, símbolos y alias demasiado cortos', () => {
    expect(() => PlayerInput.parse({ username: 'a' })).toThrow();
    expect(() => PlayerInput.parse({ username: 'cesar acosta' })).toThrow();
    expect(() => PlayerInput.parse({ username: 'cesar@mail' })).toThrow();
  });
});

describe('modelos de catálogo, juego y mando', () => {
  it('aplica los filtros del catálogo y del modo de juego', () => {
    expect(CatalogFilterInput.parse({})).toEqual({ query: '', inputSupport: 'all' });
    expect(GameSessionInput.parse({ playerName: 'Cesar' })).toEqual({
      mode: 'classic',
      playerName: 'Cesar',
    });
  });

  it('valida la zona muerta del mando entre 0 y 0.5', () => {
    expect(GamepadProfileInput.parse({ playerId: 1, deviceName: 'Mando USB' })).toMatchObject({
      deadzone: 0.15,
      invertAxisX: false,
    });
    expect(() =>
      GamepadProfileInput.parse({ playerId: 1, deviceName: 'Mando USB', deadzone: 0.8 }),
    ).toThrow();
  });
});
