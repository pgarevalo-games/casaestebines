/**
 * collision.js — Superficies transitables, cálculo continuo de altura en escaleras/rampas,
 * colisiones suaves contra tabiques y detección automática de estancia actual.
 *
 * Permite caminar libremente con las flechas del teclado (y WASD) por las 3 plantas,
 * subir y bajar ambos tramos de escaleras superpuestos y entrar/salir al exterior
 * manteniendo siempre los ojos exactamente a 1,70 m sobre el suelo o peldaño.
 */

import { HOUSE } from './config.js';

const Y_S = HOUSE.ySotano; // -1.92
const Y_0 = HOUSE.yP0;     // +0.93
const Y_1 = HOUSE.yP1;     // +3.93

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function inRect(x, z, x0, x1, z0, z1) {
  return x >= x0 && x <= x1 && z >= z0 && z <= z1;
}

/**
 * Devuelve todas las alturas de suelo/escalera candidatas en un punto (x, z).
 * Como los dos tramos de escalera están superpuestos en el mismo hueco (x ∈ [0.125, 1.05]),
 * elegir la candidata más cercana a `curFloorY` (ΔY <= 0.62 m) desambigua automáticamente
 * entre Sótano, Planta Baja, Planta Primera y ambos tramos de escalera sin teletransportes.
 */
function sampleCandidateHeights(x, z) {
  const candidates = [];

  // 1. Calle, acera y umbral exterior (z >= 5.85)
  if (inRect(x, z, -12.0, 21.0, 6.12, 15.2)) {
    // Suave escalón de bordillo entre acera (0.00) y calzada (-0.14)
    const yRoad = z <= 8.05 ? 0.0 : z <= 8.35 ? -0.14 * ((z - 8.05) / 0.30) : -0.14;
    candidates.push({ y: yRoad, floor: 'EXT', stair: false });
  }
  // Umbral cancela peatonal (z = 5.85 .. 6.22, x = 0.24 .. 1.80)
  if (inRect(x, z, 0.24, 1.80, 5.85, 6.22)) {
    const t = clamp((6.22 - z) / (6.22 - 5.85), 0, 1);
    candidates.push({ y: t * HOUSE.yGate, floor: 'EXT', stair: false });
  }
  // Rampa peatonal 4% (z = 3.21 .. 5.90, x = 0.24 .. 1.80)
  if (inRect(x, z, 0.24, 1.80, 3.21, 5.90)) {
    const t = clamp((5.90 - z) / (5.90 - 3.21), 0, 1);
    candidates.push({ y: HOUSE.yGate + t * (HOUSE.yRampTop - HOUSE.yGate), floor: 'EXT', stair: false });
  }
  // 3 peldaños exteriores (z = 2.35 .. 3.23, x = 0.24 .. 1.80)
  if (inRect(x, z, 0.24, 1.80, 2.35, 3.23)) {
    const t = clamp((3.23 - z) / (3.23 - 2.35), 0, 1);
    candidates.push({ y: HOUSE.yRampTop + t * (Y_0 - HOUSE.yRampTop), floor: 'EXT', stair: true });
  }

  // 2. Planta Baja (y = +0.93) + Terraza Sobreelevada + Porche + Patio Trasero
  const inP0FrontTerrace = inRect(x, z, 0.24, 8.86, -0.26, 2.38);
  const inP0Core =
    inRect(x, z, 0.20, 8.90, -7.12, -0.18) &&
    !(x < 1.04 && z < -2.65 && z > -6.02); // Evita caer al hueco central de la escalera
  const inP0Kitchen = inRect(x, z, 0.20, 3.85, -11.96, -6.82);
  const inP0Patio =
    inRect(x, z, 3.80, 8.86, -20.85, -6.92) ||
    inRect(x, z, 1.40, 3.95, -20.85, -12.25) ||
    inRect(x, z, 0.26, 3.95, -14.78, -12.25);

  if (inP0FrontTerrace || inP0Core || inP0Kitchen || inP0Patio) {
    const isExt = z > 0.02 || z < -12.15 || (x > 3.85 && z < -7.02);
    candidates.push({ y: Y_0, floor: isExt ? 'EXT' : 'P0', stair: false });
  }

  // 3. Escalera Tramo 2: Planta Baja (+0.93) <-> Planta Primera (+3.93)
  // Entra desde PB al sur (z ∈ [-1.86..-2.65]), sube hacia Norte, sale a P1 Pasillo (z ∈ [-5.96..-6.86])
  if (inRect(x, z, 0.16, 1.18, -6.86, -1.86)) {
    let t2;
    if (z >= -2.40) {
      // Giro inferior entrando desde Este (+X -> -X)
      const xFrac = clamp((1.18 - x) / 0.72, 0, 1);
      t2 = xFrac * 0.11;
    } else if (z <= -6.30) {
      // Giro superior desembarcando hacia Este en P1
      const xFrac = clamp((x - 0.50) / 0.68, 0, 1);
      t2 = 0.89 + xFrac * 0.11;
    } else {
      t2 = 0.11 + ((-2.40 - z) / (-2.40 - -6.30)) * 0.78;
    }
    const y2 = Y_0 + clamp(t2, 0, 1) * (Y_1 - Y_0);
    candidates.push({ y: y2, floor: y2 > 2.45 ? 'P1' : 'P0', stair: true });
  }

  // 4. Escalera Tramo 1: Planta Sótano (-1.92) <-> Planta Baja (+0.93)
  // Arranca al sur desde Pasillo Sótano (z = -1.86), sube hacia Norte, desembarca al Este en PB (z = -6.38)
  if (inRect(x, z, 0.16, 1.18, -6.86, -1.78)) {
    let t1;
    if (z <= -6.28) {
      const xFrac = clamp((x - 0.48) / 0.70, 0, 1);
      t1 = 0.88 + xFrac * 0.12;
    } else {
      t1 = clamp((-1.82 - z) / (-1.82 - -6.28), 0, 1) * 0.88;
    }
    const y1 = Y_S + clamp(t1, 0, 1) * (Y_0 - Y_S);
    candidates.push({ y: y1, floor: y1 > -0.45 ? 'P0' : 'P-1', stair: true });
  }

  // 5. Planta Primera (y = +3.93) + Terraza P1
  const inP1Terrace =
    inRect(x, z, 0.24, 8.86, -1.58, 0.36) ||
    inRect(x, z, 3.56, 8.86, -2.56, -1.54);
  const inP1Main =
    inRect(x, z, 1.06, 8.90, -8.54, -1.80) &&
    !(x > 3.55 && z > -2.56);
  const inP1Dorm2 = inRect(x, z, 0.20, 2.74, -11.96, -6.84);
  if (inP1Terrace || inP1Main || inP1Dorm2) {
    candidates.push({ y: Y_1, floor: 'P1', stair: false });
  }

  // 6. Planta Sótano (y = -1.92)
  if (inRect(x, z, 0.18, 8.92, -6.86, 2.15)) {
    // Excluir hueco bajo escalera (x < 1.06, z < -1.86) ya gestionado por Tramo 1
    if (!(x < 1.06 && z < -1.95)) {
      candidates.push({ y: Y_S, floor: 'P-1', stair: false });
    }
  }

  return candidates;
}

/**
 * Colisionadores AABB [x0, x1, z0, z1] por planta (muros, cerramientos y obstáculos grandes,
 * dejando todas las puertas y pasos correderos despejados para caminar fluidamente).
 */
const COLLIDERS = {
  // Muros de jardín delantero y fachada calle (activos cuando y < 0.85)
  EXT_LOW: [
    [1.82, 9.20, 5.88, 6.12],  // Valla hormigón/vidrio calle (deja cancela 0.22..1.82 abierta)
    [-12.0, 0.22, 5.88, 6.12], // Valla vecinos oeste
    [9.10, 21.0, 5.88, 6.12],  // Valla vecinos este
    [1.80, 9.10, 2.34, 5.90],  // Jardín delantero (murete lateral + césped frente a rampa)
    [-0.10, 0.22, 2.34, 6.00], // Murete oeste junto a rampa
  ],

  // Planta Baja + Terrazas (+0.93 m)
  P0: [
    // Medianeras y límites exteriores
    [-0.10, 0.20, -14.85, 2.40],
    [8.88, 9.20, -21.00, 2.40],
    [1.82, 9.10, 2.34, 2.60],   // Peto terraza sobreelevada (deja bajada escalones 0.22..1.82)
    [0.00, 9.10, -21.10, -20.82], // Muro fondo patio trasero
    [0.00, 1.38, -21.00, -14.82], // Peto escalera salida 2 en patio

    // Fachada principal P0 (z = -0.24..0.02) — deja puerta PE-II (1.04..1.98) y V1-II (4.30..5.56)
    [0.12, 1.04, -0.26, 0.02],
    [1.98, 4.30, -0.26, 0.02],
    [5.56, 9.00, -0.26, 0.02],

    // Vestíbulo: armario oeste + tabique separador salón
    [0.12, 0.74, -1.64, -0.25],
    [2.40, 2.57, -2.77, -0.24],

    // Barandilla lateral escalera (deja entrada sur -2.76..-1.86 y salida norte sótano -6.86..-5.96)
    [1.02, 1.12, -5.94, -2.78],

    // Tabique Salón <-> Dorm 4 y Baño 3 (x = 6.12..6.28) — deja Dorm 4 (-4.78..-3.96) y Baño 3 (-5.84..-5.04)
    [6.12, 6.28, -3.96, -0.24],
    [6.12, 6.28, -5.04, -4.78],
    [6.12, 6.28, -6.92, -5.84],
    // Tabique Dorm 4 <-> Baño 3 + armario empotrado Dorm 4
    [6.20, 9.00, -4.98, -4.84],
    [7.36, 9.00, -4.86, -4.24],

    // Fachada trasera Salón + Baño 3 (z = -7.12..-6.86) — deja salida Porche V4-II (5.04..6.12)
    [3.68, 5.04, -7.12, -6.86],
    [6.12, 9.00, -7.12, -6.86],

    // Separación acristalada Salón <-> Cocina (z = -6.98..-6.84) — paso abierto central 1.03..2.78
    [0.12, 1.03, -6.98, -6.84],
    [2.78, 3.74, -6.98, -6.84],

    // Cocina: muros norte/este + muebles perimetrales + isla central
    [0.12, 3.94, -12.26, -11.98], // Muro norte cocina
    [3.68, 3.94, -12.26, -8.06],  // Muro este cocina (deja puerta V5-II -8.06..-7.18)
    [3.68, 3.94, -7.18, -6.88],
    [0.12, 0.72, -12.00, -7.04],  // Muebles y electrodomésticos pared izquierda
    [0.12, 3.68, -12.00, -11.38], // Encimera norte
    [1.64, 2.66, -10.34, -8.50],  // Isla central + taburetes (pasos libres 0.92 m izq y 1.02 m der)
  ],

  // Planta Primera (+3.93 m)
  P1: [
    // Medianeras y barandilla terraza delantera
    [-0.10, 0.22, -12.20, 0.65],
    [8.88, 9.20, -8.80, 0.65],
    [0.00, 9.10, 0.36, 0.66], // Barandilla terraza P1

    // Fachada delantera P1 (izquierda z = -1.82..-1.54, retranqueo x=3.55, derecha z = -2.62..-2.34)
    // Deja salida abierta V2-II izquierda a Terraza: x = 4.72..5.52
    [0.12, 3.66, -1.82, -1.54],
    [3.48, 3.68, -2.56, -1.54],
    [3.55, 4.72, -2.62, -2.34],
    [5.52, 9.00, -2.62, -2.34],

    // Caja de escalera P1 (tabique este z = -5.84..-1.80; desembarco norte abierto en -6.86..-5.84)
    [1.01, 1.14, -5.84, -1.80],

    // Baño 1 <-> Vestidor (z = -3.70..-3.58) y pared este Baño1/Vestidor (x = 3.49..3.62)
    // Deja puerta Baño 1 (-3.48..-2.68) y acceso Vestidor (-5.18..-4.22)
    [1.12, 3.55, -3.70, -3.58],
    [3.49, 3.62, -2.68, -1.80],
    [3.49, 3.62, -4.22, -3.48],
    [3.49, 3.62, -5.84, -5.18],

    // Tabique norte Vestidor + acceso Suite Principal (z = -5.86..-5.74) — puerta abierta 3.68..4.54
    [1.08, 3.68, -5.86, -5.74],
    [4.54, 4.76, -5.86, -5.74],

    // Separación Dormitorio 1 <-> Dormitorio 3 + armario pasillo
    [4.64, 9.00, -5.34, -5.20],
    [4.64, 5.84, -5.90, -5.30],

    // Tabique norte Pasillo (z = -6.97..-6.85) — deja Dorm 2 (1.78..2.62) y Baño 2 (3.05..3.85)
    [0.12, 1.78, -6.97, -6.85],
    [2.62, 3.05, -6.97, -6.85],
    [3.85, 5.30, -6.97, -6.85],

    // Tabique entrada Dormitorio 3 (puerta -6.82..-5.98)
    [4.66, 4.78, -5.98, -5.86],

    // Divisiones Dorm 2 / Baño 2 / Dorm 3 y muros traseros
    [2.69, 2.83, -12.20, -6.90],
    [5.22, 5.34, -8.62, -6.90],
    [5.32, 5.94, -8.56, -6.94], // Armario empotrado Dorm 3
    [8.36, 9.00, -5.20, -2.62], // Armario empotrado Dorm 1
    [2.70, 9.00, -8.80, -8.54], // Muro trasero Baño 2 + Dorm 3
    [0.12, 2.86, -12.22, -11.98], // Muro trasero Dorm 2
  ],

  // Planta Sótano (-1.92 m)
  'P-1': [
    [-0.10, 0.20, -7.00, 2.25],
    [8.90, 9.20, -7.00, 2.25],
    [0.00, 9.10, 2.15, 2.40],   // Muro delantero Aerotermia/Trastero
    [0.00, 9.10, -7.05, -6.84], // Puertas seccionales Garaje

    // Caja escalera y pasillo arranque (puerta abierta en x=1.07, z=-1.62..-0.62)
    [1.01, 1.14, -6.86, -1.62],
    [1.01, 1.14, -0.62, -0.10],
    [0.12, 1.14, -0.24, -0.08],

    // División Garaje <-> Aerotermia (puerta Vestíbulo Indep. 6.45..7.35)
    [1.06, 6.45, -1.94, -1.78],
    [7.35, 9.00, -1.94, -1.78],

    // Vestíbulo Independencia (puerta oeste -1.55..-0.68, puerta trastero este -1.45..-0.60)
    [6.16, 6.28, -1.86, -1.55],
    [6.16, 6.28, -0.68, -0.24],
    [6.16, 7.56, -0.37, -0.23],
    [7.44, 7.56, -1.86, -1.45],
    [7.44, 7.56, -0.60, 2.20],

    // Vehículo aparcado en plaza oeste del garaje
    [2.00, 3.92, -6.58, -2.20],
  ],
};

function hitsAnyBox(x, z, radius, boxes) {
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (x + radius > b[0] && x - radius < b[1] && z + radius > b[2] && z - radius < b[3]) {
      return true;
    }
  }
  return false;
}

function getActiveColliders(floorY) {
  if (floorY < -1.05) return COLLIDERS['P-1'];
  if (floorY < 0.72) return COLLIDERS.EXT_LOW;
  if (floorY < 2.25) return COLLIDERS.P0;
  if (floorY > 3.10) return COLLIDERS.P1;
  // En mitad de un tramo de escalera solo confinar el hueco de la escalera (x ∈ [0.18..1.00])
  return [
    [-0.10, 0.16, -7.0, -1.80],
    [1.03, 1.40, -6.10, -2.60],
  ];
}

/**
 * Resuelve un desplazamiento (dx, dz) desde (curX, curFloorY, curZ) con deslizamiento suave
 * contra paredes y actualización continua de altura en escaleras y rampas.
 */
export function resolveWalkStep(curX, curFloorY, curZ, dx, dz) {
  const radius = 0.21;
  const maxStepDelta = 0.65;

  const tryPos = (nx, nz) => {
    const cands = sampleCandidateHeights(nx, nz);
    let best = null;
    let bestDiff = Infinity;
    for (const c of cands) {
      const diff = Math.abs(c.y - curFloorY);
      if (diff <= maxStepDelta && diff < bestDiff) {
        bestDiff = diff;
        best = c;
      }
    }
    if (!best) return null;
    // Permitir entrar a los tramos de escalera con margen fino (0.16 m) dentro del hueco de 0.90 m
    const effRadius = best.stair ? 0.14 : radius;
    const boxes = getActiveColliders(best.y);
    if (hitsAnyBox(nx, nz, effRadius, boxes)) return null;
    return { x: nx, y: best.y, z: nz, floor: best.floor, stair: best.stair };
  };

  // 1. Intento completo diagonal
  const full = tryPos(curX + dx, curZ + dz);
  if (full) return full;

  // 2. Deslizamiento suave en X y luego en Z
  let rx = curX, ry = curFloorY, rz = curZ, floor = null, stair = false;
  const onlyX = tryPos(curX + dx, curZ);
  if (onlyX) {
    rx = onlyX.x;
    ry = onlyX.y;
    floor = onlyX.floor;
    stair = onlyX.stair;
  }
  const onlyZ = tryPos(rx, curZ + dz);
  if (onlyZ) {
    rz = onlyZ.z;
    ry = onlyZ.y;
    floor = onlyZ.floor;
    stair = onlyZ.stair;
  }

  return { x: rx, y: ry, z: rz, floor, stair };
}

/**
 * Detecta en tiempo real el nombre legible de la estancia y la planta actual según (x, floorY, z).
 */
export function detectCurrentRoom(x, floorY, z) {
  // Escalera tramo 1 (Sótano <-> PB)
  if (x < 1.15 && z <= -1.86 && z >= -6.86 && floorY > -1.65 && floorY < 0.72) {
    return { floor: 'P-1', label: 'Escalera (Sótano ↔ PB)' };
  }
  // Escalera tramo 2 (PB <-> P1)
  if (x < 1.15 && z <= -1.86 && z >= -6.86 && floorY > 1.25 && floorY < 3.65) {
    return { floor: floorY > 2.45 ? 'P1' : 'P0', label: 'Escalera (PB ↔ P1)' };
  }

  // Planta Sótano
  if (floorY < -0.5) {
    if (x < 1.10 && z > -1.86) return { floor: 'P-1', label: 'Pasillo Escalera Sótano' };
    if (z < -1.86) return { floor: 'P-1', label: 'Garaje (2 Plazas)' };
    if (x > 7.48) return { floor: 'P-1', label: 'Trastero' };
    if (x > 6.20 && z < -0.28) return { floor: 'P-1', label: 'Vestíbulo Independencia' };
    return { floor: 'P-1', label: 'Cuarto de Aerotermia' };
  }

  // Planta Primera
  if (floorY > 2.8) {
    if (z > -1.58 || (x > 3.55 && z > -2.42)) return { floor: 'P1', label: 'Terraza Planta Primera' };
    if (x < 2.75 && z < -6.90) return { floor: 'P1', label: 'Dormitorio Infantil (4 años)' };
    if (x >= 2.75 && x <= 5.26 && z < -6.90) return { floor: 'P1', label: 'Baño 2 (Infantil)' };
    if (x > 5.26 && z < -5.26) return { floor: 'P1', label: 'Dormitorio Bebé (1 año)' };
    if (x < 3.55 && z > -3.64) return { floor: 'P1', label: 'Baño 1 (En-suite)' };
    if (x < 3.55 && z >= -5.80) return { floor: 'P1', label: 'Vestidor Principal' };
    if (z < -5.80 && z >= -6.92 && x < 4.75) return { floor: 'P1', label: 'Pasillo Planta Primera' };
    return { floor: 'P1', label: 'Dormitorio Principal' };
  }

  // Exteriores bajos y Planta Baja
  if (z > 6.0) return { floor: 'EXT', label: 'Fachada y Urbanización' };
  if (z > 2.38) return { floor: 'EXT', label: 'Acceso Jardín Delantero' };
  if (z > 0.02) return { floor: 'EXT', label: 'Terraza Sobreelevada' };
  if (z < -12.15) return { floor: 'EXT', label: 'Patio Trasero y Jardín' };
  if (x > 3.82 && z < -7.02) {
    return z > -9.6 ? { floor: 'EXT', label: 'Porche Cubierto' } : { floor: 'EXT', label: 'Patio Trasero y Jardín' };
  }
  if (x < 3.76 && z < -6.90) return { floor: 'P0', label: 'Cocina' };
  if (x > 6.20 && z < -4.91) return { floor: 'P0', label: 'Baño 3 (Planta Baja)' };
  if (x > 6.20) return { floor: 'P0', label: 'Dormitorio 4 (Invitados / Despacho)' };
  if (x < 2.48 && z > -1.86) return { floor: 'P0', label: 'Vestíbulo' };
  if (z < -3.95) return { floor: 'P0', label: 'Comedor' };
  return { floor: 'P0', label: 'Salón-Comedor' };
}
