// Rutas HTTP del catálogo estilo itch.io.
//
//   GET /api/catalogs?query=&tag=&inputSupport=all|keyboard|gamepad|touch
//       200 lista filtrada (query y tag son opcionales)
import { Router } from 'express';
import { CatalogFilterInput } from './catalog.model.ts';
import type { CatalogRepository } from './catalog.repository.ts';

export function createCatalogRouter(catalogs: CatalogRepository): Router {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await catalogs.list(CatalogFilterInput.parse(req.query)));
  });

  return router;
}
