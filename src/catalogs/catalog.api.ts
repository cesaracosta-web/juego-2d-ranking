// Llamadas del frontend a la API del catálogo.
import { request } from '../shared/http-client.ts';
import type { CatalogFilterInput, CatalogItem } from './catalog.model.ts';

function toQuery(filter: Partial<CatalogFilterInput>): string {
  const params = new URLSearchParams();
  if (filter.query) params.set('query', filter.query);
  if (filter.tag) params.set('tag', filter.tag);
  if (filter.inputSupport) params.set('inputSupport', filter.inputSupport);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export const catalogApi = {
  list: (filter: Partial<CatalogFilterInput> = {}) =>
    request<CatalogItem[]>(`/catalogs${toQuery(filter)}`),
};
