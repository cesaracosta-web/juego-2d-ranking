// Repositorio del catálogo. La relación muchos a muchos game_mode_tags se resuelve con
// JOIN y array_agg para devolver las etiquetas de cada modo en una sola consulta.
import type { Pool } from '../shared/db.ts';
import type { CatalogFilterInput, CatalogItem } from './catalog.model.ts';

type CatalogRow = {
  slug: string;
  title: string;
  author: string;
  summary: string;
  tags: string[];
  supports_gamepad: boolean;
  supports_touch: boolean;
  best_score: number;
};

function toCatalogItem(row: CatalogRow): CatalogItem {
  return {
    slug: row.slug,
    title: row.title,
    author: row.author,
    summary: row.summary,
    tags: row.tags,
    supportsGamepad: row.supports_gamepad,
    supportsTouch: row.supports_touch,
    bestScore: row.best_score,
  };
}

export function createCatalogRepository(pool: Pool) {
  return {
    async list(filter: CatalogFilterInput): Promise<CatalogItem[]> {
      const { rows } = await pool.query<CatalogRow>(
        `SELECT gm.code AS slug,
                gm.title,
                gm.author,
                gm.description AS summary,
                COALESCE(
                  array_agg(DISTINCT t.slug ORDER BY t.slug) FILTER (WHERE t.slug IS NOT NULL),
                  '{}'
                ) AS tags,
                gm.supports_gamepad,
                gm.supports_touch,
                COALESCE(MAX(s.points), 0)::int AS best_score
         FROM game_modes gm
         LEFT JOIN game_mode_tags gmt ON gmt.game_mode_id = gm.id
         LEFT JOIN tags t ON t.id = gmt.tag_id
         LEFT JOIN scores s ON s.game_mode_id = gm.id
         WHERE ($1 = ''
                OR gm.title ILIKE '%' || $1 || '%'
                OR gm.description ILIKE '%' || $1 || '%'
                OR gm.author ILIKE '%' || $1 || '%')
           AND ($2::text IS NULL OR EXISTS (
                 SELECT 1
                 FROM game_mode_tags gmt2
                 JOIN tags t2 ON t2.id = gmt2.tag_id
                 WHERE gmt2.game_mode_id = gm.id AND t2.slug = $2))
           AND ($3 = 'all'
                OR ($3 = 'keyboard')
                OR ($3 = 'gamepad' AND gm.supports_gamepad)
                OR ($3 = 'touch' AND gm.supports_touch))
         GROUP BY gm.id
         ORDER BY gm.title ASC`,
        [filter.query, filter.tag ?? null, filter.inputSupport],
      );
      return rows.map(toCatalogItem);
    },
  };
}

export type CatalogRepository = ReturnType<typeof createCatalogRepository>;
