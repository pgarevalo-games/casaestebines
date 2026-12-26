/**
 * furniture-p0.js — Interiorismo realista de Planta Baja (P0, y = +0.93 m).
 *
 * Incluye:
 *   - Estar-Comedor (21.16 m²): sofá amplio en lino cálido con cojines, alfombra suave,
 *     mesa de centro roble/piedra, mueble TV suspendido + TV 65" + luz indirecta,
 *     cortinas translúcidas en V1-II y V4-II, mesa de comedor familiar para 6 con lámparas
 *     colgantes, y pequeños detalles cotidianos (libros, cesta estética con juguetes recogidos).
 *   - Vestíbulo: consola minimalista de roble y espejo redondo retroiluminado.
 *   - Dormitorio 4 (12.40 m²): dormitorio de invitados + zona de despacho familiar.
 *   - Baño 3 (5.13 m²): sanitario suspendido, mueble lavabo roble, espejo LED y mampara de cristal.
 *   - Terraza Sobreelevada y Porche Cubierto: mobiliario exterior moderno (urbanizacion_2/3.jpg).
 */

import * as THREE from './vendor/three.module.min.js';
import { HOUSE } from './config.js';
import { addBox, addBoundsBox, addPottedPlant } from './geometry-helpers.js';

/** Silla moderna de comedor en roble natural y tapizado lino */
function addDiningChair(parent, x, y, z, rotY, m) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;

  for (const [lx, lz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.45, 8), m.oakFurniture);
    leg.position.set(lx, 0.225, lz);
    leg.castShadow = true;
    g.add(leg);
  }
  addBox(g, 0.44, 0.055, 0.44, 0, 0.46, 0, m.sofaFabric);
  addBox(g, 0.44, 0.34, 0.045, 0, 0.68, -0.20, m.oakFurniture);
  parent.add(g);
}

/** Cortina translúcida de lino continua de suelo a techo con ondas suaves reales */
function addSheerCurtain(parent, x0, x1, y0, y1, z, m, openCenter = true) {
  const span = x1 - x0;
  const h = y1 - y0;
  addBox(parent, span + 0.12, 0.018, 0.025, (x0 + x1) * 0.5, y1 - 0.01, z, m.aluminumBlack, { castShadow: false });

  const panels = openCenter
    ? [[x0, x0 + span * 0.22], [x1 - span * 0.22, x1]]
    : [[x0, x1]];

  for (const [p0, p1] of panels) {
    const pw = p1 - p0;
    const segs = Math.max(12, Math.round(pw * 24));
    const geo = new THREE.PlaneGeometry(pw, h - 0.03, segs, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      pos.setZ(i, Math.sin((px / pw) * Math.PI * 10) * 0.035);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, m.curtainSheer);
    mesh.position.set((p0 + p1) * 0.5, y0 + (h - 0.03) * 0.5, z);
    parent.add(mesh);
  }
}

/** Equipamiento completo de baño contemporáneo (reutilizable en Baño 3, Baño 1 y Baño 2) */
export function addModernBathroomFixtures(parent, opts, m) {
  const {
    y0,
    vanity,   // { x, z, rotY, width }
    toilet,   // { x, z, rotY }
    shower,   // { x0, x1, z0, z1, glassSide: '+x'|'-x'|'+z'|'-z' }
  } = opts;

  // --- MUEBLE LAVABO SUSPENDIDO + ESPEJO RETROILUMINADO LED ---
  const vg = new THREE.Group();
  vg.position.set(vanity.x, y0, vanity.z);
  vg.rotation.y = vanity.rotY;
  const vw = vanity.width || 0.90;

  // Mueble roble suspendido (h = 0.38..0.82)
  addBox(vg, vw, 0.44, 0.46, 0, 0.60, 0.23, m.oakFurniture);
  addBox(vg, vw + 0.02, 0.035, 0.48, 0, 0.835, 0.24, m.ceramicWhite);
  // Lavabo sobre encimera o integrado
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.16, 0.12, 20), m.ceramicWhite);
  basin.position.set(0, 0.90, 0.25);
  basin.castShadow = true;
  vg.add(basin);
  // Grifo negro mate
  const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.22, 10), m.matteBlackMetal);
  tap.position.set(0, 0.95, 0.08);
  vg.add(tap);
  addBox(vg, 0.02, 0.018, 0.12, 0, 1.04, 0.13, m.matteBlackMetal);

  // Espejo circular o rectangular con halo LED retroiluminado cálido
  const mirrorR = Math.min(0.42, vw * 0.44);
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(mirrorR + 0.025, mirrorR + 0.025, 0.015, 28), m.ledWarm);
  halo.rotation.x = Math.PI * 0.5;
  halo.position.set(0, 1.50, 0.015);
  vg.add(halo);
  const mirror = new THREE.Mesh(new THREE.CylinderGeometry(mirrorR, mirrorR, 0.018, 28), m.mirror);
  mirror.rotation.x = Math.PI * 0.5;
  mirror.position.set(0, 1.50, 0.032);
  vg.add(mirror);
  parent.add(vg);

  // --- INODORO SUSPENDIDO ---
  const tg = new THREE.Group();
  tg.position.set(toilet.x, y0, toilet.z);
  tg.rotation.y = toilet.rotY;
  // Pulsador cisterna empotrada
  addBox(tg, 0.22, 0.14, 0.015, 0, 1.05, 0.01, m.matteBlackMetal, { castShadow: false });
  // Taza cerámica suspendida
  addBox(tg, 0.36, 0.26, 0.34, 0, 0.30, 0.17, m.ceramicWhite);
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.28, 16), m.ceramicWhite);
  bowl.position.set(0, 0.30, 0.36);
  bowl.castShadow = true;
  tg.add(bowl);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.03, 16), m.ceramicWhite);
  lid.position.set(0, 0.45, 0.35);
  tg.add(lid);
  parent.add(tg);

  // --- DUCHA DE OBRA + MAMPARA DE CRISTAL TRANSPARENTE ---
  const { x0, x1, z0, z1, glassSide } = shower;
  // Plato de ducha extraplano blanco/resina
  addBoundsBox(parent, x0 + 0.004, x1 - 0.004, y0 + 0.003, y0 + 0.038, z0 + 0.004, z1 - 0.004, m.ceramicWhite);
  // Rociador lluvia negro mate en techo/pared
  const shCx = (x0 + x1) * 0.5;
  const shCz = (z0 + z1) * 0.5;
  const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.018, 18), m.matteBlackMetal);
  rainHead.position.set(shCx, y0 + 2.15, shCz);
  parent.add(rainHead);
  const rainArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), m.matteBlackMetal);
  rainArm.position.set(shCx, y0 + 2.24, shCz);
  parent.add(rainArm);

  // Mampara fija de cristal templado con perfil negro ultrafino (deja paso abierto de entrada)
  const gH = 2.02;
  if (glassSide === '-x' || glassSide === '+x') {
    const gx = glassSide === '-x' ? x0 : x1;
    const glassZ0 = z0;
    const glassZ1 = z0 + (z1 - z0) * 0.66;
    addBoundsBox(parent, gx - 0.01, gx + 0.01, y0 + 0.035, y0 + gH, glassZ0, glassZ1, m.showerGlass, { castShadow: false });
    addBoundsBox(parent, gx - 0.015, gx + 0.015, y0 + 0.035, y0 + gH, glassZ0, glassZ0 + 0.025, m.matteBlackMetal);
    addBoundsBox(parent, gx - 0.015, gx + 0.015, y0 + gH - 0.02, y0 + gH, glassZ0, glassZ1, m.matteBlackMetal);
  } else {
    const gz = glassSide === '-z' ? z0 : z1;
    const glassX0 = x0;
    const glassX1 = x0 + (x1 - x0) * 0.66;
    addBoundsBox(parent, glassX0, glassX1, y0 + 0.035, y0 + gH, gz - 0.01, gz + 0.01, m.showerGlass, { castShadow: false });
    addBoundsBox(parent, glassX0, glassX0 + 0.025, y0 + 0.035, y0 + gH, gz - 0.015, gz + 0.015, m.matteBlackMetal);
    addBoundsBox(parent, glassX0, glassX1, y0 + gH - 0.02, y0 + gH, gz - 0.015, gz + 0.015, m.matteBlackMetal);
  }
}

export function buildFurnitureP0(scene, m) {
  const g = new THREE.Group();
  g.name = 'MobiliarioP0';
  const y0 = HOUSE.yP0; // +0.93

  // =========================================================================
  // 1. SALÓN-COMEDOR (21.16 m²)
  // =========================================================================

  // Alfombra suave tejida en zona de estar (despegada 3 mm para cero Z-fighting)
  addBoundsBox(g, 2.75, 5.45, y0 + 0.003, y0 + 0.020, -3.55, -0.80, m.rugWarm, { uvScale: 1.2, castShadow: false });

  // Sofá amplio contemporáneo en L (tapizado lino cálido arena) mirando hacia el mueble TV (Este) y hacia el frente
  // Módulo principal contra el tabique del vestíbulo (x = 2.60..3.52, z = -0.85..-2.75)
  addBox(g, 0.92, 0.16, 2.05, 3.06, y0 + 0.14, -1.80, m.sofaFabric); // Base
  addBox(g, 0.88, 0.18, 0.66, 3.08, y0 + 0.31, -1.16, m.sofaFabric); // Cojín asiento 1
  addBox(g, 0.88, 0.18, 0.66, 3.08, y0 + 0.31, -1.82, m.sofaFabric); // Cojín asiento 2
  addBox(g, 0.88, 0.18, 0.66, 3.08, y0 + 0.31, -2.48, m.sofaFabric); // Cojín asiento 3
  addBox(g, 0.18, 0.62, 2.08, 2.68, y0 + 0.44, -1.80, m.sofaFabric); // Respaldo
  addBox(g, 0.92, 0.44, 0.15, 3.06, y0 + 0.34, -0.82, m.sofaFabric); // Brazo sur
  // Módulo transversal norte (L mirando hacia la terraza sur / centro salón, z = -2.85..-3.65, x = 3.25..5.10)
  addBox(g, 1.90, 0.16, 0.86, 4.18, y0 + 0.14, -3.22, m.sofaFabric);
  addBox(g, 0.90, 0.18, 0.82, 3.72, y0 + 0.31, -3.18, m.sofaFabric);
  addBox(g, 0.90, 0.18, 0.82, 4.64, y0 + 0.31, -3.18, m.sofaFabric);
  addBox(g, 1.92, 0.62, 0.18, 4.18, y0 + 0.44, -3.56, m.sofaFabric); // Respaldo separador con comedor
  addBox(g, 0.15, 0.44, 0.86, 5.06, y0 + 0.34, -3.22, m.sofaFabric); // Brazo este
  // Cojines decorativos neutros y terracota cálido
  addBox(g, 0.14, 0.34, 0.38, 2.86, y0 + 0.56, -1.16, m.linenCream);
  addBox(g, 0.14, 0.34, 0.38, 2.86, y0 + 0.56, -2.40, m.kidsBlush);
  addBox(g, 0.38, 0.34, 0.14, 4.65, y0 + 0.56, -3.38, m.linenTaupe);

  // Mesa de centro en roble claro y piedra travertino
  addBox(g, 0.72, 0.045, 1.12, 4.30, y0 + 0.35, -1.92, m.oakFurniture);
  addBox(g, 0.52, 0.33, 0.86, 4.30, y0 + 0.165, -1.92, m.facadeStone);
  // Libros de arquitectura y bandeja cerámica sobre la mesa de centro
  addBox(g, 0.24, 0.025, 0.30, 4.32, y0 + 0.385, -1.70, m.linenCream);
  addBox(g, 0.21, 0.022, 0.26, 4.32, y0 + 0.408, -1.70, m.kidsTerracotta);
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.19, 14), m.ceramicWhite);
  vase.position.set(4.26, y0 + 0.465, -2.16);
  vase.castShadow = true;
  g.add(vase);

  // Mueble TV flotante roble y laca blanca en pared este (x = 5.68..6.12, z = -0.80..-3.00)
  addBoundsBox(g, 5.70, 6.12, y0 + 0.22, y0 + 0.54, -2.95, -0.85, m.oakFurniture);
  addBoundsBox(g, 5.68, 5.71, y0 + 0.24, y0 + 0.52, -2.90, -0.90, m.whiteLacquered);
  // Tira LED indirecta cálida bajo el mueble TV
  addBoundsBox(g, 5.78, 6.08, y0 + 0.20, y0 + 0.22, -2.90, -0.90, m.ledWarm, { castShadow: false });
  // Televisor 65" plano sobre la pared este
  addBox(g, 0.04, 0.82, 1.44, 6.09, y0 + 1.24, -1.90, m.aluminumBlack);
  addBox(g, 0.01, 0.77, 1.39, 6.065, y0 + 1.24, -1.90, m.blackGlassAppliance, { castShadow: false });

  // Detalle familiar sutil y estético: cesta tejida junto al sofá con juguetes de madera recogidos
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.28, 14), m.oakFurniture);
  basket.position.set(5.45, y0 + 0.14, -3.28);
  basket.castShadow = true;
  g.add(basket);
  // Bloques de madera pastel ordenados dentro de la cesta
  addBox(g, 0.08, 0.08, 0.08, 5.42, y0 + 0.29, -3.26, m.kidsBlush);
  addBox(g, 0.07, 0.07, 0.07, 5.50, y0 + 0.28, -3.31, m.nurserySage);

  // Lámpara de pie estilizada latón cepillado + pantalla de lino en rincón salón
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 1.52, 10), m.brushedBrass);
  lampPole.position.set(2.85, y0 + 0.76, -0.58);
  g.add(lampPole);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.025, 16), m.matteBlackMetal);
  lampBase.position.set(2.85, y0 + 0.012, -0.58);
  g.add(lampBase);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.28, 16), m.linenCream);
  lampShade.position.set(2.85, y0 + 1.56, -0.58);
  g.add(lampShade);

  // Planta alta de interior (ficus / olivo) junto al ventanal
  addPottedPlant(g, 5.72, y0, -0.55, 1.45, m.ceramicWhite, m.soil, m.foliageMid, true);

  // --- COMEDOR FAMILIAR (z = -4.25 .. -6.10, x = 3.20 .. 5.55) ---
  // Mesa de comedor en roble natural (1.76 x 0.94 m)
  const tblX = 4.35, tblZ = -5.18;
  addBox(g, 1.76, 0.045, 0.94, tblX, y0 + 0.75, tblZ, m.oakFurniture, { uvScale: 0.7 });
  for (const [lx, lz] of [[-0.74, -0.36], [0.74, -0.36], [-0.74, 0.36], [0.74, 0.36]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.73, 10), m.oakFurniture);
    leg.position.set(tblX + lx, y0 + 0.365, tblZ + lz);
    leg.castShadow = true;
    g.add(leg);
  }
  // 6 sillas familiares (3 norte, 3 sur — dejando cómodo el paso lateral hacia cocina y dorm 4)
  for (const sx of [tblX - 0.56, tblX, tblX + 0.56]) {
    addDiningChair(g, sx, y0, tblZ - 0.58, 0, m);
    addDiningChair(g, sx, y0, tblZ + 0.58, Math.PI, m);
  }
  // Dos lámparas colgantes minimalistas cálidas sobre la mesa de comedor
  for (const px of [tblX - 0.42, tblX + 0.42]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.75, 6), m.matteBlackMetal);
    cord.position.set(px, y0 + 2.32, tblZ);
    g.add(cord);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), m.linenCream);
    dome.position.set(px, y0 + 1.90, tblZ);
    g.add(dome);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), m.ledWarm);
    bulb.position.set(px, y0 + 1.90, tblZ);
    g.add(bulb);
  }

  // Cuadro minimalista enmarcado en roble en pared este del comedor
  addBox(g, 0.03, 0.96, 0.74, 6.10, y0 + 1.62, -5.18, m.oakFurniture);
  const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.88), m.artLiving);
  artMesh.position.set(6.08, y0 + 1.62, -5.18);
  artMesh.rotation.y = -Math.PI * 0.5;
  g.add(artMesh);

  // Cortinas translúcidas de suelo a techo en V1-II (fachada sur) y V4-II (salida porche)
  addSheerCurtain(g, 3.00, 5.65, y0 + 0.02, y0 + 2.66, -0.34, m, true);
  addSheerCurtain(g, 3.95, 6.08, y0 + 0.02, y0 + 2.66, -6.78, m, true);

  // =========================================================================
  // 2. VESTÍBULO (consola estrecha roble + espejo redondo cálido)
  // =========================================================================
  addBoundsBox(g, 2.12, 2.40, y0 + 0.72, y0 + 0.84, -1.55, -0.65, m.oakFurniture);
  const entryMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.02, 24), m.mirror);
  entryMirror.rotation.z = Math.PI * 0.5;
  entryMirror.position.set(2.39, y0 + 1.48, -1.10);
  g.add(entryMirror);

  // =========================================================================
  // 3. DORMITORIO 4 (12.40 m² — Invitados + Despacho familiar)
  // =========================================================================
  // Cama doble moderna contra medianera este (capas separadas sin Z-fighting)
  addBoundsBox(g, 7.02, 8.94, y0 + 0.14, y0 + 0.34, -3.65, -2.15, m.oakFurniture);
  addBoundsBox(g, 7.08, 8.90, y0 + 0.342, y0 + 0.535, -3.60, -2.20, m.linenCream);
  addBoundsBox(g, 7.05, 8.32, y0 + 0.538, y0 + 0.585, -3.63, -2.17, m.linenTaupe); // Colcha lino sobre colchón
  // Cabecero tapizado en pared este + almohadas
  addBoundsBox(g, 8.86, 8.96, y0 + 0.34, y0 + 1.18, -3.72, -2.08, m.sofaFabric);
  addBox(g, 0.36, 0.14, 0.62, 8.66, y0 + 0.61, -2.55, m.linenCream);
  addBox(g, 0.36, 0.14, 0.62, 8.66, y0 + 0.61, -3.25, m.linenCream);
  // Mesitas de noche flotantes roble
  addBoundsBox(g, 8.55, 8.96, y0 + 0.36, y0 + 0.52, -2.02, -1.62, m.oakFurniture);
  addBoundsBox(g, 8.55, 8.96, y0 + 0.36, y0 + 0.52, -4.15, -3.75, m.oakFurniture);
  // Escritorio compacto de teletrabajo junto a ventana V6-II (x = 6.32..7.52, z = -0.35..-0.92)
  addBoundsBox(g, 6.45, 7.65, y0 + 0.72, y0 + 0.76, -0.88, -0.32, m.oakFurniture);
  for (const lx of [6.50, 7.60]) {
    addBox(g, 0.04, 0.72, 0.52, lx, y0 + 0.36, -0.60, m.matteBlackMetal);
  }
  addDiningChair(g, 7.05, y0, -1.16, Math.PI, m);
  // Cortina translúcida ventana V6-II
  addSheerCurtain(g, 6.82, 8.42, y0 + 0.02, y0 + 2.66, -0.32, m, true);

  // =========================================================================
  // 4. BAÑO 3 (5.13 m², x = 6.275..8.975, z = -4.97..-6.86)
  // =========================================================================
  addModernBathroomFixtures(g, {
    y0,
    vanity: { x: 6.30, z: -6.28, rotY: Math.PI * 0.5, width: 0.90 },
    toilet: { x: 8.50, z: -6.82, rotY: 0 },
    shower: { x0: 8.10, x1: 8.95, z0: -6.25, z1: -4.99, glassSide: '-x' },
  }, m);

  // =========================================================================
  // 5. MOBILIARIO EXTERIOR: PORCHE CUBIERTO + TERRAZA SOBREELEVADA
  // =========================================================================
  // Comedor exterior de madera bajo Porche Cubierto (fiel a planos.pdf y urbanizacion_3.jpg)
  const pTblX = 6.45, pTblZ = -8.45;
  addBox(g, 1.80, 0.05, 0.96, pTblX, y0 + 0.74, pTblZ, m.oakFurniture);
  for (const [lx, lz] of [[-0.78, -0.38], [0.78, -0.38], [-0.78, 0.38], [0.78, 0.38]]) {
    addBox(g, 0.06, 0.72, 0.06, pTblX + lx, y0 + 0.36, pTblZ + lz, m.oakFurniture);
  }
  for (const sx of [pTblX - 0.54, pTblX, pTblX + 0.54]) {
    addDiningChair(g, sx, y0, pTblZ - 0.60, 0, m);
    addDiningChair(g, sx, y0, pTblZ + 0.60, Math.PI, m);
  }

  // Salón chill-out exterior en Terraza Sobreelevada delantera (lado este, urbanizacion_2.jpg)
  addBox(g, 1.72, 0.32, 0.74, 7.35, y0 + 0.22, 1.68, m.oakFurniture);
  addBox(g, 1.62, 0.14, 0.66, 7.35, y0 + 0.43, 1.66, m.linenCream);
  addBox(g, 1.64, 0.36, 0.14, 7.35, y0 + 0.60, 1.96, m.linenCream);
  addBox(g, 0.95, 0.30, 0.54, 7.35, y0 + 0.17, 0.85, m.oakFurniture);

  scene.add(g);
  return g;
}
