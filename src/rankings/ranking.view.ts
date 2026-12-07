// Pantalla principal: CRUD completo de puntajes contra /api/rankings.
import { gameApi } from '../games/game.api.ts';
import type { GameMode } from '../games/game.model.ts';
import { byId, textElement } from '../shared/dom.ts';
import { userApi } from '../users/user.api.ts';
import type { Player } from '../users/user.model.ts';
import { rankingApi } from './ranking.api.ts';
import type {
  InputDevice,
  RankingEntry,
  RankingFilterInput,
  ScoreDraft,
} from './ranking.model.ts';

const POINTS = new Intl.NumberFormat('es-VE');
const DURATION = new Intl.NumberFormat('es-VE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const DEVICE_LABELS: Record<InputDevice, string> = {
  keyboard: 'Teclado',
  gamepad: 'Mando',
  touch: 'Táctil',
};

type Option = { value: string; label: string };

function setOptions(select: HTMLSelectElement, options: Option[]): void {
  const previous = select.value;
  select.replaceChildren(
    ...options.map(({ value, label }) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      return option;
    }),
  );
  if (options.some((option) => option.value === previous)) select.value = previous;
}

function formatDuration(durationMs: number): string {
  return `${DURATION.format(durationMs / 1000)} s`;
}

export function startRankingView(): void {
  const form = byId<HTMLFormElement>('score-form');
  const idInput = byId<HTMLInputElement>('score-id');
  const playerSelect = byId<HTMLSelectElement>('score-player');
  const modeSelect = byId<HTMLSelectElement>('score-mode');
  const pointsInput = byId<HTMLInputElement>('score-points');
  const durationInput = byId<HTMLInputElement>('score-duration');
  const deviceSelect = byId<HTMLSelectElement>('score-device');
  const submit = byId<HTMLButtonElement>('score-submit');
  const cancel = byId<HTMLButtonElement>('score-cancel');
  const error = byId<HTMLParagraphElement>('score-error');
  const modeFilter = byId<HTMLSelectElement>('ranking-mode');
  const body = byId<HTMLTableSectionElement>('ranking-body');
  const empty = byId<HTMLParagraphElement>('ranking-empty');
  const count = byId<HTMLSpanElement>('ranking-count');

  let players: Player[] = [];
  let modes: GameMode[] = [];
  let editingId: number | null = null;

  function render(entries: RankingEntry[]): void {
    body.replaceChildren(
      ...entries.map((entry, index) => {
        const row = document.createElement('tr');

        const actions = document.createElement('td');
        actions.className = 'actions';

        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'secondary';
        edit.textContent = 'Editar';
        edit.setAttribute('aria-label', `Editar el puntaje de ${entry.username}`);
        edit.addEventListener('click', () => editEntry(entry));

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'link';
        remove.textContent = 'Eliminar';
        remove.setAttribute('aria-label', `Eliminar el puntaje de ${entry.username}`);
        remove.addEventListener('click', () => void removeEntry(entry));

        actions.append(edit, remove);
        row.append(
          textElement('td', String(index + 1), 'muted'),
          textElement('td', entry.username),
          textElement('td', entry.modeTitle),
          textElement('td', POINTS.format(entry.points), 'score'),
          textElement('td', formatDuration(entry.durationMs)),
          textElement('td', DEVICE_LABELS[entry.inputDevice]),
          actions,
        );
        return row;
      }),
    );
    count.textContent = `(${entries.length})`;
    empty.hidden = entries.length > 0;
  }

  async function loadOptions(): Promise<void> {
    const [playerList, modeList] = await Promise.all([userApi.list(), gameApi.listModes()]);
    players = playerList;
    modes = modeList;

    setOptions(
      playerSelect,
      players.map((player) => ({ value: String(player.id), label: player.username })),
    );
    setOptions(
      modeSelect,
      modes.map((mode) => ({ value: String(mode.id), label: mode.title })),
    );
    setOptions(modeFilter, [
      { value: '', label: 'Todos los modos' },
      ...modes.map((mode) => ({ value: mode.code, label: mode.title })),
    ]);

    submit.disabled = players.length === 0 || modes.length === 0;
  }

  async function loadEntries(): Promise<void> {
    try {
      const mode = (modeFilter.value || undefined) as RankingFilterInput['mode'];
      render(await rankingApi.list({ mode, limit: 50 }));
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : 'No se pudo cargar el ranking';
    }
  }

  function resetForm(): void {
    editingId = null;
    idInput.value = '';
    form.reset();
    submit.textContent = 'Guardar puntaje';
    cancel.hidden = true;
    error.textContent = '';
  }

  function editEntry(entry: RankingEntry): void {
    editingId = entry.id;
    idInput.value = String(entry.id);
    playerSelect.value = String(entry.playerId);
    modeSelect.value = String(entry.gameModeId);
    pointsInput.value = String(entry.points);
    durationInput.value = String(entry.durationMs);
    deviceSelect.value = entry.inputDevice;
    submit.textContent = 'Guardar cambios';
    cancel.hidden = false;
    error.textContent = '';
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    pointsInput.focus();
  }

  async function removeEntry(entry: RankingEntry): Promise<void> {
    if (!window.confirm(`¿Eliminar el puntaje de ${entry.username}?`)) return;
    error.textContent = '';
    try {
      await rankingApi.remove(entry.id);
      if (editingId === entry.id) resetForm();
      await loadEntries();
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : 'No se pudo eliminar el puntaje';
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    error.textContent = '';

    const pointsText = pointsInput.value.trim();
    if (pointsText === '') {
      error.textContent = 'Los puntos son obligatorios';
      pointsInput.focus();
      return;
    }

    const draft: ScoreDraft = {
      playerId: Number(playerSelect.value),
      gameModeId: Number(modeSelect.value),
      points: Number(pointsText),
      durationMs: Number(durationInput.value || 0),
      inputDevice: deviceSelect.value as InputDevice,
    };

    const saving =
      editingId === null
        ? rankingApi.create(draft)
        : rankingApi.update(editingId, draft);

    saving
      .then(async () => {
        resetForm();
        await loadEntries();
      })
      .catch((cause: unknown) => {
        error.textContent = cause instanceof Error ? cause.message : 'No se pudo guardar el puntaje';
      });
  });

  cancel.addEventListener('click', resetForm);
  modeFilter.addEventListener('change', () => void loadEntries());

  document.addEventListener('players:changed', () => {
    loadOptions()
      .then(() => loadEntries())
      .catch((cause: unknown) => {
        error.textContent =
          cause instanceof Error ? cause.message : 'No se pudieron actualizar los jugadores';
      });
  });

  loadOptions()
    .then(() => loadEntries())
    .catch((cause: unknown) => {
      error.textContent = cause instanceof Error ? cause.message : 'No se pudo cargar el ranking';
    });
}
