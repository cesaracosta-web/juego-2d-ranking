// Pantalla del catálogo: filtros, tarjetas y etiquetas traídas de la relación muchos a muchos.
import { byId, textElement } from '../shared/dom.ts';
import { catalogApi } from './catalog.api.ts';
import type { CatalogFilterInput, CatalogItem } from './catalog.model.ts';

const POINTS = new Intl.NumberFormat('es-VE');

export function startCatalogView(): void {
  const form = byId<HTMLFormElement>('catalog-filter');
  const queryInput = byId<HTMLInputElement>('catalog-query');
  const tagSelect = byId<HTMLSelectElement>('catalog-tag');
  const supportSelect = byId<HTMLSelectElement>('catalog-support');
  const list = byId<HTMLUListElement>('catalog-list');
  const empty = byId<HTMLParagraphElement>('catalog-empty');
  const error = byId<HTMLParagraphElement>('catalog-error');

  let tagsLoaded = false;

  function render(items: CatalogItem[]): void {
    list.replaceChildren(
      ...items.map((item) => {
        const card = document.createElement('li');
        card.className = 'card';

        const chips = document.createElement('ul');
        chips.className = 'chip-list';
        chips.setAttribute('aria-label', `Etiquetas de ${item.title}`);
        for (const tag of item.tags) {
          const chip = textElement('li', tag, 'chip');
          chips.append(chip);
        }

        const support = [
          'Teclado',
          item.supportsGamepad ? 'Mando' : null,
          item.supportsTouch ? 'Táctil' : null,
        ]
          .filter((value): value is string => value !== null)
          .join(' · ');

        card.append(
          textElement('h3', item.title),
          textElement('p', `por ${item.author}`, 'muted'),
          textElement('p', item.summary),
          chips,
          textElement('p', `Entrada: ${support}`, 'muted'),
          textElement('p', `Mejor puntaje: ${POINTS.format(item.bestScore)}`, 'score'),
        );
        return card;
      }),
    );
    empty.hidden = items.length > 0;
  }

  async function loadTags(): Promise<void> {
    if (tagsLoaded) return;
    const all = await catalogApi.list({});
    const tags = [...new Set(all.flatMap((item) => item.tags))].sort((a, b) =>
      a.localeCompare(b, 'es'),
    );
    tagSelect.append(
      ...tags.map((tag) => {
        const option = document.createElement('option');
        option.value = tag;
        option.textContent = tag;
        return option;
      }),
    );
    tagsLoaded = true;
  }

  async function load(): Promise<void> {
    error.textContent = '';
    try {
      await loadTags();
      const filter: Partial<CatalogFilterInput> = {
        query: queryInput.value.trim(),
        inputSupport: supportSelect.value as CatalogFilterInput['inputSupport'],
        ...(tagSelect.value ? { tag: tagSelect.value } : {}),
      };
      render(await catalogApi.list(filter));
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : 'No se pudo cargar el catálogo';
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void load();
  });

  tagSelect.addEventListener('change', () => void load());
  supportSelect.addEventListener('change', () => void load());
  void load();
}
