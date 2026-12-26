/**
 * ui.js — Interfaz minimalista con glassmorphism sutil (Mobile-First).
 *
 * Componentes:
 *   - Pantalla de carga limpia con progreso real y botón "Entrar a la visita".
 *   - Menú desplegable compacto de habitaciones agrupado por planta (arriba izquierda).
 *   - Selector flotante minimalista de plantas: Ext | P-1 | P0 | P1 (abajo centro).
 *   - Botón discreto de pantalla completa (arriba derecha).
 *   - Tooltip limpio en escritorio al pasar sobre un punto del suelo + aviso táctil inicial breve.
 */

import { WAYPOINTS, FLOOR_DEFAULTS, FLOOR_LABELS } from './waypoints.js';

export function setupUI({ onEnter, onSelectFloor, onSelectRoom }) {
  const loaderEl = document.getElementById('loader');
  const progressBar = document.getElementById('loader-bar');
  const progressText = document.getElementById('loader-percent');
  const statusText = document.getElementById('loader-status');
  const enterBtn = document.getElementById('enter-btn');

  const hudEl = document.getElementById('hud');
  const fadeOverlay = document.getElementById('fade-overlay');
  const roomToggle = document.getElementById('room-toggle');
  const roomCurrentLabel = document.getElementById('room-current-label');
  const floorBadgeLabel = document.getElementById('room-floor-label');
  const roomMenu = document.getElementById('room-menu');
  const floorBtns = Array.from(document.querySelectorAll('.floor-btn'));
  const fullscreenBtn = document.getElementById('fullscreen-btn');
  const hoverTooltip = document.getElementById('hotspot-tooltip');
  const touchHint = document.getElementById('touch-hint');

  // Construir el menú desplegable compacto de estancias agrupado por planta
  const floorOrder = ['EXT', 'P0', 'P1', 'P-1'];
  const roomButtons = new Map();

  for (const floorKey of floorOrder) {
    const rooms = WAYPOINTS.filter((w) => w.menu && w.floor === floorKey);
    if (!rooms.length) continue;

    const groupEl = document.createElement('div');
    groupEl.className = 'room-group';

    const titleEl = document.createElement('div');
    titleEl.className = 'room-group-title';
    titleEl.textContent = FLOOR_LABELS[floorKey];
    groupEl.appendChild(titleEl);

    for (const wp of rooms) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'room-item';
      btn.textContent = wp.label;
      btn.dataset.id = wp.id;
      btn.addEventListener('click', () => {
        closeMenu();
        onSelectRoom(wp.id);
      });
      groupEl.appendChild(btn);
      roomButtons.set(wp.id, btn);
    }
    roomMenu.appendChild(groupEl);
  }

  let menuOpen = false;
  function closeMenu() {
    menuOpen = false;
    roomMenu.classList.remove('open');
    roomToggle.setAttribute('aria-expanded', 'false');
  }
  function toggleMenu() {
    menuOpen = !menuOpen;
    roomMenu.classList.toggle('open', menuOpen);
    roomToggle.setAttribute('aria-expanded', String(menuOpen));
  }

  roomToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleMenu();
  });

  document.addEventListener('pointerdown', (e) => {
    if (menuOpen && !roomMenu.contains(e.target) && !roomToggle.contains(e.target)) {
      closeMenu();
    }
  });

  // Selector de plantas (Ext | P-1 | P0 | P1)
  for (const btn of floorBtns) {
    btn.addEventListener('click', () => {
      closeMenu();
      const f = btn.dataset.floor;
      onSelectFloor(f, FLOOR_DEFAULTS[f]);
    });
  }

  // Pantalla completa (opcional y muy discreto)
  if (fullscreenBtn) {
    const supported = Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
    if (!supported) {
      fullscreenBtn.style.display = 'none';
    } else {
      fullscreenBtn.addEventListener('click', () => {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
          const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
          req?.call(document.documentElement)?.catch?.(() => {});
        } else {
          const ex = document.exitFullscreen || document.webkitExitFullscreen;
          ex?.call(document)?.catch?.(() => {});
        }
      });
    }
  }

  // Botón entrar a la visita
  enterBtn.addEventListener('click', () => {
    loaderEl.classList.add('hidden');
    hudEl.classList.add('visible');
    onEnter();

    // Mostrar una única vez la pista discreta de gestos táctiles y desvanecerla
    touchHint.classList.add('visible');
    const hideHint = () => {
      touchHint.classList.remove('visible');
      window.removeEventListener('pointerdown', hideHint);
    };
    window.addEventListener('pointerdown', hideHint, { once: true });
    window.setTimeout(hideHint, 5200);
  });

  return {
    setProgress(pct, label) {
      const clamped = Math.round(Math.max(0, Math.min(100, pct)));
      progressBar.style.width = `${clamped}%`;
      progressText.textContent = `${clamped}%`;
      if (label) statusText.textContent = label;
    },
    markReady() {
      this.setProgress(100, 'Modelo arquitectónico listo');
      enterBtn.disabled = false;
      enterBtn.classList.add('ready');
    },
    updateActiveWaypoint(wp) {
      roomCurrentLabel.textContent = wp.label;
      floorBadgeLabel.textContent = FLOOR_LABELS[wp.floor] || wp.floor;
      for (const [id, btn] of roomButtons.entries()) {
        btn.classList.toggle('active', id === wp.id);
      }
    },
    updateActiveFloor(floorId) {
      for (const btn of floorBtns) {
        btn.classList.toggle('active', btn.dataset.floor === floorId);
      }
      floorBadgeLabel.textContent = FLOOR_LABELS[floorId] || floorId;
    },
    setFade(active) {
      fadeOverlay.classList.toggle('active', active);
    },
    setHoverTooltip(wp, x, y) {
      if (!wp) {
        hoverTooltip.classList.remove('visible');
        return;
      }
      hoverTooltip.textContent = wp.label;
      hoverTooltip.style.left = `${x}px`;
      hoverTooltip.style.top = `${y - 18}px`;
      hoverTooltip.classList.add('visible');
    },
  };
}
