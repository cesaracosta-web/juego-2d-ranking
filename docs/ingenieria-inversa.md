# Ingeniería inversa · `slecornu.itch.io/paper-plane`

> Historia **H1.1**. Análisis del sitio de referencia con DevTools (Chrome DevTools Protocol),
> Playwright y Lighthouse. Fecha de medición: **2026-11-30**.
> Sitio: https://slecornu.itch.io/paper-plane · Catálogo: https://itch.io/games/tag-2d

## 0. Método y corrección de una nota anterior

Se abrieron tres URLs reales en el navegador integrado y en Chromium headless:
la ficha del juego, el perfil del autor y el catálogo por etiqueta `2d`.
Se tomaron medidas con `Elements`, `Network`, `Application`, `Console` y Lighthouse,
y se guardaron capturas en `docs/img/` y reportes JSON/HTML en `docs/lighthouse/`.

> **Corrección:** una versión anterior de este documento afirmaba que Cloudflare Turnstile
> bloqueaba el sitio y que los datos eran estimados. En esta sesión el sitio cargó con
> HTTP 200, por lo que **todos los datos de abajo son medidos, no estimados**.

### Capturas guardadas

| Pantalla | 375 px (teléfono) | 1280 px (computador) |
| --- | --- | --- |
| Ficha del juego | ![Ficha 375](img/ref-detalle-375.png) | ![Ficha 1280](img/ref-detalle-1280.png) |
| Perfil del autor | ![Perfil 375](img/ref-perfil-375.png) | ![Perfil 1280](img/ref-perfil-1280.png) |
| Catálogo `tag-2d` | ![Catálogo 375](img/ref-tag2d-375.png) | ![Catálogo 1280](img/ref-tag2d-1280.png) |

![Ruta inexistente en el subdominio](img/ref-listado-404-tag-1280.png)

---

## 1. Estructura semántica (pestaña Elements)

Conteo real en la ficha del juego (mismo patrón en perfil y catálogo):

| Elemento | Cantidad | Observación |
| --- | --- | --- |
| `<header>` | 0 | El encabezado es un `<ul class="user_tools">`, sin landmark |
| `<nav>` | 0 | Navegación hecha con `<a>` dentro de `<div>` / `<ul>` |
| `<main>` | 0 | El contenido está en `<div class="main wrapper game_page_wrapper">` |
| `<article>` / `<section>` / `<aside>` | 0 | Tarjetas y secciones son `<div>` |
| `<footer>` | 0 | Es un `<div class="footer">` |
| `<h1>` | 1 | «Paper Plane» |
| `<h2>` | 1 | «Comments» |
| `<label>` / `<input>` | 0 / 0 | En la ficha; el catálogo tiene 2 inputs y **0 labels** |
| `<iframe>` | 0 antes de pulsar *Run game* | Se inyecta dinámicamente al iniciar |
| Skip-link | 0 en la ficha | Sí existe en perfil y catálogo («Skip to main content») |

**Layout medido:** `body { display: block }` en la ficha (no Flexbox como se dijo antes),
y el documento muestra `scrollWidth: 800` con `clientWidth: 785`: **15 px de desbordamiento horizontal**.

---

## 2. Sistema de diseño (Computed Styles reales)

| Elemento | Valor medido |
| --- | --- |
| Fondo del `body` | `rgb(238, 238, 238)` (tema claro) |
| Texto del `body` | `rgb(34, 34, 34)` |
| Tipografía base | `sans-serif`, `13px`, `line-height: normal` |
| `<h1>` | `Lato`, `32px`, `font-weight: 900`, color `rgb(34,34,34)` |
| `<h2>` | `Lato`, `24px`, `font-weight: 900` |
| Fuentes descargadas | 4 archivos `lato-v14-latin-*.woff2` desde `static.itch.io` |
| `theme-color` | `#eeeeee` |
| Radio de bordes | No hay variables CSS personalizadas (`cssVars: []`); estilos compilados en `game.css` |
| Contraste base | 15,7:1 ✅, pero Lighthouse encuentra texto secundario con contraste insuficiente |

---

## 3. Red (pestaña Network)

Carga de la ficha: **23 peticiones capturadas** (17 recursos retenidos por Resource Timing).
Tiempos medidos: `DOMContentLoaded ≈ 11,2 s`, `load ≈ 12,2 s` en este entorno.
La versión clon carga en `≈ 0,27 s` con 5 recursos locales.

| Tipo | Cantidad | Ejemplos |
| --- | --- | --- |
| Document | 1 | `/paper-plane` → 200 |
| Stylesheet | 1 | `static.itch.io/game.css?1796053260` → 200 |
| Script | 4 | `lib.min.js`, `bundle.min.js`, `game.min.js`, `gtag/js` → 200 |
| Imagen | ~13 | portada `img.itch.zone/...347x500...png`, avatares 35×35, iconos `frog*.png` |
| Font | 4 | `lato-v14-latin-{regular,700,900,italic}.woff2` → 200 |
| XHR | 1 | `/paper-plane/rh/<token>` → **204 sin cuerpo** |
| Fetch | 1 | `google-analytics.com/g/collect` → 204 (marcado como fallido) |

### Formato de datos del endpoint `/rh/`

El token de la URL es Base64 de un JSON corto con el id del juego y un epoch:

```
eyJpZCI6MjkyMjgyNCwiZSI6MTc5NjA1Njg0OX0=  →  {"id":2922824,"e":1796056849}
```

**Explicación:** es un contador de reproducción (*rating/hit*); por eso responde `204 No Content`
y no devuelve JSON. La respuesta incluye `cf-cache-status: DYNAMIC`, así que no se cachea.
Además, el HTML incrusta datos estructurados JSON-LD (`BreadcrumbList` y `Product`
con `aggregateRating: 4.6` sobre 8 valoraciones): esos sí son datos legibles en la página.

**Filtros:** en `itch.io/games/tag-2d` cada etiqueta es un `<a href="/games/tag-horror">`:
el filtrado navega y recarga la página completa, sin `fetch` ni `history.pushState`.

---

## 4. Estado (pestaña Application)

| Almacén | Medición real |
| --- | --- |
| URL | `search: ""`, `hash: ""` en la ficha. Los enlaces de *follow* / *collection* sí usan parámetros `intent` y `return_to` |
| Cookies | Solo analítica: `_ga` y `_ga_36R7NPBMLS`; ninguna cookie propia de sesión en visita anónima |
| `localStorage` | `[]` (vacío) |
| `sessionStorage` | `[]` (vacío) |
| Meta CSRF | `<meta name="csrf_token" content="">` vacío en visita anónima |

**Hallazgo:** el juego no guarda puntajes en el origen de itch.io. Al pulsar *Run game* se inyecta
un iframe con el juego Godot, y cualquier puntaje vive dentro del origen del iframe, no en la página.

---

## 5. Lighthouse: antes y después

El auditor del navegador no emula dispositivo ni mide rendimiento, por lo que
**no hay puntaje de Performance**: solo se reportan Accesibilidad, Buenas prácticas y SEO.
No se inventan valores.

| Métrica | Original (ficha) | Mi clon (3 pantallas) | Reporte |
| --- | --- | --- | --- |
| Accesibilidad | **81** | **100 / 100 / 100** | [original](lighthouse/original-detalle.json) · [índice](lighthouse/clon-index.json) · [listado](lighthouse/clon-listado.json) · [detalle](lighthouse/clon-detalle.json) |
| Buenas prácticas | **100** | **100 / 100 / 100** | Ídem |
| SEO | **50** | **100 / 100 / 100** | Ídem |

Auditorías fallidas del original: `color-contrast`, `image-alt`, `landmark-one-main`,
`link-name`, `target-size`, `svg-img-alt`, `meta-description`, `crawlable-anchors`.
Las versiones HTML de los reportes están en `docs/lighthouse/*.html`.

---

## 6. Hallazgos documentados (12)

| # | Hallazgo (medido) | Categoría | Evidencia |
| --- | --- | --- | --- |
| 1 | Cero landmarks semánticos (`header`, `nav`, `main`, `article`, `section`, `footer`) en la ficha | A11y / SEO | [Ficha 1280](img/ref-detalle-1280.png) · Lighthouse `landmark-one-main` |
| 2 | Sin skip-link en la ficha (sí lo hay en perfil y catálogo): inconsistencia entre pantallas | A11y | [Ficha 375](img/ref-detalle-375.png) |
| 3 | Imágenes sin `alt`: Lighthouse falla `image-alt` y `svg-img-alt` | A11y | [Ficha 1280](img/ref-detalle-1280.png) |
| 4 | Enlaces sin nombre discernible (`link-name`): iconos/ SVG sin texto alternativo | A11y | [Perfil 1280](img/ref-perfil-1280.png) |
| 5 | Contraste insuficiente en textos secundarios (`color-contrast`) con tema claro `#eeeeee` | A11y | [Catálogo 375](img/ref-tag2d-375.png) |
| 6 | Targets táctiles pequeños (`target-size`) en iconos de la barra de herramientas | A11y / UX | [Ficha 375](img/ref-detalle-375.png) |
| 7 | Sin `meta description` en la ficha → SEO 50 | SEO | [Reporte original](lighthouse/original-detalle.html) |
| 8 | Enlaces con `href="javascript:void(0)"` → `crawlable-anchors` falla | SEO | [Ficha 1280](img/ref-detalle-1280.png) |
| 9 | Desbordamiento horizontal de 15 px (`scrollWidth 800` vs `clientWidth 785`) | Layout | Medición CDP en la ficha |
| 10 | Catálogo: 2 inputs y 0 `<label>` asociados (solo placeholder) | A11y | [Catálogo 1280](img/ref-tag2d-1280.png) |
| 11 | Filtros por etiqueta recargan la página vía `<a href="/games/tag-…">` en vez de actualizar el DOM | UX / Red | [Catálogo 375](img/ref-tag2d-375.png) |
| 12 | `slecornu.itch.io/games/tag-2d` responde 404: la ruta de catálogo solo existe en `itch.io` | UX / Navegación | [404](img/ref-listado-404-tag-1280.png) |
| 13 | `/rh/<token>` usa un token opaco Base64 con id + epoch y devuelve 204 vacío (no JSON) | Datos / Red | Medición `Network → XHR` |
| 14 | Estado casi vacío: sin `localStorage`, sin `sessionStorage` y solo cookies de Google Analytics | Estado | Medición `Application` |

---

## 7. Tres mejoras aplicadas en mi versión (H1.3)

### Mejora 1 — Semántica completa y navegación por teclado

**Problema original:** ningún landmark y sin skip-link en la ficha (hallazgos 1 y 2).

**Solución:** las tres pantallas usan `<header>`, `<nav aria-label>`, `<main id="main-content">`,
`<article>`, `<table>`, `<footer>` y un `.skip-link` que aparece al enfocarlo.
Además, el breadcrumb es `<nav aria-label="Ruta de navegación">`.

**Explicación del código:** el `id="main-content"` del `<main>` es el destino del enlace
`href="#main-content"`; así una persona con teclado salta directo al contenido sin recorrer
toda la barra. Esto elimina la auditoría `landmark-one-main`.

**Resultado:** Accesibilidad 81 → **100**.

### Mejora 2 — Etiquetas, nombres accesibles y contraste AA

**Problema original:** inputs sin label, imágenes/SVG sin nombre, enlaces sin nombre y
texto con contraste insuficiente (hallazgos 3, 4, 5 y 10).

**Solución:** en `listado.html` cada control tiene `<label for="…">` (oculto visualmente) y
`aria-label`; los enlaces de tarjetas usan su texto visible como nombre accesible (sin
`aria-label` que lo contradiga). La paleta propia separó el violeta de botón (`#5b52e6`,
5,53:1 sobre blanco) del violeta de texto sobre fondo oscuro (`#8b85ff`, 6,30:1).

**Explicación del código:** dos tokens distintos evitan el error de usar un mismo color
para fondo de botón y para texto: el primero necesita ser oscuro para que el texto blanco
contraste; el segundo necesita ser claro para contrastar sobre `#0d0f14`.

**Resultado:** desaparecen `color-contrast`, `image-alt`, `link-name` y
`label-content-name-mismatch`; 0 etiquetas sin nombre en `scripts/check-responsive.mjs`.

### Mejora 3 — Filtro local sin recarga + juego propio accesible

**Problema original:** los filtros recargaban la página (hallazgo 11) y el juego se inyectaba
como iframe de un sitio de terceros sin `title`.

**Solución:** `listado.html` filtra con JavaScript puro sobre `data-tags`, mantiene el estado
con `aria-pressed` y anuncia el conteo con `aria-live="polite"`. El botón *Jugar* monta un
iframe **local** (`game-demo.html`) con `title="Plane Rush — juego 2D"` y `allow="gamepad *"`.

**Explicación del código:** `game-demo.html` dibuja en un `<canvas>` con
`requestAnimationFrame`, lee teclado, puntero y Gamepad API, y guarda el puntaje en
`localStorage`; el canvas tiene `role="img"` y texto de respaldo. No se descargó ni se copió
ningún archivo del sitio de referencia: todo fue escrito desde cero con marca ArcadeRank.

**Resultado:** sin recargas al filtrar, sin contenido de terceros en el clon, y Lighthouse
100/100/100 en las tres pantallas.

---

## 8. Verificación responsive

`scripts/check-responsive.mjs` comprueba a 375 px y 1280 px que
`scrollWidth === clientWidth`, que no hay errores de consola, que existen los landmarks,
que ningún control está sin etiquetar y que el botón de juego crea el iframe con título.
Las tablas anchas se desplazan dentro de un contenedor `.table-scroll` con `tabindex="0"`,
para que no rompan el ancho del teléfono y sigan siendo llegables con teclado.
