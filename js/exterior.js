/**
 * exterior.js — Urbanización, fachada adosada vecina, accesos, jardines y entorno realista.
 *
 * Basado fielmente en assets/urbanizacion_1.jpg, 2.jpg y 3.jpg y assets/planos.pdf:
 *   - Jardín delantero (26.70 m²), rampa peatonal al 4% (+0.185 -> +0.326 m),
 *     3 peldaños exteriores hacia la Terraza Sobreelevada (+0.93 m, 20.99 m²).
 *   - Muretes de hormigón visto + cerramiento de vidrio ahumado oscuro + cancela peatonal.
 *   - Porche cubierto + Patio trasero sobreelevado (75.42 m²), escalera de salida exterior,
 *     tumbona blanca, macetero lavanda y vegetación sobria (cipreses, palmitos, gramíneas).
 *   - Viviendas adosadas colindantes (nº 4, 5, 7 y 8) para inmersión arquitectónica total.
 *   - Calle asfaltada, acera pavimentada, farolas contemporáneas y horizonte arbolado.
 */

import * as THREE from './vendor/three.module.min.js';
import { HOUSE } from './config.js';
import { addBox, addBoundsBox } from './geometry-helpers.js';

/** Ciprés italiano esbelto con copa orgánica tupida (clave en urbanizacion_1/2/3.jpg) */
function addCypress(parent, x, y, z, height = 4.6, m) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.75, 8), m.woodDark);
  trunk.position.y = 0.36;
  trunk.castShadow = true;
  g.add(trunk);

  // Racimos orgánicos ascendentes para silueta natural mediterránea (sin aspecto cónico rígido)
  const tiers = 14;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const envelope = Math.sin(Math.pow(t, 0.65) * Math.PI * 0.92);
    const maxR = (0.36 * envelope + 0.09 * (1 - t)) * (height / 4.6);
    const ty = 0.62 + t * (height - 0.85);
    const puffs = t > 0.8 ? 1 : 3;
    for (let p = 0; p < puffs; p++) {
      const ang = i * 2.1 + (p / puffs) * Math.PI * 2;
      const offset = puffs === 1 ? 0 : maxR * 0.35;
      const r = maxR * (puffs === 1 ? 0.95 : 0.72 + (p % 2) * 0.14);
      const puff = new THREE.Mesh(
        new THREE.DodecahedronGeometry(r, 1),
        (i + p) % 2 === 0 ? m.foliageDark : m.foliageMid
      );
      puff.scale.set(0.85, 1.45, 0.85);
      puff.position.set(Math.cos(ang) * offset, ty, Math.sin(ang) * offset);
      puff.castShadow = true;
      puff.receiveShadow = true;
      g.add(puff);
    }
  }
  parent.add(g);
}

/** Palmito / palmera enana ornamental (urbanizacion_1/3.jpg) */
function addDwarfPalm(parent, x, y, z, scale = 1.0, m) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const fronds = 13;
  for (let i = 0; i < fronds; i++) {
    const ang = (i / fronds) * Math.PI * 2 + (i % 3) * 0.2;
    const tilt = 0.38 + (i % 3) * 0.28;
    const len = (0.68 + (i % 2) * 0.22) * scale;
    const frond = new THREE.Mesh(
      new THREE.ConeGeometry(0.14 * scale, len, 4),
      i % 2 === 0 ? m.foliageMid : m.foliageSoft
    );
    frond.scale.set(1.0, 1.0, 0.25);
    frond.position.set(
      Math.cos(ang) * Math.sin(tilt) * len * 0.45,
      0.10 + Math.cos(tilt) * len * 0.46,
      Math.sin(ang) * Math.sin(tilt) * len * 0.45
    );
    frond.rotation.order = 'YXZ';
    frond.rotation.y = -ang + Math.PI * 0.5;
    frond.rotation.x = tilt;
    frond.castShadow = true;
    g.add(frond);
  }
  parent.add(g);
}

/** Macizo de gramínea ornamental rosada / arbusto bajo (urbanizacion_1.jpg) */
function addOrnamentalShrub(parent, x, y, z, radius = 0.42, mat, m) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const r = radius * (0.45 + (i % 3) * 0.14);
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat || m.foliageSoft);
    puff.scale.set(1, 0.72, 1);
    puff.position.set(Math.cos(a) * radius * 0.42, r * 0.55, Math.sin(a) * radius * 0.42);
    puff.castShadow = true;
    puff.receiveShadow = true;
    g.add(puff);
  }
  parent.add(g);
}

/** Árbol urbano de copa redondeada para fondo de urbanización (urbanizacion_2.jpg) */
function addStreetTree(parent, x, y, z, scale = 1.0, m) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.18 * scale, 2.3 * scale, 8), m.woodDark);
  trunk.position.y = 1.15 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const offsets = [
    [0, 3.1, 0, 1.35],
    [0.65, 2.8, 0.4, 1.0],
    [-0.6, 2.75, -0.35, 1.05],
    [0.15, 3.65, -0.2, 0.95],
  ];
  for (const [ox, oy, oz, r] of offsets) {
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r * scale, 1),
      oy > 3.2 ? m.foliageSoft : m.foliageMid
    );
    crown.position.set(ox * scale, oy * scale, oz * scale);
    crown.castShadow = true;
    g.add(crown);
  }
  parent.add(g);
}

/** Farola urbana moderna curvada (visible en urbanizacion_2.jpg y 3.jpg) */
function addStreetLamp(parent, x, y, z, m) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.09, 6.2, 10), m.matteBlackMetal);
  pole.position.y = 3.1;
  pole.castShadow = true;
  g.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.3), m.matteBlackMetal);
  arm.position.set(0, 6.18, 0.55);
  arm.rotation.x = 0.12;
  g.add(arm);

  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.07, 0.46), m.aluminumBlack);
  lampHead.position.set(0, 6.12, 1.15);
  g.add(lampHead);

  parent.add(g);
}

/**
 * Construye el acceso frontal, Jardín Delantero y Terraza Sobreelevada de Vivienda Nº 6.
 */
function buildFrontYard(parent, m) {
  const g = new THREE.Group();
  g.name = 'ExteriorDelantero';

  const yP0 = HOUSE.yP0; // +0.93

  // --- TERRAZA SOBREELEVADA (+0.93 m, 8.85 x 2.37 m = 20.99 m²) ---
  addBoundsBox(g, HOUSE.xMin, HOUSE.xMax, 0.0, yP0 - 0.03, 0.0, HOUSE.zTerraceFront, m.castConcrete, { uvScale: 0.45 });
  addBoundsBox(g, HOUSE.xMin, HOUSE.xMax, yP0 - 0.03, yP0, 0.0, HOUSE.zTerraceFront, m.outdoorTile, { uvScale: 0.85 });

  // Muro de piedra + vidrio ahumado separando terraza sobreelevada del jardín delantero (lado derecho)
  addBoundsBox(g, 1.85, HOUSE.xMax, 0.0, yP0 + 0.45, HOUSE.zTerraceFront, HOUSE.zTerraceFront + 0.22, m.facadeStone, { uvScale: 0.45 });
  addBoundsBox(g, 1.85, HOUSE.xMax, yP0 + 0.45, yP0 + 0.92, HOUSE.zTerraceFront + 0.09, HOUSE.zTerraceFront + 0.13, m.glassSmoked);
  addBoundsBox(g, 1.85, HOUSE.xMax, yP0 + 0.92, yP0 + 0.96, HOUSE.zTerraceFront + 0.07, HOUSE.zTerraceFront + 0.15, m.aluminumBlack);

  // Muros divisorios laterales entre viviendas en terraza sobreelevada (piedra + mampara vidrio ahumado)
  for (const wx of [0.0, HOUSE.width - 0.22]) {
    addBoundsBox(g, wx, wx + 0.22, 0.0, yP0 + 0.55, 0.0, HOUSE.zTerraceFront + 0.22, m.facadeStone, { uvScale: 0.45 });
    addBoundsBox(g, wx + 0.09, wx + 0.13, yP0 + 0.55, yP0 + 1.48, 0.0, HOUSE.zTerraceFront + 0.15, m.glassSmoked);
    addBoundsBox(g, wx + 0.07, wx + 0.15, yP0 + 1.48, yP0 + 1.52, 0.0, HOUSE.zTerraceFront + 0.15, m.aluminumBlack);
  }

  // --- ESCALERA EXTERIOR (3 peldaños de +0.326 m a +0.93 m) + RAMPA PEATONAL 4% (+0.185 -> +0.326 m) ---
  // Situados a la izquierda (x = 0.15..1.85, ancho 1.70 m)
  const extSteps = 3;
  const stepRise = (yP0 - HOUSE.yRampTop) / extSteps; // ~0.201 m
  const stepRun = 0.28;
  for (let i = 0; i < extSteps; i++) {
    const syTop = yP0 - (i + 1) * stepRise;
    const sz0 = HOUSE.zTerraceFront + i * stepRun;
    const sz1 = sz0 + stepRun;
    addBoundsBox(g, 0.15, 1.85, 0.0, syTop, sz0, sz1, m.outdoorTile, { uvScale: 0.85 });
  }
  // Rampa de acceso peatonal (PTE 4%, z = 3.21 .. 5.92, y = 0.326 -> 0.185)
  const rampLen = 5.92 - 3.21;
  const rampSlope = Math.atan2(HOUSE.yRampTop - HOUSE.yGate, rampLen);
  const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.30, rampLen), m.outdoorTile);
  rampMesh.position.set(1.00, (HOUSE.yRampTop + HOUSE.yGate) * 0.5 - 0.15, (3.21 + 5.92) * 0.5);
  rampMesh.rotation.x = rampSlope;
  rampMesh.receiveShadow = true;
  g.add(rampMesh);
  // Escalón umbral cancela calle (+0.00 -> +0.185 m)
  addBoundsBox(g, 0.15, 1.85, 0.0, HOUSE.yGate, 5.90, 6.22, m.outdoorTile, { uvScale: 0.85 });

  // --- JARDÍN DELANTERO (S.26.70 m², x = 1.85..8.975, z = 2.59..5.90) ---
  addBoundsBox(g, 1.85, HOUSE.xMax, 0.0, 0.24, HOUSE.zTerraceFront + 0.22, HOUSE.zGardenFront, m.grass, { uvScale: 0.65, castShadow: false });
  // Murete de borde entre rampa y césped
  addBoundsBox(g, 1.80, 1.92, 0.0, 0.50, HOUSE.zTerraceFront + 0.22, HOUSE.zGardenFront, m.castConcrete, { uvScale: 0.5 });

  // --- VALLA DE CALLE (hormigón visto con tirantes + vidrio ahumado + cancela abierta, urbanizacion_1.jpg) ---
  // Muro hormigón calle desde x = 1.85 hasta 9.10
  addBoundsBox(g, 1.85, HOUSE.width, 0.0, 0.86, HOUSE.zStreetWall - 0.10, HOUSE.zStreetWall + 0.10, m.castConcrete, { uvScale: 0.5 });
  // Pilares de hormigón cada ~2.4 m
  for (const px of [0.12, 1.88, 4.30, 6.70, HOUSE.width - 0.12]) {
    addBox(g, 0.24, 1.62, 0.24, px, 0.81, HOUSE.zStreetWall, m.castConcrete, { uvScale: 0.5 });
  }
  // Paneles de vidrio ahumado sobre el muro de hormigón
  addBoundsBox(g, 2.00, HOUSE.width - 0.24, 0.86, 1.56, HOUSE.zStreetWall - 0.02, HOUSE.zStreetWall + 0.02, m.glassSmoked);
  addBoundsBox(g, 2.00, HOUSE.width - 0.24, 1.56, 1.60, HOUSE.zStreetWall - 0.04, HOUSE.zStreetWall + 0.04, m.aluminumBlack);

  // Cancela peatonal abierta suavemente hacia dentro con marco perimetral fino y panel ahumado
  const gatePivot = new THREE.Group();
  gatePivot.position.set(0.28, 0.18, HOUSE.zStreetWall);
  gatePivot.rotation.y = 1.25;
  addBox(gatePivot, 1.38, 0.05, 0.045, 0.69, 1.38, 0, m.aluminumBlack);
  addBox(gatePivot, 1.38, 0.05, 0.045, 0.69, 0.04, 0, m.aluminumBlack);
  addBox(gatePivot, 0.05, 1.38, 0.045, 0.025, 0.70, 0, m.aluminumBlack);
  addBox(gatePivot, 0.05, 1.38, 0.045, 1.355, 0.70, 0, m.aluminumBlack);
  addBox(gatePivot, 1.28, 1.28, 0.018, 0.69, 0.71, 0, m.glassSmoked);
  g.add(gatePivot);

  // Muros divisorios laterales del jardín delantero (x = 0.0 y x = 9.10)
  for (const wx of [0.0, HOUSE.width - 0.20]) {
    addBoundsBox(g, wx, wx + 0.20, 0.0, 0.90, HOUSE.zTerraceFront + 0.22, HOUSE.zStreetWall, m.castConcrete, { uvScale: 0.5 });
    addBoundsBox(g, wx + 0.08, wx + 0.12, 0.90, 1.56, HOUSE.zTerraceFront + 0.22, HOUSE.zStreetWall, m.glassSmoked);
  }

  // Vegetación delantera (fiel a urbanizacion_1.jpg y 2.jpg)
  addCypress(g, 8.25, 0.24, 3.25, 4.9, m);
  addDwarfPalm(g, 7.65, 0.24, 4.65, 1.05, m);
  addOrnamentalShrub(g, 5.20, 0.24, 4.35, 0.48, m.ornamentalGrassPink, m);
  addOrnamentalShrub(g, 3.15, 0.24, 4.20, 0.52, m.foliageMid, m);

  parent.add(g);
}

/**
 * Construye el Porche Cubierto y el Patio Trasero Sobreelevado (75.42 m², y = +0.93 m).
 */
function buildRearPatio(parent, m) {
  const g = new THREE.Group();
  g.name = 'PatioTrasero';

  const y0 = HOUSE.yP0; // +0.93

  // Solera base bajo todo el patio trasero (+0.93 m, cubre el garaje subterráneo)
  addBoundsBox(g, 0.0, HOUSE.width, 0.0, y0 - 0.04, HOUSE.zPatioRear, HOUSE.zCoreRearExt, m.castConcrete, { uvScale: 0.45 });

  // Pavimento porcelánico: Porche Cubierto + Terraza trasera (x = 3.935..8.975, z = -7.11..-12.10)
  addBoundsBox(g, HOUSE.xKitchenWallExt, HOUSE.xMax, y0 - 0.04, y0, -12.12, HOUSE.zCoreRearExt, m.outdoorTile, { uvScale: 0.85 });
  // Terraza pavimentada tras la cocina (x = 0.125..3.935, z = -12.25..-14.35)
  addBoundsBox(g, HOUSE.xMin, HOUSE.xKitchenWallExt, y0 - 0.04, y0, -14.35, HOUSE.zWingRearExt, m.outdoorTile, { uvScale: 0.85 });

  // Césped natural del Patio Trasero Sobreelevado (urbanizacion_3.jpg)
  addBoundsBox(g, 3.935, HOUSE.xMax, y0 - 0.04, y0, HOUSE.zPatioRear + 0.15, -12.12, m.grass, { uvScale: 0.65, castShadow: false });
  addBoundsBox(g, 1.65, 3.935, y0 - 0.04, y0, HOUSE.zPatioRear + 0.15, -14.35, m.grass, { uvScale: 0.65, castShadow: false });

  // Peto perimetral bajo de la "Escalera salida 2" (bajada al garaje comunitario, esquina trasera oeste en planos.pdf)
  // Altura contenida de barandilla (1.05 m) para no obstruir las vistas al jardín desde la ventana de la cocina
  addBoundsBox(g, 0.125, 1.35, y0, y0 + 1.02, HOUSE.zPatioRear + 0.15, -14.85, m.castConcrete, { uvScale: 0.5 });
  addBoundsBox(g, 0.125, 1.35, y0 + 1.02, y0 + 1.06, HOUSE.zPatioRear + 0.15, -14.85, m.aluminumBlack);
  // Arbusto ornamental verde delante del murete para vista frondosa desde el fregadero de cocina
  addDwarfPalm(g, 0.85, y0, -14.05, 1.15, m);
  addOrnamentalShrub(g, 2.05, y0, -16.8, 0.75, m.foliageMid, m);

  // Muros perimetrales de hormigón visto + vidrio ahumado del patio trasero (urbanizacion_3.jpg)
  // Muro trasero (z = -21.00)
  addBoundsBox(g, 0.0, HOUSE.width, y0, y0 + 1.05, HOUSE.zPatioRear - 0.12, HOUSE.zPatioRear + 0.12, m.castConcrete, { uvScale: 0.5 });
  addBoundsBox(g, 0.20, HOUSE.width - 0.20, y0 + 1.05, y0 + 1.72, HOUSE.zPatioRear - 0.02, HOUSE.zPatioRear + 0.02, m.glassSmoked);
  addBoundsBox(g, 0.20, HOUSE.width - 0.20, y0 + 1.72, y0 + 1.76, HOUSE.zPatioRear - 0.04, HOUSE.zPatioRear + 0.04, m.aluminumBlack);
  for (const px of [0.12, 3.05, 6.05, HOUSE.width - 0.12]) {
    addBox(g, 0.24, 1.78, 0.24, px, y0 + 0.89, HOUSE.zPatioRear, m.castConcrete, { uvScale: 0.5 });
  }

  // Muros divisorios laterales del patio (x = 0.0 y x = 9.10)
  // Lado este: desde fin de fachada trasera (-7.11) hasta fondo (-21.00)
  addBoundsBox(g, HOUSE.width - 0.22, HOUSE.width, y0, y0 + 1.05, HOUSE.zPatioRear, HOUSE.zCoreRearExt, m.castConcrete, { uvScale: 0.5 });
  addBoundsBox(g, HOUSE.width - 0.13, HOUSE.width - 0.09, y0 + 1.05, y0 + 1.72, HOUSE.zPatioRear, HOUSE.zCoreRearExt, m.glassSmoked);
  // Lado oeste: desde fin de cocina (-12.25) hasta escalera salida (-14.55)
  addBoundsBox(g, 0.0, 0.22, y0, y0 + 1.05, -14.55, HOUSE.zWingRearExt, m.castConcrete, { uvScale: 0.5 });
  addBoundsBox(g, 0.09, 0.13, y0 + 1.05, y0 + 1.72, -14.55, HOUSE.zWingRearExt, m.glassSmoked);

  // Tumbona blanca de jardín en el césped (exactamente como urbanizacion_3.jpg)
  const lounger = new THREE.Group();
  lounger.position.set(5.45, y0, -16.8);
  lounger.rotation.y = -0.35;
  addBox(lounger, 0.72, 0.06, 1.92, 0, 0.30, 0, m.woodDark);
  addBox(lounger, 0.68, 0.08, 1.25, 0, 0.37, 0.30, m.linenCream);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.68), m.linenCream);
  back.position.set(0, 0.58, -0.58);
  back.rotation.x = 0.65;
  back.castShadow = true;
  lounger.add(back);
  for (const [lx, lz] of [[-0.3, -0.8], [0.3, -0.8], [-0.3, 0.8], [0.3, 0.8]]) {
    addBox(lounger, 0.05, 0.28, 0.05, lx, 0.14, lz, m.woodDark);
  }
  g.add(lounger);

  // Macetero blanco alto con lavanda junto al porche (urbanizacion_3.jpg)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.55, 14), m.ceramicWhite);
  pot.position.set(8.45, y0 + 0.275, -11.75);
  pot.castShadow = true;
  g.add(pot);
  addOrnamentalShrub(g, 8.45, y0 + 0.52, -11.75, 0.28, m.lavenderFlower, m);

  // Vegetación del jardín trasero (urbanizacion_3.jpg)
  addCypress(g, 8.25, y0, -19.8, 5.2, m);
  addDwarfPalm(g, 7.65, y0, -18.5, 1.25, m);
  addDwarfPalm(g, 3.10, y0, -19.2, 1.15, m);
  addOrnamentalShrub(g, 5.4, y0, -19.9, 0.55, m.foliageMid, m);
  addOrnamentalShrub(g, 2.4, y0, -15.4, 0.45, m.foliageSoft, m);

  parent.add(g);
}

/**
 * Construye una vivienda adosada vecina simplificada pero fiel a urbanizacion_1/2/3.jpg
 * desplazada en X por `offsetX` (múltiplos de 9.10 m: -18.2, -9.1, +9.1, +18.2).
 */
function buildNeighborUnit(parent, offsetX, m) {
  const g = new THREE.Group();
  g.position.x = offsetX;

  const W = HOUSE.width;
  const yP0 = HOUSE.yP0;
  const yP1 = HOUSE.yP1;
  const yRoof = HOUSE.yRoof;

  // Volumen principal 2 plantas + terraza retranqueada
  // Planta Baja fachada oscura + ventanas reflectantes
  addBoundsBox(g, 0.0, W, 0.0, yP1, HOUSE.zCoreRearExt, -0.02, m.darkSlate, { uvScale: 0.48 });
  // Zócalo inferior travertino
  addBoundsBox(g, 0.0, W, yP0, yP0 + 0.90, -0.05, 0.02, m.facadeStone, { uvScale: 0.45 });
  // Ventanas reflectantes PB
  addBoundsBox(g, 3.1, 5.5, yP0 + 0.05, yP0 + 2.4, -0.02, 0.04, m.glassClear, { castShadow: false });
  addBoundsBox(g, 6.9, 8.3, yP0 + 0.92, yP0 + 2.38, -0.02, 0.04, m.glassClear, { castShadow: false });

  // Pilares travertino medianeros y forjado vuelo P1
  addBoundsBox(g, 0.0, 0.28, 0.0, HOUSE.yParapetTop, -0.05, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, W - 0.28, W, 0.0, HOUSE.yParapetTop, -0.05, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, 0.0, W, yP1 - 0.30, yP1 + 0.42, HOUSE.zP1FrontRight, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, 0.2, W - 0.2, yP1 + 0.42, yP1 + 1.08, HOUSE.zP1Overhang - 0.12, HOUSE.zP1Overhang - 0.08, m.glassSmoked);

  // Volumen Planta Primera retranqueado + fachada trasera con voladizo
  addBoundsBox(g, 0.0, W, yP1, yRoof, HOUSE.zP1RearRightExt, HOUSE.zP1FrontRight, m.darkSlate, { uvScale: 0.5 });
  addBoundsBox(g, 4.1, 5.5, yP1 + 0.05, yP1 + 2.38, HOUSE.zP1FrontRight - 0.02, HOUSE.zP1FrontRight + 0.04, m.glassClear, { castShadow: false });
  addBoundsBox(g, 6.5, 7.9, yP1 + 0.05, yP1 + 2.38, HOUSE.zP1FrontRight - 0.02, HOUSE.zP1FrontRight + 0.04, m.glassClear, { castShadow: false });

  // Ala trasera saliente (cocina + dorm 2) igual que urbanizacion_3.jpg
  addBoundsBox(g, 0.0, 3.93, yP0, yP1, HOUSE.zWingRearExt, HOUSE.zCoreRearExt, m.facadeStone, { uvScale: 0.45 });
  addBoundsBox(g, 0.0, 2.95, yP1, HOUSE.yParapetTop, HOUSE.zWingRearExt, HOUSE.zP1RearRightExt, m.facadeStone, { uvScale: 0.45 });
  // Ventanas traseras vecinas
  addBoundsBox(g, 0.4, 3.4, yP0 + 1.0, yP0 + 2.28, HOUSE.zWingRearExt - 0.03, HOUSE.zWingRearExt + 0.02, m.glassClear, { castShadow: false });
  addBoundsBox(g, 1.0, 2.4, yP1 + 0.9, yP1 + 2.3, HOUSE.zWingRearExt - 0.03, HOUSE.zWingRearExt + 0.02, m.glassClear, { castShadow: false });
  addBoundsBox(g, 6.1, 7.5, yP1 + 0.9, yP1 + 2.3, HOUSE.zP1RearRightExt - 0.03, HOUSE.zP1RearRightExt + 0.02, m.glassClear, { castShadow: false });
  // Repisas traseras travertino
  addBoundsBox(g, 2.95, W, yP1 - 0.30, yP1 + 0.72, HOUSE.zPorchCoverEnd, HOUSE.zP1RearRightExt, m.facadeStone, { uvScale: 0.45 });

  // Cornisa superior y cubierta de grava
  addBoundsBox(g, 0.0, W, yRoof - 0.35, HOUSE.yParapetTop, HOUSE.zP1Overhang - 0.28, HOUSE.zP1Overhang, m.facadeStone, { uvScale: 0.42 });
  addBoundsBox(g, 0.2, W - 0.2, yRoof, yRoof + 0.08, HOUSE.zP1RearRightExt, HOUSE.zP1Overhang - 0.28, m.gravel, { uvScale: 0.9, castShadow: false });
  addBox(g, 0.65, 0.72, 0.45, 2.25, yRoof + 0.36, -6.5, m.facadeStone);

  // Terraza delantera, jardín, valla de calle y patio trasero vecino
  addBoundsBox(g, 0.0, W, 0.0, yP0, 0.0, HOUSE.zTerraceFront, m.outdoorTile, { uvScale: 0.85 });
  addBoundsBox(g, 1.85, W, yP0, yP0 + 0.45, HOUSE.zTerraceFront, HOUSE.zTerraceFront + 0.20, m.facadeStone, { uvScale: 0.45 });
  addBoundsBox(g, 1.85, W, yP0 + 0.45, yP0 + 0.92, HOUSE.zTerraceFront + 0.09, HOUSE.zTerraceFront + 0.13, m.glassSmoked);
  addBoundsBox(g, 0.15, W - 0.15, 0.0, 0.22, HOUSE.zTerraceFront + 0.20, HOUSE.zGardenFront, m.grass, { uvScale: 0.65, castShadow: false });
  addBoundsBox(g, 0.0, W, 0.0, 0.86, HOUSE.zStreetWall - 0.10, HOUSE.zStreetWall + 0.10, m.castConcrete, { uvScale: 0.5 });
  addBoundsBox(g, 0.2, W - 0.2, 0.86, 1.56, HOUSE.zStreetWall - 0.02, HOUSE.zStreetWall + 0.02, m.glassSmoked);
  addBoundsBox(g, 0.0, W, 0.0, yP0, HOUSE.zPatioRear, HOUSE.zCoreRearExt, m.grass, { uvScale: 0.65, castShadow: false });
  addBoundsBox(g, 0.0, W, yP0, yP0 + 1.05, HOUSE.zPatioRear - 0.12, HOUSE.zPatioRear + 0.12, m.castConcrete, { uvScale: 0.5 });

  // Ciprés y vegetación en vecinos para ritmo natural de urbanización
  addCypress(g, 8.2, 0.22, 3.3, 4.7, m);
  addDwarfPalm(g, 4.5, 0.22, 4.5, 0.9, m);

  parent.add(g);
}

/**
 * Construye la calle, acera, mobiliario urbano y horizonte perimetral de la urbanización.
 */
function buildStreetAndHorizon(parent, m) {
  const g = new THREE.Group();
  g.name = 'UrbanizacionEntorno';

  // Terreno base general perimetral (4 franjas alrededor del hueco del sótano para que nunca atraviese el garaje!)
  const addGroundPatch = (x0, x1, z0, z1) => {
    const w = x1 - x0;
    const d = z1 - z0;
    const patch = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m.grass);
    patch.rotation.x = -Math.PI * 0.5;
    patch.position.set((x0 + x1) * 0.5, -0.24, (z0 + z1) * 0.5);
    patch.receiveShadow = true;
    g.add(patch);
  };
  // Norte (detrás del vial subterráneo), Sur (delante del sótano), Oeste y Este
  addGroundPatch(-90, 100, -95, HOUSE.zSotanoDrivewayEnd - 0.35);
  addGroundPatch(-90, 100, HOUSE.zSotanoFront + 0.35, 90);
  addGroundPatch(-90, -0.15, HOUSE.zSotanoDrivewayEnd - 0.35, HOUSE.zSotanoFront + 0.35);
  addGroundPatch(HOUSE.width + 0.15, 100, HOUSE.zSotanoDrivewayEnd - 0.35, HOUSE.zSotanoFront + 0.35);

  // Acera delantera pavimentada (z = 6.00 .. 8.05, y = 0.00)
  addBoundsBox(g, -42, 52, -0.20, HOUSE.yStreet, HOUSE.zStreetWall, HOUSE.zCurb, m.sidewalk, { castShadow: false });
  // Bordillo de hormigón
  addBoundsBox(g, -42, 52, HOUSE.yRoad, HOUSE.yStreet + 0.01, HOUSE.zCurb, HOUSE.zCurb + 0.18, m.castConcrete, { castShadow: false });

  // Calzada de asfalto (z = 8.23 .. 16.0, y = -0.14)
  addBoundsBox(g, -48, 58, -0.30, HOUSE.yRoad, HOUSE.zCurb + 0.18, 16.0, m.asphalt, { uvScale: 0.3, castShadow: false });
  // Línea vial blanca central
  addBoundsBox(g, -45, 55, HOUSE.yRoad, HOUSE.yRoad + 0.008, 12.02, 12.16, m.whiteLacquered, { castShadow: false });

  // Acera opuesta + muro perimetral + arboleda de fondo (urbanizacion_2.jpg)
  addBoundsBox(g, -48, 58, -0.20, HOUSE.yStreet, 16.0, 18.2, m.sidewalk, { castShadow: false });
  // Muro trasero lejano del horizonte norte (tras los patios, urbanizacion_2.jpg)
  addBoundsBox(g, -48, 58, 0.0, 2.2, -32.0, -31.7, m.castConcrete, { uvScale: 0.35 });
  for (let tx = -36; tx <= 46; tx += 7.5) {
    addStreetTree(g, tx, -0.1, -35.5, 1.15, m);
    addStreetTree(g, tx + 3.0, 0.0, 21.5, 1.05, m);
  }

  // Farolas contemporáneas en la acera
  addStreetLamp(g, -1.2, HOUSE.yStreet, HOUSE.zCurb - 0.35, m);
  addStreetLamp(g, 13.5, HOUSE.yStreet, HOUSE.zCurb - 0.35, m);
  addStreetLamp(g, 28.0, HOUSE.yStreet, HOUSE.zCurb - 0.35, m);

  parent.add(g);
}

/**
 * Punto de entrada: construye todo el entorno exterior y urbanización.
 */
export function buildExterior(scene, materials) {
  const extGroup = new THREE.Group();
  extGroup.name = 'ExteriorUrbanizacion';

  buildFrontYard(extGroup, materials);
  buildRearPatio(extGroup, materials);

  // Adosados vecinos a ambos lados (nº 4, 5, 7 y 8)
  for (const shift of [-2, -1, 1, 2]) {
    buildNeighborUnit(extGroup, shift * HOUSE.width, materials);
  }

  buildStreetAndHorizon(extGroup, materials);

  scene.add(extGroup);
  return extGroup;
}
