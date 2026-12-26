/**
 * config.js — Coordenadas maestras, cotas arquitectónicas y paleta de materiales.
 *
 * Referencia: "VIVIENDA Nº 6 — Villas del Prado de la Lana (Palencia)" (assets/planos.pdf)
 *
 * Sistema de coordenadas 3D (metros, mano derecha, Y arriba):
 *   X : Oeste (0.00 = eje medianera izquierda) -> Este (9.10 = eje medianera derecha)
 *       Ancho libre interior entre medianeras: [0.125, 8.975] = 8.85 m
 *   Y : Altura sobre rasante de acera (0.00 m = acera calle)
 *       - Planta Sótano (P-1): -1.92 m  (H útil 2.50 m)
 *       - Planta Baja   (P0) : +0.93 m  (H útil 2.70 m, falsos techos 2.35–2.45 m)
 *       - Planta Primera(P1) : +3.93 m  (H útil 2.70 m, falsos techos 2.30–2.35 m)
 *   Z : Norte (-Z = patio trasero / jardín) <-> Sur (+Z = fachada principal / calle)
 *       Z = 0.00 corresponde al plano exterior de la fachada principal de Planta Baja.
 *
 * Puedes ajustar fácilmente cualquier cota, color o parámetro de cámara aquí.
 */

export const HOUSE = {
  // Ancho total entre ejes de medianeras y espesores de muros
  width: 9.10,
  partyWallHalf: 0.125,
  xMin: 0.125,          // Cara interior medianera oeste
  xMax: 8.975,          // Cara interior medianera este (8.85 m libres)
  extWallThick: 0.25,   // Cerramiento exterior
  intWallThick: 0.12,   // Tabiquería interior estándar

  // Cotas verticales (Y en metros)
  yRoad: -0.14,
  yStreet: 0.00,
  yGate: 0.185,
  yRampTop: 0.326,
  ySotano: -1.92,
  yP0: 0.93,
  yP1: 3.93,
  yRoof: 6.93,
  yParapetTop: 7.55,

  // Alturas libres interiores y espesores de forjados
  hSotano: 2.50,
  slabP0: 0.35,         // Forjado sobre sótano (-1.92 + 2.50 + 0.35 = +0.93)
  hP0: 2.70,
  hP0Kitchen: 2.45,
  hP0Bath: 2.35,
  hP0Porch: 2.45,
  slabP1: 0.30,         // Forjado sobre P0 (+0.93 + 2.70 + 0.30 = +3.93)
  hP1: 2.70,
  hP1Bath: 2.35,
  hP1Dressing: 2.30,
  slabRoof: 0.30,       // Cubierta (+3.93 + 2.70 + 0.30 = +6.93)

  // Ejes principales en profundidad (Z en metros; +Z = calle, -Z = patio trasero)
  zStreetCenter: 11.80,
  zCurb: 8.05,
  zStreetWall: 6.00,      // Muro valla exterior hacia acera
  zGardenFront: 5.90,     // Jardín delantero (3.02 m)
  zGardenRear: 2.88,
  zTerraceFront: 2.37,    // Borde terraza sobreelevada P0 (+0.93 m)
  zP1Overhang: 0.64,      // Frente vuelo forjado terraza P1
  zFrontWall: 0.00,       // Cara exterior fachada principal P0
  zFrontInner: -0.25,     // Cara interior fachada principal P0

  zVestibuloRear: -1.86,  // Límite vestíbulo / inicio caja escalera
  zP1FrontLeft: -1.56,    // Cara exterior fachada Baño 1 + Escalera P1 (int -1.81)
  zP1FrontRight: -2.36,   // Cara exterior fachada Dormitorio 1 P1 (int -2.61, retranqueo 0.80 m)
  zCoreRear: -6.86,       // Cara interior muro trasero Salón/Baño 3 y fin escalera
  zCoreRearExt: -7.11,    // Cara exterior muro trasero Salón/Baño 3

  zP1RearRight: -8.56,    // Cara interior muro trasero Baño 2 + Dormitorio 3 P1
  zP1RearRightExt: -8.81, // Cara exterior muro trasero P1 (vuelo hasta -9.41 cubre Porche)
  zPorchCoverEnd: -9.41,  // Fin del porche cubierto bajo P1

  zWingRear: -12.00,      // Cara interior muro trasero Cocina P0 y Dormitorio 2 P1 (5.03 m)
  zWingRearExt: -12.25,   // Cara exterior ala trasera
  zPatioRear: -21.00,     // Muro trasero del patio sobreelevado

  // Sótano
  zSotanoFront: 2.20,     // Muro delantero cuarto aerotermia y trastero
  zSotanoMid: -1.86,      // División garaje / cuarto aerotermia
  zSotanoGarageRear: -6.96, // Puertas garaje PG1-II y PG2-II
  zSotanoDrivewayEnd: -12.10, // Vial comunitario subterráneo (5.00 m ancho)

  // Ejes principales en X (referidos a cara interior medianera xMin = 0.125)
  xStairRight: 1.025,     // Ancho escalera 0.90 m (0.125 -> 1.025)
  xStairRail: 1.085,      // Eje barandilla/murete escalera
  xVestibuloWall: 2.45,   // Tabique vestíbulo-salón (longitud 2.51 m desde fachada)
  xKitchenRight: 3.685,   // Cara interior pared derecha cocina (3.56 m ancho libre)
  xKitchenWallExt: 3.935, // Cara exterior pared derecha cocina hacia porche
  xLivingRight: 6.125,    // Cara interior tabique derecho Salón (5.04 m desde escalera)
  xDorm4Left: 6.275,      // Cara interior izquierda Dormitorio 4 y Baño 3 (2.70 m hasta 8.975)

  // Planta Primera ejes X
  xP1Bath1Right: 3.485,   // Baño 1 y Vestidor (2.36 m desde 1.125)
  xP1Dorm1Left: 3.655,    // Dormitorio 1 (5.32 m hasta 8.975)
  xP1Dorm2Right: 2.695,   // Dormitorio 2 (2.57 m desde 0.125)
  xP1Bath2Left: 2.825,    // Baño 2 (2.40 m -> 5.225)
  xP1Bath2Right: 5.225,
  xP1Dorm3Left: 5.325,    // Dormitorio 3 + armario (3.65 m -> 8.975)
};

export const CAMERA = {
  eyeHeight: 1.70,        // Altura exacta de ojos sobre suelo o peldaño (1.70 m)
  fovLandscape: 62,       // FOV vertical realista para arquitectura en horizontal
  fovPortrait: 70,        // Ajuste suave automático para móvil vertical
  near: 0.14,             // Mayor precisión de Z-buffer para evitar parpadeos en móviles
  far: 165,
  maxPixelRatio: 2,
  pitchMin: -1.15,        // ~ -66°
  pitchMax: 1.15,         // ~ +66°
  lookInertia: 0.14,      // Suavidad de inercia touch-look
  moveSpeed: 3.1,         // m/s velocidad natural de desplazamiento arquitectónico
};

export const PALETTE = {
  // Fachada y urbanización (urbanizacion_1/2/3.jpg)
  stoneFacade: '#c5c0b7',
  stoneDark: '#303338',
  concreteWall: '#b9b6af',
  aluminumBlack: '#1c1e21',
  glassSmoked: '#23282e',
  porcelainOutdoor: '#9e9991',
  grassLawn: '#4c6334',
  gravelRoof: '#8e8a83',
  asphalt: '#36393f',
  sidewalk: '#cac7c0',

  // Interiores (moderno, cálido y contemporáneo)
  plasterWall: '#f2eee7',
  plasterCeiling: '#f8f6f2',
  oakLight: '#c7a47b',
  oakWarm: '#b78f63',
  kitchenCashmere: '#dbd2c6',
  kitchenTile: '#ddd4c7',
  marbleWhite: '#f4f2ee',
  bathTile: '#e5dfd6',
  bathAccentTile: '#cfc7bc',
  linenCream: '#ece6dc',
  linenTaupe: '#cfc4b5',
  sofaFabric: '#dad2c6',
  rugWarm: '#e3dcd0',
  kidsBlush: '#dfc4b8',
  kidsSage: '#b8c4b4',
  kidsTerracotta: '#c78b73',
  nurserySage: '#c2ccb9',
  garageFloor: '#7f8387',
  garageWall: '#dedbd5',
  warmLed: '#ffdfb0',
};
