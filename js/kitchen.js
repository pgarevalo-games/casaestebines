/**
 * kitchen.js — Cocina fotorrealista fiel a assets/cocina_idea.jpg y assets/planos.pdf.
 *
 * Dimensiones exactas: 3.56 m (X: 0.125..3.685) x 5.03 m (Z: -6.96..-12.00), H = 2.45 m.
 * Equipamiento numerado según cocina_idea.jpg:
 *   1. Frigorífico columna acero inox (60 cm) en entrada pared izquierda
 *   2. Columna Horno + Microondas integrados en cristal negro (60 cm)
 *   3. Lavadora bajo encimera (60 cm)
 *   4. Mueble de almacenaje (60 cm) + muebles altos con tira LED cálida inferior
 *   5. Placa de inducción negra (60 cm) en pared izquierda + campana integrada
 *   6. Zona de preparación / rincón L con encimera de cuarzo blanco Calacatta
 *   7. Fregadero bajo encimera (80 cm) + grifo negro mate bajo ventana panorámica V8-II
 *   8. Lavavajillas integrado (60 cm) + 9. Mueble bajo almacenaje (60 cm)
 *  10. Isla central sin vitro (90 x 180 cm) con encimera bicolor mármol + barra de roble
 *      natural, 4 taburetes tapizados con patas de roble, bol de limones y florero verde
 *  TV: Televisor mural 43" (96 x 56 cm) en pared derecha frente a la isla, cableado oculto.
 */

import * as THREE from './vendor/three.module.min.js';
import { HOUSE } from './config.js';
import { addBox, addBoundsBox, addPottedPlant } from './geometry-helpers.js';

function addBarStool(parent, x, y, z, m) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  // Orientado mirando hacia la isla (-X): respaldo en el lado este (+X)
  g.rotation.y = -Math.PI * 0.5;

  const seatH = 0.65;
  // 4 patas cónicas finas de roble natural
  const legs = [
    [-0.15, -0.15, 0.05, -0.05],
    [0.15, -0.15, -0.05, -0.05],
    [-0.15, 0.15, 0.05, 0.05],
    [0.15, 0.15, -0.05, 0.05],
  ];
  for (const [lx, lz, rz, rx] of legs) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.017, seatH, 8), m.oakFurniture);
    leg.position.set(lx, seatH * 0.5, lz);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true;
    g.add(leg);
  }
  // Reposapiés horizontal fino
  addBox(g, 0.30, 0.014, 0.014, 0, 0.24, 0.14, m.oakFurniture);
  addBox(g, 0.30, 0.014, 0.014, 0, 0.24, -0.14, m.oakFurniture);
  addBox(g, 0.014, 0.014, 0.28, -0.14, 0.24, 0, m.oakFurniture);
  addBox(g, 0.014, 0.014, 0.28, 0.14, 0.24, 0, m.oakFurniture);

  // Asiento redondeado en lino arena
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.18, 0.05, 18), m.sofaFabric);
  seat.position.set(0, seatH + 0.025, 0);
  seat.castShadow = true;
  g.add(seat);

  // Respaldo envolvente curvado bajo (idéntico a los taburetes nórdicos de cocina_idea.jpg)
  const backArc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.20, 0.20, 18, 1, true, Math.PI * 0.62, Math.PI * 0.76),
    m.sofaFabric
  );
  backArc.material = m.sofaFabric.clone();
  backArc.material.side = THREE.DoubleSide;
  backArc.position.set(0, seatH + 0.14, 0.01);
  g.add(backArc);

  parent.add(g);
}

export function buildKitchen(scene, m) {
  const g = new THREE.Group();
  g.name = 'Cocina';

  const y0 = HOUSE.yP0;          // +0.93
  const xLeft = HOUSE.xMin;      // 0.125
  const xRight = HOUSE.xKitchenRight; // 3.685
  const zNorth = HOUSE.zWingRear;     // -12.00
  const cabH = 0.88;             // Altura muebles bajos
  const counterTop = y0 + 0.91;  // Altura final encimera (91 cm)
  const ceilH = y0 + HOUSE.hP0Kitchen; // y0 + 2.45

  // =========================================================================
  // 1. PARED IZQUIERDA (X = 0.125..0.745, de Sur a Norte según cocina_idea.jpg)
  // =========================================================================

  // [1] Frigorífico columna acero inoxidable (60 cm: z = -7.06 .. -7.70)
  // Mueble alto sobre frigorífico
  addBoundsBox(g, xLeft, xLeft + 0.62, y0 + 2.02, ceilH, -7.72, -7.04, m.kitchenCabinet);
  // Cuerpo inox frigorífico combi
  addBoundsBox(g, xLeft + 0.02, xLeft + 0.64, y0 + 0.02, y0 + 2.00, -7.70, -7.06, m.stainlessSteel);
  // Ranura separación puertas nevera / congelador + tiradores finos integrados
  addBox(g, 0.01, 0.015, 0.62, xLeft + 0.642, y0 + 0.72, -7.38, m.aluminumBlack, { castShadow: false });
  addBox(g, 0.022, 0.42, 0.018, xLeft + 0.655, y0 + 1.15, -7.12, m.chrome);
  addBox(g, 0.022, 0.28, 0.018, xLeft + 0.655, y0 + 0.50, -7.12, m.chrome);

  // [2] Columna Horno + Microondas (60 cm: z = -7.72 .. -8.36)
  addBoundsBox(g, xLeft, xLeft + 0.62, y0, ceilH, -8.36, -7.72, m.kitchenCabinet);
  // Zócalo inferior recedido
  addBoundsBox(g, xLeft, xLeft + 0.58, y0, y0 + 0.10, -8.36, -7.72, m.matteBlackMetal);
  // Horno empotrado cristal negro (y = 0.85 .. 1.44 sobre suelo)
  addBoundsBox(g, xLeft + 0.59, xLeft + 0.635, y0 + 0.84, y0 + 1.44, -8.33, -7.75, m.blackGlassAppliance);
  addBox(g, 0.025, 0.022, 0.46, xLeft + 0.655, y0 + 1.36, -8.04, m.stainlessSteel); // Tirador horno
  // Microondas empotrado encima (y = 1.47 .. 1.85)
  addBoundsBox(g, xLeft + 0.59, xLeft + 0.635, y0 + 1.47, y0 + 1.85, -8.33, -7.75, m.blackGlassAppliance);
  addBox(g, 0.012, 0.015, 0.12, xLeft + 0.64, y0 + 1.66, -7.84, m.ledNeutral, { castShadow: false });

  // [3] Lavadora integrada / vista bajo encimera (60 cm: z = -8.36 .. -8.98, fiel al render cocina_idea.jpg)
  addBoundsBox(g, xLeft + 0.015, xLeft + 0.60, y0 + 0.005, y0 + 0.86, -8.97, -8.37, m.whiteLacquered);
  // Puerta ojo de buey lavadora + panel de control superior
  const drumRing = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.03, 20), m.aluminumBlack);
  drumRing.rotation.z = Math.PI * 0.5;
  drumRing.position.set(xLeft + 0.605, y0 + 0.44, -8.67);
  g.add(drumRing);
  const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.035, 18), m.blackGlassAppliance);
  drumGlass.rotation.z = Math.PI * 0.5;
  drumGlass.position.set(xLeft + 0.61, y0 + 0.44, -8.67);
  g.add(drumGlass);
  addBox(g, 0.015, 0.08, 0.52, xLeft + 0.605, y0 + 0.78, -8.67, m.kitchenCabinet, { castShadow: false });

  // [4, 5, 6] Muebles bajos pared izquierda (desde z = -8.98 hasta esquina norte -11.39 sin solapar con mueble norte)
  addBoundsBox(g, xLeft + 0.01, xLeft + 0.60, y0 + 0.10, y0 + cabH - 0.002, zNorth + 0.61, -8.98, m.kitchenCabinet);
  addBoundsBox(g, xLeft + 0.01, xLeft + 0.54, y0 + 0.002, y0 + 0.10, zNorth + 0.61, -8.98, m.kitchenCabinet);
  // Líneas de módulos sin tirador (sistema gola horizontal y verticales)
  addBoundsBox(g, xLeft + 0.598, xLeft + 0.606, y0 + cabH - 0.04, y0 + cabH - 0.015, zNorth + 0.61, -8.98, m.matteBlackMetal, { castShadow: false });
  for (const mz of [-9.58, -10.18, -10.80]) {
    addBox(g, 0.006, cabH - 0.12, 0.006, xLeft + 0.604, y0 + 0.48, mz, m.matteBlackMetal, { castShadow: false });
  }

  // Encimera Calacatta continua en pared izquierda (z = -8.36 .. -11.37 sin solapar con encimera norte)
  addBoundsBox(g, xLeft + 0.008, xLeft + 0.63, y0 + cabH, counterTop, zNorth + 0.635, -8.365, m.marbleCounter, { uvScale: 0.7 });
  // Salpicadero / frontal de pared en el mismo cuarzo Calacatta hasta los muebles altos
  addBoundsBox(g, xLeft + 0.008, xLeft + 0.028, counterTop + 0.002, y0 + 1.495, zNorth + 0.635, -8.365, m.marbleCounter, { uvScale: 0.7, castShadow: false });

  // [5] Placa de inducción negra en pared izquierda (60 cm: z = -9.58 .. -10.18)
  addBoundsBox(g, xLeft + 0.08, xLeft + 0.58, counterTop + 0.002, counterTop + 0.01, -10.18, -9.58, m.blackGlassAppliance, { castShadow: false });
  // Zonas de cocción sutiles
  for (const [bx, bz, r] of [
    [xLeft + 0.22, -9.74, 0.085],
    [xLeft + 0.43, -9.74, 0.065],
    [xLeft + 0.23, -10.02, 0.075],
    [xLeft + 0.42, -10.01, 0.095],
  ]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.005, r, 24), m.stainlessSteel);
    ring.rotation.x = -Math.PI * 0.5;
    ring.position.set(bx, counterTop + 0.013, bz);
    g.add(ring);
  }

  // Muebles altos pared izquierda (z = -8.365 .. -11.96, y = 1.50 .. techo 2.44) + LED inferior cálido
  addBoundsBox(g, xLeft + 0.008, xLeft + 0.36, y0 + 1.50, ceilH - 0.008, -11.96, -8.365, m.kitchenCabinet);
  // Tira LED indirecta cálida bajo muebles altos (fiel al ambiente cálido de cocina_idea.jpg)
  addBoundsBox(g, xLeft + 0.16, xLeft + 0.20, y0 + 1.488, y0 + 1.498, -11.60, -8.40, m.ledWarm, { castShadow: false });

  // =========================================================================
  // 2. PARED NORTE BAJO VENTANA PANORÁMICA V8-II (Z = -11.40 .. -12.00)
  // =========================================================================
  // [6-9] Muebles bajos de pared a pared (x = 0.135 .. 3.675)
  addBoundsBox(g, xLeft + 0.01, xRight - 0.01, y0 + 0.10, y0 + cabH - 0.002, zNorth + 0.01, zNorth + 0.60, m.kitchenCabinet);
  addBoundsBox(g, xLeft + 0.01, xRight - 0.01, y0 + 0.002, y0 + 0.10, zNorth + 0.01, zNorth + 0.54, m.kitchenCabinet);
  addBoundsBox(g, xLeft + 0.61, xRight - 0.01, y0 + cabH - 0.04, y0 + cabH - 0.015, zNorth + 0.598, zNorth + 0.606, m.matteBlackMetal, { castShadow: false });
  for (const mx of [1.45, 2.28, 2.94]) {
    addBox(g, 0.006, cabH - 0.12, 0.006, mx, y0 + 0.48, zNorth + 0.604, m.matteBlackMetal, { castShadow: false });
  }

  // Encimera Calacatta norte (dejando hueco limpio para el fregadero sin caras coplanares)
  const sinkX0 = 1.56, sinkX1 = 2.22;
  addBoundsBox(g, xLeft + 0.008, sinkX0, y0 + cabH, counterTop, zNorth + 0.008, zNorth + 0.632, m.marbleCounter, { uvScale: 0.7 });
  addBoundsBox(g, sinkX1, xRight - 0.008, y0 + cabH, counterTop, zNorth + 0.008, zNorth + 0.632, m.marbleCounter, { uvScale: 0.7 });
  addBoundsBox(g, sinkX0, sinkX1, y0 + cabH, counterTop, zNorth + 0.008, zNorth + 0.10, m.marbleCounter, { uvScale: 0.7 });
  addBoundsBox(g, sinkX0, sinkX1, y0 + cabH, counterTop, zNorth + 0.52, zNorth + 0.632, m.marbleCounter, { uvScale: 0.7 });

  // [7] Fregadero bajo encimera (80 cm) + grifo negro mate de caño alto bajo ventana
  addBoundsBox(g, sinkX0, sinkX1, y0 + cabH - 0.14, y0 + cabH + 0.005, zNorth + 0.10, zNorth + 0.52, m.matteBlackMetal);
  // Grifo cuello de cisne negro mate
  const tapX = (sinkX0 + sinkX1) * 0.5;
  const tapZ = zNorth + 0.06;
  const tapStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.28, 12), m.matteBlackMetal);
  tapStem.position.set(tapX, counterTop + 0.14, tapZ);
  g.add(tapStem);
  const tapArch = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.013, 10, 18, Math.PI), m.matteBlackMetal);
  tapArch.position.set(tapX, counterTop + 0.28, tapZ + 0.085);
  tapArch.rotation.y = Math.PI * 0.5;
  g.add(tapArch);

  // Plantas aromáticas verdes a ambos lados del ventanal (idéntico a cocina_idea.jpg)
  addPottedPlant(g, xLeft + 0.66, counterTop, zNorth + 0.24, 0.92, m.ceramicWhite, m.soil, m.foliageMid, false);
  addPottedPlant(g, xRight - 0.34, counterTop, zNorth + 0.24, 0.95, m.ceramicWhite, m.soil, m.foliageMid, false);

  // =========================================================================
  // 3. [10] ISLA CENTRAL SIN VITRO (90 x 180 cm, encimera bicolor mármol + roble)
  // =========================================================================
  const islX0 = 1.66, islX1 = 2.56; // 0.90 m ancho (paso 0.94 m izq, 1.12 m der)
  const islZ0 = -10.32, islZ1 = -8.52; // 1.80 m largo (paso 1.08 m fondo, 1.56 m entrada)

  // Cuerpo de almacenaje bajo en cashmere mate (0.60 m ancho bajo zona mármol, deja vuelo para rodillas a la derecha)
  addBoundsBox(g, islX0 + 0.02, islX0 + 0.60, y0 + 0.08, y0 + cabH, islZ0 + 0.02, islZ1 - 0.02, m.kitchenCabinet);
  addBoundsBox(g, islX0 + 0.05, islX0 + 0.58, y0, y0 + 0.08, islZ0 + 0.05, islZ1 - 0.05, m.kitchenCabinet);

  // Encimera bicolor exacta de cocina_idea.jpg:
  // - Mitad izquierda (0.56 m): Cuarzo blanco Calacatta + cascada lateral sutil
  addBoundsBox(g, islX0, islX0 + 0.56, y0 + cabH, counterTop + 0.01, islZ0, islZ1, m.marbleCounter, { uvScale: 0.65 });
  // - Mitad derecha (0.34 m vuelo barra desayuno): Madera de roble natural cálido
  addBoundsBox(g, islX0 + 0.56, islX1, y0 + cabH, counterTop + 0.01, islZ0, islZ1, m.oakFurniture, { uvScale: 0.7 });

  // 4 taburetes de madera de roble y asiento arena en el lado derecho (Este) de la isla
  for (const sz of [-8.80, -9.20, -9.60, -10.00]) {
    addBarStool(g, islX1 + 0.14, y0, sz, m);
  }

  // Detalles sobre la isla (exactos a cocina_idea.jpg): frutero con limones + florero de vidrio con hojas verdes
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.08, 0.07, 16), m.ceramicWhite);
  bowl.position.set(islX0 + 0.44, counterTop + 0.045, -9.18);
  bowl.castShadow = true;
  g.add(bowl);
  const lemonMat = new THREE.MeshStandardMaterial({ color: '#e6c54a', roughness: 0.45 });
  for (const [lx, lz] of [[-0.04, -0.02], [0.04, 0.02], [0.0, 0.04], [-0.02, -0.05]]) {
    const lemon = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), lemonMat);
    lemon.scale.set(1.25, 0.9, 0.9);
    lemon.position.set(islX0 + 0.44 + lx, counterTop + 0.075, -9.18 + lz);
    g.add(lemon);
  }
  addPottedPlant(g, islX0 + 0.42, counterTop + 0.01, -9.55, 0.95, m.glassClear, m.soil, m.foliageMid, false);

  // =========================================================================
  // 4. TELEVISOR MURAL 43" EN PARED DERECHA (fiel a cocina_idea.jpg)
  // =========================================================================
  const tvZ = -9.42;
  const tvY = y0 + 1.38;
  // Marco ultrafino negro adosado a pared este (x = 3.685)
  addBox(g, 0.032, 0.56, 0.96, xRight - 0.022, tvY, tvZ, m.aluminumBlack);
  // Pantalla con paisaje sereno
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.52), m.tvScreen);
  screen.position.set(xRight - 0.04, tvY, tvZ);
  screen.rotation.y = -Math.PI * 0.5;
  g.add(screen);

  scene.add(g);
  return g;
}
