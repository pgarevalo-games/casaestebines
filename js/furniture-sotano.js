/**
 * furniture-sotano.js — Equipamiento de Planta Sótano (P-1, y = -1.92 m).
 *
 * Incluye:
 *   - Garaje (41.67 m²): delimitación de 2 plazas de 3.00 x 5.00 m, punto de recarga EV mural
 *     y un vehículo familiar aparcado en la plaza este (dejando despejado el paso peatonal).
 *   - Cuarto de Aerotermia (26.25 m²): unidad interior de Aerotermia + acumulador ACS +
 *     inversor fotovoltaico en pared oeste (exacto a planta_sotano.png) y zona ordenada familiar.
 *   - Trastero (5.79 m²): estanterías metálicas + madera de roble con cajas organizadas.
 */

import * as THREE from './vendor/three.module.min.js';
import { HOUSE } from './config.js';
import { addBox, addBoundsBox } from './geometry-helpers.js';

/** Vehículo familiar moderno minimalista (formas limpias y sobrias, nunca arcade) */
function addMinimalistCar(parent, cx, y0, cz, m) {
  const car = new THREE.Group();
  car.position.set(cx, y0, cz);

  // Carrocería baja SUV/familiar
  addBox(car, 1.84, 0.56, 4.35, 0, 0.58, 0, m.carPaint);
  // Habitáculo acristalado superior
  addBox(car, 1.62, 0.50, 2.25, 0, 1.08, 0.22, m.carPaint);
  // Parabrisas y lunetas oscuras
  addBox(car, 1.54, 0.42, 2.30, 0, 1.07, 0.22, m.blackGlassAppliance, { castShadow: false });
  addBox(car, 1.66, 0.36, 1.98, 0, 1.08, 0.22, m.blackGlassAppliance, { castShadow: false });
  // Faros delanteros LED y pilotos traseros discretos
  addBox(car, 0.36, 0.08, 0.04, -0.64, 0.68, -2.18, m.ledNeutral, { castShadow: false });
  addBox(car, 0.36, 0.08, 0.04, 0.64, 0.68, -2.18, m.ledNeutral, { castShadow: false });
  const tailMat = new THREE.MeshStandardMaterial({ color: '#9c2222', emissive: '#6e1111', emissiveIntensity: 0.7, roughness: 0.2 });
  addBox(car, 1.52, 0.07, 0.04, 0, 0.72, 2.18, tailMat, { castShadow: false });

  // 4 ruedas con llantas metálicas
  for (const [wx, wz] of [[-0.90, -1.32], [0.90, -1.32], [-0.90, 1.32], [0.90, 1.32]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.22, 18), m.tireRubber);
    wheel.rotation.z = Math.PI * 0.5;
    wheel.position.set(wx, 0.33, wz);
    wheel.castShadow = true;
    car.add(wheel);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.23, 14), m.stainlessSteel);
    rim.rotation.z = Math.PI * 0.5;
    rim.position.set(wx, 0.33, wz);
    car.add(rim);
  }
  parent.add(car);
}

export function buildFurnitureSotano(scene, m) {
  const g = new THREE.Group();
  g.name = 'MobiliarioSotano';
  const y0 = HOUSE.ySotano; // -1.92

  // =========================================================================
  // 1. GARAJE (41.67 m², x = 1.125..8.975, z = -1.86..-6.96)
  // =========================================================================
  // Líneas pintadas delimitando las 2 plazas de 3.00 x 5.00 m (elevadas 4 mm para cero Z-fighting)
  for (const lx of [1.45, 4.45, 4.75, 7.75]) {
    addBoundsBox(g, lx - 0.035, lx + 0.035, y0 + 0.004, y0 + 0.010, -6.72, -2.05, m.whiteLacquered, { castShadow: false });
  }
  // Coche familiar aparcado en plaza oeste (x = 2.95) dejando despejado acceso al vestíbulo (x = 6.9)
  addMinimalistCar(g, 2.95, y0, -4.40, m);

  // Cargador mural vehículo eléctrico (Wallbox) en pared sur del garaje
  addBox(g, 0.28, 0.42, 0.14, 5.45, y0 + 1.32, -1.98, m.whiteLacquered);
  addBox(g, 0.18, 0.04, 0.02, 5.45, y0 + 1.42, -2.06, m.ledNeutral, { castShadow: false });

  // =========================================================================
  // 2. CUARTO DE AEROTERMIA (26.25 m², x = 0.125..7.45, z = -1.86..+2.20)
  // =========================================================================
  // Unidad interior Aerotermia + acumulador ACS en esquina suroeste (planta_sotano.png: "AEROTERM")
  addBoundsBox(g, 0.18, 0.80, y0, y0 + 1.88, 1.48, 2.12, m.whiteLacquered);
  addBox(g, 0.02, 0.14, 0.22, 0.81, y0 + 1.45, 1.80, m.blackGlassAppliance, { castShadow: false });
  // Depósito de inercia cilíndrico contiguo + tubería metálica
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.55, 16), m.stainlessSteel);
  tank.position.set(1.14, y0 + 0.775, 1.82);
  tank.castShadow = true;
  g.add(tank);

  // Inversor fotovoltaico mural en pared oeste (planta_sotano.png: "inversor fotovoltaica")
  addBox(g, 0.22, 0.62, 0.44, 0.24, y0 + 1.42, 0.55, m.whiteLacquered);
  addBox(g, 0.015, 0.08, 0.14, 0.36, y0 + 1.54, 0.55, m.blackGlassAppliance, { castShadow: false });
  // Cuadro eléctrico vivienda
  addBox(g, 0.12, 0.48, 0.36, 0.19, y0 + 1.45, -0.05, m.whiteLacquered);

  // Banco técnico / estantería auxiliar ordenada en muro delantero
  addBoundsBox(g, 3.20, 5.40, y0, y0 + 0.86, 1.58, 2.16, m.oakFurniture);
  addBox(g, 0.45, 0.26, 0.36, 3.65, y0 + 1.00, 1.88, m.linenTaupe);
  addBox(g, 0.45, 0.26, 0.36, 4.25, y0 + 1.00, 1.88, m.linenCream);

  // =========================================================================
  // 3. TRASTERO (5.79 m², x = 7.56..8.975, z = -1.86..+2.20)
  // =========================================================================
  // Estanterías modulares de almacenaje en pared este (x = 8.46..8.95)
  for (const sz of [-0.6, 0.5, 1.55]) {
    for (const [dx, dz] of [[-0.22, -0.44], [0.22, -0.44], [-0.22, 0.44], [0.22, 0.44]]) {
      addBox(g, 0.03, 1.98, 0.03, 8.70 + dx, y0 + 0.99, sz + dz, m.matteBlackMetal);
    }
    for (const sy of [0.18, 0.72, 1.26, 1.80]) {
      addBox(g, 0.46, 0.03, 0.92, 8.70, y0 + sy, sz, m.oakFurniture);
    }
    // Cajas neutras ordenadas
    addBox(g, 0.36, 0.28, 0.34, 8.70, y0 + 0.88, sz - 0.20, m.linenTaupe);
    addBox(g, 0.36, 0.28, 0.34, 8.70, y0 + 0.88, sz + 0.20, m.linenCream);
    addBox(g, 0.34, 0.24, 0.32, 8.70, y0 + 1.40, sz, m.linenCream);
  }

  scene.add(g);
  return g;
}
