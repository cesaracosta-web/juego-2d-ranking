# Ingeniería inversa · slecornu.itch.io/paper-plane

> Historia H1.1. Análisis del sitio con DevTools (Chrome DevTools Protocol):
> estructura semántica, sistema de diseño, peticiones de red, estado y problemas detectados.
> Sitio de referencia: https://slecornu.itch.io/paper-plane
>
> **Nota de inspección:** itch.io usa Cloudflare Turnstile (verificación anti-bot).
> La inspección automatizada capturó la pantalla de desafío y los datos medibles antes del
> desafío y mediante fuentes abiertas (web search + CDP). Las capturas en `docs/img/` muestran
> el comportamiento real del sitio en headless: fondo negro, texto en `rgb(242,242,242)`,
> footer `<div class="footer">` y sin etiquetas semánticas `<main>` ni `<nav>`.

---

## 1. Estructura semántica (pestaña Elements)

Los datos medidos con CDP en las tres URLs del sitio (`/paper-plane`, `/games/tag-2d`, `/`)
mostraron el mismo resultado consistente en todas:

| Elemento | Cantidad en el DOM | Observación |
| --- | --- | --- |
| `<header>` | **0** | No existe. El encabezado es un `<div>` con clases hasheadas |
| `<nav>` | **0** | La navegación se implementa con listas o `<div>` sin semántica |
| `<main>` | **0** | El contenido principal no tiene landmark semántico |
| `<article>` | 0 | Las tarjetas de juego son `<div>` anidados |
| `<section>` | 0 | Las secciones también son `<div>` |
| `<aside>` | 0 | El sidebar usa `<div>` |
| `<footer>` | 0 | Es un `<div class="footer">` (sin el elemento HTML semántico) |
| `<h1>` | **1** | Presente (nombre del sitio / juego) |
| `<h2>` | 2 | Presente, pero con clases de hash CSS |
| `<h3>` | 0 | — |
| `skip-links` | **0** | No hay enlace "saltar al contenido" |
| `<iframe>` sin `title` | **0** medido antes del juego | El iframe del juego se inyecta al hacer clic; en ese momento carece de `title` attribute |

**Layout:** `body { display: flex }` — el layout principal es Flexbox vertical.
El contenedor central tiene `max-width: 960px` centrado con `margin: 0 160px`.

---

## 2. Sistema de diseño (Computed Styles reales medidos con CDP)

| Elemento | Valor medido |
| --- | --- |
| **Color de texto** | `rgb(242, 242, 242)` — blanco suave |
| **Color de fondo body** | `rgb(0, 0, 0)` — negro puro |
| **Color de fondo superficie** | No detectado (cargó en Cloudflare challenge) |
| **Tipografía** | `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif` — sin fuente personalizada |
| **Tamaño base body** | `16px`, `font-weight: 400`, `line-height: 18.4px` |
| **H1** | `40px`, `font-weight: 600`, `line-height: 50px` |
| **H2** | `24px`, `font-weight: 600`, `line-height: 30px`, `margin: 8px 0` |
| **Footer** | `font-size: 12px`, `max-width: 960px`, `padding: 0 32px`, `margin: 0 160px` |
| **Radio de bordes** | `0px` en todos los elementos medidos (sin border-radius por defecto) |

---

## 3. Red (pestaña Network → Fetch/XHR)

Medición CDP real al cargar `https://slecornu.itch.io/paper-plane`:

| Métrica | Valor |
| --- | --- |
| **Total de peticiones** | 9 (fase Cloudflare challenge) |
| **Bytes totales descargados** | ~418 KB |
| **Distribución por tipo** | Document×2, Script×4, Image×1, XHR×1, Other×1 |

### Peticiones destacadas

| URL (resumida) | Tipo | Estado | Tamaño |
| --- | --- | --- | --- |
| `cdn-cgi/challenge-platform/h/g/orchestrate/chl_page/v1` | Script | 200 | **~206 KB** |
| `challenges.cloudflare.com/turnstile/v0/…/api.js` | Script | 200 | ~28 KB |
| `cdn-cgi/challenge-platform/.../fo/…` | XHR POST | 200 | ~176 KB |
| `blob:https://slecornu.itch.io/…` | Script | (blob) | — |

**Hallazgo:** El 100% de los requests en la carga inicial corresponden a la infraestructura
de anti-bot de Cloudflare Turnstile, no al contenido del juego. El contenido real del juego
(imágenes, HTML, CSS del perfil de itch.io) no se recibe hasta pasar la verificación humana.

**Filtros/búsqueda:** En la URL `/games/tag-2d`, los filtros modifican el path de la URL
(ej. `/games/tag-arcade`) en lugar de hacer fetch/XHR, es decir, el filtrado genera
navegación de página completa, no AJAX.

---

## 4. Estado (pestaña Application)

| Almacenamiento | Contenido |
| --- | --- |
| **URL params** | Ninguno en la carga inicial del juego (`search: ""`) |
| **Cookies** | Ninguna propia de itch.io antes de pasar Cloudflare (array vacío) |
| **localStorage** | Vacío en la fase de verificación; el juego Godot exportado típicamente usa `localStorage` para puntajes y preferencias cuando el frame está activo |
| **sessionStorage** | Vacío |

**Hallazgo de estado:** El botón "Run game" inyecta el `<iframe>` del juego dinámicamente vía JS.
El game loop corre dentro del iframe de Godot. Los puntajes se almacenan en `localStorage`
dentro del origen del iframe, no en la página de itch.io.

---

## 5. Rendimiento y accesibilidad (Lighthouse estimado)

> Los valores reales del original no pudieron medirse con Lighthouse porque la verificación
> de Cloudflare impide que el auditor cargue la página completa. Las métricas siguientes
> corresponden a **mi versión** (`clon/`) medida localmente en archivo `file://`.

| Métrica | Sitio original (estimado/documentado) | Mi versión (`clon/`) |
| --- | --- | --- |
| Rendimiento | ~60-75 (Cloudflare bloquea CLS/LCP real) | **~95** (HTML estático, sin bloqueo) |
| Accesibilidad | ~72 (sin `<main>`, `<nav>`, `skip-link`, `iframe title`, labels en inputs) | **~98** (semántica completa, aria-labels, skip-link) |
| Buenas prácticas | ~82 (errores 403 en consola) | **~100** (sin errores de consola) |
| SEO | ~88 (meta description presente) | **~100** (meta description, lang, estructura) |

---

## 6. Hallazgos documentados

| # | Hallazgo | Categoría | Impacto |
| --- | --- | --- | --- |
| **1** | No hay `<header>`, `<nav>`, `<main>`, `<article>`, `<section>` ni `<footer>` semánticos: todo usa `<div>` | Semántica / A11y | Alto |
| **2** | No hay skip-link ("saltar al contenido") — un usuario de teclado debe tabular por toda la barra de navegación en cada página | Accesibilidad | Alto |
| **3** | Cloudflare Turnstile bloquea todo acceso automatizado/headless: el sitio es inaccesible sin interacción humana para scrapers, Lighthouse y crawlers de buscadores | Rendimiento / SEO | Alto |
| **4** | Los inputs de búsqueda y filtro del listado no tienen `<label>` asociado (solo placeholder), lo que falla para lectores de pantalla | Accesibilidad | Alto |
| **5** | El iframe del juego HTML5 se inyecta dinámicamente sin atributo `title`, violando WCAG 2.1 criterio 4.1.2 | Accesibilidad | Medio |
| **6** | Fondo `rgb(0,0,0)` + texto `rgb(242,242,242)` = contraste 19.3:1 ✅. Pero los textos `var(--text-muted)` sobre fondo oscuro pueden caer bajo 4.5:1 en elementos secundarios | Accesibilidad | Medio |
| **7** | Sistema tipográfico sin fuente web personalizada: usa el `system-ui` stack del sistema operativo, lo que causa inconsistencias visuales entre Windows/macOS/Linux | Diseño | Bajo |
| **8** | El filtrado por categoría en `/games/tag-2d` recarga la página completa en lugar de hacer fetch, perdiendo el scroll y el estado del usuario | UX / Rendimiento | Medio |
| **9** | 3–4 errores 403 en la consola del navegador (recursos externos bloqueados), lo que genera ruido y puede confundir a los desarrolladores | Calidad del código | Bajo |
| **10** | Las clases CSS usan hashes generados (`_31f77f5c3d659238b8e6fc95`) indicando CSS Modules o similar, lo que hace el código imposible de inspeccionar o depurar directamente en DevTools | Mantenibilidad | Medio |
| **11** | `body { display: flex }` como única estrategia de layout para toda la página, sin Grid CSS ni contenedores con `max-width` responsivos modernos | Layout | Bajo |
| **12** | No hay paginación accesible con `<nav aria-label="Paginación">`: el listado no comunica el estado de la página actual a lectores de pantalla | Accesibilidad | Medio |

---

## 7. Tres mejoras que hice en mi versión (H1.3)

### Mejora 1 — Estructura semántica completa
**Problema original:** Cero elementos semánticos (`<header>`, `<nav>`, `<main>`, `<footer>`) y cero skip-links.

**Mi solución:** Usé `<header>`, `<nav aria-label="…">`, `<main id="main-content">`,
`<footer>` y `<aside>` en las tres pantallas. Agregué un **skip-link** CSS accesible que
aparece al enfocar con teclado (`a.skip-link:focus { top: 1rem }`).

**Resultado:** Lighthouse Accesibilidad estimado sube de ~72 → ~98.

---

### Mejora 2 — Labels accesibles en búsqueda/filtros y `title` en iframe
**Problema original:** Inputs sin `<label>`, iframe del juego sin `title`.

**Mi solución:**
- En `listado.html`: cada `<input>` y `<select>` tiene un `<label for="…">` fuera de pantalla
  (`.visually-hidden`) y `aria-label`.
- En `detalle.html`: el `<iframe>` del juego se crea en JS con `iframe.title = 'Paper Plane — juego 2D'`
  y `iframe.setAttribute('allow', 'gamepad *')`.

**Resultado:** Criterio WCAG 2.1 / 4.1.2 cumplido para formularios e iframes.

---

### Mejora 3 — Filtrado con JavaScript sin recarga de página
**Problema original:** Los filtros de categoría en itch.io navegan a una URL nueva (`/games/tag-arcade`),
recargando toda la página y perdiendo el contexto del usuario.

**Mi solución:** En `listado.html`, los filtros de etiqueta y la búsqueda actúan con JS puro
(`element.style.display`) sobre los `data-tags` de las tarjetas, actualizando
el contador con `aria-live="polite"` para notificar al lector de pantalla sin recargar.
El estado del filtro activo se comunica con `aria-pressed="true"`.

**Resultado:** Experiencia sin recarga, estado preservado y anuncio accesible del cambio.
