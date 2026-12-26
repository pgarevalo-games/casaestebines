/**
 * app.js — Orquestador principal de la Visita Virtual 3D (Vivienda Nº 6).
 *
 * Configura el renderizador PBR (ACESFilmicToneMapping, PCFSoftShadowMap, DPR <= 2),
 * coordina la carga progresiva real de texturas, iluminación PMREM, arquitectura de 3 plantas,
 * exterior/urbanización, interiorismo completo, navegación táctil y controles minimalistas.
 */

import * as THREE from './js/vendor/three.module.min.js';
import { CAMERA } from './js/config.js';
import { generateAllTextures } from './js/textures.js';
import { createMaterials } from './js/materials.js';
import { setupLighting } from './js/lighting.js';
import { buildArchitecture } from './js/architecture.js';
import { buildExterior } from './js/exterior.js';
import { buildKitchen } from './js/kitchen.js';
import { buildFurnitureP0 } from './js/furniture-p0.js';
import { buildFurnitureP1 } from './js/furniture-p1.js';
import { buildFurnitureSotano } from './js/furniture-sotano.js';
import { TourNavigator } from './js/navigation.js';
import { setupUI } from './js/ui.js';

const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

function computeArchitecturalFOV(width, height) {
  const aspect = width / Math.max(1, height);
  // 62° en panorámico; aumenta suavemente hasta ~70° en vertical móvil sin deformación ojo de pez
  if (aspect >= 1.15) return CAMERA.fovLandscape;
  const t = Math.max(0, Math.min(1, (1.15 - aspect) / 0.65));
  return CAMERA.fovLandscape + t * (CAMERA.fovPortrait - CAMERA.fovLandscape);
}

async function init() {
  const container = document.getElementById('viewport');

  // 1. Renderizador PBR optimizado para móvil (iOS Safari & Android Chrome)
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, CAMERA.maxPixelRatio));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // 2. Escena y cámara con escala humana y FOV arquitectónico adaptativo
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    computeArchitecturalFOV(window.innerWidth, window.innerHeight),
    window.innerWidth / window.innerHeight,
    CAMERA.near,
    CAMERA.far
  );

  // 3. Interfaz minimalista
  let navigatorRef = null;
  let lightingRef = null;

  const ui = setupUI({
    onEnter: () => {
      // Al entrar, acercarse suavemente desde la calle hacia el acceso del jardín si sigue en inicio
      renderer.domElement.focus?.();
    },
    onSelectFloor: (_floorKey, defaultWpId) => {
      if (navigatorRef && defaultWpId) {
        navigatorRef.navigateTo(defaultWpId, { forceFade: true, lookDefault: true });
      }
    },
    onSelectRoom: (wpId) => {
      if (navigatorRef) {
        navigatorRef.navigateTo(wpId, { lookDefault: true });
      }
    },
  });

  // 4. Construcción progresiva con indicador de carga real
  ui.setProgress(8, 'Generando materiales y texturas PBR…');
  const textures = await generateAllTextures((ratio) => {
    ui.setProgress(8 + ratio * 38, 'Generando materiales y texturas PBR…');
  });

  ui.setProgress(50, 'Creando librería de acabados arquitectónicos…');
  await nextFrame();
  const materials = createMaterials(textures);

  ui.setProgress(58, 'Calculando cielo HDR y reflejos de entorno…');
  await nextFrame();
  lightingRef = setupLighting(scene, renderer);

  ui.setProgress(68, 'Construyendo estructura de 3 plantas y escaleras…');
  await nextFrame();
  buildArchitecture(scene, materials);

  ui.setProgress(78, 'Modelando urbanización, fachada y jardines…');
  await nextFrame();
  buildExterior(scene, materials);

  ui.setProgress(86, 'Instalando cocina a medida e isla central…');
  await nextFrame();
  buildKitchen(scene, materials);

  ui.setProgress(93, 'Amueblando estancias familiares…');
  await nextFrame();
  buildFurnitureP0(scene, materials);
  buildFurnitureP1(scene, materials);
  buildFurnitureSotano(scene, materials);

  ui.setProgress(98, 'Preparando recorrido virtual 3D…');
  await nextFrame();

  navigatorRef = new TourNavigator(camera, scene, renderer.domElement, {
    onRoomChange: (room) => {
      ui.updateActiveRoom(room);
    },
    onFloorChange: (floorId) => {
      ui.updateActiveFloor(floorId);
      lightingRef.setActiveFloorLighting(floorId);
    },
    onFadeOverlay: (active) => {
      ui.setFade(active);
    },
  });

  ui.bindJoystick((forward, strafe) => {
    navigatorRef.setJoystick(forward, strafe);
  });

  // Exponer manejador ligero de diagnóstico/verificación en window.__tour
  window.__tour = {
    goTo: (id) => navigatorRef.teleportInstant(id, true),
    setLook: (yaw, pitch) => {
      navigatorRef.yaw = navigatorRef.targetYaw = yaw;
      navigatorRef.pitch = navigatorRef.targetPitch = pitch;
    },
    stepForward: (seconds = 0.8) => {
      const steps = Math.max(1, Math.round(seconds * 60));
      navigatorRef.keys.add('ArrowUp');
      for (let i = 0; i < steps; i++) navigatorRef.update(1 / 60);
      navigatorRef.keys.delete('ArrowUp');
    },
    getState: () => ({
      room: navigatorRef.currentRoomLabel,
      floor: navigatorRef.currentFloor,
      pos: camera.position.toArray(),
    }),
  };

  // Pre-renderizar un frame antes de habilitar el botón "Entrar a la visita"
  renderer.render(scene, camera);
  ui.markReady();

  // 5. Ajuste responsive automático (orientación vertical/horizontal en móviles)
  const onResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / Math.max(1, h);
    camera.fov = computeArchitecturalFOV(w, h);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, CAMERA.maxPixelRatio));
    renderer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', () => setTimeout(onResize, 120));

  // 6. Bucle principal fluido a 60 fps
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    navigatorRef.update(dt);
    renderer.render(scene, camera);
  }
  animate();
}

init().catch((err) => {
  console.error('Error iniciando la visita virtual 3D:', err);
  const status = document.getElementById('loader-status');
  if (status) {
    status.textContent = 'No se pudo iniciar WebGL en este navegador.';
  }
});
