# Sprint 1 · Recreación e ingeniería inversa

Recreación de **3 pantallas clave** (inicio, listado y detalle) del sitio de referencia
`slecornu.itch.io/paper-plane`, hecha en **HTML, CSS y JavaScript puro** con marca propia
**ArcadeRank**. No se descargaron archivos del original: todo fue escrito desde cero.

## Cómo verla

```bash
node scripts/serve-clon.mjs
# abre http://localhost:4173/clon/index.html
```

Archivos: `index.html`, `listado.html`, `detalle.html`, `styles.css`, `main.js`
y `game-demo.html` (demo jugable local que se abre desde el botón *Jugar*).

## Comparación lado a lado

### Teléfono · 375 px

| Pantalla | Sitio de referencia | Mi clon (ArcadeRank) |
| --- | --- | --- |
| Inicio / perfil | <img src="../docs/img/ref-perfil-375.png" width="260" alt="Perfil original a 375 px"> | <img src="../docs/img/clon-index-375.png" width="260" alt="Inicio del clon a 375 px"> |
| Listado | <img src="../docs/img/ref-tag2d-375.png" width="260" alt="Catálogo original a 375 px"> | <img src="../docs/img/clon-listado-375.png" width="260" alt="Listado del clon a 375 px"> |
| Detalle | <img src="../docs/img/ref-detalle-375.png" width="260" alt="Ficha original a 375 px"> | <img src="../docs/img/clon-detalle-375.png" width="260" alt="Detalle del clon a 375 px"> |

### Computador · 1280 px

| Pantalla | Sitio de referencia | Mi clon (ArcadeRank) |
| --- | --- | --- |
| Inicio / perfil | <img src="../docs/img/ref-perfil-1280.png" width="420" alt="Perfil original a 1280 px"> | <img src="../docs/img/clon-index-1280.png" width="420" alt="Inicio del clon a 1280 px"> |
| Listado | <img src="../docs/img/ref-tag2d-1280.png" width="420" alt="Catálogo original a 1280 px"> | <img src="../docs/img/clon-listado-1280.png" width="420" alt="Listado del clon a 1280 px"> |
| Detalle | <img src="../docs/img/ref-detalle-1280.png" width="420" alt="Ficha original a 1280 px"> | <img src="../docs/img/clon-detalle-1280.png" width="420" alt="Detalle del clon a 1280 px"> |

Todas las capturas están en `docs/img/` y el análisis completo en
[`docs/ingenieria-inversa.md`](../docs/ingenieria-inversa.md).

## Tres problemas corregidos (H1.3)

| Problema del original | Solución en el clon |
| --- | --- |
| Sin landmarks ni skip-link en la ficha | `<header>`, `<nav>`, `<main>`, `<footer>` y skip-link en las 3 pantallas |
| Inputs etiquetados solo con placeholder y contrastes bajos | `<label for>` + `aria-label` y dos tokens de color con contraste AA |
| Filtros que recargan la página y juego de terceros sin `title` | Filtro con JS puro + `aria-live`, e iframe local con título y demo propia |

## Lighthouse (antes / después)

| Métrica | Original | Clon |
| --- | --- | --- |
| Accesibilidad | 81 | **100** |
| Buenas prácticas | 100 | **100** |
| SEO | 50 | **100** |

Reportes completos en `docs/lighthouse/`. El auditor del navegador no mide Performance.

## Verificación responsive

```bash
node scripts/check-responsive.mjs
```

Comprueba a 375 px y 1280 px: `scrollWidth === clientWidth`, sin errores de consola,
landmarks presentes, controles etiquetados y título del iframe al pulsar *Jugar*.
