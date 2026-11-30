// Modelo de la funcionalidad "catalogs": ficha del juego e información pública estilo itch.io.
import { z } from 'zod';

/** Filtros soportados en la vista de listado/catálogo de modos o minijuegos. */
export const CatalogFilterInput = z.object({
  query: z.string().trim().max(80).default(''),
  tag: z.string().trim().max(40).optional(),
  inputSupport: z.enum(['all', 'keyboard', 'gamepad', 'touch']).default('all'),
});
export type CatalogFilterInput = z.infer<typeof CatalogFilterInput>;

/** Tarjeta de presentación de un modo o juego en el catálogo. */
export type CatalogItem = {
  slug: string;
  title: string;
  author: string;
  summary: string;
  tags: string[];
  supportsGamepad: boolean;
  supportsTouch: boolean;
  bestScore: number;
};
