/**
 * furniture-p1.js — Interiorismo realista de Planta Primera (P1, y = +3.93 m).
 *
 * Distribución familiar fiel al perfil (matrimonio + niña de 4 años + bebé de 1 año) y a planos.pdf:
 *   - Dormitorio 1 Principal (14.36 m²): cama moderna en tonos neutros, mesitas, cabecero
 *     tapizado, cortinas translúcidas en balconeras V2-II y acceso directo a Vestidor, Baño 1 y Terraza.
 *   - Vestidor (4.85 m²): armarios en U en roble claro con iluminación LED vertical integrada.
 *   - Baño 1 En-suite (4.21 m²) y Baño 2 Infantil (3.82 m²): sanitarios suspendidos, espejos
 *     retroiluminados LED y mamparas de cristal transparente.
 *   - Dormitorio 2 (12.51 m² — Niña de 4 años): cama baja moderna tipo Montessori, escritorio
 *     pequeño y rincón de cuentos junto a la luz natural, decoración cálida y realista.
 *   - Dormitorio 3 (12.64 m² — Bebé de 1 año): cuna moderna de madera clara, cambiador,
 *     butaca de lactancia/lectura en bouclé y alfombra lavable.
 *   - Terraza P1 (20.82 m²): dos butacas exteriores, mesa auxiliar redonda y plantas.
 */

import * as THREE from './vendor/three.module.min.js';
import { HOUSE } from './config.js';
import { addBox, addBoundsBox, addPottedPlant } from './geometry-helpers.js';
import { addModernBathroomFixtures } from './furniture-p0.js';

/** Cortina lino translúcida continua con ondas suaves para ventanas y balconeras P1 */
function addCurtainP1(parent, axis, u0, u1, y0, y1, fixedCoord, m) {
  const span = u1 - u0;
  const h = y1 - y0;
  const panels = [[u0, u0 + span * 0.24], [u1 - span * 0.24, u1]];
  for (const [p0, p1] of panels) {
    const pw = p1 - p0;
    const segs = Math.max(10, Math.round(pw * 22));
    const geo = new THREE.PlaneGeometry(pw, h, segs, 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      pos.setZ(i, Math.sin((px / pw) * Math.PI * 10) * 0.032);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, m.curtainSheer);
    if (axis === 'x') {
      mesh.position.set((p0 + p1) * 0.5, y0 + h * 0.5, fixedCoord);
    } else {
      mesh.rotation.y = Math.PI * 0.5;
      mesh.position.set(fixedCoord, y0 + h * 0.5, (p0 + p1) * 0.5);
    }
    parent.add(mesh);
  }
}

export function buildFurnitureP1(scene, m) {
  const g = new THREE.Group();
  g.name = 'MobiliarioP1';
  const y0 = HOUSE.yP1; // +3.93

  // =========================================================================
  // 1. DORMITORIO 1 PRINCIPAL (14.36 m², x = 3.65..8.37, z = -2.61..-5.20)
  // =========================================================================
  const bedCx = 6.20;
  // Alfombra textil neutra bajo la cama
  addBoundsBox(g, 4.95, 7.45, y0, y0 + 0.016, -5.05, -2.95, m.rugWarm, { uvScale: 1.2, castShadow: false });
  // Estructura cama matrimonio moderna en roble claro (1.65 x 2.02 m)
  addBox(g, 1.72, 0.22, 2.04, bedCx, y0 + 0.16, -4.16, m.oakFurniture);
  // Colchón + edredón lino crema + plaid taupe doblado a los pies
  addBox(g, 1.62, 0.22, 1.96, bedCx, y0 + 0.36, -4.16, m.linenCream);
  addBox(g, 1.66, 0.09, 0.65, bedCx, y0 + 0.45, -3.45, m.linenTaupe);
  // Cabecero acolchado ancho con paneles verticales y tira LED superior suave
  addBox(g, 2.76, 0.98, 0.09, bedCx, y0 + 0.62, -5.15, m.sofaFabric);
  addBox(g, 2.66, 0.018, 0.02, bedCx, y0 + 1.12, -5.16, m.ledWarm, { castShadow: false });
  // Almohadas
  addBox(g, 0.70, 0.16, 0.38, bedCx - 0.39, y0 + 0.52, -4.90, m.linenCream);
  addBox(g, 0.70, 0.16, 0.38, bedCx + 0.39, y0 + 0.52, -4.90, m.linenCream);
  addBox(g, 0.44, 0.20, 0.14, bedCx, y0 + 0.56, -4.68, m.linenTaupe);

  // Mesitas de noche flotantes en roble + globos colgantes cálidos
  for (const mx of [bedCx - 1.15, bedCx + 1.15]) {
    addBox(g, 0.48, 0.18, 0.38, mx, y0 + 0.42, -4.98, m.oakFurniture);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.45, 6), m.matteBlackMetal);
    cord.position.set(mx, y0 + 1.92, -4.96);
    g.add(cord);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), m.ledWarm);
    globe.position.set(mx, y0 + 1.18, -4.96);
    g.add(globe);
  }

  // Cuadro minimalista sobre el cabecero
  addBox(g, 0.88, 0.72, 0.03, bedCx, y0 + 1.72, -5.18, m.oakFurniture);
  const artM = new THREE.Mesh(new THREE.PlaneGeometry(0.80, 0.64), m.artMaster);
  artM.position.set(bedCx, y0 + 1.72, -5.16);
  g.add(artM);

  // TV mural en el pilar entre las dos balconeras V2-II (x = 5.50..6.55, z = -2.62)
  addBox(g, 0.96, 0.56, 0.035, 6.02, y0 + 1.32, -2.64, m.aluminumBlack);
  addBox(g, 0.91, 0.51, 0.01, 6.02, y0 + 1.32, -2.662, m.blackGlassAppliance, { castShadow: false });

  // Cortinas translúcidas en ambas balconeras V2-II
  addCurtainP1(g, 'x', 4.00, 5.58, y0 + 0.02, y0 + 2.66, -2.68, m);
  addCurtainP1(g, 'x', 6.46, 8.04, y0 + 0.02, y0 + 2.66, -2.68, m);

  // =========================================================================
  // 2. VESTIDOR EN U (4.85 m², x = 1.125..3.485, z = -3.69..-5.74)
  // =========================================================================
  const dressH = y0 + 2.26;
  // Módulo Oeste (0.60 m fondo), Módulo Norte (0.60 m fondo) y Módulo Sur (0.60 m fondo)
  // Construidos con estructura abierta en roble claro, baldas, barras y tiras LED cálidas
  // Pared norte vestidor (z = -5.74..-5.14, x = 1.72..3.45)
  addBoundsBox(g, 1.72, 3.44, y0, y0 + 0.78, -5.73, -5.18, m.oakFurniture); // Cajonera inferior
  addBoundsBox(g, 1.72, 3.44, y0 + 1.85, y0 + 1.88, -5.73, -5.18, m.oakFurniture); // Balda maletero
  addBoundsBox(g, 1.72, 3.44, y0 + 1.82, y0 + 1.84, -5.70, -5.66, m.ledWarm, { castShadow: false });
  const rodN = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.68, 8), m.matteBlackMetal);
  rodN.rotation.z = Math.PI * 0.5;
  rodN.position.set(2.58, y0 + 1.72, -5.45);
  g.add(rodN);
  // Prendas colgadas en tonos neutros (lino, beige, gris piedra)
  const hangerColors = [m.linenCream, m.sofaFabric, m.linenTaupe, m.darkSlate, m.linenCream, m.kidsBlush];
  for (let i = 0; i < 9; i++) {
    addBox(g, 0.055, 0.68, 0.42, 1.92 + i * 0.16, y0 + 1.35, -5.45, hangerColors[i % hangerColors.length]);
  }
  // Pared sur vestidor (z = -3.70..-4.28, x = 1.72..3.44)
  addBoundsBox(g, 1.72, 3.44, y0, y0 + 0.78, -4.26, -3.71, m.oakFurniture);
  for (const sy of [1.18, 1.54, 1.90]) {
    addBoundsBox(g, 1.72, 3.44, y0 + sy, y0 + sy + 0.03, -4.24, -3.71, m.oakFurniture);
  }
  addBoundsBox(g, 1.72, 3.44, y0 + 1.88, y0 + 1.90, -3.76, -3.72, m.ledWarm, { castShadow: false });
  // Pared oeste fondo vestidor (x = 1.13..1.72, z = -3.70..-5.73)
  addBoundsBox(g, 1.14, 1.72, y0, dressH, -5.73, -3.71, m.oakFurniture);

  // =========================================================================
  // 3. BAÑO 1 EN-SUITE (4.21 m², x = 1.125..3.485, z = -1.81..-3.59)
  // =========================================================================
  addModernBathroomFixtures(g, {
    y0,
    vanity: { x: 2.38, z: -1.84, rotY: Math.PI, width: 0.88 },
    toilet: { x: 3.12, z: -1.84, rotY: Math.PI },
    shower: { x0: 1.14, x1: 1.92, z0: -3.57, z1: -1.83, glassSide: '+x' },
  }, m);

  // =========================================================================
  // 4. BAÑO 2 INFANTIL (3.82 m², x = 2.825..5.225, z = -6.96..-8.56)
  // =========================================================================
  addModernBathroomFixtures(g, {
    y0,
    vanity: { x: 3.30, z: -8.54, rotY: 0, width: 0.84 },
    toilet: { x: 4.02, z: -8.54, rotY: 0 },
    shower: { x0: 4.44, x1: 5.20, z0: -8.54, z1: -6.98, glassSide: '-x' },
  }, m);

  // =========================================================================
  // 5. DORMITORIO 2 — NIÑA DE 4 AÑOS (12.51 m², x = 0.125..2.695, z = -6.96..-12.00)
  // =========================================================================
  // Alfombra suave circular crema/rosa empolvado en zona de juego
  const rug4 = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.016, 28), m.rugWarm);
  rug4.position.set(1.56, y0 + 0.008, -9.80);
  rug4.receiveShadow = true;
  g.add(rug4);

  // Cama baja infantil tipo casita Montessori en roble natural (0.98 x 1.92 m contra pared oeste)
  const kBedX = 0.64, kBedZ = -9.55;
  addBox(g, 0.98, 0.14, 1.92, kBedX, y0 + 0.10, kBedZ, m.oakFurniture); // Base baja segura 4 años
  addBox(g, 0.90, 0.16, 1.84, kBedX, y0 + 0.24, kBedZ, m.linenCream);   // Colchón
  addBox(g, 0.92, 0.10, 1.25, kBedX, y0 + 0.30, kBedZ + 0.24, m.kidsBlush); // Edredón rosa cálido
  addBox(g, 0.56, 0.12, 0.32, kBedX, y0 + 0.36, kBedZ - 0.68, m.linenCream); // Almohada
  addBox(g, 0.26, 0.22, 0.12, kBedX - 0.24, y0 + 0.38, kBedZ - 0.42, m.kidsTerracotta);
  // Estructura ligera de casita en madera de roble (4 postes + cumbrera)
  for (const [px, pz] of [[-0.47, -0.94], [0.47, -0.94], [-0.47, 0.94], [0.47, 0.94]]) {
    addBox(g, 0.042, 1.38, 0.042, kBedX + px, y0 + 0.69, kBedZ + pz, m.oakFurniture);
  }
  addBox(g, 0.042, 0.042, 1.92, kBedX - 0.47, y0 + 1.38, kBedZ, m.oakFurniture);
  addBox(g, 0.042, 0.042, 1.92, kBedX + 0.47, y0 + 1.38, kBedZ, m.oakFurniture);
  addBox(g, 0.042, 0.042, 1.92, kBedX, y0 + 1.76, kBedZ, m.oakFurniture); // Cumbrera
  for (const rz of [-0.94, 0.94]) {
    for (const side of [-1, 1]) {
      const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.038, 0.042), m.oakFurniture);
      rafter.position.set(kBedX + side * 0.235, y0 + 1.57, kBedZ + rz);
      rafter.rotation.z = -side * 0.66;
      rafter.castShadow = true;
      g.add(rafter);
    }
  }

  // Escritorio infantil pequeño + silla de madera junto a la ventana norte (luz natural)
  const dX = 1.62, dZ = -11.58;
  addBox(g, 0.96, 0.032, 0.52, dX, y0 + 0.56, dZ, m.oakFurniture);
  for (const [lx, lz] of [[-0.44, -0.22], [0.44, -0.22], [-0.44, 0.22], [0.44, 0.22]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.54, 8), m.oakFurniture);
    leg.position.set(dX + lx, y0 + 0.27, dZ + lz);
    leg.castShadow = true;
    g.add(leg);
  }
  // Hojas de dibujo y bote de lápices pastel sobre el escritorio
  addBox(g, 0.26, 0.008, 0.19, dX - 0.12, y0 + 0.58, dZ + 0.04, m.ceramicWhite, { castShadow: false });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 10), m.kidsBlush);
  cup.position.set(dX + 0.30, y0 + 0.62, dZ - 0.10);
  g.add(cup);
  // Silla infantil a escala
  addBox(g, 0.32, 0.03, 0.32, dX, y0 + 0.32, dZ + 0.42, m.oakFurniture);
  addBox(g, 0.32, 0.26, 0.028, dX, y0 + 0.46, dZ + 0.56, m.kidsBlush);
  for (const [lx, lz] of [[-0.13, -0.13], [0.13, -0.13], [-0.13, 0.13], [0.13, 0.13]]) {
    const cleg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.31, 8), m.oakFurniture);
    cleg.position.set(dX + lx, y0 + 0.155, dZ + 0.42 + lz);
    g.add(cleg);
  }

  // Estantería frontal de cuentos (Montessori) en pared este (x = 2.52..2.68, z = -8.50..-9.45)
  addBoundsBox(g, 2.48, 2.68, y0, y0 + 0.92, -9.45, -8.50, m.oakFurniture);
  // Cuentos infantiles de portadas pastel expuestos frontalmente
  const bookMats = [m.kidsBlush, m.nurserySage, m.kidsTerracotta, m.linenCream];
  for (let row = 0; row < 2; row++) {
    for (let b = 0; b < 4; b++) {
      addBox(g, 0.025, 0.22, 0.17, 2.46, y0 + 0.30 + row * 0.36, -9.32 + b * 0.22, bookMats[(row + b) % 4]);
    }
  }
  // Lámina arcoíris nórdico enmarcada sobre pared oeste
  addBox(g, 0.028, 0.62, 0.50, 0.15, y0 + 1.55, -11.05, m.oakFurniture);
  const kidsArt = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.56), m.artKids);
  kidsArt.position.set(0.168, y0 + 1.55, -11.05);
  kidsArt.rotation.y = Math.PI * 0.5;
  g.add(kidsArt);

  // Cortinas translúcidas en las dos ventanas de Dormitorio 2
  addCurtainP1(g, 'x', 0.88, 2.48, y0 + 0.02, y0 + 2.65, -11.90, m);
  addCurtainP1(g, 'z', -11.25, -9.65, y0 + 0.02, y0 + 2.65, 2.60, m);

  // =========================================================================
  // 6. DORMITORIO 3 — BEBÉ DE 1 AÑO (12.64 m², x = 5.92..8.975, z = -5.32..-8.56)
  // =========================================================================
  // Alfombra circular lavable de algodón suave en el centro
  const rugBaby = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.016, 28), m.linenCream);
  rugBaby.position.set(7.35, y0 + 0.008, -6.92);
  rugBaby.receiveShadow = true;
  g.add(rugBaby);

  // Cuna moderna de madera de roble clara (0.76 x 1.36 m contra pared este, x = 8.18..8.92, z = -6.25..-7.61)
  const cX = 8.50, cZ = -6.95;
  // Base + colchón + mantita verde salvia suave
  addBox(g, 0.74, 0.06, 1.34, cX, y0 + 0.34, cZ, m.oakFurniture);
  addBox(g, 0.70, 0.12, 1.30, cX, y0 + 0.43, cZ, m.linenCream);
  addBox(g, 0.71, 0.05, 0.62, cX, y0 + 0.49, cZ + 0.28, m.nurserySage);
  // 4 patas cónicas + cabeceros + barrotes verticales finos de roble
  for (const [lx, lz] of [[-0.35, -0.65], [0.35, -0.65], [-0.35, 0.65], [0.35, 0.65]]) {
    addBox(g, 0.038, 0.92, 0.038, cX + lx, y0 + 0.46, cZ + lz, m.oakFurniture);
  }
  // Rieles superiores e inferiores de la cuna
  addBox(g, 0.038, 0.038, 1.34, cX - 0.35, y0 + 0.90, cZ, m.oakFurniture);
  addBox(g, 0.038, 0.038, 1.34, cX + 0.35, y0 + 0.90, cZ, m.oakFurniture);
  addBox(g, 0.74, 0.038, 0.038, cX, y0 + 0.90, cZ - 0.65, m.oakFurniture);
  addBox(g, 0.74, 0.038, 0.038, cX, y0 + 0.90, cZ + 0.65, m.oakFurniture);
  // Barrotes verticales finos a ambos lados
  for (let i = 1; i <= 11; i++) {
    const bz = cZ - 0.65 + (i / 12) * 1.30;
    const barL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.54, 6), m.oakFurniture);
    barL.position.set(cX - 0.35, y0 + 0.63, bz);
    g.add(barL);
    const barR = barL.clone();
    barR.position.x = cX + 0.35;
    g.add(barR);
  }
  for (let i = 1; i <= 5; i++) {
    const bx = cX - 0.35 + (i / 6) * 0.70;
    const barN = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.54, 6), m.oakFurniture);
    barN.position.set(bx, y0 + 0.63, cZ - 0.65);
    g.add(barN);
    const barS = barN.clone();
    barS.position.z = cZ + 0.65;
    g.add(barS);
  }
  // Móvil de cuna de madera y bolitas fieltro crema/salvia + decoración cálida sobre pared este
  const mobileArm = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.42, 6), m.oakFurniture);
  mobileArm.position.set(cX + 0.32, y0 + 1.12, cZ - 0.10);
  g.add(mobileArm);
  const mobileRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.008, 8, 20), m.oakFurniture);
  mobileRing.rotation.x = Math.PI * 0.5;
  mobileRing.position.set(cX + 0.14, y0 + 1.24, cZ - 0.10);
  g.add(mobileRing);
  // Bolitas colgantes fieltro en el móvil
  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * Math.PI * 2;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), b % 2 === 0 ? m.nurserySage : m.kidsBlush);
    ball.position.set(cX + 0.14 + Math.cos(a) * 0.09, y0 + 1.07 - (b % 2) * 0.04, cZ - 0.10 + Math.sin(a) * 0.09);
    g.add(ball);
  }
  // Dos láminas infantiles cálidas y balda flotante sobre la cuna (pared este x = 8.95)
  addBox(g, 0.026, 0.56, 0.44, 8.95, y0 + 1.68, cZ - 0.28, m.oakFurniture);
  const babyArt1 = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.50), m.artKids);
  babyArt1.position.set(8.932, y0 + 1.68, cZ - 0.28);
  babyArt1.rotation.y = -Math.PI * 0.5;
  g.add(babyArt1);
  addBox(g, 0.026, 0.56, 0.44, 8.95, y0 + 1.68, cZ + 0.28, m.oakFurniture);
  const babyArt2 = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.50), m.artMaster);
  babyArt2.position.set(8.932, y0 + 1.68, cZ + 0.28);
  babyArt2.rotation.y = -Math.PI * 0.5;
  g.add(babyArt2);

  // Cómoda cambiador moderna (roble + cajones blancos + colchoneta acolchada) contra pared sur (z = -5.36..-5.88)
  const chX = 7.42, chZ = -5.62;
  addBoundsBox(g, chX - 0.52, chX + 0.52, y0 + 0.12, y0 + 0.86, chZ - 0.25, chZ + 0.25, m.whiteLacquered);
  addBoundsBox(g, chX - 0.54, chX + 0.54, y0 + 0.86, y0 + 0.90, chZ - 0.27, chZ + 0.27, m.oakFurniture);
  // Patas nórdicas roble
  for (const [lx, lz] of [[-0.46, -0.20], [0.46, -0.20], [-0.46, 0.20], [0.46, 0.20]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.12, 8), m.oakFurniture);
    leg.position.set(chX + lx, y0 + 0.06, chZ + lz);
    g.add(leg);
  }
  // Colchoneta cambiador + cesta de pañales/cuidados
  addBox(g, 0.56, 0.06, 0.44, chX - 0.18, y0 + 0.93, chZ, m.linenCream);
  addBox(g, 0.26, 0.14, 0.22, chX + 0.30, y0 + 0.97, chZ, m.oakFurniture);
  // Balda flotante de roble encima del cambiador
  addBox(g, 0.84, 0.032, 0.16, chX, y0 + 1.56, -5.42, m.oakFurniture);

  // Butaca de lactancia / lectura en bouclé crema + patas balancín roble (esquina noreste junto a ventana)
  const armG = new THREE.Group();
  armG.position.set(8.22, y0, -8.02);
  armG.rotation.y = -2.35;
  addBox(armG, 0.70, 0.18, 0.68, 0, 0.38, 0, m.boucleCream); // Asiento mullido
  addBox(armG, 0.70, 0.58, 0.18, 0, 0.72, -0.27, m.boucleCream); // Respaldo alto cómodo
  addBox(armG, 0.12, 0.34, 0.64, -0.32, 0.54, 0.02, m.boucleCream); // Brazos
  addBox(armG, 0.12, 0.34, 0.64, 0.32, 0.54, 0.02, m.boucleCream);
  // Balancines de roble
  addBox(armG, 0.04, 0.04, 0.84, -0.28, 0.04, 0, m.oakFurniture);
  addBox(armG, 0.04, 0.04, 0.84, 0.28, 0.04, 0, m.oakFurniture);
  for (const [lx, lz] of [[-0.28, -0.24], [0.28, -0.24], [-0.28, 0.24], [0.28, 0.24]]) {
    addBox(armG, 0.03, 0.28, 0.03, lx, 0.18, lz, m.oakFurniture);
  }
  g.add(armG);
  // Mesita redonda auxiliar y lámpara cálida junto a la butaca de lactancia
  const sTbl = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.03, 18), m.oakFurniture);
  sTbl.position.set(7.52, y0 + 0.52, -8.12);
  sTbl.castShadow = true;
  g.add(sTbl);
  const sLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.51, 10), m.oakFurniture);
  sLeg.position.set(7.52, y0 + 0.255, -8.12);
  g.add(sLeg);
  const nLamp = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), m.ledWarm);
  nLamp.position.set(7.52, y0 + 0.63, -8.12);
  g.add(nLamp);

  // Cortina translúcida ventana V6-II del cuarto bebé
  addCurtainP1(g, 'x', 6.00, 7.60, y0 + 0.02, y0 + 2.65, -8.46, m);

  // =========================================================================
  // 7. TERRAZA DELANTERA P1 (20.82 m², fiel a primera_interior.png)
  // =========================================================================
  // Mesa redonda de exterior + 2 sillones modernos mirando a las vistas
  const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 20), m.facadeStone);
  tTop.position.set(3.55, y0 + 0.46, -0.62);
  tTop.castShadow = true;
  g.add(tTop);
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.44, 14), m.oakFurniture);
  tBase.position.set(3.55, y0 + 0.22, -0.62);
  g.add(tBase);

  for (const [cx, cz, ry] of [
    [2.65, -0.62, 1.35],
    [4.45, -0.68, -1.25],
  ]) {
    const ch = new THREE.Group();
    ch.position.set(cx, y0, cz);
    ch.rotation.y = ry;
    addBox(ch, 0.68, 0.14, 0.64, 0, 0.36, 0, m.oakFurniture);
    addBox(ch, 0.62, 0.12, 0.58, 0, 0.48, 0.02, m.linenCream);
    addBox(ch, 0.66, 0.44, 0.12, 0, 0.68, -0.26, m.linenCream);
    for (const [lx, lz] of [[-0.28, -0.26], [0.28, -0.26], [-0.28, 0.26], [0.28, 0.26]]) {
      addBox(ch, 0.04, 0.32, 0.04, lx, 0.16, lz, m.matteBlackMetal);
    }
    g.add(ch);
  }

  // Maceteros mediterráneos en esquina oeste de la terraza (tal como aparecen en el plano)
  addPottedPlant(g, 0.85, y0, -0.82, 1.45, m.terracottaPot, m.soil, m.foliageMid, true);
  addPottedPlant(g, 1.35, y0, -1.18, 1.05, m.ceramicWhite, m.soil, m.foliageSoft, true);
  addPottedPlant(g, 8.35, y0, -0.20, 1.25, m.ceramicWhite, m.soil, m.foliageMid, true);

  scene.add(g);
  return g;
}
