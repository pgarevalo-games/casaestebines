/**
 * textures.js — Generador procedural de texturas PBR (Albedo, Bump y Roughness).
 *
 * Produce mapas arquitectónicos realistas sin depender de descargas externas pesadas:
 *   - Piedra travertino / hormigón arquitectónico en placas (fachada urbanizacion_1/2/3.jpg)
 *   - Pizarra / piedra antracita mate de fachada
 *   - Hormigón visto con encofrado y agujeros de tirante (vallas exteriores)
 *   - Tarima de roble europeo claro (suelo interior y escaleras)
 *   - Porcelánico cálido arena (cocina_idea.jpg) y porcelánico exterior taupe
 *   - Mármol/cuarzo blanco Calacatta con vetas suaves (encimera e isla cocina)
 *   - Tejido lino / bouclé para sofás, ropa de cama, alfombras y cortinas
 *   - Césped natural, grava de cubierta, asfalto y pintura mural con grano fino
 */

import * as THREE from './vendor/three.module.min.js';

// Generador determinista rápido para texturas reproducibles
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toTexture(canvas, isColor = true, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** 1. Placas de piedra travertino / hormigón arquitectónico de fachada */
function createFacadeStoneSet() {
  const w = 512, h = 512;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rand = mulberry32(101);

  ctx.fillStyle = '#c4bfb6';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#888888';
  bctx.fillRect(0, 0, w, h);

  const rows = 4;
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 2;
    const offset = (r % 2) * (w / 4);
    const colW = w / cols;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const y = r * rowH;
      const tone = 188 + Math.floor((rand() - 0.5) * 18);
      ctx.fillStyle = `rgb(${tone + 4}, ${tone}, ${tone - 6})`;
      ctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      const bTone = 132 + Math.floor((rand() - 0.5) * 18);
      bctx.fillStyle = `rgb(${bTone},${bTone},${bTone})`;
      bctx.fillRect(x + 2, y + 2, colW - 4, rowH - 4);

      // Vetas travertino horizontales sutiles
      for (let i = 0; i < 36; i++) {
        const vx = x + rand() * colW;
        const vy = y + rand() * rowH;
        const vw = 18 + rand() * 75;
        const alpha = 0.04 + rand() * 0.06;
        ctx.fillStyle = rand() > 0.5 ? `rgba(110,104,96,${alpha})` : `rgba(235,232,226,${alpha})`;
        ctx.fillRect(vx, vy, vw, 1 + rand() * 2.5);
        bctx.fillStyle = `rgba(90,90,90,${alpha * 1.4})`;
        bctx.fillRect(vx, vy, vw, 1.5);
      }
    }
  }

  // Juntas arquitectónicas finas
  ctx.strokeStyle = 'rgba(72, 69, 64, 0.55)';
  ctx.lineWidth = 2.5;
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 3;
  for (let r = 0; r <= rows; r++) {
    const y = r * rowH;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(w, y); bctx.stroke();
    if (r < rows) {
      const offset = (r % 2) * (w / 4);
      for (let c = 0; c <= 2; c++) {
        const x = (c * (w / 2) + offset) % w;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rowH); ctx.stroke();
        bctx.beginPath(); bctx.moveTo(x, y); bctx.lineTo(x, y + rowH); bctx.stroke();
      }
    }
  }

  return {
    map: toTexture(colC, true),
    bumpMap: toTexture(bumpC, false),
  };
}

/** 2. Pizarra / revestimiento oscuro antracita entre huecos */
function createDarkSlateSet() {
  const w = 512, h = 512;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rand = mulberry32(202);

  ctx.fillStyle = '#2d3035';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  const rows = 4;
  const rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    const tone = 44 + Math.floor((rand() - 0.5) * 10);
    ctx.fillStyle = `rgb(${tone}, ${tone + 2}, ${tone + 5})`;
    ctx.fillRect(0, r * rowH + 1, w, rowH - 2);
    for (let i = 0; i < 60; i++) {
      const a = 0.03 + rand() * 0.05;
      ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
      ctx.fillRect(rand() * w, r * rowH + rand() * rowH, 20 + rand() * 60, 2);
      bctx.fillStyle = `rgba(160,160,160,${a * 2})`;
      bctx.fillRect(rand() * w, r * rowH + rand() * rowH, 16 + rand() * 40, 2);
    }
    ctx.fillStyle = 'rgba(15,16,18,0.65)';
    ctx.fillRect(0, r * rowH, w, 2);
    bctx.fillStyle = '#383838';
    bctx.fillRect(0, r * rowH, w, 2);
  }
  return { map: toTexture(colC, true), bumpMap: toTexture(bumpC, false) };
}

/** 3. Hormigón visto con huellas de tirantes (muros exteriores urbanizacion_1/3) */
function createCastConcreteSet() {
  const w = 512, h = 256;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rand = mulberry32(303);

  ctx.fillStyle = '#bab7b0';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#848484';
  bctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 450; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const rad = 4 + rand() * 24;
    const a = 0.02 + rand() * 0.04;
    ctx.fillStyle = rand() > 0.5 ? `rgba(80,78,74,${a})` : `rgba(240,238,232,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  // Juntas verticales de encofrado y agujeros de tirantes
  ctx.strokeStyle = 'rgba(85,82,78,0.35)';
  ctx.lineWidth = 2;
  for (const x of [0, 256]) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (const x of [64, 192, 320, 448]) {
    for (const y of [68, 188]) {
      ctx.fillStyle = 'rgba(70,68,64,0.6)';
      ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
      bctx.fillStyle = '#202020';
      bctx.beginPath(); bctx.arc(x, y, 5, 0, Math.PI * 2); bctx.fill();
    }
  }
  return { map: toTexture(colC, true), bumpMap: toTexture(bumpC, false) };
}

/** 4. Tarima de madera roble natural claro (suelos interiores + isla cocina) */
function createOakWoodSet(warmShift = 0) {
  const w = 512, h = 512;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const roughC = makeCanvas(w, h);
  const ctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rctx = roughC.getContext('2d');
  const rand = mulberry32(404 + warmShift * 17);

  const planks = 6;
  const plankH = h / planks;

  for (let p = 0; p < planks; p++) {
    const y0 = p * plankH;
    const baseR = 198 + warmShift + Math.floor((rand() - 0.5) * 18);
    const baseG = 165 + Math.floor(warmShift * 0.7) + Math.floor((rand() - 0.5) * 14);
    const baseB = 124 + Math.floor((rand() - 0.5) * 12);

    ctx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    ctx.fillRect(0, y0, w, plankH);

    const rVal = 112 + Math.floor((rand() - 0.5) * 24);
    rctx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rctx.fillRect(0, y0, w, plankH);

    bctx.fillStyle = '#888888';
    bctx.fillRect(0, y0, w, plankH);

    // Vetas longitudinales de roble
    for (let i = 0; i < 90; i++) {
      const gy = y0 + rand() * plankH;
      const gh = 0.8 + rand() * 2.2;
      const dark = rand() > 0.35;
      const a = 0.04 + rand() * 0.08;
      ctx.fillStyle = dark ? `rgba(115,78,42,${a})` : `rgba(242,224,196,${a * 0.8})`;
      ctx.fillRect(0, gy, w, gh);
      bctx.fillStyle = dark ? `rgba(105,105,105,${a * 2})` : `rgba(155,155,155,${a * 1.5})`;
      bctx.fillRect(0, gy, w, gh);
    }

    // Nudo discreto ocasional
    if (rand() > 0.55) {
      const kx = 40 + rand() * (w - 80);
      const ky = y0 + 16 + rand() * (plankH - 32);
      ctx.fillStyle = 'rgba(108,74,40,0.22)';
      ctx.beginPath();
      ctx.ellipse(kx, ky, 10 + rand() * 8, 3.5 + rand() * 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Junta entre lamas + testa escalonada
    ctx.fillStyle = 'rgba(92,68,45,0.45)';
    ctx.fillRect(0, y0, w, 1.5);
    bctx.fillStyle = '#404040';
    bctx.fillRect(0, y0, w, 2);

    const jointX = ((p * 187 + 70) % (w - 60)) + 30;
    ctx.fillRect(jointX, y0, 1.5, plankH);
    bctx.fillRect(jointX, y0, 2, plankH);
  }

  return {
    map: toTexture(colC, true),
    bumpMap: toTexture(bumpC, false),
    roughnessMap: toTexture(roughC, false),
  };
}

/** 5. Baldosas porcelánicas 60x60 (cocina arena, baño piedra o terraza exterior taupe) */
function createTileSet(baseHex, groutHex, seed = 505, tilesPerSide = 2, roughBase = 0.45) {
  const w = 512, h = 512;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rand = mulberry32(seed);

  const base = new THREE.Color(baseHex);
  const cell = w / tilesPerSide;

  ctx.fillStyle = groutHex;
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#484848';
  bctx.fillRect(0, 0, w, h);

  for (let r = 0; r < tilesPerSide; r++) {
    for (let c = 0; c < tilesPerSide; c++) {
      const x = c * cell + 2;
      const y = r * cell + 2;
      const s = cell - 4;
      const delta = (rand() - 0.5) * 0.04;
      const col = base.clone().offsetHSL(0, 0, delta);
      ctx.fillStyle = `#${col.getHexString()}`;
      ctx.fillRect(x, y, s, s);
      bctx.fillStyle = '#8e8e8e';
      bctx.fillRect(x, y, s, s);

      // Nubosidad mineral sutil
      for (let i = 0; i < 42; i++) {
        const mx = x + rand() * s;
        const my = y + rand() * s;
        const mr = 8 + rand() * 36;
        const a = 0.02 + rand() * 0.035;
        ctx.fillStyle = rand() > 0.5 ? `rgba(255,252,246,${a})` : `rgba(110,102,90,${a})`;
        ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  return {
    map: toTexture(colC, true),
    bumpMap: toTexture(bumpC, false),
    roughness: roughBase,
  };
}

/** 6. Mármol / Cuarzo blanco Calacatta con vetas cálidas (encimera cocina_idea.jpg) */
function createCalacattaMarble() {
  const w = 512, h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(606);

  ctx.fillStyle = '#f5f3ef';
  ctx.fillRect(0, 0, w, h);

  // Nubes muy suaves de fondo
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = 'rgba(216,208,196,0.08)';
    ctx.beginPath();
    ctx.ellipse(rand() * w, rand() * h, 40 + rand() * 90, 15 + rand() * 40, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Vetas orgánicas diagonales suaves
  for (let v = 0; v < 11; v++) {
    ctx.strokeStyle = v % 3 === 0 ? 'rgba(176,162,142,0.28)' : 'rgba(150,148,144,0.22)';
    ctx.lineWidth = 1.0 + rand() * 2.4;
    ctx.beginPath();
    let x = rand() * w;
    let y = 0;
    ctx.moveTo(x, y);
    for (let step = 0; step < 12; step++) {
      x += (rand() - 0.35) * 65;
      y += h / 11;
      ctx.quadraticCurveTo(x + (rand() - 0.5) * 30, y - 20, x, y);
    }
    ctx.stroke();
  }
  return toTexture(c, true);
}

/** 7. Textura textil (lino / bouclé / alfombra suave) */
function createFabricSet(baseHex, seed = 707) {
  const w = 256, h = 256;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 3) {
    const a = 0.03 + rand() * 0.04;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(80,72,62,${a})`;
    ctx.fillRect(0, y, w, 1.5);
    bctx.fillStyle = rand() > 0.5 ? 'rgba(200,200,200,0.25)' : 'rgba(60,60,60,0.25)';
    bctx.fillRect(0, y, w, 1.5);
  }
  for (let x = 0; x < w; x += 3) {
    const a = 0.03 + rand() * 0.04;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(80,72,62,${a})`;
    ctx.fillRect(x, 0, 1.5, h);
    bctx.fillStyle = rand() > 0.5 ? 'rgba(200,200,200,0.25)' : 'rgba(60,60,60,0.25)';
    bctx.fillRect(x, 0, 1.5, h);
  }
  return { map: toTexture(colC, true), bumpMap: toTexture(bumpC, false) };
}

/** 8. Césped arquitectónico realista (sin verde neón) */
function createGrassSet() {
  const w = 512, h = 512;
  const colC = makeCanvas(w, h);
  const bumpC = makeCanvas(w, h);
  const ctx = colC.getContext('2d');
  const bctx = bumpC.getContext('2d');
  const rand = mulberry32(808);

  ctx.fillStyle = '#485f30';
  ctx.fillRect(0, 0, w, h);
  bctx.fillStyle = '#707070';
  bctx.fillRect(0, 0, w, h);

  // Parches de tono natural
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(88,112,56,0.16)' : 'rgba(48,66,30,0.18)';
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, 18 + rand() * 44, 0, Math.PI * 2);
    ctx.fill();
  }
  // Briznas finas
  for (let i = 0; i < 4800; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const l = 3 + rand() * 6;
    const g = 82 + Math.floor(rand() * 46);
    const r = Math.floor(g * 0.68);
    const b = Math.floor(g * 0.44);
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(x, y, 1.4, l);
    const bv = 90 + Math.floor(rand() * 90);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, y, 1.5, l);
  }
  return { map: toTexture(colC, true), bumpMap: toTexture(bumpC, false) };
}

/** 9. Grava de cubierta plana + Asfalto vial */
function createGravelTexture() {
  const w = 256, h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(909);
  ctx.fillStyle = '#8b8780';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2400; i++) {
    const v = 105 + Math.floor(rand() * 75);
    ctx.fillStyle = `rgb(${v + 3},${v},${v - 4})`;
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, 1.2 + rand() * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c, true);
}

function createAsphaltTexture() {
  const w = 256, h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(919);
  ctx.fillStyle = '#383b41';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 3200; i++) {
    const v = 42 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }
  return toTexture(c, true);
}

/** 10. Microtextura de pintura mural mate + Cuadros decorativos + Pantalla TV cocina */
function createPlasterBump() {
  const w = 256, h = 256;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(1010);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    const v = 118 + Math.floor(rand() * 20);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rand() * w, rand() * h, 2, 2);
  }
  return toTexture(c, false);
}

function createLandscapeTvTexture() {
  // Paisaje sereno de lago y montaña similar a la TV de cocina_idea.jpg
  const w = 512, h = 288;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.56);
  sky.addColorStop(0, '#4f82b8');
  sky.addColorStop(0.65, '#9ec1df');
  sky.addColorStop(1, '#e8dfd2');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.58);

  // Montañas suaves
  ctx.fillStyle = '#53687e';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.56);
  ctx.lineTo(w * 0.18, h * 0.30);
  ctx.lineTo(w * 0.36, h * 0.45);
  ctx.lineTo(w * 0.56, h * 0.22);
  ctx.lineTo(w * 0.78, h * 0.42);
  ctx.lineTo(w, h * 0.32);
  ctx.lineTo(w, h * 0.58);
  ctx.closePath();
  ctx.fill();

  // Pinos y orilla verde
  ctx.fillStyle = '#39553a';
  ctx.fillRect(0, h * 0.52, w, h * 0.08);

  // Lago reflejando el cielo
  const lake = ctx.createLinearGradient(0, h * 0.58, 0, h);
  lake.addColorStop(0, '#597a96');
  lake.addColorStop(1, '#2f4b66');
  ctx.fillStyle = lake;
  ctx.fillRect(0, h * 0.58, w, h * 0.42);

  // Reflejos cálidos en el agua
  ctx.fillStyle = 'rgba(240, 232, 215, 0.22)';
  for (let i = 0; i < 18; i++) {
    ctx.fillRect(w * 0.3 + i * 10, h * 0.62 + i * 5, 80 - i * 2, 2.5);
  }
  return toTexture(c, true);
}

function createMinimalArtTexture(style = 0) {
  const w = 256, h = 320;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2ece2';
  ctx.fillRect(0, 0, w, h);

  if (style === 0) {
    // Minimalista salón: arcos orgánicos arena y carbón
    ctx.fillStyle = '#cbbba5';
    ctx.beginPath();
    ctx.arc(w * 0.46, h * 0.54, 72, Math.PI, 0);
    ctx.lineTo(w * 0.46 + 72, h * 0.84);
    ctx.lineTo(w * 0.46 - 72, h * 0.84);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a3530';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w * 0.58, h * 0.42, 46, 0, Math.PI * 1.6);
    ctx.stroke();
  } else if (style === 1) {
    // Infantil cálido: arcoíris pastel nórdico
    const colors = ['#d99b82', '#e4c7a0', '#b9c7b0', '#e8d7ca'];
    colors.forEach((col, idx) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.72, 82 - idx * 17, Math.PI, 0);
      ctx.stroke();
    });
  } else {
    // Dormitorio principal: trazo abstracto lino y piedra
    ctx.fillStyle = '#d7cec0';
    ctx.fillRect(36, 46, 184, 140);
    ctx.fillStyle = '#8b7b6b';
    ctx.beginPath();
    ctx.arc(135, 195, 58, 0, Math.PI * 2);
    ctx.fill();
  }
  return toTexture(c, true);
}

/**
 * Genera todo el catálogo de texturas procedurales con callback de progreso real.
 */
export async function generateAllTextures(onProgress) {
  const textures = {};
  const tasks = [
    ['facadeStone', () => createFacadeStoneSet()],
    ['darkSlate', () => createDarkSlateSet()],
    ['castConcrete', () => createCastConcreteSet()],
    ['oakLight', () => createOakWoodSet(0)],
    ['oakWarm', () => createOakWoodSet(8)],
    ['kitchenTile', () => createTileSet('#ddd4c6', '#c6bcb0', 511, 2, 0.36)],
    ['outdoorTile', () => createTileSet('#a39d94', '#7b766f', 522, 2, 0.62)],
    ['bathTile', () => createTileSet('#e6e0d7', '#cec6ba', 533, 2, 0.32)],
    ['bathAccent', () => createTileSet('#cfc6b9', '#b6ada0', 544, 3, 0.38)],
    ['calacatta', () => createCalacattaMarble()],
    ['sofaFabric', () => createFabricSet('#dbd3c7', 711)],
    ['linenCream', () => createFabricSet('#ede7dd', 722)],
    ['rugWarm', () => createFabricSet('#e3dbd0', 733)],
    ['grass', () => createGrassSet()],
    ['gravel', () => createGravelTexture()],
    ['asphalt', () => createAsphaltTexture()],
    ['plasterBump', () => createPlasterBump()],
    ['tvLandscape', () => createLandscapeTvTexture()],
    ['artLiving', () => createMinimalArtTexture(0)],
    ['artKids', () => createMinimalArtTexture(1)],
    ['artMaster', () => createMinimalArtTexture(2)],
  ];

  for (let i = 0; i < tasks.length; i++) {
    const [key, fn] = tasks[i];
    textures[key] = fn();
    if (onProgress) {
      onProgress((i + 1) / tasks.length, key);
    }
    // Ceder brevemente al hilo principal cada 4 texturas para animación fluida de carga en móvil
    if (i % 4 === 3) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  return textures;
}
