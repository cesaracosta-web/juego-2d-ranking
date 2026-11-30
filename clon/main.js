// ArcadeRank · main.js
// Interacciones de la recreación (JavaScript puro, sin frameworks)

// ── 1. Botón de Play en la página detalle ─────────────────────
const btnPlay       = document.getElementById('btn-play');
const btnPlaySidebar= document.getElementById('btn-play-sidebar');
const overlay       = document.getElementById('play-overlay');
const placeholder   = document.getElementById('canvas-placeholder');
const embedArea     = document.getElementById('game-embed');

function launchGame() {
  if (!overlay || !embedArea) return;

  // Ocultar overlay y placeholder
  overlay.style.display = 'none';
  if (placeholder) placeholder.style.display = 'none';

  // Montar un iframe accesible (mejora: title y allow="gamepad *" explícitos)
  const iframe = document.createElement('iframe');
  iframe.src    = './game-demo.html';                     // demo propia, sin marca ajena
  iframe.title  = 'Plane Rush — juego 2D';                // ← mejora A11y
  iframe.setAttribute('allow', 'gamepad *');              // ← Gamepad API
  iframe.style.cssText = 'width:100%;height:100%;border:none;';
  embedArea.appendChild(iframe);

  // Guardar en localStorage que el jugador lanzó el juego
  try {
    localStorage.setItem('arcaderank_last_played', JSON.stringify({
      slug: 'plane-rush',
      launchedAt: new Date().toISOString(),
    }));
  } catch {
    // Privado/incógnito: ignorar
  }
}

btnPlay?.addEventListener('click', launchGame);
btnPlaySidebar?.addEventListener('click', (e) => {
  e.preventDefault();
  launchGame();
  embedArea?.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// ── 2. Filtros de etiqueta en listado.html ────────────────────
const filterBtns = document.querySelectorAll('.filter-tag[data-tag]');
const cards       = document.querySelectorAll('.game-card[data-tags]');
const countEl     = document.getElementById('results-count');

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    // Marcar el activo
    filterBtns.forEach((b) => {
      b.classList.remove('active');
      b.removeAttribute('aria-pressed');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');

    const tag = btn.dataset.tag;

    let visible = 0;
    cards.forEach((card) => {
      const tags = card.dataset.tags ?? '';
      const show = tag === 'all' || tags.includes(tag);
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    // Actualizar contador accesible
    if (countEl) {
      countEl.innerHTML = `Mostrando <strong>${visible}</strong> ${visible === 1 ? 'juego' : 'juegos'}`;
    }
  });
});

// ── 3. Búsqueda en tiempo real (listado.html) ─────────────────
const searchInput = document.getElementById('search-input');

searchInput?.addEventListener('input', () => {
  const query = searchInput.value.trim().toLowerCase();
  let visible = 0;

  cards.forEach((card) => {
    const title  = card.querySelector('.card-title')?.textContent?.toLowerCase() ?? '';
    const author = card.querySelector('.card-author')?.textContent?.toLowerCase() ?? '';
    const tags   = card.dataset.tags?.toLowerCase() ?? '';
    const show   = !query || title.includes(query) || author.includes(query) || tags.includes(query);
    card.style.display = show ? '' : 'none';
    if (show) visible++;
  });

  if (countEl) {
    countEl.innerHTML = `Mostrando <strong>${visible}</strong> ${visible === 1 ? 'juego' : 'juegos'}`;
  }
});

// ── 4. Ordenar tarjetas (listado.html) ───────────────────────
const sortSelect = document.getElementById('sort-select');

sortSelect?.addEventListener('change', () => {
  const mode  = sortSelect.value;
  const grid  = document.getElementById('games-list');
  if (!grid) return;

  const items = [...grid.querySelectorAll('.game-card')];

  items.sort((a, b) => {
    const scoreA = parseInt(a.querySelector('.card-score')?.textContent?.replace(/\D/g, '') ?? '0', 10);
    const scoreB = parseInt(b.querySelector('.card-score')?.textContent?.replace(/\D/g, '') ?? '0', 10);
    const titleA = a.querySelector('.card-title')?.textContent?.toLowerCase() ?? '';
    const titleB = b.querySelector('.card-title')?.textContent?.toLowerCase() ?? '';
    const playsA = parseInt(a.querySelector('.card-plays')?.textContent?.replace(/\D/g, '') ?? '0', 10);
    const playsB = parseInt(b.querySelector('.card-plays')?.textContent?.replace(/\D/g, '') ?? '0', 10);

    if (mode === 'score')   return scoreB - scoreA;
    if (mode === 'popular') return playsB - playsA;
    if (mode === 'az')      return titleA.localeCompare(titleB);
    return 0; // 'recent': orden original (ya viene del servidor)
  });

  items.forEach((el) => grid.appendChild(el));
});

// ── 5. Paginación (UI demo, sin fetch real) ───────────────────
document.querySelectorAll('.page-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.page-btn').forEach((b) => {
      b.classList.remove('active');
      b.removeAttribute('aria-current');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-current', 'true');
  });
});

// ── 6. Modos de juego en detalle.html (toggle aria-pressed) ──
document.querySelectorAll('[aria-pressed]').forEach((btn) => {
  if (btn.id === 'btn-play') return;
  btn.addEventListener('click', () => {
    document.querySelectorAll('[aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    btn.setAttribute('aria-pressed', 'true');
  });
});

// ── 7. Animación contador hero (index.html) ───────────────────
function animateCount(el, target, duration = 1200) {
  if (!el) return;
  const start    = performance.now();
  const startVal = 0;
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const value    = Math.round(startVal + (target - startVal) * progress);
    el.textContent = value.toLocaleString('es');
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// Intersección para disparar animación cuando el hero es visible
const statEls = {
  games:   { el: document.getElementById('stat-games'),   target: 12   },
  players: { el: document.getElementById('stat-players'), target: 1847 },
  scores:  { el: document.getElementById('stat-scores'),  target: 9341 },
};

const heroStats = document.querySelector('.hero-stats');
if (heroStats && 'IntersectionObserver' in window) {
  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      Object.values(statEls).forEach(({ el, target }) => animateCount(el, target));
      obs.disconnect();
    }
  }, { threshold: 0.4 });
  obs.observe(heroStats);
}
