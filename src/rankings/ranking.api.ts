// Llamadas del frontend a la API de puntajes.
import { request } from '../shared/http-client.ts';
import type {
  RankingEntry,
  RankingFilterInput,
  ScoreDraft,
} from './ranking.model.ts';

function toQuery(filter: Partial<RankingFilterInput>): string {
  const params = new URLSearchParams();
  if (filter.mode) params.set('mode', filter.mode);
  if (filter.limit) params.set('limit', String(filter.limit));
  const query = params.toString();
  return query ? `?${query}` : '';
}

export const rankingApi = {
  list: (filter: Partial<RankingFilterInput> = {}) =>
    request<RankingEntry[]>(`/rankings${toQuery(filter)}`),
  find: (id: number) => request<RankingEntry>(`/rankings/${id}`),
  create: (input: ScoreDraft) =>
    request<RankingEntry>('/rankings', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: number, input: ScoreDraft) =>
    request<RankingEntry>(`/rankings/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: number) => request<void>(`/rankings/${id}`, { method: 'DELETE' }),
};
