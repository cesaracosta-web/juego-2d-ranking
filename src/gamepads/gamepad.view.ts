// Pantalla de mandos: lee la Gamepad API en cada frame del navegador.
import { byId } from '../shared/dom.ts';

export function startGamepadView(): void {
  const status = byId<HTMLParagraphElement>('gamepad-status');
  const axis = byId<HTMLOutputElement>('gamepad-axis');
  const buttons = byId<HTMLOutputElement>('gamepad-buttons');

  function activeGamepad(): Gamepad | null {
    for (const gamepad of navigator.getGamepads()) {
      if (gamepad) return gamepad;
    }
    return null;
  }

  function update(): void {
    const gamepad = activeGamepad();
    if (!gamepad) {
      status.textContent = 'Conecta un mando y pulsa un botón…';
      axis.value = '0.00';
      buttons.value = '0';
    } else {
      status.textContent = `Mando conectado: ${gamepad.id}`;
      axis.value = (gamepad.axes[0] ?? 0).toFixed(2);
      buttons.value = String(gamepad.buttons.filter((button) => button.pressed).length);
    }
    requestAnimationFrame(update);
  }

  window.addEventListener('gamepadconnected', update);
  window.addEventListener('gamepaddisconnected', update);
  requestAnimationFrame(update);
}
