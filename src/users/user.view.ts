// Pantalla de jugadores: alta rápida y lista de alias registrados.
import { byId, textElement } from '../shared/dom.ts';
import { userApi } from './user.api.ts';
import type { Player } from './user.model.ts';

export function startUserView(): void {
  const form = byId<HTMLFormElement>('player-form');
  const input = byId<HTMLInputElement>('player-username');
  const error = byId<HTMLParagraphElement>('player-error');
  const list = byId<HTMLUListElement>('player-list');
  const empty = byId<HTMLParagraphElement>('player-empty');
  const count = byId<HTMLSpanElement>('player-count');

  let players: Player[] = [];

  function notifyChange(): void {
    document.dispatchEvent(new Event('players:changed'));
  }

  function render(): void {
    list.replaceChildren(
      ...players.map((player) => {
        const item = document.createElement('li');
        item.className = 'chip';

        const name = textElement('span', player.username);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = '×';
        remove.setAttribute('aria-label', `Eliminar a ${player.username}`);
        remove.addEventListener('click', () => void removePlayer(player));

        item.append(name, remove);
        return item;
      }),
    );
    count.textContent = `(${players.length})`;
    empty.hidden = players.length > 0;
  }

  async function load(): Promise<void> {
    players = await userApi.list();
    render();
  }

  async function removePlayer(player: Player): Promise<void> {
    if (!window.confirm(`¿Eliminar a ${player.username} y todos sus puntajes?`)) return;
    error.textContent = '';
    try {
      await userApi.remove(player.id);
      await load();
      notifyChange();
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : 'No se pudo eliminar el jugador';
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    error.textContent = '';
    userApi
      .create({ username: input.value })
      .then(async () => {
        input.value = '';
        await load();
        notifyChange();
      })
      .catch((cause: unknown) => {
        error.textContent = cause instanceof Error ? cause.message : 'No se pudo crear el jugador';
      });
  });

  load().catch((cause: unknown) => {
    error.textContent = cause instanceof Error ? cause.message : 'No se pudo cargar la lista';
  });
}
