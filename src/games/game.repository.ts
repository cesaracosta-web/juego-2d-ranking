// Repositorio de modos de juego. SQL escrito a mano y parametrizado.
import type { Pool } from '../shared/db.ts';
import type { GameMode, GameModeCode } from './game.model.ts';

type GameModeRow = {
  id: number;
  code: GameModeCode;
  title: string;
  description: string;
  author: string;
  supports_gamepad: boolean;
  supports_touch: boolean;
};

const COLUMNS = 'id, code, title, description, author, supports_gamepad, supports_touch';

function toGameMode(row: GameModeRow): GameMode {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description,
    author: row.author,
    supportsGamepad: row.supports_gamepad,
    supportsTouch: row.supports_touch,
  };
}

export function createGameRepository(pool: Pool) {
  return {
    async listModes(): Promise<GameMode[]> {
      const { rows } = await pool.query<GameModeRow>(
        `SELECT ${COLUMNS} FROM game_modes ORDER BY id ASC`,
      );
      return rows.map(toGameMode);
    },

    async findModeById(id: number): Promise<GameMode | null> {
      const { rows } = await pool.query<GameModeRow>(
        `SELECT ${COLUMNS} FROM game_modes WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toGameMode(row) : null;
    },
  };
}

export type GameRepository = ReturnType<typeof createGameRepository>;
