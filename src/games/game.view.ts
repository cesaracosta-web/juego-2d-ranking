// Pantalla de modos de juego: muestra lo que expone /api/games/modes.
import { byId, textElement } from '../shared/dom.ts';
import { gameApi } from './game.api.ts';

export function startGameView(): void {
  const list = byId<HTMLUListElement>('game-mode-list');
  const error = byId<HTMLParagraphElement>('game-mode-error');

  gameApi
    .listModes()
    .then((modes) => {
      list.replaceChildren(
        ...modes.map((mode) => {
          const card = document.createElement('li');
          card.className = 'card';
          const support = [
            'Teclado',
            mode.supportsGamepad ? 'Mando' : null,
            mode.supportsTouch ? 'Táctil' : null,
          ]
            .filter((value): value is string => value !== null)
            .join(' · ');
          card.append(
            textElement('h3', mode.title),
            textElement('p', `por ${mode.author}`, 'muted'),
            textElement('p', mode.description),
            textElement('p', `Entrada: ${support}`, 'muted'),
            textElement('span', mode.code, 'badge'),
          );
          return card;
        }),
      );
    })
    .catch((cause: unknown) => {
      error.textContent = cause instanceof Error ? cause.message : 'No se pudieron cargar los modos';
    });
}
