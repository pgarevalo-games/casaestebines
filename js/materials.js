/**
 * materials.js — Librería centralizada de materiales PBR (MeshStandardMaterial / MeshPhysicalMaterial).
 *
 * Todos los materiales comparten las texturas generadas en textures.js para minimizar
 * consumo de memoria VRAM en móviles (iOS Safari / Android Chrome) y facilitar cambios estéticos.
 */

import * as THREE from './vendor/three.module.min.js';
import { PALETTE } from './config.js';

export function createMaterials(tex) {
  const m = {};

  // --- EXTERIOR / URBANIZACIÓN ---
  m.facadeStone = new THREE.MeshStandardMaterial({
    map: tex.facadeStone.map,
    bumpMap: tex.facadeStone.bumpMap,
    bumpScale: 0.015,
    roughness: 0.78,
    metalness: 0.02,
  });

  m.darkSlate = new THREE.MeshStandardMaterial({
    map: tex.darkSlate.map,
    bumpMap: tex.darkSlate.bumpMap,
    bumpScale: 0.012,
    roughness: 0.72,
    metalness: 0.06,
  });

  m.castConcrete = new THREE.MeshStandardMaterial({
    map: tex.castConcrete.map,
    bumpMap: tex.castConcrete.bumpMap,
    bumpScale: 0.014,
    roughness: 0.85,
    metalness: 0.02,
  });

  m.aluminumBlack = new THREE.MeshStandardMaterial({
    color: PALETTE.aluminumBlack,
    roughness: 0.34,
    metalness: 0.72,
  });

  m.outdoorTile = new THREE.MeshStandardMaterial({
    map: tex.outdoorTile.map,
    bumpMap: tex.outdoorTile.bumpMap,
    bumpScale: 0.008,
    roughness: 0.65,
    metalness: 0.03,
  });

  m.grass = new THREE.MeshStandardMaterial({
    map: tex.grass.map,
    bumpMap: tex.grass.bumpMap,
    bumpScale: 0.025,
    roughness: 0.94,
    metalness: 0.0,
  });

  m.gravel = new THREE.MeshStandardMaterial({
    map: tex.gravel,
    roughness: 0.95,
    metalness: 0.0,
  });

  m.asphalt = new THREE.MeshStandardMaterial({
    map: tex.asphalt,
    roughness: 0.9,
    metalness: 0.02,
  });

  m.sidewalk = new THREE.MeshStandardMaterial({
    color: PALETTE.sidewalk,
    roughness: 0.82,
    metalness: 0.02,
  });

  // Vidrio arquitectónico exterior con reflejos PBR reales (sin doble pase transmission para 60 fps en móvil)
  m.glassClear = new THREE.MeshPhysicalMaterial({
    color: '#d8e7ef',
    roughness: 0.05,
    metalness: 0.12,
    transparent: true,
    opacity: 0.26,
    reflectivity: 0.95,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.65,
    depthWrite: false,
  });

  // Vidrio ahumado mate de barandillas y vallas (urbanizacion_1/3.jpg)
  m.glassSmoked = new THREE.MeshPhysicalMaterial({
    color: '#252a30',
    roughness: 0.28,
    metalness: 0.15,
    transparent: true,
    opacity: 0.76,
    reflectivity: 0.75,
    envMapIntensity: 1.2,
  });

  // Vidrio translúcido de baños (V3-II)
  m.glassFrosted = new THREE.MeshPhysicalMaterial({
    color: '#eef2f4',
    roughness: 0.42,
    metalness: 0.0,
    transparent: true,
    opacity: 0.72,
    envMapIntensity: 0.8,
  });

  // Mampara de ducha transparente cristalina
  m.showerGlass = new THREE.MeshPhysicalMaterial({
    color: '#e6f2f5',
    roughness: 0.04,
    metalness: 0.05,
    transparent: true,
    opacity: 0.24,
    reflectivity: 0.95,
    envMapIntensity: 1.6,
    depthWrite: false,
  });

  // --- ARQUITECTURA INTERIOR ---
  m.plasterWall = new THREE.MeshStandardMaterial({
    color: PALETTE.plasterWall,
    bumpMap: tex.plasterBump,
    bumpScale: 0.003,
    roughness: 0.88,
    metalness: 0.0,
  });

  m.plasterCeiling = new THREE.MeshStandardMaterial({
    color: PALETTE.plasterCeiling,
    roughness: 0.92,
    metalness: 0.0,
  });

  m.whiteLacquered = new THREE.MeshStandardMaterial({
    color: '#f5f2ec',
    roughness: 0.36,
    metalness: 0.02,
  });

  m.oakFloor = new THREE.MeshStandardMaterial({
    map: tex.oakLight.map,
    bumpMap: tex.oakLight.bumpMap,
    bumpScale: 0.006,
    roughnessMap: tex.oakLight.roughnessMap,
    roughness: 0.56,
    metalness: 0.02,
  });

  m.oakFurniture = new THREE.MeshStandardMaterial({
    map: tex.oakWarm.map,
    bumpMap: tex.oakWarm.bumpMap,
    bumpScale: 0.004,
    roughness: 0.44,
    metalness: 0.02,
  });

  m.woodDark = new THREE.MeshStandardMaterial({
    color: '#6e523a',
    roughness: 0.48,
    metalness: 0.03,
  });

  // --- COCINA (cocina_idea.jpg) ---
  m.kitchenFloor = new THREE.MeshStandardMaterial({
    map: tex.kitchenTile.map,
    bumpMap: tex.kitchenTile.bumpMap,
    bumpScale: 0.005,
    roughness: 0.38,
    metalness: 0.02,
  });

  m.kitchenCabinet = new THREE.MeshStandardMaterial({
    color: PALETTE.kitchenCashmere,
    roughness: 0.42,
    metalness: 0.02,
  });

  m.marbleCounter = new THREE.MeshStandardMaterial({
    map: tex.calacatta,
    roughness: 0.16,
    metalness: 0.04,
    envMapIntensity: 1.15,
  });

  m.stainlessSteel = new THREE.MeshStandardMaterial({
    color: '#cfd4d8',
    roughness: 0.22,
    metalness: 0.88,
    envMapIntensity: 1.35,
  });

  m.blackGlassAppliance = new THREE.MeshPhysicalMaterial({
    color: '#111316',
    roughness: 0.08,
    metalness: 0.2,
    reflectivity: 0.95,
    envMapIntensity: 1.5,
  });

  m.chrome = new THREE.MeshStandardMaterial({
    color: '#e4e7ea',
    roughness: 0.12,
    metalness: 0.95,
    envMapIntensity: 1.5,
  });

  m.matteBlackMetal = new THREE.MeshStandardMaterial({
    color: '#202226',
    roughness: 0.32,
    metalness: 0.78,
  });

  m.brushedBrass = new THREE.MeshStandardMaterial({
    color: '#bfa16c',
    roughness: 0.28,
    metalness: 0.85,
  });

  // --- BAÑOS ---
  m.bathTile = new THREE.MeshStandardMaterial({
    map: tex.bathTile.map,
    bumpMap: tex.bathTile.bumpMap,
    bumpScale: 0.005,
    roughness: 0.34,
    metalness: 0.02,
  });

  m.bathAccent = new THREE.MeshStandardMaterial({
    map: tex.bathAccent.map,
    bumpMap: tex.bathAccent.bumpMap,
    bumpScale: 0.006,
    roughness: 0.42,
    metalness: 0.02,
  });

  m.ceramicWhite = new THREE.MeshPhysicalMaterial({
    color: '#f8f8f6',
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.75,
    clearcoatRoughness: 0.12,
  });

  m.mirror = new THREE.MeshStandardMaterial({
    color: '#d9e1e6',
    emissive: new THREE.Color('#2d333a'),
    emissiveIntensity: 0.55,
    roughness: 0.09,
    metalness: 0.78,
    envMapIntensity: 1.5,
  });

  // --- TEXTILES Y TAPICERÍAS ---
  m.sofaFabric = new THREE.MeshStandardMaterial({
    map: tex.sofaFabric.map,
    bumpMap: tex.sofaFabric.bumpMap,
    bumpScale: 0.008,
    roughness: 0.92,
  });

  m.linenCream = new THREE.MeshStandardMaterial({
    map: tex.linenCream.map,
    bumpMap: tex.linenCream.bumpMap,
    bumpScale: 0.006,
    roughness: 0.9,
  });

  m.linenTaupe = new THREE.MeshStandardMaterial({
    color: PALETTE.linenTaupe,
    bumpMap: tex.linenCream.bumpMap,
    bumpScale: 0.006,
    roughness: 0.9,
  });

  m.rugWarm = new THREE.MeshStandardMaterial({
    map: tex.rugWarm.map,
    bumpMap: tex.rugWarm.bumpMap,
    bumpScale: 0.015,
    roughness: 0.96,
  });

  m.curtainSheer = new THREE.MeshPhysicalMaterial({
    color: '#f7f4ee',
    roughness: 0.88,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });

  m.kidsBlush = new THREE.MeshStandardMaterial({
    color: PALETTE.kidsBlush,
    bumpMap: tex.linenCream.bumpMap,
    bumpScale: 0.005,
    roughness: 0.88,
  });

  m.kidsTerracotta = new THREE.MeshStandardMaterial({
    color: PALETTE.kidsTerracotta,
    bumpMap: tex.linenCream.bumpMap,
    bumpScale: 0.005,
    roughness: 0.88,
  });

  m.nurserySage = new THREE.MeshStandardMaterial({
    color: PALETTE.nurserySage,
    bumpMap: tex.linenCream.bumpMap,
    bumpScale: 0.005,
    roughness: 0.88,
  });

  m.boucleCream = new THREE.MeshStandardMaterial({
    color: '#efeae1',
    bumpMap: tex.rugWarm.bumpMap,
    bumpScale: 0.016,
    roughness: 0.95,
  });

  // --- SÓTANO / GARAJE ---
  m.garageFloor = new THREE.MeshStandardMaterial({
    color: PALETTE.garageFloor,
    roughness: 0.52,
    metalness: 0.06,
  });

  m.garageWall = new THREE.MeshStandardMaterial({
    color: PALETTE.garageWall,
    roughness: 0.88,
  });

  m.carPaint = new THREE.MeshPhysicalMaterial({
    color: '#3c4552',
    roughness: 0.16,
    metalness: 0.72,
    clearcoat: 0.9,
    clearcoatRoughness: 0.08,
  });

  m.tireRubber = new THREE.MeshStandardMaterial({
    color: '#1b1d20',
    roughness: 0.88,
  });

  // --- EMISIVOS / ILUMINACIÓN LED ---
  m.ledWarm = new THREE.MeshStandardMaterial({
    color: '#fff4df',
    emissive: new THREE.Color('#ffda9e'),
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  m.ledNeutral = new THREE.MeshStandardMaterial({
    color: '#f5f8fc',
    emissive: new THREE.Color('#e6f0ff'),
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });

  // --- VEGETACIÓN Y DETALLES ---
  m.foliageDark = new THREE.MeshStandardMaterial({
    color: '#304723',
    roughness: 0.82,
  });

  m.foliageMid = new THREE.MeshStandardMaterial({
    color: '#466431',
    roughness: 0.8,
  });

  m.foliageSoft = new THREE.MeshStandardMaterial({
    color: '#637e49',
    roughness: 0.78,
  });

  m.lavenderFlower = new THREE.MeshStandardMaterial({
    color: '#7e6ca8',
    roughness: 0.85,
  });

  m.ornamentalGrassPink = new THREE.MeshStandardMaterial({
    color: '#a87d76',
    roughness: 0.9,
  });

  m.soil = new THREE.MeshStandardMaterial({
    color: '#4b3b2d',
    roughness: 0.96,
  });

  m.terracottaPot = new THREE.MeshStandardMaterial({
    color: '#be8968',
    roughness: 0.78,
  });

  m.tvScreen = new THREE.MeshStandardMaterial({
    map: tex.tvLandscape,
    emissiveMap: tex.tvLandscape,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.1,
  });

  m.artLiving = new THREE.MeshStandardMaterial({ map: tex.artLiving, roughness: 0.82 });
  m.artKids = new THREE.MeshStandardMaterial({ map: tex.artKids, roughness: 0.82 });
  m.artMaster = new THREE.MeshStandardMaterial({ map: tex.artMaster, roughness: 0.82 });

  return m;
}
