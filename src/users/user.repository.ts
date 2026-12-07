// Repositorio de jugadores: el ÚNICO lugar donde se escribe SQL de la funcionalidad users.
// Todas las consultas son parametrizadas ($1, $2...). Nunca concatenamos texto del usuario.
import type { Pool } from '../shared/db.ts';
import type { Player, PlayerInput } from './user.model.ts';

type PlayerRow = {
  id: number;
  username: string;
  role: Player['role'];
  created_at: Date;
};

const COLUMNS = 'id, username, role, created_at';

function toPlayer(row: PlayerRow): Player {
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    createdAt: row.created_at.toISOString(),
  };
}

export function createUserRepository(pool: Pool) {
  return {
    async list(): Promise<Player[]> {
      const { rows } = await pool.query<PlayerRow>(
        `SELECT ${COLUMNS} FROM players ORDER BY username ASC LIMIT 500`,
      );
      return rows.map(toPlayer);
    },

    async findById(id: number): Promise<Player | null> {
      const { rows } = await pool.query<PlayerRow>(
        `SELECT ${COLUMNS} FROM players WHERE id = $1`,
        [id],
      );
      const row = rows[0];
      return row ? toPlayer(row) : null;
    },

    async create(input: PlayerInput): Promise<Player> {
      const { rows } = await pool.query<PlayerRow>(
        `INSERT INTO players (username) VALUES ($1) RETURNING ${COLUMNS}`,
        [input.username],
      );
      return toPlayer(rows[0]!);
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM players WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type UserRepository = ReturnType<typeof createUserRepository>;
