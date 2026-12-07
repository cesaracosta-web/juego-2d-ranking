// Repositorio de puntajes: el ÚNICO lugar con SQL de la entidad principal "scores".
// Todas las consultas son parametrizadas ($1, $2...). El orden del ranking se apoya en
// idx_scores_mode_points para no ordenar 10.000 filas en cada petición.
import type { Pool } from '../shared/db.ts';
import type {
  InputDevice,
  RankingEntry,
  RankingFilterInput,
  ScoreInput,
} from './ranking.model.ts';
import type { GameModeCode } from '../games/game.model.ts';

type RankingRow = {
  id: number;
  player_id: number;
  username: string;
  game_mode_id: number;
  mode_code: GameModeCode;
  mode_title: string;
  points: number;
  duration_ms: number;
  input_device: InputDevice;
  created_at: Date;
};

const SELECT = `SELECT s.id,
                       s.player_id,
                       p.username,
                       s.game_mode_id,
                       gm.code  AS mode_code,
                       gm.title AS mode_title,
                       s.points,
                       s.duration_ms,
                       s.input_device,
                       s.created_at
                FROM scores s
                JOIN players p ON p.id = s.player_id
                JOIN game_modes gm ON gm.id = s.game_mode_id`;

function toRankingEntry(row: RankingRow): RankingEntry {
  return {
    id: row.id,
    playerId: row.player_id,
    username: row.username,
    gameModeId: row.game_mode_id,
    modeCode: row.mode_code,
    modeTitle: row.mode_title,
    points: row.points,
    durationMs: row.duration_ms,
    inputDevice: row.input_device,
    createdAt: row.created_at.toISOString(),
  };
}

export function createRankingRepository(pool: Pool) {
  return {
    async list(filter: RankingFilterInput): Promise<RankingEntry[]> {
      const { rows } = await pool.query<RankingRow>(
        `${SELECT}
         WHERE ($1::text IS NULL OR gm.code = $1)
         ORDER BY s.points DESC, s.duration_ms ASC, s.created_at ASC, s.id ASC
         LIMIT $2`,
        [filter.mode ?? null, filter.limit],
      );
      return rows.map(toRankingEntry);
    },

    async findById(id: number): Promise<RankingEntry | null> {
      const { rows } = await pool.query<RankingRow>(`${SELECT} WHERE s.id = $1`, [id]);
      const row = rows[0];
      return row ? toRankingEntry(row) : null;
    },

    async create(input: ScoreInput): Promise<RankingEntry> {
      const { rows } = await pool.query<RankingRow>(
        `WITH saved AS (
           INSERT INTO scores (player_id, game_mode_id, points, duration_ms, input_device)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING *
         )
         ${SELECT.replace('FROM scores s', 'FROM saved s')}`,
        [input.playerId, input.gameModeId, input.points, input.durationMs, input.inputDevice],
      );
      return toRankingEntry(rows[0]!);
    },

    async update(id: number, input: ScoreInput): Promise<RankingEntry | null> {
      const { rows } = await pool.query<RankingRow>(
        `WITH saved AS (
           UPDATE scores
           SET player_id = $2,
               game_mode_id = $3,
               points = $4,
               duration_ms = $5,
               input_device = $6
           WHERE id = $1
           RETURNING *
         )
         ${SELECT.replace('FROM scores s', 'FROM saved s')}`,
        [id, input.playerId, input.gameModeId, input.points, input.durationMs, input.inputDevice],
      );
      const row = rows[0];
      return row ? toRankingEntry(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM scores WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type RankingRepository = ReturnType<typeof createRankingRepository>;
