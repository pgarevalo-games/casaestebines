/**
 * architecture.js — Estructura arquitectónica exacta de las 3 plantas de VIVIENDA Nº 6.
 *
 * Basado rigurosamente en assets/planos.pdf (Villas del Prado de la Lana, Palencia)
 * y en las referencias exteriores assets/urbanizacion_1.jpg, 2.jpg y 3.jpg:
 *   - Planta Sótano (P-1, y = -1.92 m): Garaje 41.67 m², Cuarto Aerotermia 26.25 m²,
 *     Vestíbulo Independencia 1.47 m², Trastero 5.79 m², Pasillo y arranque de escalera.
 *   - Planta Baja (P0, y = +0.93 m): Vestíbulo, Escalera con barandilla, Zona de paso,
 *     Estar-Comedor 21.16 m², Cocina 17.86 m² (3.56x5.03 m), Dormitorio 4 12.40 m²,
 *     Baño 3 5.13 m², Terraza Sobreelevada 20.99 m² y Porche Cubierto.
 *   - Planta Primera (P1, y = +3.93 m): Pasillo, Dormitorio 1 Principal 14.36 m² + Vestidor
 *     4.85 m² + Baño 1 4.21 m² + Terraza 20.82 m², Dormitorio 2 (4 años) 12.51 m²,
 *     Dormitorio 3 (bebé 1 año) 12.64 m² y Baño 2 3.82 m².
 *   - Escaleras superpuestas de doble tramo compensado con pasos continuos Sótano <-> PB <-> P1.
 */

import * as THREE from './vendor/three.module.min.js';
import { HOUSE } from './config.js';
import {
  addBox,
  addBoundsBox,
  addWallWithOpenings,
  addWindowUnit,
  addInteriorDoor,
  addGlassSlidingPartition,
  addBuiltInWardrobe,
} from './geometry-helpers.js';

/**
 * Construye los dos tramos superpuestos de la escalera interior (x = 0.125..1.025, z = -1.86..-6.86).
 * Ambos tramos ascienden hacia el Norte (-Z) manteniendo más de 2.60 m de cabezada libre.
 */
function buildStaircases(parent, m) {
  const stairGroup = new THREE.Group();
  stairGroup.name = 'Escaleras';

  const x0 = HOUSE.xMin;         // 0.125
  const x1 = HOUSE.xStairRight;  // 1.025
  const stairW = x1 - x0;        // 0.90 m

  // --- TRAMO 1: PLANTA SÓTANO (-1.92) -> PLANTA BAJA (+0.93), ΔY = 2.85 m ---
  // 14 peldaños rectos hacia -Z (z = -1.86 .. -5.96) + 2 compensados girando al Este en z = -5.96..-6.86
  const s1Count = 14;
  const s1Rise = (HOUSE.yP0 - HOUSE.ySotano) / 16; // 0.1781 m
  const s1Run = 4.10 / s1Count; // 0.2928 m

  for (let i = 0; i < s1Count; i++) {
    const yTop = HOUSE.ySotano + (i + 1) * s1Rise;
    const yBot = Math.max(HOUSE.ySotano, yTop - s1Rise - 0.14);
    const zFront = -1.86 - i * s1Run;
    const zBack = zFront - s1Run - 0.02;
    // Contrahuella y cuerpo estructural
    addBoundsBox(stairGroup, x0, x1, yBot, yTop - 0.035, zBack, zFront, m.whiteLacquered);
    // Huella de roble natural
    addBoundsBox(stairGroup, x0, x1, yTop - 0.035, yTop, zBack, zFront + 0.015, m.oakFloor, { uvScale: 0.7 });
  }
  // Compensado superior tramo 1 (2 peldaños girando hacia +X en PB zona de paso)
  const w1Y = HOUSE.ySotano + 15 * s1Rise;
  addBoundsBox(stairGroup, x0, x1, w1Y - 0.22, w1Y - 0.035, -6.86, -5.96, m.whiteLacquered);
  addBoundsBox(stairGroup, x0, x1, w1Y - 0.035, w1Y, -6.86, -5.96, m.oakFloor, { uvScale: 0.7 });
  // Último escalón rasante entrando a PB
  addBoundsBox(stairGroup, x1 - 0.24, x1 + 0.04, w1Y, HOUSE.yP0, -6.86, -5.96, m.oakFloor, { uvScale: 0.7 });

  // Zanca / murete de protección en Sótano separando escalera del Garaje
  addBoundsBox(stairGroup, x1, x1 + 0.10, HOUSE.ySotano, HOUSE.yP0, -6.86, -1.86, m.garageWall);

  // --- TRAMO 2: PLANTA BAJA (+0.93) -> PLANTA PRIMERA (+3.93), ΔY = 3.00 m ---
  // Arranque compensado (2 peldaños en z = -1.86..-2.76 entrando desde Este) + 13 rectos + 2 compensados arriba
  const s2Total = 17;
  const s2Rise = (HOUSE.yP1 - HOUSE.yP0) / s2Total; // 0.1765 m

  // Peldaños 1 y 2 (giro de entrada desde Vestíbulo / Zona de paso)
  const b1Y = HOUSE.yP0 + s2Rise;
  const b2Y = HOUSE.yP0 + 2 * s2Rise;
  addBoundsBox(stairGroup, x0 + 0.40, x1 + 0.04, HOUSE.yP0, b1Y - 0.035, -2.76, -1.86, m.whiteLacquered);
  addBoundsBox(stairGroup, x0 + 0.40, x1 + 0.04, b1Y - 0.035, b1Y, -2.76, -1.86, m.oakFloor, { uvScale: 0.7 });

  addBoundsBox(stairGroup, x0, x1, HOUSE.yP0 + 0.08, b2Y - 0.035, -2.76, -1.86, m.whiteLacquered);
  addBoundsBox(stairGroup, x0, x1, b2Y - 0.035, b2Y, -2.76, -1.86, m.oakFloor, { uvScale: 0.7 });

  // 13 peldaños rectos subiendo hacia Norte (z = -2.76 .. -5.96)
  const s2Straight = 13;
  const s2Run = 3.20 / s2Straight; // 0.246 m
  for (let i = 0; i < s2Straight; i++) {
    const stepNum = i + 3;
    const yTop = HOUSE.yP0 + stepNum * s2Rise;
    const yBot = yTop - s2Rise - 0.16;
    const zFront = -2.76 - i * s2Run;
    const zBack = zFront - s2Run - 0.02;
    addBoundsBox(stairGroup, x0, x1, yBot, yTop - 0.035, zBack, zFront, m.whiteLacquered);
    addBoundsBox(stairGroup, x0, x1, yTop - 0.035, yTop, zBack, zFront + 0.015, m.oakFloor, { uvScale: 0.7 });
  }

  // Compensado superior tramo 2 (desembarco hacia Este en Pasillo P1)
  const t1Y = HOUSE.yP0 + 16 * s2Rise;
  addBoundsBox(stairGroup, x0, x1, t1Y - 0.20, t1Y - 0.035, -6.86, -5.96, m.whiteLacquered);
  addBoundsBox(stairGroup, x0, x1, t1Y - 0.035, t1Y, -6.86, -5.96, m.oakFloor, { uvScale: 0.7 });

  // Barandilla moderna en PB (cristal templado + pasamanos fino roble y postes negros)
  // Corre a lo largo del borde derecho del hueco de escalera entre z = -2.76 y z = -5.96
  const railX = HOUSE.xStairRail;
  const railPosts = [-2.76, -3.56, -4.36, -5.16, -5.96];
  for (let i = 0; i < railPosts.length; i++) {
    const pz = railPosts[i];
    const t = i / (railPosts.length - 1);
    const py = b2Y + t * (t1Y - b2Y);
    addBox(stairGroup, 0.03, 0.96, 0.03, railX, py + 0.48, pz, m.matteBlackMetal);
  }
  // Pasamanos inclinado en roble natural
  const dy = t1Y - b2Y;
  const dz = -5.96 - -2.76; // -3.20
  const railLen = Math.hypot(dy, dz);
  const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, railLen + 0.1), m.oakFurniture);
  handrail.position.set(railX, (b2Y + t1Y) * 0.5 + 0.96, (-2.76 + -5.96) * 0.5);
  handrail.rotation.x = Math.atan2(dy, -dz);
  handrail.castShadow = true;
  stairGroup.add(handrail);

  // Panel continuo de vidrio templado en la barandilla del tramo 2
  const glassRail = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.84, railLen), m.showerGlass);
  glassRail.position.set(railX, (b2Y + t1Y) * 0.5 + 0.50, (-2.76 + -5.96) * 0.5);
  glassRail.rotation.x = Math.atan2(dy, -dz);
  stairGroup.add(glassRail);

  // Barandilla protectora horizontal en Planta Baja frente al hueco de bajada al sótano
  // (borde sur del desembarco z = -5.96 no estorba al paso, solo en el borde oeste del paso)
  // En Planta Primera: peto de cristal en la llegada al Pasillo (z = -5.86..-6.86 queda abierto a Paso)
  // Muro separador entre Escalera y Vestidor/Baño 1 en P1 (ya se construye en P1)

  // Tira LED cálida empotrada a media altura en la pared oeste de la escalera (arquitectura contemporánea)
  const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.025, railLen), m.ledWarm);
  ledStrip.position.set(x0 + 0.015, (b2Y + t1Y) * 0.5 + 0.35, (-2.76 + -5.96) * 0.5);
  ledStrip.rotation.x = Math.atan2(dy, -dz);
  stairGroup.add(ledStrip);

  parent.add(stairGroup);
}

/**
 * Construye la Planta Sótano (P-1, y = -1.92 m).
 */
function buildSotano(parent, m) {
  const g = new THREE.Group();
  g.name = 'PlantaSotano';

  const y0 = HOUSE.ySotano;            // -1.92
  const yCeil = y0 + HOUSE.hSotano;    // +0.58
  const xMin = HOUSE.xMin;             // 0.125
  const xMax = HOUSE.xMax;             // 8.975

  // Solera continua de garaje, aerotermia, trastero y vial subterráneo comunitario
  addBoundsBox(g, xMin - 0.15, xMax + 0.15, y0 - 0.20, y0, HOUSE.zSotanoDrivewayEnd, HOUSE.zSotanoFront + 0.25, m.garageFloor);

  // Techo estructural del sótano (excepto hueco de escalera x=0.125..1.025, z=-1.86..-6.86)
  // Parte delantera (sobre Aerotermia, Trastero y Pasillo escalera)
  addBoundsBox(g, xMin - 0.12, xMax + 0.12, yCeil, HOUSE.yP0, -1.86, HOUSE.zSotanoFront + 0.25, m.garageWall);
  // Parte sobre Garaje (este de escalera)
  addBoundsBox(g, HOUSE.xStairRight + 0.08, xMax + 0.12, yCeil, HOUSE.yP0, HOUSE.zSotanoGarageRear - 0.25, -1.86, m.garageWall);
  // Techo vial comunitario subterráneo (bajo el patio trasero y cocina)
  addBoundsBox(g, xMin - 0.12, xMax + 0.12, yCeil, HOUSE.yP0 - 0.05, HOUSE.zSotanoDrivewayEnd, HOUSE.zSotanoGarageRear - 0.25, m.castConcrete);

  // Muros perimetrales de contención de sótano
  // Medianera oeste y este
  addBoundsBox(g, 0.0, xMin, y0, yCeil, HOUSE.zSotanoDrivewayEnd, HOUSE.zSotanoFront + 0.20, m.garageWall);
  addBoundsBox(g, xMax, HOUSE.width, y0, yCeil, HOUSE.zSotanoDrivewayEnd, HOUSE.zSotanoFront + 0.20, m.garageWall);
  // Muro delantero (sur, bajo terraza sobreelevada)
  addBoundsBox(g, 0.0, HOUSE.width, y0, yCeil, HOUSE.zSotanoFront, HOUSE.zSotanoFront + 0.25, m.garageWall);
  // Muro norte del vial comunitario (con puerta de salida de emergencia al fondo oeste)
  addBoundsBox(g, 0.0, HOUSE.width, y0, yCeil, HOUSE.zSotanoDrivewayEnd - 0.25, HOUSE.zSotanoDrivewayEnd, m.castConcrete);

  // Muro trasero del Garaje (z = -6.96) con las dos puertas seccionales PG2-II (2.80m) y PG1-II (4.45m)
  addWallWithOpenings(g, {
    axis: 'x',
    u0: xMin,
    u1: xMax,
    y0,
    y1: yCeil,
    fixedCoord: HOUSE.zSotanoGarageRear,
    thick: 0.22,
    mat: m.garageWall,
    openings: [
      { start: 1.25, end: 4.05, yBottom: y0, yTop: y0 + 2.25 }, // PG2-II (2.80 m)
      { start: 4.48, end: 8.82, yBottom: y0, yTop: y0 + 2.25 }, // PG1-II (4.34 m)
    ],
  });

  // Hojas de puertas seccionales antracita (PG2-II cerrada con lamas, PG1-II cerrada elegante)
  for (const [gx0, gx1] of [[1.25, 4.05], [4.48, 8.82]]) {
    for (let p = 0; p < 4; p++) {
      const py0 = y0 + p * 0.56;
      addBoundsBox(g, gx0 + 0.02, gx1 - 0.02, py0 + 0.01, py0 + 0.54, HOUSE.zSotanoGarageRear - 0.03, HOUSE.zSotanoGarageRear + 0.03, m.aluminumBlack);
    }
  }

  // División Garaje <-> Cuarto Aerotermia / Vestíbulo Independencia (z = -1.86)
  addWallWithOpenings(g, {
    axis: 'x',
    u0: HOUSE.xStairRight + 0.08,
    u1: xMax,
    y0,
    y1: yCeil,
    fixedCoord: HOUSE.zSotanoMid,
    thick: 0.16,
    mat: m.garageWall,
    openings: [
      { start: 6.45, end: 7.35, yBottom: y0, yTop: y0 + 2.08 }, // Puerta EI-30 desde Garaje a Vestíbulo Indep.
    ],
  });

  // Vestíbulo de Independencia (S.1.47 m², x = 6.20..7.48, z = -1.86..-0.30)
  // Pared oeste del vestíbulo (puerta EI-30 hacia Cuarto de Aerotermia)
  addWallWithOpenings(g, {
    axis: 'z',
    u0: -1.86,
    u1: -0.30,
    y0,
    y1: yCeil,
    fixedCoord: 6.22,
    thick: 0.12,
    mat: m.garageWall,
    openings: [
      { start: -1.55, end: -0.68, yBottom: y0, yTop: y0 + 2.08 },
    ],
  });
  // Pared sur del vestíbulo (z = -0.30, x = 6.22..7.50)
  addBoundsBox(g, 6.16, 7.56, y0, yCeil, -0.36, -0.24, m.garageWall);

  // Pared divisoria Trastero (S.5.79 m², x = 7.50, z = -1.86..+2.20) con puerta desde Vestíbulo Indep.
  addWallWithOpenings(g, {
    axis: 'z',
    u0: -1.86,
    u1: HOUSE.zSotanoFront,
    y0,
    y1: yCeil,
    fixedCoord: 7.50,
    thick: 0.12,
    mat: m.garageWall,
    openings: [
      { start: -1.45, end: -0.60, yBottom: y0, yTop: y0 + 2.08 }, // Puerta hacia Trastero
    ],
  });

  // Pasillo arranque de escalera (S.1.53 m², x = 0.125..1.025, z = -0.16..-1.86)
  // Pared sur cerrando pasillo (z = -0.16)
  addBoundsBox(g, xMin, 1.12, y0, yCeil, -0.22, -0.10, m.garageWall);
  // Pared este del pasillo con puerta de 0.90 m hacia Cuarto de Aerotermia
  addWallWithOpenings(g, {
    axis: 'z',
    u0: -1.86,
    u1: -0.16,
    y0,
    y1: yCeil,
    fixedCoord: 1.07,
    thick: 0.12,
    mat: m.garageWall,
    openings: [
      { start: -1.62, end: -0.62, yBottom: y0, yTop: y0 + 2.08 },
    ],
  });

  // Puertas cortafuegos EI-30 abiertas suavemente para recorrido fluido
  addInteriorDoor(g, {
    axis: 'z', hingeU: -0.62, width: 0.92, yFloor: y0, fixedCoord: 1.07,
    openAngle: 1.35, dirSign: -1, frameMat: m.aluminumBlack, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });
  addInteriorDoor(g, {
    axis: 'x', hingeU: 7.35, width: 0.88, yFloor: y0, fixedCoord: HOUSE.zSotanoMid,
    openAngle: 1.3, dirSign: -1, frameMat: m.aluminumBlack, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });
  addInteriorDoor(g, {
    axis: 'z', hingeU: -0.68, width: 0.84, yFloor: y0, fixedCoord: 6.22,
    openAngle: -1.35, dirSign: -1, frameMat: m.aluminumBlack, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });
  addInteriorDoor(g, {
    axis: 'z', hingeU: -0.60, width: 0.82, yFloor: y0, fixedCoord: 7.50,
    openAngle: 1.35, dirSign: -1, frameMat: m.aluminumBlack, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Pilares estructurales de hormigón según plano
  for (const [px, pz] of [[4.25, -6.90], [3.50, -1.86]]) {
    addBox(g, 0.30, HOUSE.hSotano, 0.30, px, y0 + HOUSE.hSotano * 0.5, pz, m.garageWall);
  }

  // Pantallas LED lineales de techo en Garaje, Aerotermia y Trastero
  for (const [lx, lz, len] of [
    [2.7, -4.4, 2.2],
    [6.6, -4.4, 2.2],
    [3.5, 0.3, 1.8],
    [8.25, 0.4, 1.4],
  ]) {
    addBox(g, 0.10, 0.04, len, lx, yCeil - 0.03, lz, m.ledNeutral, { castShadow: false });
  }

  parent.add(g);
}

/**
 * Construye la Planta Baja (P0, y = +0.93 m).
 */
function buildPlantaBaja(parent, m) {
  const g = new THREE.Group();
  g.name = 'PlantaBaja';

  const y0 = HOUSE.yP0;            // +0.93
  const yCeil = y0 + HOUSE.hP0;    // +3.63
  const xMin = HOUSE.xMin;         // 0.125
  const xMax = HOUSE.xMax;         // 8.975

  // === 1. SUELOS CON ACABADO REAL POR ESTANCIA ===
  // Tarima de roble claro: Vestíbulo (z = -0.25..-1.86)
  addBoundsBox(g, xMin, HOUSE.xLivingRight + 0.15, y0 - 0.04, y0, -1.86, 0.0, m.oakFloor, { uvScale: 0.52 });
  // Tarima de roble claro: Zona de paso + Estar-Comedor (este de la escalera, z = -1.86..-6.92)
  addBoundsBox(g, HOUSE.xStairRight + 0.02, HOUSE.xLivingRight + 0.12, y0 - 0.04, y0, HOUSE.zCoreRear - 0.08, -1.86, m.oakFloor, { uvScale: 0.52 });
  // Tarima de roble claro: Dormitorio 4 (x = 6.20..8.975, z = -0.25..-4.91)
  addBoundsBox(g, HOUSE.xLivingRight + 0.12, xMax, y0 - 0.04, y0, -4.91, 0.0, m.oakFloor, { uvScale: 0.52 });
  // Porcelánico baño piedra cálida: Baño 3 (x = 6.20..8.975, z = -4.91..-6.95)
  addBoundsBox(g, HOUSE.xLivingRight + 0.12, xMax, y0 - 0.04, y0, HOUSE.zCoreRear - 0.08, -4.91, m.bathTile, { uvScale: 0.85 });
  // Porcelánico cálido arena: Cocina (3.56 x 5.03 m, fiel a cocina_idea.jpg)
  addBoundsBox(g, xMin, HOUSE.xKitchenRight + 0.12, y0 - 0.04, y0, HOUSE.zWingRear - 0.12, HOUSE.zCoreRear - 0.06, m.kitchenFloor, { uvScale: 0.82 });

  // === 2. MEDIANERAS LATERALES (Oeste y Este) ===
  // Medianera oeste interior continua (incluye caja escalera sin rendijas entre plantas)
  addBoundsBox(g, 0.0, xMin, HOUSE.ySotano, HOUSE.yP1 + HOUSE.hP1, HOUSE.zWingRearExt, 0.0, m.plasterWall, { uvScale: 0.45 });
  // Medianera este interior (Dormitorio 4 y Baño 3)
  addBoundsBox(g, xMax, HOUSE.width, y0, yCeil, HOUSE.zCoreRearExt, 0.0, m.plasterWall, { uvScale: 0.45 });
  // Pilares de fachada piedra travertino en medianeras (enmarcan la terraza sobreelevada, urbanizacion_1.jpg)
  addBoundsBox(g, -0.02, 0.30, y0, HOUSE.yP1, -0.05, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, HOUSE.width - 0.30, HOUSE.width + 0.02, y0, HOUSE.yP1, -0.05, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });

  // === 3. FACHADA PRINCIPAL PLANTA BAJA (z = 0.00 exterior / -0.25 interior) ===
  // Hoja exterior en pizarra oscura antracita (retranqueada bajo el voladizo de piedra, urbanizacion_1.jpg)
  // con zócalo de piedra clara bajo la ventana V6-II del Dormitorio 4.
  const frontOpeningsP0 = [
    { start: 1.045, end: 1.975, yBottom: y0, yTop: y0 + 2.15 },        // PE-II puerta entrada (0.93 m)
    { start: 3.085, end: 5.555, yBottom: y0, yTop: y0 + 2.42 },        // V1-II ventanal salón (2.47 m)
    { start: 6.925, end: 8.325, yBottom: y0 + 0.90, yTop: y0 + 2.38 }, // V6-II ventana Dorm 4 (1.40 m, h=0.90)
  ];
  // Hoja interior en yeso blanco cálido
  addWallWithOpenings(g, {
    axis: 'x', u0: xMin, u1: xMax, y0, y1: yCeil,
    fixedCoord: -0.18, thick: 0.14, mat: m.plasterWall, openings: frontOpeningsP0,
  });
  // Hoja exterior en pizarra antracita (parte superior / entre ventanas)
  addWallWithOpenings(g, {
    axis: 'x', u0: 0.25, u1: HOUSE.width - 0.25, y0: y0 + 0.90, y1: yCeil,
    fixedCoord: -0.055, thick: 0.11, mat: m.darkSlate, uvScale: 0.5, openings: frontOpeningsP0,
  });
  // Zócalo inferior de fachada en piedra travertino clara (urbanizacion_1.jpg)
  addWallWithOpenings(g, {
    axis: 'x', u0: 0.25, u1: HOUSE.width - 0.25, y0, y1: y0 + 0.90,
    fixedCoord: -0.055, thick: 0.11, mat: m.facadeStone, uvScale: 0.45, openings: frontOpeningsP0,
  });

  // Carpinterías fachada principal P0
  // Puerta de entrada PE-II blindada antracita abierta suavemente para entrar desde la terraza
  addInteriorDoor(g, {
    axis: 'x', hingeU: 1.975, width: 0.93, height: 2.14, yFloor: y0, fixedCoord: -0.12,
    openAngle: -1.15, dirSign: -1, frameMat: m.aluminumBlack, leafMat: m.darkSlate, handleMat: m.chrome,
  });
  // Ventanal corredero V1-II (2.47 m) — hoja derecha recogida para paso limpio Salón <-> Terraza
  addWindowUnit(g, {
    axis: 'x', u0: 3.085, u1: 5.555, y0, y1: y0 + 2.42, fixedCoord: -0.10,
    mullions: 1, frameMat: m.aluminumBlack, glassMat: m.glassClear, slideOpenRatio: 0.5,
  });
  // Ventana Dormitorio 4 V6-II (1.40 m)
  addWindowUnit(g, {
    axis: 'x', u0: 6.925, u1: 8.325, y0: y0 + 0.90, y1: y0 + 2.38, fixedCoord: -0.10,
    mullions: 1, frameMat: m.aluminumBlack, glassMat: m.glassClear,
  });

  // === 4. FACHADA TRASERA CUERPO CENTRAL (Salón + Baño 3 hacia Porche Cubierto, z = -6.98) ===
  const rearCoreOpenings = [
    { start: 4.02, end: 6.12, yBottom: y0, yTop: y0 + 2.42 },          // V4-II balconera Salón -> Porche (2.10 m)
    { start: 6.60, end: 7.30, yBottom: y0 + 1.25, yTop: y0 + 2.22 },   // V3-II Baño 3 izq (0.70 m)
    { start: 7.97, end: 8.67, yBottom: y0 + 1.25, yTop: y0 + 2.22 },   // V3-II Baño 3 der (0.70 m)
  ];
  addWallWithOpenings(g, {
    axis: 'x', u0: HOUSE.xKitchenRight, u1: xMax, y0, y1: yCeil,
    fixedCoord: -6.93, thick: 0.14, mat: m.plasterWall, openings: rearCoreOpenings,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: HOUSE.xKitchenWallExt, u1: xMax, y0, y1: yCeil,
    fixedCoord: -7.055, thick: 0.11, mat: m.darkSlate, uvScale: 0.5, openings: rearCoreOpenings,
  });
  // Carpintería V4-II (abierta una hoja para salida fluida al Porche Cubierto) y V3-II baños
  addWindowUnit(g, {
    axis: 'x', u0: 4.02, u1: 6.12, y0, y1: y0 + 2.42, fixedCoord: -7.00,
    mullions: 1, frameMat: m.aluminumBlack, glassMat: m.glassClear, slideOpenRatio: 0.5,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 6.60, u1: 7.30, y0: y0 + 1.25, y1: y0 + 2.22, fixedCoord: -7.00,
    mullions: 0, frameMat: m.aluminumBlack, glassMat: m.glassFrosted,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 7.97, u1: 8.67, y0: y0 + 1.25, y1: y0 + 2.22, fixedCoord: -7.00,
    mullions: 0, frameMat: m.aluminumBlack, glassMat: m.glassFrosted,
  });

  // === 5. ALA TRASERA DE COCINA (3.56 x 5.03 m, z = -6.96..-12.25) ===
  // Pared norte (ventana panorámica V8-II sobre fregadero, fiel a cocina_idea.jpg y urbanizacion_3.jpg)
  const kitchenNorthOpenings = [
    { start: 0.38, end: 3.44, yBottom: y0 + 1.00, yTop: y0 + 2.28 },
  ];
  addWallWithOpenings(g, {
    axis: 'x', u0: xMin, u1: HOUSE.xKitchenRight + 0.12, y0, y1: yCeil,
    fixedCoord: -12.06, thick: 0.13, mat: m.plasterWall, openings: kitchenNorthOpenings,
  });
  // Cara exterior trasera en piedra travertino + franja antracita alrededor de la ventana (urbanizacion_3.jpg)
  addWallWithOpenings(g, {
    axis: 'x', u0: 0.0, u1: HOUSE.xKitchenWallExt, y0, y1: y0 + 1.00,
    fixedCoord: -12.19, thick: 0.13, mat: m.facadeStone, uvScale: 0.45, openings: kitchenNorthOpenings,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: 0.0, u1: HOUSE.xKitchenWallExt, y0: y0 + 1.00, y1: y0 + 2.28,
    fixedCoord: -12.19, thick: 0.13, mat: m.darkSlate, uvScale: 0.5, openings: kitchenNorthOpenings,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: 0.0, u1: HOUSE.xKitchenWallExt, y0: y0 + 2.28, y1: yCeil,
    fixedCoord: -12.19, thick: 0.13, mat: m.facadeStone, uvScale: 0.45, openings: kitchenNorthOpenings,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 0.38, u1: 3.44, y0: y0 + 1.00, y1: y0 + 2.28, fixedCoord: -12.12,
    mullions: 2, frameMat: m.aluminumBlack, glassMat: m.glassClear,
  });

  // Pared este de Cocina (hacia Porche Cubierto, x = 3.685 interior / 3.935 exterior)
  // Puerta acristalada V5-II junto al porche (z = -7.20..-8.05) + paño limpio para la TV de 43" de cocina_idea.jpg
  const kitchenEastOpenings = [
    { start: -8.05, end: -7.20, yBottom: y0, yTop: y0 + 2.22 },
  ];
  addWallWithOpenings(g, {
    axis: 'z', u0: HOUSE.zWingRearExt, u1: HOUSE.zCoreRear, y0, y1: yCeil,
    fixedCoord: 3.745, thick: 0.12, mat: m.plasterWall, openings: kitchenEastOpenings,
  });
  addWallWithOpenings(g, {
    axis: 'z', u0: HOUSE.zWingRearExt, u1: HOUSE.zCoreRearExt, y0, y1: yCeil,
    fixedCoord: 3.875, thick: 0.13, mat: m.facadeStone, uvScale: 0.45, openings: kitchenEastOpenings,
  });
  // Puerta acristalada V5-II abierta suavemente hacia la cocina/porche
  addInteriorDoor(g, {
    axis: 'z', hingeU: -8.05, width: 0.85, height: 2.20, yFloor: y0, fixedCoord: 3.81,
    openAngle: -1.1, dirSign: 1, frameMat: m.aluminumBlack, leafMat: m.glassClear, handleMat: m.matteBlackMetal,
  });

  // === 6. TABIQUERÍA INTERIOR PLANTA BAJA ===
  // Tabique Vestíbulo <-> Estar-Comedor (x = 2.48, longitud 2.51 m desde fachada interior)
  addBoundsBox(g, 2.41, 2.56, y0, yCeil, -2.76, -0.25, m.plasterWall);
  // Armario gabanero empotrado en Vestíbulo (lado oeste, 0.60 x 1.32 m)
  addBuiltInWardrobe(g, {
    x0: xMin, x1: 0.725, y0, y1: y0 + 2.35, z0: -1.62, z1: -0.30,
    frontFace: '+x', doorCount: 2, bodyMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Tabique divisorio Estar-Comedor <-> Dormitorio 4 y Baño 3 (x = 6.20, z = -0.25..-6.86)
  addWallWithOpenings(g, {
    axis: 'z', u0: HOUSE.zCoreRear, u1: -0.25, y0, y1: yCeil,
    fixedCoord: 6.20, thick: 0.15, mat: m.plasterWall,
    openings: [
      { start: -4.78, end: -3.96, yBottom: y0, yTop: y0 + 2.08 }, // Acceso Dormitorio 4
      { start: -5.84, end: -5.04, yBottom: y0, yTop: y0 + 2.08 }, // Puerta corredera Baño 3
    ],
  });
  // Puerta abatible Dormitorio 4
  addInteriorDoor(g, {
    axis: 'z', hingeU: -4.78, width: 0.82, yFloor: y0, fixedCoord: 6.20,
    openAngle: -1.25, dirSign: 1, frameMat: m.whiteLacquered, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });
  // Puerta corredera Baño 3 (parcialmente abierta mostrando canto y tirador)
  addBoundsBox(g, 6.18, 6.22, y0, y0 + 2.08, -5.84, -5.68, m.whiteLacquered);

  // Tabique separador Dormitorio 4 <-> Baño 3 (z = -4.91)
  addBoundsBox(g, 6.275, xMax, y0, yCeil, -4.97, -4.85, m.plasterWall);
  // Armario empotrado Dormitorio 4 (1.60 x 0.60 m adosado al tabique del baño)
  addBuiltInWardrobe(g, {
    x0: 7.375, x1: xMax, y0, y1: y0 + 2.50, z0: -4.85, z1: -4.25,
    frontFace: '+z', doorCount: 3, bodyMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Separación acristalada corredera Zona de Paso / Salón <-> Cocina (3.46 m, z = -6.91)
  addBoundsBox(g, xMin, HOUSE.xKitchenRight + 0.08, y0 + 2.45, yCeil, -6.98, -6.84, m.plasterWall);
  addGlassSlidingPartition(g, {
    x0: xMin + 0.02, x1: HOUSE.xKitchenRight, y0, y1: y0 + 2.45, z: -6.91,
    frameMat: m.aluminumBlack, glassMat: m.glassClear, openGap: 1.75,
  });

  // === 7. FALSOS TECHOS Y FOCOS EMPOTRADOS P0 ===
  // Techo salón y Dorm 4 (H = 2.70 m, libre sobre hueco escalera; remata a -0.05 bajo el pavimento P1 para evitar z-fighting)
  const ySlabTop = HOUSE.yP1 - 0.05;
  addBoundsBox(g, HOUSE.xStairRight + 0.04, xMax, yCeil, ySlabTop, HOUSE.zCoreRearExt, -0.25, m.plasterCeiling);
  addBoundsBox(g, xMin, HOUSE.xStairRight + 0.04, yCeil, ySlabTop, -1.86, -0.25, m.plasterCeiling);
  // Falso techo Vestíbulo (H = 2.35 m)
  addBoundsBox(g, xMin, 2.41, y0 + HOUSE.hP0Bath, yCeil, -1.86, -0.25, m.plasterCeiling);
  // Falso techo Baño 3 (H = 2.35 m)
  addBoundsBox(g, 6.275, xMax, y0 + HOUSE.hP0Bath, yCeil, HOUSE.zCoreRear, -4.97, m.plasterCeiling);
  // Falso techo Cocina (H = 2.45 m) + forjado bajo Dormitorio 2
  addBoundsBox(g, xMin, HOUSE.xKitchenRight + 0.10, y0 + HOUSE.hP0Kitchen, ySlabTop, HOUSE.zWingRearExt, HOUSE.zCoreRear, m.plasterCeiling);

  // Focos LED empotrados en techos P0 (sutiles discos cálidos)
  const spotsP0 = [
    [1.55, y0 + 2.345, -1.05], // Vestíbulo
    [3.8, yCeil - 0.005, -2.0], [5.1, yCeil - 0.005, -2.0], // Salón
    [3.8, yCeil - 0.005, -4.7], [5.1, yCeil - 0.005, -4.7], // Comedor
    [1.1, y0 + 2.445, -8.3], [2.7, y0 + 2.445, -8.3],       // Cocina sur
    [1.1, y0 + 2.445, -10.5], [2.7, y0 + 2.445, -10.5],     // Cocina norte
    [7.6, yCeil - 0.005, -2.4],                              // Dormitorio 4
    [7.5, y0 + 2.345, -5.9],                                 // Baño 3
  ];
  for (const [sx, sy, sz] of spotsP0) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.012, 12), m.ledWarm);
    spot.position.set(sx, sy, sz);
    g.add(spot);
  }

  // Revestimiento cerámico paredes Baño 3
  addBoundsBox(g, 6.28, 6.295, y0, y0 + 2.35, -6.85, -4.98, m.bathTile, { uvScale: 0.9, castShadow: false });
  addBoundsBox(g, 8.955, 8.97, y0, y0 + 2.35, -6.85, -4.98, m.bathAccent, { uvScale: 0.9, castShadow: false });
  addBoundsBox(g, 6.28, 8.97, y0, y0 + 2.35, -4.985, -4.97, m.bathTile, { uvScale: 0.9, castShadow: false });

  parent.add(g);
}

/**
 * Construye la Planta Primera (P1, y = +3.93 m) y la Cubierta Plana (y = +6.93 m).
 */
function buildPlantaPrimeraYCubierta(parent, m) {
  const g = new THREE.Group();
  g.name = 'PlantaPrimera';

  const y0 = HOUSE.yP1;            // +3.93
  const yCeil = y0 + HOUSE.hP1;    // +6.63
  const yRoof = HOUSE.yRoof;       // +6.93
  const xMin = HOUSE.xMin;         // 0.125
  const xMax = HOUSE.xMax;         // 8.975

  // === 1. FORJADOS Y SUELOS PLANTA PRIMERA ===
  // Terraza delantera P1 (S.20.82 m², vuelo hasta z = +0.64 m)
  // Forjado estructural travertino bajo la terraza (forma el techo del porche delantero de PB!)
  addBoundsBox(g, 0.0, HOUSE.width, y0 - 0.30, y0 - 0.03, HOUSE.zP1FrontLeft, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, 3.55, HOUSE.width, y0 - 0.30, y0 - 0.03, HOUSE.zP1FrontRight, HOUSE.zP1FrontLeft, m.facadeStone, { uvScale: 0.42 });
  // Pavimento porcelánico exterior en terraza P1 (en L: 1.95 m izq, 2.75 m der)
  addBoundsBox(g, 0.25, 8.85, y0 - 0.03, y0, HOUSE.zP1FrontLeft, HOUSE.zP1Overhang - 0.18, m.outdoorTile, { uvScale: 0.85 });
  addBoundsBox(g, 3.58, 8.85, y0 - 0.03, y0, HOUSE.zP1FrontRight, HOUSE.zP1FrontLeft, m.outdoorTile, { uvScale: 0.85 });

  // Suelos interiores P1:
  // Roble claro en Vestidor + Dormitorio 1 + Pasillo + Dormitorio 3 + Dormitorio 2
  // (Hueco escalera x = 0.125..1.025, z = -1.81..-6.86 libre!)
  addBoundsBox(g, HOUSE.xStairRight + 0.08, xMax, y0 - 0.04, y0, -6.96, -3.59, m.oakFloor, { uvScale: 0.52 });
  addBoundsBox(g, HOUSE.xP1Dorm1Left - 0.06, xMax, y0 - 0.04, y0, -3.59, HOUSE.zP1FrontRight, m.oakFloor, { uvScale: 0.52 });
  addBoundsBox(g, HOUSE.xP1Bath2Right, xMax, y0 - 0.04, y0, HOUSE.zP1RearRight, -6.96, m.oakFloor, { uvScale: 0.52 });
  addBoundsBox(g, xMin, HOUSE.xP1Dorm2Right + 0.10, y0 - 0.04, y0, HOUSE.zWingRear, -6.86, m.oakFloor, { uvScale: 0.52 });

  // Porcelánico baños: Baño 1 (2.36x1.78 m) y Baño 2 (2.40x1.60 m)
  addBoundsBox(g, HOUSE.xStairRight + 0.08, HOUSE.xP1Bath1Right + 0.06, y0 - 0.04, y0, -3.65, HOUSE.zP1FrontLeft, m.bathTile, { uvScale: 0.85 });
  addBoundsBox(g, HOUSE.xP1Bath2Left, HOUSE.xP1Bath2Right, y0 - 0.04, y0, HOUSE.zP1RearRight, -6.90, m.bathTile, { uvScale: 0.85 });

  // Forjado en vuelo trasero sobre Porche Cubierto (cubre Baño 2 + Dormitorio 3 + voladizo no transitable 0.60 m)
  addBoundsBox(g, HOUSE.xP1Dorm2Right + 0.12, HOUSE.width, y0 - 0.30, y0 - 0.04, HOUSE.zPorchCoverEnd, HOUSE.zCoreRearExt, m.facadeStone, { uvScale: 0.42 });
  // Falso techo liso bajo el porche cubierto (H: 2.45 m -> y = 3.38)
  addBoundsBox(g, HOUSE.xKitchenWallExt, xMax, HOUSE.yP0 + HOUSE.hP0Porch, y0 - 0.30, HOUSE.zPorchCoverEnd + 0.05, HOUSE.zCoreRearExt, m.plasterCeiling);
  // Voladizo no transitable lateral de Dormitorio 2 (este, x = 2.82..3.93, z = -8.81..-12.25)
  addBoundsBox(g, HOUSE.xP1Dorm2Right + 0.12, HOUSE.xKitchenWallExt, y0 - 0.30, y0 - 0.04, HOUSE.zWingRearExt, HOUSE.zP1RearRightExt, m.facadeStone, { uvScale: 0.42 });

  // === 2. MEDIANERAS Y FACHADA DELANTERA P1 (urbanizacion_1/2.jpg) ===
  // Medianera oeste y este
  addBoundsBox(g, 0.0, xMin, y0, yRoof, HOUSE.zWingRearExt, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, xMin - 0.01, xMin + 0.005, y0, yCeil, HOUSE.zWingRear, HOUSE.zP1FrontLeft, m.plasterWall, { castShadow: false });
  addBoundsBox(g, xMax, HOUSE.width, y0, yRoof, HOUSE.zP1RearRightExt, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, xMax - 0.005, xMax + 0.01, y0, yCeil, HOUSE.zP1RearRight, HOUSE.zP1FrontRight, m.plasterWall, { castShadow: false });

  // Peto de fachada delantera P1 + barandilla de cristal ahumado oscuro (urbanizacion_1.jpg)
  addBoundsBox(g, 0.0, HOUSE.width, y0, y0 + 0.42, HOUSE.zP1Overhang - 0.22, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, 0.16, HOUSE.width - 0.16, y0 + 0.42, y0 + 1.06, HOUSE.zP1Overhang - 0.12, HOUSE.zP1Overhang - 0.08, m.glassSmoked);
  addBoundsBox(g, 0.16, HOUSE.width - 0.16, y0 + 1.06, y0 + 1.10, HOUSE.zP1Overhang - 0.14, HOUSE.zP1Overhang - 0.06, m.aluminumBlack);

  // Fachada delantera izquierda P1 (Escalera + Baño 1, z = -1.56 exterior / -1.81 interior)
  const p1FrontLeftOpenings = [
    { start: 0.22, end: 0.92, yBottom: y0 + 0.15, yTop: y0 + 2.30 }, // Ventana vertical escalera (0.70 m)
    { start: 2.72, end: 3.42, yBottom: y0 + 1.25, yTop: y0 + 2.22 }, // V3-II Baño 1 (0.70 m)
  ];
  addWallWithOpenings(g, {
    axis: 'x', u0: xMin, u1: 3.65, y0, y1: yCeil, fixedCoord: -1.75, thick: 0.13,
    mat: m.plasterWall, openings: p1FrontLeftOpenings,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: xMin, u1: 3.65, y0, y1: yCeil, fixedCoord: -1.62, thick: 0.13,
    mat: m.darkSlate, uvScale: 0.5, openings: p1FrontLeftOpenings,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 0.22, u1: 0.92, y0: y0 + 0.15, y1: y0 + 2.30, fixedCoord: -1.68,
    mullions: 0, frameMat: m.aluminumBlack, glassMat: m.glassClear,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 2.72, u1: 3.42, y0: y0 + 1.25, y1: y0 + 2.22, fixedCoord: -1.68,
    mullions: 0, frameMat: m.aluminumBlack, glassMat: m.glassFrosted,
  });

  // Retranqueo de 0.80 m entre Baño 1 y Dormitorio 1 (x = 3.55, z = -2.48..-1.56)
  addBoundsBox(g, 3.485, 3.68, y0, yCeil, HOUSE.zP1FrontRight, HOUSE.zP1FrontLeft, m.darkSlate, { uvScale: 0.5 });

  // Fachada delantera derecha P1 (Dormitorio 1 Principal, z = -2.36 exterior / -2.61 interior)
  // Dos grandes balconeras dobles V2-II (1.40 m c/u) separadas 1.05 m (pilar de TV interior)
  const p1FrontRightOpenings = [
    { start: 4.10, end: 5.50, yBottom: y0, yTop: y0 + 2.38 }, // V2-II izquierda (abierta una hoja a Terraza)
    { start: 6.55, end: 7.95, yBottom: y0, yTop: y0 + 2.38 }, // V2-II derecha
  ];
  addWallWithOpenings(g, {
    axis: 'x', u0: 3.55, u1: xMax, y0, y1: yCeil, fixedCoord: -2.55, thick: 0.13,
    mat: m.plasterWall, openings: p1FrontRightOpenings,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: 3.55, u1: xMax, y0, y1: yCeil, fixedCoord: -2.42, thick: 0.13,
    mat: m.darkSlate, uvScale: 0.5, openings: p1FrontRightOpenings,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 4.10, u1: 5.50, y0, y1: y0 + 2.38, fixedCoord: -2.48,
    mullions: 1, frameMat: m.aluminumBlack, glassMat: m.glassClear, slideOpenRatio: 0.5,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 6.55, u1: 7.95, y0, y1: y0 + 2.38, fixedCoord: -2.48,
    mullions: 1, frameMat: m.aluminumBlack, glassMat: m.glassClear,
  });

  // === 3. FACHADA TRASERA P1 (Baño 2, Dormitorio 3 y ala Dormitorio 2, urbanizacion_3.jpg) ===
  // Tramo derecho (Baño 2 + Dormitorio 3, z = -8.56 interior / -8.81 exterior)
  const p1RearRightOpenings = [
    { start: 3.55, end: 4.25, yBottom: y0 + 1.25, yTop: y0 + 2.22 }, // V3-II Baño 2 (0.70 m)
    { start: 6.10, end: 7.50, yBottom: y0 + 0.90, yTop: y0 + 2.30 }, // V6-II Dormitorio 3 (1.40 m, h=0.90)
  ];
  addWallWithOpenings(g, {
    axis: 'x', u0: HOUSE.xP1Dorm2Right, u1: xMax, y0, y1: yCeil, fixedCoord: -8.62, thick: 0.13,
    mat: m.plasterWall, openings: p1RearRightOpenings,
  });
  // Cara exterior con bandas travertino + franja antracita alrededor de huecos (urbanizacion_3.jpg)
  addWallWithOpenings(g, {
    axis: 'x', u0: HOUSE.xP1Dorm2Right, u1: HOUSE.width, y0, y1: y0 + 0.90, fixedCoord: -8.75, thick: 0.13,
    mat: m.facadeStone, uvScale: 0.45, openings: p1RearRightOpenings,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: HOUSE.xP1Dorm2Right, u1: HOUSE.width, y0: y0 + 0.90, y1: y0 + 2.30, fixedCoord: -8.75, thick: 0.13,
    mat: m.darkSlate, uvScale: 0.5, openings: p1RearRightOpenings,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: HOUSE.xP1Dorm2Right, u1: HOUSE.width, y0: y0 + 2.30, y1: yRoof, fixedCoord: -8.75, thick: 0.13,
    mat: m.facadeStone, uvScale: 0.45, openings: p1RearRightOpenings,
  });
  // Peto/jardinera ornamental trasera en hormigón travertino (voladizo no transitable 0.60 m, urbanizacion_3.jpg)
  addBoundsBox(g, HOUSE.xP1Dorm2Right + 0.12, HOUSE.width, y0, y0 + 0.72, HOUSE.zPorchCoverEnd, HOUSE.zPorchCoverEnd + 0.20, m.facadeStone, { uvScale: 0.45 });

  addWindowUnit(g, {
    axis: 'x', u0: 3.55, u1: 4.25, y0: y0 + 1.25, y1: y0 + 2.22, fixedCoord: -8.69,
    mullions: 0, frameMat: m.aluminumBlack, glassMat: m.glassFrosted,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 6.10, u1: 7.50, y0: y0 + 0.90, y1: y0 + 2.30, fixedCoord: -8.69,
    mullions: 1, frameMat: m.aluminumBlack, glassMat: m.glassClear,
  });

  // Ala Dormitorio 2 (sobre Cocina, x = 0.125..2.695 interior, z = -6.96..-12.00)
  // Pared norte Dormitorio 2 (V6-II 1.40 m, h=0.90)
  const dorm2NorthOpen = [{ start: 0.98, end: 2.38, yBottom: y0 + 0.90, yTop: y0 + 2.30 }];
  addWallWithOpenings(g, {
    axis: 'x', u0: xMin, u1: 2.82, y0, y1: yCeil, fixedCoord: -12.06, thick: 0.13,
    mat: m.plasterWall, openings: dorm2NorthOpen,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: 0.0, u1: 2.95, y0, y1: y0 + 0.90, fixedCoord: -12.19, thick: 0.13,
    mat: m.facadeStone, uvScale: 0.45, openings: dorm2NorthOpen,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: 0.0, u1: 2.95, y0: y0 + 0.90, y1: y0 + 2.30, fixedCoord: -12.19, thick: 0.13,
    mat: m.darkSlate, uvScale: 0.5, openings: dorm2NorthOpen,
  });
  addWallWithOpenings(g, {
    axis: 'x', u0: 0.0, u1: 2.95, y0: y0 + 2.30, y1: yRoof, fixedCoord: -12.19, thick: 0.13,
    mat: m.facadeStone, uvScale: 0.45, openings: dorm2NorthOpen,
  });
  addWindowUnit(g, {
    axis: 'x', u0: 0.98, u1: 2.38, y0: y0 + 0.90, y1: y0 + 2.30, fixedCoord: -12.12,
    mullions: 1, frameMat: m.aluminumBlack, glassMat: m.glassClear,
  });
  // Repisa/vuelo ornamental norte bajo Dormitorio 2 (urbanizacion_3.jpg)
  addBoundsBox(g, 0.0, 2.95, y0, y0 + 0.65, -12.60, -12.25, m.facadeStone, { uvScale: 0.45 });

  // Pared este Dormitorio 2 (hacia cubierta sobre porche, ventana 1.40 m, h=0.90)
  const dorm2EastOpen = [{ start: -11.15, end: -9.75, yBottom: y0 + 0.90, yTop: y0 + 2.30 }];
  addWallWithOpenings(g, {
    axis: 'z', u0: HOUSE.zWingRearExt, u1: -8.56, y0, y1: yCeil, fixedCoord: 2.755, thick: 0.12,
    mat: m.plasterWall, openings: dorm2EastOpen,
  });
  addWallWithOpenings(g, {
    axis: 'z', u0: HOUSE.zWingRearExt, u1: -8.56, y0, y1: yRoof, fixedCoord: 2.885, thick: 0.14,
    mat: m.facadeStone, uvScale: 0.45, openings: dorm2EastOpen,
  });
  addWindowUnit(g, {
    axis: 'z', u0: -11.15, u1: -9.75, y0: y0 + 0.90, y1: y0 + 2.30, fixedCoord: 2.82,
    mullions: 1, frameMat: m.aluminumBlack, glassMat: m.glassClear,
  });

  // === 4. TABIQUERÍA INTERIOR PLANTA PRIMERA (según primera_interior.png) ===
  // Tabique este de la Escalera separándola de Baño 1 y Vestidor (x = 1.075, z = -1.81..-5.84)
  addBoundsBox(g, 1.025, 1.125, y0, yCeil, -5.84, -1.81, m.plasterWall);
  // Pequeño peto de vidrio en desembarco del pasillo si hiciera falta (z = -5.84..-6.86 queda abierto)

  // Tabique separador Baño 1 <-> Vestidor (z = -3.64, x = 1.125..3.52)
  addBoundsBox(g, 1.125, 3.54, y0, yCeil, -3.69, -3.59, m.plasterWall);

  // Tabique este de Baño 1 y Vestidor <-> acceso Dormitorio 1 (x = 3.55, z = -1.81..-5.84)
  // Con puerta a Baño 1 (z = -2.65..-3.47) y paso amplio abierto al Vestidor (z = -4.25..-5.20)
  addWallWithOpenings(g, {
    axis: 'z', u0: -5.84, u1: -2.45, y0, y1: yCeil, fixedCoord: 3.55, thick: 0.12,
    mat: m.plasterWall,
    openings: [
      { start: -3.48, end: -2.68, yBottom: y0, yTop: y0 + 2.08 }, // Puerta Baño 1
      { start: -5.18, end: -4.22, yBottom: y0, yTop: y0 + 2.25 }, // Acceso Vestidor
    ],
  });
  addInteriorDoor(g, {
    axis: 'z', hingeU: -3.48, width: 0.80, yFloor: y0, fixedCoord: 3.55,
    openAngle: -1.3, dirSign: 1, frameMat: m.whiteLacquered, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Tabique norte del Vestidor + Entrada a Suite Principal (z = -5.80, x = 1.075..4.68)
  addWallWithOpenings(g, {
    axis: 'x', u0: 1.075, u1: 4.72, y0, y1: yCeil, fixedCoord: -5.80, thick: 0.12,
    mat: m.plasterWall,
    openings: [
      { start: 3.68, end: 4.54, yBottom: y0, yTop: y0 + 2.08 }, // Puerta entrada Dormitorio 1 Principal
    ],
  });
  addInteriorDoor(g, {
    axis: 'x', hingeU: 4.54, width: 0.86, yFloor: y0, fixedCoord: -5.80,
    openAngle: -1.35, dirSign: -1, frameMat: m.whiteLacquered, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Tabique separador Dormitorio 1 Principal <-> Dormitorio 3 Bebé (z = -5.26, x = 4.68..8.975)
  addBoundsBox(g, 4.65, xMax, y0, yCeil, -5.32, -5.20, m.plasterWall);
  // Rincón armario 1.07 m entre Pasillo y Dormitorio 1 (x = 4.68..5.78, z = -5.32..-5.90)
  addBoundsBox(g, 4.65, 4.76, y0, yCeil, -5.92, -5.26, m.plasterWall);
  addBuiltInWardrobe(g, {
    x0: 4.76, x1: 5.83, y0, y1: y0 + 2.50, z0: -5.88, z1: -5.32,
    frontFace: '-z', doorCount: 2, bodyMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Tabique norte del Pasillo (z = -6.91) con puertas a Dormitorio 2 (4 años) y Baño 2
  addWallWithOpenings(g, {
    axis: 'x', u0: xMin, u1: HOUSE.xP1Bath2Right + 0.08, y0, y1: yCeil, fixedCoord: -6.91, thick: 0.12,
    mat: m.plasterWall,
    openings: [
      { start: 1.78, end: 2.62, yBottom: y0, yTop: y0 + 2.08 }, // Puerta Dormitorio 2 (niña 4 años)
      { start: 3.05, end: 3.85, yBottom: y0, yTop: y0 + 2.08 }, // Puerta Baño 2
    ],
  });
  addInteriorDoor(g, {
    axis: 'x', hingeU: 2.62, width: 0.84, yFloor: y0, fixedCoord: -6.91,
    openAngle: 1.32, dirSign: -1, frameMat: m.whiteLacquered, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });
  addInteriorDoor(g, {
    axis: 'x', hingeU: 3.05, width: 0.80, yFloor: y0, fixedCoord: -6.91,
    openAngle: -1.32, dirSign: 1, frameMat: m.whiteLacquered, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Puerta de entrada a Dormitorio 3 (bebé 1 año) desde el extremo este del Pasillo (x = 4.70, z = -5.92..-6.91)
  addWallWithOpenings(g, {
    axis: 'z', u0: -6.91, u1: -5.88, y0, y1: yCeil, fixedCoord: 4.72, thick: 0.12,
    mat: m.plasterWall,
    openings: [
      { start: -6.82, end: -5.98, yBottom: y0, yTop: y0 + 2.08 },
    ],
  });
  addInteriorDoor(g, {
    axis: 'z', hingeU: -6.82, width: 0.84, yFloor: y0, fixedCoord: 4.72,
    openAngle: -1.35, dirSign: 1, frameMat: m.whiteLacquered, leafMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Tabique divisorio Dormitorio 2 <-> Baño 2 (x = 2.76, z = -8.56..-6.91)
  addBoundsBox(g, 2.70, 2.825, y0, yCeil, HOUSE.zP1RearRight, -6.91, m.plasterWall);
  // Tabique divisorio Baño 2 <-> Dormitorio 3 (x = 5.275, z = -8.56..-6.91)
  addBoundsBox(g, 5.225, 5.325, y0, yCeil, HOUSE.zP1RearRight, -6.91, m.plasterWall);

  // Armarios empotrados en Planta Primera según plano:
  // Dormitorio 1 Principal (pared este 2.60 x 0.60 m)
  addBuiltInWardrobe(g, {
    x0: xMax - 0.60, x1: xMax, y0, y1: y0 + 2.55, z0: -5.20, z1: -2.62,
    frontFace: '-x', doorCount: 4, bodyMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });
  // Dormitorio 3 Bebé (pared oeste 1.60 x 0.60 m junto a Baño 2)
  addBuiltInWardrobe(g, {
    x0: 5.325, x1: 5.925, y0, y1: y0 + 2.55, z0: -8.54, z1: -6.94,
    frontFace: '+x', doorCount: 3, bodyMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });
  // Dormitorio 2 Infantil 4 años (esquina suroeste: 1.26 m oeste + 0.87 m sur)
  addBuiltInWardrobe(g, {
    x0: xMin, x1: xMin + 0.60, y0, y1: y0 + 2.55, z0: -8.30, z1: -7.04,
    frontFace: '+x', doorCount: 2, bodyMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });
  addBuiltInWardrobe(g, {
    x0: xMin + 0.64, x1: xMin + 1.51, y0, y1: y0 + 2.55, z0: -7.54, z1: -6.97,
    frontFace: '-z', doorCount: 2, bodyMat: m.whiteLacquered, handleMat: m.matteBlackMetal,
  });

  // Revestimiento cerámico en paredes de Baño 1 y Baño 2
  addBoundsBox(g, 1.13, 1.145, y0, y0 + 2.35, -3.58, -1.82, m.bathAccent, { uvScale: 0.9, castShadow: false });
  addBoundsBox(g, 1.13, 3.48, y0, y0 + 2.35, -3.585, -3.57, m.bathTile, { uvScale: 0.9, castShadow: false });
  addBoundsBox(g, 5.205, 5.22, y0, y0 + 2.35, -8.55, -6.97, m.bathAccent, { uvScale: 0.9, castShadow: false });
  addBoundsBox(g, 2.83, 2.845, y0, y0 + 2.35, -8.55, -6.97, m.bathTile, { uvScale: 0.9, castShadow: false });

  // === 5. TECHOS P1, FALSOS TECHOS Y CUBIERTA PLANA CON GRAVA (urbanizacion_2/3.jpg) ===
  // Forjado de cubierta sobre cuerpo principal + porche delantero (retranqueado 0.04 m tras viga travertino)
  addBoundsBox(g, 0.02, HOUSE.width - 0.02, yCeil, yRoof - 0.02, HOUSE.zP1RearRightExt + 0.02, HOUSE.zP1Overhang - 0.28, m.plasterCeiling);
  // Cubierta sobre ala Dormitorio 2
  addBoundsBox(g, 0.02, 2.93, yCeil, yRoof - 0.02, HOUSE.zWingRearExt + 0.02, HOUSE.zP1RearRightExt + 0.02, m.plasterCeiling);

  // Viga de coronación de fachada delantera en piedra travertino (marco arquitectónico continuo urbanizacion_1.jpg)
  addBoundsBox(g, 0.0, HOUSE.width, yCeil - 0.08, HOUSE.yParapetTop, HOUSE.zP1Overhang - 0.28, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });

  // Falsos techos P1: Pasillo (2.35 m), Baño 1 (2.35 m), Baño 2 (2.35 m), Vestidor (2.30 m)
  addBoundsBox(g, 1.05, 4.72, y0 + HOUSE.hP1Bath, yCeil, -6.90, -5.82, m.plasterCeiling);
  addBoundsBox(g, 1.12, 3.50, y0 + HOUSE.hP1Bath, yCeil, -3.60, -1.80, m.plasterCeiling);
  addBoundsBox(g, 1.12, 3.50, y0 + HOUSE.hP1Dressing, yCeil, -5.78, -3.68, m.plasterCeiling);
  addBoundsBox(g, 2.82, 5.23, y0 + HOUSE.hP1Bath, yCeil, HOUSE.zP1RearRight, -6.92, m.plasterCeiling);

  // Grava de cubierta plana y petos perimetrales de piedra (urbanizacion_2.jpg)
  addBoundsBox(g, 0.25, HOUSE.width - 0.25, yRoof, yRoof + 0.06, HOUSE.zP1RearRightExt + 0.25, HOUSE.zP1Overhang - 0.28, m.gravel, { uvScale: 0.9, castShadow: false });
  addBoundsBox(g, 0.25, 2.75, yRoof, yRoof + 0.06, HOUSE.zWingRearExt + 0.25, HOUSE.zP1RearRightExt + 0.25, m.gravel, { uvScale: 0.9, castShadow: false });
  // Petos laterales y traseros de cubierta
  addBoundsBox(g, 0.0, 0.25, yRoof, HOUSE.yParapetTop, HOUSE.zWingRearExt, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, HOUSE.width - 0.25, HOUSE.width, yRoof, HOUSE.yParapetTop, HOUSE.zP1RearRightExt, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, 2.75, HOUSE.width, yRoof, HOUSE.yParapetTop, HOUSE.zP1RearRightExt, HOUSE.zP1RearRightExt + 0.25, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, 0.0, 2.95, yRoof, HOUSE.yParapetTop, HOUSE.zWingRearExt, HOUSE.zWingRearExt + 0.25, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, 2.72, 2.95, yRoof, HOUSE.yParapetTop, HOUSE.zWingRearExt, HOUSE.zP1RearRightExt + 0.25, m.facadeStone, { uvScale: 0.42 });
  // Shunt / chimenea arquitectónica en cubierta (urbanizacion_2/3.jpg)
  addBox(g, 0.65, 0.72, 0.45, 2.25, yRoof + 0.36, -6.5, m.facadeStone, { uvScale: 0.5 });

  // Focos LED empotrados en techos P1
  const spotsP1 = [
    [2.3, y0 + 2.345, -6.35], [3.9, y0 + 2.345, -6.35], // Pasillo
    [2.3, y0 + 2.295, -4.70],                            // Vestidor
    [2.3, y0 + 2.345, -2.70],                            // Baño 1
    [4.0, y0 + 2.345, -7.75],                            // Baño 2
    [6.1, yCeil - 0.005, -3.9],                          // Dormitorio 1
    [1.4, yCeil - 0.005, -9.6],                          // Dormitorio 2
    [7.2, yCeil - 0.005, -6.9],                          // Dormitorio 3
  ];
  for (const [sx, sy, sz] of spotsP1) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 12), m.ledWarm);
    spot.position.set(sx, sy, sz);
    g.add(spot);
  }

  parent.add(g);
}

/**
 * Punto de entrada: construye la estructura completa de las 3 plantas y escaleras.
 */
export function buildArchitecture(scene, materials) {
  const archGroup = new THREE.Group();
  archGroup.name = 'ArquitecturaVivienda6';

  buildSotano(archGroup, materials);
  buildPlantaBaja(archGroup, materials);
  buildPlantaPrimeraYCubierta(archGroup, materials);
  buildStaircases(archGroup, materials);

  scene.add(archGroup);
  return archGroup;
}
