/**
 * geometry-helpers.js — Utilidades geométricas limpias para arquitectura y mobiliario.
 *
 * Incluye:
 *   - addBox(): caja posicionada por centro o por esquinas con proyección UV a escala real en metros
 *     (evita texturas estiradas en muros de piedra, suelos de roble o azulejos).
 *   - addWallWithOpenings(): construye muros con huecos exactos para ventanas y puertas
 *     (jambas, dinteles y antepechos sin z-fighting).
 *   - addWindowUnit(): carpintería de aluminio negro con marco, hoja y vidrio PBR.
 *   - addInteriorDoor() / addPocketDoor() / addBaseboard().
 */

import * as THREE from './vendor/three.module.min.js';

/**
 * Re-proyecta las UVs de una BoxGeometry en escala real de metros (uvScale = repeticiones/metro).
 */
export function applyWorldBoxUVs(geo, sx, sy, sz, uvScale = 0.5) {
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + sx * 0.5;
    const y = pos.getY(i) + sy * 0.5;
    const z = pos.getZ(i) + sz * 0.5;
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    if (ny > 0.5) {
      uv.setXY(i, x * uvScale, z * uvScale);
    } else if (nx > 0.5) {
      uv.setXY(i, z * uvScale, y * uvScale);
    } else {
      uv.setXY(i, x * uvScale, y * uvScale);
    }
  }
  uv.needsUpdate = true;
}

/**
 * Añade un prisma rectangular definido por su centro (cx, cy, cz) y tamaño (sx, sy, sz).
 */
export function addBox(parent, sx, sy, sz, cx, cy, cz, mat, opts = {}) {
  if (sx <= 0.001 || sy <= 0.001 || sz <= 0.001) return null;
  const geo = new THREE.BoxGeometry(sx, sy, sz);
  if (opts.uvScale) {
    applyWorldBoxUVs(geo, sx, sy, sz, opts.uvScale);
  }
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, cy, cz);
  mesh.castShadow = opts.castShadow !== undefined ? opts.castShadow : true;
  mesh.receiveShadow = opts.receiveShadow !== undefined ? opts.receiveShadow : true;
  if (opts.name) mesh.name = opts.name;
  parent.add(mesh);
  return mesh;
}

/**
 * Añade un prisma definido por sus límites exactos [x0,x1], [y0,y1], [z0,z1].
 */
export function addBoundsBox(parent, x0, x1, y0, y1, z0, z1, mat, opts = {}) {
  const sx = Math.abs(x1 - x0);
  const sy = Math.abs(y1 - y0);
  const sz = Math.abs(z1 - z0);
  return addBox(
    parent,
    sx,
    sy,
    sz,
    (x0 + x1) * 0.5,
    (y0 + y1) * 0.5,
    (z0 + z1) * 0.5,
    mat,
    opts
  );
}

/**
 * Construye un muro orientado a lo largo del eje X ('x') o del eje Z ('z')
 * con una lista de huecos rectangulares: { start, end, yBottom, yTop }.
 *
 * - Si axis === 'x': el muro va de u0..u1 en X, centrado en fixedCoord en Z con espesor thick.
 * - Si axis === 'z': el muro va de u0..u1 en Z, centrado en fixedCoord en X con espesor thick.
 */
export function addWallWithOpenings(parent, {
  axis,
  u0,
  u1,
  y0,
  y1,
  fixedCoord,
  thick,
  mat,
  uvScale = 0.45,
  openings = [],
  castShadow = true,
  receiveShadow = true,
}) {
  const minU = Math.min(u0, u1);
  const maxU = Math.max(u0, u1);
  const sorted = [...openings]
    .map((o) => ({
      start: Math.max(minU, Math.min(o.start, o.end)),
      end: Math.min(maxU, Math.max(o.start, o.end)),
      yBottom: Math.max(y0, o.yBottom),
      yTop: Math.min(y1, o.yTop),
    }))
    .filter((o) => o.end > o.start + 0.01 && o.yTop > o.yBottom + 0.01)
    .sort((a, b) => a.start - b.start);

  const emitSeg = (s0, s1, b0, b1) => {
    if (s1 - s0 < 0.005 || b1 - b0 < 0.005) return;
    const opts = { uvScale, castShadow, receiveShadow };
    if (axis === 'x') {
      addBoundsBox(parent, s0, s1, b0, b1, fixedCoord - thick * 0.5, fixedCoord + thick * 0.5, mat, opts);
    } else {
      addBoundsBox(parent, fixedCoord - thick * 0.5, fixedCoord + thick * 0.5, b0, b1, s0, s1, mat, opts);
    }
  };

  let cursor = minU;
  for (const op of sorted) {
    // Paño ciego antes del hueco
    if (op.start > cursor + 0.005) {
      emitSeg(cursor, op.start, y0, y1);
    }
    // Antepecho bajo el hueco
    if (op.yBottom > y0 + 0.005) {
      emitSeg(op.start, op.end, y0, op.yBottom);
    }
    // Dintel sobre el hueco
    if (y1 > op.yTop + 0.005) {
      emitSeg(op.start, op.end, op.yTop, y1);
    }
    cursor = Math.max(cursor, op.end);
  }
  if (maxU > cursor + 0.005) {
    emitSeg(cursor, maxU, y0, y1);
  }
}

/**
 * Carpintería minimalista de aluminio negro (ventanas y balconeras correderas).
 */
export function addWindowUnit(parent, {
  axis,
  u0,
  u1,
  y0,
  y1,
  fixedCoord,
  frameDepth = 0.09,
  mullions = 1,
  frameMat,
  glassMat,
  slideOpenRatio = 0, // 0 = cerrada, >0 deja una hoja ligeramente abierta o abierta para paso
}) {
  const minU = Math.min(u0, u1);
  const maxU = Math.max(u0, u1);
  const span = maxU - minU;
  const h = y1 - y0;
  const f = 0.048; // Perfil fino aluminio negro

  const place = (a0, a1, b0, b1, d, mat, cast = true) => {
    if (axis === 'x') {
      addBoundsBox(parent, a0, a1, b0, b1, fixedCoord - d * 0.5, fixedCoord + d * 0.5, mat, {
        castShadow: cast,
        receiveShadow: true,
      });
    } else {
      addBoundsBox(parent, fixedCoord - d * 0.5, fixedCoord + d * 0.5, b0, b1, a0, a1, mat, {
        castShadow: cast,
        receiveShadow: true,
      });
    }
  };

  // Marco perimetral exterior
  place(minU, maxU, y0, y0 + f, frameDepth, frameMat);
  place(minU, maxU, y1 - f, y1, frameDepth, frameMat);
  place(minU, minU + f, y0 + f, y1 - f, frameDepth, frameMat);
  place(maxU - f, maxU, y0 + f, y1 - f, frameDepth, frameMat);

  // Hojas / parteluces verticales
  const panes = Math.max(1, mullions + 1);
  const paneW = (span - f * 2) / panes;
  for (let i = 0; i < panes; i++) {
    const p0 = minU + f + i * paneW;
    const p1 = p0 + paneW;
    if (i > 0 && !(slideOpenRatio > 0 && i === panes - 1)) {
      place(p0 - f * 0.4, p0 + f * 0.4, y0 + f, y1 - f, frameDepth * 0.72, frameMat);
    }
    // Si slideOpenRatio > 0 dejamos la última hoja recogida para paso limpio al exterior
    if (slideOpenRatio > 0 && i === panes - 1) continue;
    place(p0 + 0.01, p1 - 0.01, y0 + f, y1 - f, 0.016, glassMat, false);
  }
}

/**
 * Puerta interior lacada moderna abierta en un ángulo sutil (para poder transitar libremente).
 */
export function addInteriorDoor(parent, {
  axis,         // 'x' si el muro corre en X, 'z' si corre en Z
  hingeU,       // Coordenada de la bisagra en el eje del muro
  width = 0.82,
  height = 2.08,
  yFloor,
  fixedCoord,
  openAngle = 1.25, // Radianes de apertura (positiva o negativa según sentido del plano)
  dirSign = 1,      // +1 si la hoja va hacia +U al estar cerrada, -1 hacia -U
  frameMat,
  leafMat,
  handleMat,
}) {
  const ft = 0.04;
  const fd = 0.14;
  const uStart = dirSign > 0 ? hingeU : hingeU - width;
  const uEnd = dirSign > 0 ? hingeU + width : hingeU;

  // Tapajuntas / premarco
  if (axis === 'x') {
    addBoundsBox(parent, uStart - ft, uStart, yFloor, yFloor + height + ft, fixedCoord - fd * 0.5, fixedCoord + fd * 0.5, frameMat);
    addBoundsBox(parent, uEnd, uEnd + ft, yFloor, yFloor + height + ft, fixedCoord - fd * 0.5, fixedCoord + fd * 0.5, frameMat);
    addBoundsBox(parent, uStart, uEnd, yFloor + height, yFloor + height + ft, fixedCoord - fd * 0.5, fixedCoord + fd * 0.5, frameMat);
  } else {
    addBoundsBox(parent, fixedCoord - fd * 0.5, fixedCoord + fd * 0.5, yFloor, yFloor + height + ft, uStart - ft, uStart, frameMat);
    addBoundsBox(parent, fixedCoord - fd * 0.5, fixedCoord + fd * 0.5, yFloor, yFloor + height + ft, uEnd, uEnd + ft, frameMat);
    addBoundsBox(parent, fixedCoord - fd * 0.5, fixedCoord + fd * 0.5, yFloor + height, yFloor + height + ft, uStart, uEnd, frameMat);
  }

  // Hoja pivotante en la bisagra
  const pivot = new THREE.Group();
  if (axis === 'x') {
    pivot.position.set(hingeU, yFloor, fixedCoord);
  } else {
    pivot.position.set(fixedCoord, yFloor, hingeU);
  }
  pivot.rotation.y = openAngle;

  const leafW = width - 0.01;
  const leafT = 0.042;
  const cx = axis === 'x' ? dirSign * (leafW * 0.5) : 0;
  const cz = axis === 'z' ? dirSign * (leafW * 0.5) : 0;
  const sx = axis === 'x' ? leafW : leafT;
  const sz = axis === 'z' ? leafW : leafT;

  addBox(pivot, sx, height - 0.01, sz, cx, (height - 0.01) * 0.5, cz, leafMat);

  // Manilla minimalista a ambas caras
  const hx = axis === 'x' ? dirSign * (leafW - 0.09) : 0;
  const hz = axis === 'z' ? dirSign * (leafW - 0.09) : 0;
  const hsx = axis === 'x' ? 0.12 : 0.09;
  const hsz = axis === 'z' ? 0.12 : 0.09;
  addBox(pivot, hsx, 0.022, hsz, hx, 1.02, hz, handleMat, { castShadow: false });

  parent.add(pivot);
}

/**
 * Puerta corredera acristalada de perfilería negra (como el acceso salón <-> cocina de 3.46 m).
 */
export function addGlassSlidingPartition(parent, {
  x0,
  x1,
  y0,
  y1,
  z,
  frameMat,
  glassMat,
  openGap = 1.65, // Paso libre central abierto para transitar cómodamente
}) {
  const span = x1 - x0;
  const mid = (x0 + x1) * 0.5;
  const sideW = (span - openGap) * 0.5;

  // Guía superior negra
  addBoundsBox(parent, x0, x1, y1 - 0.06, y1, z - 0.05, z + 0.05, frameMat);

  // Hojas fijas/recogidas a izquierda y derecha con cuarterones minimalistas
  for (const [s0, s1] of [
    [x0, x0 + sideW],
    [x1 - sideW, x1],
  ]) {
    if (s1 - s0 < 0.12) continue;
    addBoundsBox(parent, s0, s0 + 0.045, y0, y1 - 0.06, z - 0.025, z + 0.025, frameMat);
    addBoundsBox(parent, s1 - 0.045, s1, y0, y1 - 0.06, z - 0.025, z + 0.025, frameMat);
    addBoundsBox(parent, s0, s1, y0, y0 + 0.05, z - 0.025, z + 0.025, frameMat);
    addBoundsBox(parent, s0, s1, y0 + (y1 - y0) * 0.52, y0 + (y1 - y0) * 0.52 + 0.028, z - 0.02, z + 0.02, frameMat);
    addBoundsBox(parent, s0 + 0.045, s1 - 0.045, y0 + 0.05, y1 - 0.06, z - 0.008, z + 0.008, glassMat, {
      castShadow: false,
    });
  }
}

/**
 * Armario empotrado moderno suelo-techo con puertas lacadas blancas y tiradores verticales finos.
 */
export function addBuiltInWardrobe(parent, {
  x0,
  x1,
  y0,
  y1,
  z0,
  z1,
  frontFace, // '+z' | '-z' | '+x' | '-x'
  doorCount = 2,
  bodyMat,
  handleMat,
}) {
  // Ligero margen de 6 mm respecto a muros/techo para evitar Z-fighting con el enlucido
  const eps = 0.006;
  const bx0 = x0 + (frontFace === '-x' ? 0 : eps);
  const bx1 = x1 - (frontFace === '+x' ? 0 : eps);
  const bz0 = z0 + (frontFace === '-z' ? 0 : eps);
  const bz1 = z1 - (frontFace === '+z' ? 0 : eps);
  const by0 = y0 + 0.003;
  const by1 = y1 - eps;
  addBoundsBox(parent, bx0, bx1, by0, by1, bz0, bz1, bodyMat);
  const grooveMat = handleMat;
  const spanX = bx1 - bx0;
  const spanZ = bz1 - bz0;
  const midY = (by0 + by1) * 0.5;

  for (let i = 1; i < doorCount; i++) {
    const t = i / doorCount;
    if (frontFace === '+z' || frontFace === '-z') {
      const gx = bx0 + spanX * t;
      const gz = frontFace === '+z' ? bz1 + 0.004 : bz0 - 0.004;
      addBox(parent, 0.008, by1 - by0 - 0.04, 0.006, gx, midY, gz, grooveMat, { castShadow: false });
      addBox(parent, 0.014, 0.34, 0.014, gx - 0.035, y0 + 1.15, gz + (frontFace === '+z' ? 0.008 : -0.008), grooveMat, { castShadow: false });
      addBox(parent, 0.014, 0.34, 0.014, gx + 0.035, y0 + 1.15, gz + (frontFace === '+z' ? 0.008 : -0.008), grooveMat, { castShadow: false });
    } else {
      const gz = bz0 + spanZ * t;
      const gx = frontFace === '+x' ? bx1 + 0.004 : bx0 - 0.004;
      addBox(parent, 0.006, by1 - by0 - 0.04, 0.008, gx, midY, gz, grooveMat, { castShadow: false });
      addBox(parent, 0.014, 0.34, 0.014, gx + (frontFace === '+x' ? 0.008 : -0.008), y0 + 1.15, gz - 0.035, grooveMat, { castShadow: false });
      addBox(parent, 0.014, 0.34, 0.014, gx + (frontFace === '+x' ? 0.008 : -0.008), y0 + 1.15, gz + 0.035, grooveMat, { castShadow: false });
    }
  }
}

/**
 * Planta arquitectónica moderna en maceta (para interiores y terrazas).
 */
export function addPottedPlant(parent, x, y, z, scale = 1.0, potMat, soilMat, leafMat, tall = false) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const potH = (tall ? 0.36 : 0.20) * scale;
  const potRTop = (tall ? 0.16 : 0.12) * scale;
  const potRBot = potRTop * 0.76;

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(potRTop, potRBot, potH, 14), potMat);
  pot.position.y = potH * 0.5;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(potRTop * 0.92, potRTop * 0.92, 0.02, 12), soilMat);
  soil.position.y = potH - 0.015;
  g.add(soil);

  const leafCount = tall ? 11 : 8;
  for (let i = 0; i < leafCount; i++) {
    const ang = (i / leafCount) * Math.PI * 2 + (i % 2) * 0.3;
    const len = (tall ? 0.42 + (i % 3) * 0.14 : 0.16 + (i % 3) * 0.05) * scale;
    const leafGeo = new THREE.ConeGeometry(0.045 * scale, len, 5);
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    const tilt = tall ? 0.25 + (i % 3) * 0.22 : 0.45 + (i % 2) * 0.32;
    leaf.position.set(
      Math.cos(ang) * Math.sin(tilt) * len * 0.35,
      potH + Math.cos(tilt) * len * 0.48,
      Math.sin(ang) * Math.sin(tilt) * len * 0.35
    );
    leaf.rotation.z = -Math.cos(ang) * tilt;
    leaf.rotation.x = Math.sin(ang) * tilt;
    leaf.castShadow = true;
    g.add(leaf);
  }
  parent.add(g);
  return g;
}
