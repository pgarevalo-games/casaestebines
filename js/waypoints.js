/**
 * waypoints.js — Grafo de puntos de teletransporte (hotspots), trayectorias de escaleras
 * y menú de estancias de VIVIENDA Nº 6.
 *
 * Cada punto define su posición sobre el suelo real [x, floorY, z].
 * La cámara siempre coloca el punto de vista exactamente a floorY + 1.70 m (altura humana).
 *
 * Puedes ajustar fácilmente las coordenadas o añadir nuevos puntos de vista aquí.
 */

import { HOUSE } from './config.js';

const Y_ST = HOUSE.yStreet;   // 0.00
const Y_GT = HOUSE.yGate;     // 0.185
const Y_RM = HOUSE.yRampTop;  // 0.326
const Y_S  = HOUSE.ySotano;   // -1.92
const Y_0  = HOUSE.yP0;       // +0.93
const Y_1  = HOUSE.yP1;       // +3.93

/** Calcula el yaw (rad) para mirar desde (fx, fz) hacia (tx, tz) en Three.js */
function lookAtYaw(fx, fz, tx, tz) {
  return Math.atan2(-(tx - fx), -(tz - fz));
}

export const WAYPOINTS = [
  // =========================================================================
  // EXTERIOR / URBANIZACIÓN
  // =========================================================================
  {
    id: 'ext_street',
    label: 'Fachada y Urbanización',
    floor: 'EXT',
    menu: true,
    pos: [2.25, Y_ST, 12.60],
    look: [lookAtYaw(2.25, 12.60, 5.10, 0.0), 0.08],
    links: ['ext_gate'],
  },
  {
    id: 'ext_gate',
    label: 'Acceso Jardín Delantero',
    floor: 'EXT',
    menu: true,
    pos: [1.05, Y_GT, 6.25],
    look: [lookAtYaw(1.05, 6.25, 4.6, 0.5), 0.08],
    links: ['ext_street', 'ext_ramp_top'],
  },
  {
    id: 'ext_ramp_top',
    label: 'Rampa y Jardín Delantero',
    floor: 'EXT',
    menu: false,
    pos: [1.05, Y_RM, 3.35],
    look: [lookAtYaw(1.05, 3.35, 4.2, 0.0), 0.06],
    links: ['ext_gate', 'ext_terrace_entry'],
  },
  {
    id: 'ext_terrace_entry',
    label: 'Terraza Sobreelevada',
    floor: 'EXT',
    menu: true,
    pos: [1.55, Y_0, 1.45],
    look: [lookAtYaw(1.55, 1.45, 5.2, 0.8), 0.0],
    links: ['ext_ramp_top', 'ext_terrace_right', 'p0_vestibulo'],
  },
  {
    id: 'ext_terrace_right',
    label: 'Terraza Delantera (Salón)',
    floor: 'EXT',
    menu: false,
    pos: [5.05, Y_0, 1.25],
    look: [lookAtYaw(5.05, 1.25, 4.3, -2.5), -0.02],
    links: ['ext_terrace_entry', 'p0_salon'],
  },
  {
    id: 'ext_porche',
    label: 'Porche Cubierto',
    floor: 'EXT',
    menu: true,
    pos: [5.25, Y_0, -8.35],
    look: [lookAtYaw(5.25, -8.35, 6.4, -15.5), -0.02],
    links: ['p0_comedor', 'p0_cocina_entrada', 'ext_patio'],
  },
  {
    id: 'ext_patio',
    label: 'Patio Trasero y Jardín',
    floor: 'EXT',
    menu: true,
    pos: [5.65, Y_0, -14.20],
    look: [lookAtYaw(5.65, -14.20, 4.3, -8.5), 0.06],
    links: ['ext_porche', 'ext_patio_fondo'],
  },
  {
    id: 'ext_patio_fondo',
    label: 'Fondo del Jardín Trasero',
    floor: 'EXT',
    menu: false,
    pos: [6.40, Y_0, -18.20],
    look: [lookAtYaw(6.40, -18.20, 4.2, -9.0), 0.08],
    links: ['ext_patio'],
  },

  // =========================================================================
  // PLANTA BAJA (P0, y = +0.93 m)
  // =========================================================================
  {
    id: 'p0_vestibulo',
    label: 'Vestíbulo',
    floor: 'P0',
    menu: true,
    pos: [1.62, Y_0, -1.15],
    look: [lookAtYaw(1.62, -1.15, 3.8, -4.5), -0.02],
    links: ['ext_terrace_entry', 'p0_stair_up', 'p0_zona_paso'],
  },
  {
    id: 'p0_stair_up',
    label: 'Subir a Planta Primera',
    floor: 'P0',
    menu: false,
    pos: [1.58, Y_0, -2.32],
    look: [lookAtYaw(1.58, -2.32, 0.58, -5.2), 0.16],
    links: ['p0_vestibulo', 'p0_zona_paso', 'stair_p0_p1_mid'],
  },
  {
    id: 'p0_zona_paso',
    label: 'Zona de Paso',
    floor: 'P0',
    menu: false,
    pos: [2.15, Y_0, -4.25],
    look: [lookAtYaw(2.15, -4.25, 4.5, -2.5), -0.03],
    links: ['p0_vestibulo', 'p0_stair_up', 'p0_salon', 'p0_comedor', 'p0_stair_down'],
  },
  {
    id: 'p0_salon',
    label: 'Salón-Comedor',
    floor: 'P0',
    menu: true,
    pos: [4.65, Y_0, -1.75],
    look: [lookAtYaw(4.65, -1.75, 3.6, -4.6), -0.04],
    links: ['ext_terrace_right', 'p0_zona_paso', 'p0_comedor'],
  },
  {
    id: 'p0_comedor',
    label: 'Comedor',
    floor: 'P0',
    menu: false,
    pos: [4.65, Y_0, -5.95],
    look: [lookAtYaw(4.65, -5.95, 4.0, -2.2), -0.03],
    links: ['p0_salon', 'p0_zona_paso', 'p0_stair_down', 'p0_cocina_entrada', 'ext_porche', 'p0_dorm4', 'p0_bano3'],
  },
  {
    id: 'p0_stair_down',
    label: 'Bajar a Planta Sótano',
    floor: 'P0',
    menu: false,
    pos: [1.62, Y_0, -6.38],
    look: [lookAtYaw(1.62, -6.38, 1.9, -9.8), -0.03],
    links: ['p0_zona_paso', 'p0_comedor', 'p0_cocina_entrada', 'stair_sot_p0_mid'],
  },
  {
    id: 'p0_cocina_entrada',
    label: 'Cocina (Vista Isla)',
    floor: 'P0',
    menu: true,
    pos: [1.98, Y_0, -7.12],
    look: [lookAtYaw(1.98, -7.12, 1.98, -11.9), -0.07], // Encuadre icónico completo igual que cocina_idea.jpg
    links: ['p0_stair_down', 'p0_comedor', 'p0_cocina_fondo', 'p0_cocina_isla_der', 'ext_porche'],
  },
  {
    id: 'p0_cocina_isla_der',
    label: 'Cocina (Barra y TV)',
    floor: 'P0',
    menu: false,
    pos: [3.12, Y_0, -9.42],
    look: [lookAtYaw(3.12, -9.42, 0.7, -9.6), -0.05],
    links: ['p0_cocina_entrada', 'p0_cocina_fondo'],
  },
  {
    id: 'p0_cocina_fondo',
    label: 'Cocina (Fregadero y Jardín)',
    floor: 'P0',
    menu: false,
    pos: [1.85, Y_0, -10.85],
    look: [lookAtYaw(1.85, -10.85, 2.0, -7.5), -0.04],
    links: ['p0_cocina_entrada', 'p0_cocina_isla_der'],
  },
  {
    id: 'p0_dorm4',
    label: 'Dormitorio 4 (Invitados / Despacho)',
    floor: 'P0',
    menu: true,
    pos: [6.85, Y_0, -3.95],
    look: [lookAtYaw(6.85, -3.95, 7.9, -1.6), -0.05],
    links: ['p0_comedor', 'p0_dorm4_front'],
  },
  {
    id: 'p0_dorm4_front',
    label: 'Dormitorio 4 (Escritorio)',
    floor: 'P0',
    menu: false,
    pos: [7.05, Y_0, -1.65],
    look: [lookAtYaw(7.05, -1.65, 8.2, -3.2), -0.05],
    links: ['p0_dorm4'],
  },
  {
    id: 'p0_bano3',
    label: 'Baño 3 (Planta Baja)',
    floor: 'P0',
    menu: true,
    pos: [7.25, Y_0, -5.85],
    look: [lookAtYaw(7.25, -5.85, 8.5, -5.9), -0.05],
    links: ['p0_comedor'],
  },

  // =========================================================================
  // ESCALERAS (Puntos intermedios a altura exacta sobre peldaños)
  // =========================================================================
  {
    id: 'stair_p0_p1_mid',
    label: 'Escalera (PB ↔ P1)',
    floor: 'P0',
    menu: false,
    pos: [0.575, 2.42, -4.36],
    look: [0.0, 0.12],
    links: ['p0_stair_up', 'p1_pasillo_oeste'],
  },
  {
    id: 'stair_sot_p0_mid',
    label: 'Escalera (Sótano ↔ PB)',
    floor: 'P-1',
    menu: false,
    pos: [0.575, -0.50, -4.10],
    look: [Math.PI, -0.14],
    links: ['p0_stair_down', 'sot_pasillo'],
  },

  // =========================================================================
  // PLANTA PRIMERA (P1, y = +3.93 m)
  // =========================================================================
  {
    id: 'p1_pasillo_oeste',
    label: 'Pasillo Planta Primera',
    floor: 'P1',
    menu: true,
    pos: [1.75, Y_1, -6.36],
    look: [lookAtYaw(1.75, -6.36, 4.5, -6.35), -0.02],
    links: ['stair_p0_p1_mid', 'p1_pasillo_este', 'p1_dorm2'],
  },
  {
    id: 'p1_pasillo_este',
    label: 'Distribuidor Superior',
    floor: 'P1',
    menu: false,
    pos: [3.95, Y_1, -6.36],
    look: [lookAtYaw(3.95, -6.36, 6.2, -6.5), -0.02],
    links: ['p1_pasillo_oeste', 'p1_bano2', 'p1_dorm3', 'p1_dorm1_vestibulo'],
  },
  {
    id: 'p1_dorm1_vestibulo',
    label: 'Acceso Suite Principal',
    floor: 'P1',
    menu: false,
    pos: [4.15, Y_1, -4.70],
    look: [lookAtYaw(4.15, -4.70, 6.5, -3.9), -0.04],
    links: ['p1_pasillo_este', 'p1_dorm1', 'p1_vestidor', 'p1_bano1'],
  },
  {
    id: 'p1_dorm1',
    label: 'Dormitorio Principal',
    floor: 'P1',
    menu: true,
    pos: [4.45, Y_1, -3.05],
    look: [lookAtYaw(4.45, -3.05, 6.45, -4.45), -0.14],
    links: ['p1_dorm1_vestibulo', 'p1_terraza'],
  },
  {
    id: 'p1_vestidor',
    label: 'Vestidor Principal',
    floor: 'P1',
    menu: true,
    pos: [2.45, Y_1, -4.70],
    look: [lookAtYaw(2.45, -4.70, 1.4, -4.7), -0.04],
    links: ['p1_dorm1_vestibulo'],
  },
  {
    id: 'p1_bano1',
    label: 'Baño 1 (En-suite)',
    floor: 'P1',
    menu: true,
    pos: [3.15, Y_1, -3.22],
    look: [lookAtYaw(3.15, -3.22, 1.80, -2.05), -0.12],
    links: ['p1_dorm1_vestibulo'],
  },
  {
    id: 'p1_terraza',
    label: 'Terraza Planta Primera',
    floor: 'P1',
    menu: true,
    pos: [4.95, Y_1, -0.85],
    look: [lookAtYaw(4.95, -0.85, 4.5, 8.0), -0.06],
    links: ['p1_dorm1', 'p1_terraza_oeste'],
  },
  {
    id: 'p1_terraza_oeste',
    label: 'Terraza P1 (Zona Estar)',
    floor: 'P1',
    menu: false,
    pos: [2.95, Y_1, -0.15],
    look: [lookAtYaw(2.95, -0.15, 6.8, -1.8), -0.03],
    links: ['p1_terraza'],
  },
  {
    id: 'p1_dorm2',
    label: 'Dormitorio Infantil (4 años)',
    floor: 'P1',
    menu: true,
    pos: [1.85, Y_1, -8.35],
    look: [lookAtYaw(1.85, -8.35, 1.0, -10.8), -0.06],
    links: ['p1_pasillo_oeste', 'p1_dorm2_norte'],
  },
  {
    id: 'p1_dorm2_norte',
    label: 'Dorm. 4 años (Escritorio)',
    floor: 'P1',
    menu: false,
    pos: [1.65, Y_1, -10.55],
    look: [lookAtYaw(1.65, -10.55, 0.7, -9.2), -0.05],
    links: ['p1_dorm2'],
  },
  {
    id: 'p1_dorm3',
    label: 'Dormitorio Bebé (1 año)',
    floor: 'P1',
    menu: true,
    pos: [6.22, Y_1, -6.18],
    look: [lookAtYaw(6.22, -6.18, 8.20, -7.25), -0.14],
    links: ['p1_pasillo_este', 'p1_dorm3_ventana'],
  },
  {
    id: 'p1_dorm3_ventana',
    label: 'Dorm. Bebé (Lactancia y Cuna)',
    floor: 'P1',
    menu: false,
    pos: [7.25, Y_1, -7.55],
    look: [lookAtYaw(7.25, -7.55, 7.8, -5.8), -0.06],
    links: ['p1_dorm3'],
  },
  {
    id: 'p1_bano2',
    label: 'Baño 2 (Infantil)',
    floor: 'P1',
    menu: true,
    pos: [3.75, Y_1, -7.65],
    look: [lookAtYaw(3.75, -7.65, 4.6, -8.2), -0.05],
    links: ['p1_pasillo_este'],
  },

  // =========================================================================
  // PLANTA SÓTANO (P-1, y = -1.92 m)
  // =========================================================================
  {
    id: 'sot_pasillo',
    label: 'Acceso Escalera Sótano',
    floor: 'P-1',
    menu: false,
    pos: [0.58, Y_S, -1.15],
    look: [lookAtYaw(0.58, -1.15, 3.8, 0.4), -0.02],
    links: ['stair_sot_p0_mid', 'sot_aerotermia'],
  },
  {
    id: 'sot_aerotermia',
    label: 'Cuarto de Aerotermia',
    floor: 'P-1',
    menu: true,
    pos: [3.25, Y_S, -0.35],
    look: [lookAtYaw(3.25, -0.35, 0.8, 1.4), -0.04],
    links: ['sot_pasillo', 'sot_vestibulo'],
  },
  {
    id: 'sot_vestibulo',
    label: 'Vestíbulo Independencia',
    floor: 'P-1',
    menu: false,
    pos: [6.85, Y_S, -1.05],
    look: [lookAtYaw(6.85, -1.05, 5.2, -4.5), -0.02],
    links: ['sot_aerotermia', 'sot_garaje', 'sot_trastero'],
  },
  {
    id: 'sot_garaje',
    label: 'Garaje (2 Plazas)',
    floor: 'P-1',
    menu: true,
    pos: [6.15, Y_S, -3.75],
    look: [lookAtYaw(6.15, -3.75, 2.9, -4.5), -0.04],
    links: ['sot_vestibulo', 'sot_garaje_norte'],
  },
  {
    id: 'sot_garaje_norte',
    label: 'Garaje (Puertas Seccionales)',
    floor: 'P-1',
    menu: false,
    pos: [6.15, Y_S, -5.80],
    look: [lookAtYaw(6.15, -5.80, 4.0, -2.5), -0.03],
    links: ['sot_garaje'],
  },
  {
    id: 'sot_trastero',
    label: 'Trastero',
    floor: 'P-1',
    menu: true,
    pos: [8.05, Y_S, -0.55],
    look: [lookAtYaw(8.05, -0.55, 8.6, 1.4), -0.05],
    links: ['sot_vestibulo'],
  },
];

/**
 * Trayectorias detalladas paso a paso para escaleras y pasos con giro (evita atravesar paredes
 * y mantiene estrictamente la altura de los ojos a 1.70 m sobre cada peldaño).
 * Clave: "idA|idB" (se recorre invertida si se va de idB a idA).
 */
export const CUSTOM_EDGE_PATHS = {
  // Rampa + 3 escalones exteriores entre Jardín Delantero (+0.326) y Terraza Sobreelevada (+0.93)
  'ext_ramp_top|ext_terrace_entry': [
    [1.05, 0.326, 3.35],
    [1.05, 0.53, 2.95],
    [1.05, 0.73, 2.66],
    [1.05, 0.93, 2.25],
    [1.55, 0.93, 1.45],
  ],
  // Entrada puerta principal PE-II (evita golpear marco)
  'ext_terrace_entry|p0_vestibulo': [
    [1.55, Y_0, 1.45],
    [1.50, Y_0, 0.25],
    [1.50, Y_0, -0.45],
    [1.62, Y_0, -1.15],
  ],
  // Salida ventanal Salón V1-II (por la hoja derecha abierta)
  'ext_terrace_right|p0_salon': [
    [5.05, Y_0, 1.25],
    [4.95, Y_0, 0.20],
    [4.95, Y_0, -0.55],
    [4.65, Y_0, -1.75],
  ],
  // Salida Comedor -> Porche Cubierto por V4-II (hoja derecha abierta)
  'p0_comedor|ext_porche': [
    [4.65, Y_0, -5.95],
    [5.50, Y_0, -6.55],
    [5.50, Y_0, -7.45],
    [5.25, Y_0, -8.35],
  ],
  // Puerta Cocina <-> Porche Cubierto V5-II
  'p0_cocina_entrada|ext_porche': [
    [1.98, Y_0, -7.12],
    [3.35, Y_0, -7.62],
    [4.25, Y_0, -7.62],
    [5.25, Y_0, -8.35],
  ],
  // Paso Dormitorio 4 por puerta
  'p0_comedor|p0_dorm4': [
    [4.65, Y_0, -5.95],
    [5.75, Y_0, -4.38],
    [6.55, Y_0, -4.38],
    [6.85, Y_0, -3.95],
  ],
  // Paso Baño 3 por puerta corredera
  'p0_comedor|p0_bano3': [
    [4.65, Y_0, -5.95],
    [5.85, Y_0, -5.44],
    [6.65, Y_0, -5.44],
    [7.25, Y_0, -5.85],
  ],

  // === ESCALERA TRAMO 2: PLANTA BAJA (+0.93) -> PLANTA PRIMERA (+3.93) ===
  'p0_stair_up|stair_p0_p1_mid': [
    [1.58, 0.93, -2.32],
    [0.98, 1.11, -2.32], // Peldaño 1 compensado
    [0.575, 1.29, -2.42], // Peldaño 2 giro hacia Norte
    [0.575, 1.64, -3.00],
    [0.575, 2.02, -3.65],
    [0.575, 2.42, -4.36],
  ],
  'stair_p0_p1_mid|p1_pasillo_oeste': [
    [0.575, 2.42, -4.36],
    [0.575, 2.86, -5.05],
    [0.575, 3.30, -5.75],
    [0.575, 3.75, -6.36], // Compensado superior
    [1.08, 3.93, -6.36],  // Desembarco Pasillo P1
    [1.75, 3.93, -6.36],
  ],

  // === ESCALERA TRAMO 1: PLANTA BAJA (+0.93) -> PLANTA SÓTANO (-1.92) ===
  'p0_stair_down|stair_sot_p0_mid': [
    [1.62, 0.93, -6.38],
    [0.98, 0.75, -6.38],  // Compensado superior Sótano->PB
    [0.575, 0.57, -6.12], // Giro hacia Sur bajando
    [0.575, 0.15, -5.45],
    [0.575, -0.18, -4.80],
    [0.575, -0.50, -4.10],
  ],
  'stair_sot_p0_mid|sot_pasillo': [
    [0.575, -0.50, -4.10],
    [0.575, -0.92, -3.40],
    [0.575, -1.36, -2.70],
    [0.575, -1.74, -2.02],
    [0.58, -1.92, -1.15],
  ],

  // === PUERTAS PLANTA PRIMERA ===
  'p1_pasillo_oeste|p1_dorm2': [
    [1.75, Y_1, -6.36],
    [2.18, Y_1, -6.55],
    [2.18, Y_1, -7.35],
    [1.85, Y_1, -8.35],
  ],
  'p1_pasillo_este|p1_bano2': [
    [3.95, Y_1, -6.36],
    [3.48, Y_1, -6.55],
    [3.48, Y_1, -7.25],
    [3.75, Y_1, -7.65],
  ],
  'p1_pasillo_este|p1_dorm3': [
    [3.95, Y_1, -6.36],
    [4.45, Y_1, -6.38],
    [5.15, Y_1, -6.38],
    [6.22, Y_1, -6.18],
  ],
  'p1_pasillo_este|p1_dorm1_vestibulo': [
    [3.95, Y_1, -6.36],
    [4.12, Y_1, -5.80],
    [4.15, Y_1, -4.70],
  ],
  'p1_dorm1_vestibulo|p1_bano1': [
    [4.15, Y_1, -4.70],
    [3.95, Y_1, -3.08],
    [3.35, Y_1, -3.08],
    [3.15, Y_1, -3.22],
  ],
  'p1_dorm1|p1_terraza': [
    [4.45, Y_1, -3.05],
    [5.05, Y_1, -2.75],
    [5.05, Y_1, -2.05],
    [4.95, Y_1, -0.85],
  ],

  // === PUERTAS PLANTA SÓTANO ===
  'sot_pasillo|sot_aerotermia': [
    [0.58, Y_S, -1.15],
    [1.45, Y_S, -1.15],
    [3.25, Y_S, -0.35],
  ],
  'sot_aerotermia|sot_vestibulo': [
    [3.25, Y_S, -0.35],
    [5.85, Y_S, -1.10],
    [6.85, Y_S, -1.05],
  ],
  'sot_vestibulo|sot_garaje': [
    [6.85, Y_S, -1.05],
    [6.85, Y_S, -2.25],
    [6.15, Y_S, -3.75],
  ],
  'sot_vestibulo|sot_trastero': [
    [6.85, Y_S, -1.05],
    [7.85, Y_S, -1.02],
    [8.05, Y_S, -0.55],
  ],
};

/** Punto de inicio predeterminado al pulsar cada botón del selector de plantas */
export const FLOOR_DEFAULTS = {
  EXT: 'ext_street',
  'P-1': 'sot_garaje',
  P0: 'p0_salon',
  P1: 'p1_dorm1',
};

export const FLOOR_LABELS = {
  EXT: 'Exterior',
  'P-1': 'Planta Sótano',
  P0: 'Planta Baja',
  P1: 'Planta Primera',
};

export const WAYPOINT_MAP = new Map(WAYPOINTS.map((w) => [w.id, w]));

/**
 * Encuentra el camino más corto en el grafo entre dos waypoints (BFS).
 */
export function findWaypointPath(fromId, toId) {
  if (fromId === toId) return [fromId];
  const queue = [[fromId]];
  const visited = new Set([fromId]);
  while (queue.length > 0) {
    const path = queue.shift();
    const last = path[path.length - 1];
    const wp = WAYPOINT_MAP.get(last);
    if (!wp) continue;
    for (const next of wp.links) {
      if (next === toId) return [...path, next];
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return null;
}

/**
 * Devuelve la polilínea 3D exacta [x, floorY, z] para recorrer un enlace entre dos waypoints contiguos.
 */
export function getEdgePoints(aId, bId) {
  const key = `${aId}|${bId}`;
  if (CUSTOM_EDGE_PATHS[key]) return CUSTOM_EDGE_PATHS[key];
  const revKey = `${bId}|${aId}`;
  if (CUSTOM_EDGE_PATHS[revKey]) return [...CUSTOM_EDGE_PATHS[revKey]].reverse();
  const a = WAYPOINT_MAP.get(aId);
  const b = WAYPOINT_MAP.get(bId);
  return [a.pos, b.pos];
}
