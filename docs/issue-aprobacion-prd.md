# Issue · Aprobación del PRD (H0.3)

> **Publicado:** https://github.com/cesaracosta-web/juego-2d-ranking/issues/1
> Autor: `cesaracosta-web` · Repositorio: `cesaracosta-web/juego-2d-ranking`.

## Título sugerido

```
[H0.3] Revisión y aprobación del PRD y del modelo de datos inicial
```

## Cuerpo sugerido

```markdown
### Contexto

Sprint 0 del proyecto **juego-2d-ranking** (Lenguaje de Programación III).
Sitio de referencia analizado: https://slecornu.itch.io/paper-plane
Alumno: Cesar Acosta Chang.

### Entregable a revisar

- [PRD completo](docs/PRD.md): problema, usuarios, objetivo y métricas, MVP, RF/RNF, modelo de datos e índices iniciales.
- [Ingeniería inversa](docs/ingenieria-inversa.md): 14 hallazgos medidos con DevTools, capturas en `docs/img/` y Lighthouse antes/después.
- [Comparación lado a lado](clon/README.md): 3 pantallas recreadas con marca ArcadeRank a 375 px y 1280 px.
- [Reportes Lighthouse](docs/lighthouse/): original 81/100/50 → clon 100/100/100.

### Modelo de datos propuesto

4 tablas: `players`, `game_modes`, `scores`, `gamepad_profiles`.
Claves foráneas con `ON DELETE CASCADE` / `RESTRICT`, `CHECK` en puntaje, rol y dispositivo,
e índice compuesto `scores(game_mode_id, points DESC)` para el ranking.

### Preguntas para el aprobador

1. ¿El ranking debe ser global o por modo de juego? (el modelo soporta ambos).
2. ¿Se aprueba el alcance del MVP de 5 funcionalidades (`games`, `gamepads`, `rankings`, `users`, `catalogs`)?
3. ¿Se aprueban las métricas de éxito del PRD?

### Checklist

- [ ] PRD completo y en español
- [ ] Modelo de datos con restricciones e índices
- [ ] Evidencia de ingeniería inversa con capturas
- [ ] Sprites/Pantallas propias, sin marca del sitio de referencia
- [ ] Aprobado por profesor / compañero revisor

Etiquetas sugeridas: `sprint-0`, `documentación`, `aprobación`
```

## Comando usado para publicarlo

```bash
gh issue create \
  --repo cesaracosta-web/juego-2d-ranking \
  --title "[H0.3] Revisión y aprobación del PRD y del modelo de datos inicial" \
  --body-file docs/issue-aprobacion-prd.md \
  --label "sprint-0" \
  --label "documentación" \
  --label "aprobación"
```

> Ya publicado como Issue #1 con la cuenta activa `cesaracosta-web`.
> Si necesitas republicarlo, revisa antes con `gh auth status` que la cuenta activa sea `cesaracosta-web`.
