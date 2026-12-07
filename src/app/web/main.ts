// Punto de entrada del frontend. Cada funcionalidad arranca su propia pantalla;
// la lógica vive en su carpeta (src/rankings, src/users, src/catalogs…).
import { startCatalogView } from '../../catalogs/catalog.view.ts';
import { startGamepadView } from '../../gamepads/gamepad.view.ts';
import { startGameView } from '../../games/game.view.ts';
import { startRankingView } from '../../rankings/ranking.view.ts';
import { startUserView } from '../../users/user.view.ts';

startCatalogView();
startUserView();
startRankingView();
startGameView();
startGamepadView();
