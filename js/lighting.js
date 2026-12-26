/**
 * lighting.js — Iluminación arquitectónica realista, cielo HDR procedural (PMREM) y luces por planta.
 *
 * Estrategia Mobile-First:
 *   - Genera un mapa de entorno HDR realista mediante PMREMGenerator para reflejos en cristales,
 *     espejos, electrodomésticos inox y grifería sin descargas externas.
 *   - Un solo DirectionalLight solar con sombras suaves (PCFSoftShadowMap) ajustadas al edificio.
 *   - Luces interiores cálidas agrupadas por planta: se atenúan/activan dinámicamente según
 *     la planta donde está el usuario para mantener 60 fps fluidos en smartphones.
 */

import * as THREE from './vendor/three.module.min.js';
import { HOUSE } from './config.js';

/**
 * Crea la cúpula celeste realista con degradado de cielo español de tarde, nubes suaves
 * y disco solar para generar el mapa de entorno PMREM y el fondo visible.
 */
function createSkyDome() {
  const geo = new THREE.SphereGeometry(130, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: new THREE.Vector3(-0.55, 0.48, 0.68).normalize() },
      uZenith: { value: new THREE.Color('#4d83c2') },
      uHorizon: { value: new THREE.Color('#d8e6f2') },
      uWarmHorizon: { value: new THREE.Color('#f7e6cf') },
      uGround: { value: new THREE.Color('#9e998f') },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uSunDir;
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uWarmHorizon;
      uniform vec3 uGround;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col;
        if (h >= 0.0) {
          float t = pow(clamp(h, 0.0, 1.0), 0.52);
          float sunSide = max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(uSunDir.x, 0.0, uSunDir.z))), 0.0);
          vec3 hor = mix(uHorizon, uWarmHorizon, pow(sunSide, 2.0) * 0.55);
          col = mix(hor, uZenith, t);

          // Nubes arquitectónicas suaves en altura
          if (h > 0.04) {
            vec2 uv = dir.xz / (h + 0.18) * 1.45;
            float n = fbm(uv + vec2(1.4, -0.8));
            float cloud = smoothstep(0.50, 0.78, n) * smoothstep(0.04, 0.22, h) * 0.55;
            vec3 cloudCol = mix(vec3(0.95, 0.94, 0.92), vec3(1.0, 0.96, 0.89), pow(sunSide, 2.0));
            col = mix(col, cloudCol, cloud);
          }

          // Halo y disco solar
          float sunDot = max(dot(dir, uSunDir), 0.0);
          col += vec3(1.0, 0.90, 0.72) * pow(sunDot, 28.0) * 0.35;
          col += vec3(1.0, 0.96, 0.88) * smoothstep(0.9985, 0.9996, sunDot) * 2.2;
        } else {
          col = mix(uHorizon * 0.88, uGround, clamp(-h * 4.0, 0.0, 1.0));
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

/**
 * Construye el entorno PMREM + sol principal + luces interiores optimizadas por planta.
 */
export function setupLighting(scene, renderer) {
  // 1. Cielo visible + mapa de entorno PBR (PMREM)
  const skyDome = createSkyDome();
  scene.add(skyDome);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envSky = createSkyDome();
  envScene.add(envSky);
  // Panel suave interior en el entorno para reflejos naturales en interiores
  const envTex = pmrem.fromScene(envScene, 0.035).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.72;
  pmrem.dispose();

  // Niebla atmosférica muy lejana para fundir el horizonte de la urbanización
  scene.fog = new THREE.Fog('#dce4ec', 48, 125);

  // 2. Luz hemisférica (cielo azulado + rebote cálido piedra/tierra)
  const hemi = new THREE.HemisphereLight('#d6e6f7', '#b5a896', 0.85);
  hemi.position.set(0, 25, 0);
  scene.add(hemi);

  // 3. Sol principal de tarde cálida (coherente con urbanizacion_1/2/3.jpg)
  const sun = new THREE.DirectionalLight('#fff2dc', 2.45);
  sun.position.set(-18, 22, 24);
  sun.target.position.set(HOUSE.width * 0.5, 2.5, -5.0);
  sun.castShadow = true;

  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  const shadowRes = isMobile ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowRes, shadowRes);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 70;
  const d = 18;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);
  scene.add(sun.target);

  // Luz de relleno suave contrasol (luz difusa de patio trasero)
  const fillLight = new THREE.DirectionalLight('#cfe0f5', 0.48);
  fillLight.position.set(16, 14, -22);
  scene.add(fillLight);

  // 4. Luces interiores cálidas por planta (se gestionan dinámicamente para máximo rendimiento)
  const floorLights = {
    'P-1': [],
    P0: [],
    P1: [],
  };

  function addInteriorLight(floorKey, x, y, z, color, intensity, distance) {
    const l = new THREE.PointLight(color, intensity, distance, 1.8);
    l.position.set(x, y, z);
    l.userData.baseIntensity = intensity;
    scene.add(l);
    floorLights[floorKey].push(l);
    return l;
  }

  // Planta Baja (P0) — cálida 3000K-3200K
  addInteriorLight('P0', 4.3, HOUSE.yP0 + 2.48, -3.4, '#ffecd2', 3.4, 9.5);  // Salón-Comedor
  addInteriorLight('P0', 1.9, HOUSE.yP0 + 2.25, -9.5, '#fff0da', 3.8, 8.5);  // Cocina (isla + encimera)
  addInteriorLight('P0', 7.6, HOUSE.yP0 + 2.45, -2.5, '#ffecd0', 2.4, 7.0);  // Dormitorio 4
  addInteriorLight('P0', 7.6, HOUSE.yP0 + 2.15, -5.9, '#fff5e8', 2.2, 5.5);  // Baño 3
  addInteriorLight('P0', 1.5, HOUSE.yP0 + 2.15, -1.0, '#ffebd0', 1.8, 5.0);  // Vestíbulo / Escalera

  // Planta Primera (P1) — acogedora
  addInteriorLight('P1', 6.2, HOUSE.yP1 + 2.45, -3.9, '#ffe9ca', 3.2, 8.5);  // Dormitorio Principal
  addInteriorLight('P1', 2.3, HOUSE.yP1 + 2.15, -4.6, '#ffebd0', 2.2, 5.5);  // Vestidor + Baño 1
  addInteriorLight('P1', 1.4, HOUSE.yP1 + 2.45, -9.5, '#ffeed4', 2.8, 7.5);  // Dormitorio 2 (4 años)
  addInteriorLight('P1', 7.2, HOUSE.yP1 + 2.45, -6.9, '#ffeed8', 2.8, 7.5);  // Dormitorio 3 (1 año)
  addInteriorLight('P1', 4.0, HOUSE.yP1 + 2.15, -7.7, '#fff5e8', 2.0, 5.2);  // Baño 2 + Pasillo

  // Planta Sótano (P-1) — luz técnica neutra cálida 4000K
  addInteriorLight('P-1', 5.0, HOUSE.ySotano + 2.30, -4.4, '#f2f5fa', 4.2, 11.0); // Garaje
  addInteriorLight('P-1', 3.6, HOUSE.ySotano + 2.30, 0.2, '#f4f2ec', 3.4, 9.0);   // Aerotermia
  addInteriorLight('P-1', 8.2, HOUSE.ySotano + 2.30, 0.2, '#f4f2ec', 2.0, 6.0);   // Trastero
  addInteriorLight('P-1', 0.6, HOUSE.ySotano + 2.20, -2.5, '#ffebd0', 2.2, 6.5);  // Arranque escalera

  // Función para activar con prioridad la planta actual (manteniendo las adyacentes suaves)
  function setActiveFloorLighting(floorId) {
    for (const [key, list] of Object.entries(floorLights)) {
      let factor = 0.0;
      if (floorId === 'EXT') {
        factor = key === 'P0' ? 0.55 : key === 'P1' ? 0.35 : 0.0;
      } else if (key === floorId) {
        factor = 1.0;
      } else if (
        (floorId === 'P0' && (key === 'P1' || key === 'P-1')) ||
        (floorId === 'P1' && key === 'P0') ||
        (floorId === 'P-1' && key === 'P0')
      ) {
        factor = 0.28; // Continuidad natural al ver por las escaleras
      }
      for (const light of list) {
        light.intensity = light.userData.baseIntensity * factor;
        light.visible = factor > 0.01;
      }
    }
  }

  setActiveFloorLighting('EXT');

  return {
    sun,
    hemi,
    skyDome,
    setActiveFloorLighting,
  };
}
