// Repositorio de perfiles de mando. SQL parametrizado y sin ORM.
import type { Pool } from '../shared/db.ts';
import type { GamepadProfile, GamepadProfileInput } from './gamepad.model.ts';

type GamepadProfileRow = {
  id: number;
  player_id: number;
  username: string;
  device_name: string;
  deadzone: string;
  invert_axis_x: boolean;
  updated_at: Date;
};

const SELECT = `SELECT gp.id,
                       gp.player_id,
                       p.username,
                       gp.device_name,
                       gp.deadzone,
                       gp.invert_axis_x,
                       gp.updated_at
                FROM gamepad_profiles gp
                JOIN players p ON p.id = gp.player_id`;

function toGamepadProfile(row: GamepadProfileRow): GamepadProfile {
  return {
    id: row.id,
    playerId: row.player_id,
    username: row.username,
    deviceName: row.device_name,
    deadzone: Number(row.deadzone),
    invertAxisX: row.invert_axis_x,
    updatedAt: row.updated_at.toISOString(),
  };
}

export function createGamepadRepository(pool: Pool) {
  return {
    async listByPlayer(playerId: number): Promise<GamepadProfile[]> {
      const { rows } = await pool.query<GamepadProfileRow>(
        `${SELECT} WHERE gp.player_id = $1 ORDER BY gp.updated_at DESC`,
        [playerId],
      );
      return rows.map(toGamepadProfile);
    },

    async findById(id: number): Promise<GamepadProfile | null> {
      const { rows } = await pool.query<GamepadProfileRow>(`${SELECT} WHERE gp.id = $1`, [id]);
      const row = rows[0];
      return row ? toGamepadProfile(row) : null;
    },

    async create(input: GamepadProfileInput): Promise<GamepadProfile> {
      const { rows } = await pool.query<GamepadProfileRow>(
        `WITH saved AS (
           INSERT INTO gamepad_profiles (player_id, device_name, deadzone, invert_axis_x)
           VALUES ($1, $2, $3, $4)
           RETURNING *
         )
         ${SELECT.replace('FROM gamepad_profiles gp', 'FROM saved gp')}`,
        [input.playerId, input.deviceName, input.deadzone, input.invertAxisX],
      );
      return toGamepadProfile(rows[0]!);
    },

    async update(id: number, input: GamepadProfileInput): Promise<GamepadProfile | null> {
      const { rows } = await pool.query<GamepadProfileRow>(
        `WITH saved AS (
           UPDATE gamepad_profiles
           SET player_id = $2,
               device_name = $3,
               deadzone = $4,
               invert_axis_x = $5,
               updated_at = now()
           WHERE id = $1
           RETURNING *
         )
         ${SELECT.replace('FROM gamepad_profiles gp', 'FROM saved gp')}`,
        [id, input.playerId, input.deviceName, input.deadzone, input.invertAxisX],
      );
      const row = rows[0];
      return row ? toGamepadProfile(row) : null;
    },

    async remove(id: number): Promise<boolean> {
      const result = await pool.query('DELETE FROM gamepad_profiles WHERE id = $1', [id]);
      return (result.rowCount ?? 0) > 0;
    },
  };
}

export type GamepadRepository = ReturnType<typeof createGamepadRepository>;
