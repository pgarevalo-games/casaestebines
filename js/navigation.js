/**
 * navigation.js — Control de cámara táctil Mobile-First (touch-look con inercia),
 * hotspots discretos tipo Matterport en el suelo y transiciones suaves entre estancias y escaleras.
 *
 * Características:
 *   - Altura fija de los ojos a exactamente 1.70 m sobre suelo/peldaño (CAMERA.eyeHeight).
 *   - Arrastrar 1 dedo (o ratón en escritorio) para mirar en 360° con inercia suave sin mareos.
 *   - Toque en cualquier anillo discreto del suelo para desplazarse con interpolación suave
 *     siguiendo la polilínea real libre de colisiones (incluye subida/bajada por escaleras).
 *   - Sin joysticks ni estética de videojuego.
 */

import * as THREE from './vendor/three.module.min.js';
import { CAMERA } from './config.js';
import { WAYPOINTS, WAYPOINT_MAP, findWaypointPath, getEdgePoints } from './waypoints.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export class TourNavigator {
  constructor(camera, scene, domElement, callbacks = {}) {
    this.camera = camera;
    this.scene = scene;
    this.domElement = domElement;
    this.onWaypointChange = callbacks.onWaypointChange || (() => {});
    this.onFloorChange = callbacks.onFloorChange || (() => {});
    this.onHoverChange = callbacks.onHoverChange || (() => {});
    this.onFadeOverlay = callbacks.onFadeOverlay || (() => {});

    this.camera.rotation.order = 'YXZ';

    // Estado de cámara (ángulos actuales y objetivos para inercia suave)
    this.yaw = 0;
    this.pitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.velYaw = 0;
    this.velPitch = 0;

    // Posición y navegación
    this.currentId = 'ext_street';
    this.currentFloor = 'EXT';
    this.isMoving = false;
    this.movePath = null;       // Array de THREE.Vector3 (sobre el suelo)
    this.moveSegLengths = [];
    this.moveTotalLen = 0;
    this.moveElapsed = 0;
    this.moveDuration = 0;
    this.moveDestId = null;
    this.moveAutoYaw = null;
    this.moveStartYaw = 0;
    this.moveStartPitch = 0;
    this.moveEndPitch = 0;

    // Puntero / táctil
    this.activePointerId = null;
    this.isDragging = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.pointerDownTime = 0;
    this.lastPointer = { x: 0, y: 0 };
    this.totalDragDist = 0;

    // Raycaster y hotspots visuales en el suelo
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.hotspotGroup = new THREE.Group();
    this.hotspotGroup.name = 'HotspotsMatterport';
    this.scene.add(this.hotspotGroup);
    this.hotspots = new Map();
    this.hitMeshes = [];
    this.hoveredId = null;

    this._buildHotspots();
    this._bindEvents();
    this.teleportInstant('ext_street', true);
  }

  /**
   * Crea anillos discretos estilo Matterport a ras del suelo + cilindros invisibles generosos
   * para que tocarlos con el dedo en pantalla móvil sea preciso y cómodo.
   */
  _buildHotspots() {
    const outerGeo = new THREE.RingGeometry(0.18, 0.235, 32);
    outerGeo.rotateX(-Math.PI * 0.5);

    const innerGeo = new THREE.CircleGeometry(0.16, 28);
    innerGeo.rotateX(-Math.PI * 0.5);

    // Zona táctil invisible de 0.42 m de radio para ergonomía móvil
    const hitGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.16, 12);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    for (const wp of WAYPOINTS) {
      const container = new THREE.Group();
      container.position.set(wp.pos[0], wp.pos[1] + 0.022, wp.pos[2]);

      const outerMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const innerMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      });

      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      innerMesh.position.y = -0.002;

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.position.y = 0.06;
      hitMesh.userData.waypointId = wp.id;

      container.add(outerMesh);
      container.add(innerMesh);
      container.add(hitMesh);

      this.hotspotGroup.add(container);
      this.hitMeshes.push(hitMesh);
      this.hotspots.set(wp.id, {
        wp,
        container,
        outerMesh,
        innerMesh,
        hitMesh,
        outerMat,
        innerMat,
      });
    }
  }

  /** Muestra solo los hotspots relevantes (planta actual + conexiones directas y escaleras) */
  _refreshHotspotVisibility() {
    const cur = WAYPOINT_MAP.get(this.currentId);
    const directSet = new Set(cur ? cur.links : []);

    // También incluir a distancia 2 en el grafo si son de la misma planta
    const nearSet = new Set(directSet);
    for (const nId of directSet) {
      const nWp = WAYPOINT_MAP.get(nId);
      if (!nWp) continue;
      for (const n2 of nWp.links) {
        nearSet.add(n2);
      }
    }

    for (const [id, hs] of this.hotspots.entries()) {
      if (id === this.currentId) {
        hs.container.visible = false;
        hs.hitMesh.visible = false;
        continue;
      }

      const wp = hs.wp;
      const isDirect = directSet.has(id);
      const isNear = nearSet.has(id);
      const sameFloor = wp.floor === this.currentFloor;
      const extGroundBridge =
        (this.currentFloor === 'EXT' && wp.floor === 'P0' && isDirect) ||
        (this.currentFloor === 'P0' && wp.floor === 'EXT' && isNear);

      const show = isDirect || (sameFloor && this._horizDist(cur.pos, wp.pos) < 11.0) || extGroundBridge;
      hs.container.visible = show;
      hs.hitMesh.visible = show;
      hs.isDirect = isDirect;
    }
  }

  _horizDist(a, b) {
    return Math.hypot(a[0] - b[0], a[2] - b[2]);
  }

  /** Coloca la cámara instantáneamente en un waypoint (con altura exacta de ojos 1.70 m) */
  teleportInstant(id, applyDefaultLook = true) {
    const wp = WAYPOINT_MAP.get(id);
    if (!wp) return;

    this.isMoving = false;
    this.currentId = id;
    this.camera.position.set(wp.pos[0], wp.pos[1] + CAMERA.eyeHeight, wp.pos[2]);

    if (applyDefaultLook && wp.look) {
      this.yaw = this.targetYaw = wp.look[0];
      this.pitch = this.targetPitch = wp.look[1];
      this.velYaw = 0;
      this.velPitch = 0;
    }

    const prevFloor = this.currentFloor;
    this.currentFloor = wp.floor;
    this._refreshHotspotVisibility();
    this.onWaypointChange(wp);
    if (prevFloor !== this.currentFloor) {
      this.onFloorChange(this.currentFloor);
    }
  }

  /**
   * Navega hacia un waypoint:
   *  - Si está cerca en el grafo (<= 4 saltos y mismo piso o escalera directa),
   *    desliza la cámara de forma fluida siguiendo los peldaños/puertas reales.
   *  - Si es un salto rápido desde el menú a otra planta lejana, hace un cross-fade limpio.
   */
  navigateTo(destId, { forceFade = false, lookDefault = false } = {}) {
    const destWp = WAYPOINT_MAP.get(destId);
    if (!destWp || destId === this.currentId) return;

    const pathIds = forceFade ? null : findWaypointPath(this.currentId, destId);

    // Si hay un camino corto natural (misma planta o escalera inmediata), caminar suavemente
    const isShortNaturalWalk =
      pathIds &&
      pathIds.length <= 4 &&
      (destWp.floor === this.currentFloor ||
        pathIds.length === 2 ||
        (this.currentFloor === 'EXT' && destWp.floor === 'P0') ||
        (this.currentFloor === 'P0' && destWp.floor === 'EXT'));

    if (isShortNaturalWalk) {
      this._startSmoothWalk(pathIds, lookDefault);
    } else {
      // Cross-fade elegante tipo Matterport para saltos directos entre plantas
      this.onFadeOverlay(true);
      window.setTimeout(() => {
        this.teleportInstant(destId, true);
        this.onFloorChange(this.currentFloor);
        window.setTimeout(() => this.onFadeOverlay(false), 60);
      }, 210);
    }
  }

  /** Inicia una interpolación fluida a lo largo de la polilínea exacta de suelo/escalera */
  _startSmoothWalk(pathIds, lookDefault = false) {
    const pts = [];
    for (let i = 0; i < pathIds.length - 1; i++) {
      const seg = getEdgePoints(pathIds[i], pathIds[i + 1]);
      for (let j = 0; j < seg.length; j++) {
        if (i > 0 && j === 0) continue; // Evitar duplicado en vértices
        pts.push(new THREE.Vector3(seg[j][0], seg[j][1], seg[j][2]));
      }
    }
    // Sustituir el primer punto por la posición real actual de la cámara (por si interrumpimos un paseo)
    pts[0] = new THREE.Vector3(
      this.camera.position.x,
      this.camera.position.y - CAMERA.eyeHeight,
      this.camera.position.z
    );

    const segLengths = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const l = pts[i].distanceTo(pts[i + 1]);
      segLengths.push(l);
      total += l;
    }
    if (total < 0.05) {
      this.teleportInstant(pathIds[pathIds.length - 1], lookDefault);
      return;
    }

    const destId = pathIds[pathIds.length - 1];
    const destWp = WAYPOINT_MAP.get(destId);

    this.movePath = pts;
    this.moveSegLengths = segLengths;
    this.moveTotalLen = total;
    this.moveElapsed = 0;
    // Velocidad más pausada al subir/bajar escaleras para sensación natural
    const involvesStair = pathIds.some((id) => id.includes('stair'));
    const speed = involvesStair ? 2.15 : CAMERA.moveSpeed;
    this.moveDuration = clamp(total / speed, 0.55, 2.6);
    this.moveDestId = destId;
    this.isMoving = true;

    // Si subimos/bajamos escaleras o venimos del menú, orientar suavemente la mirada
    this.moveStartYaw = this.yaw;
    this.moveStartPitch = this.pitch;
    if (lookDefault && destWp.look) {
      this.moveAutoYaw = destWp.look[0];
      this.moveEndPitch = destWp.look[1];
    } else if (involvesStair) {
      const dir = new THREE.Vector3().subVectors(pts[pts.length - 1], pts[0]);
      this.moveAutoYaw = Math.atan2(-dir.x, -dir.z);
      this.moveEndPitch = dir.y > 0.3 ? 0.14 : dir.y < -0.3 ? -0.16 : 0.0;
    } else {
      this.moveAutoYaw = null;
    }
  }

  _samplePolyline(dist) {
    let acc = 0;
    for (let i = 0; i < this.moveSegLengths.length; i++) {
      const l = this.moveSegLengths[i];
      if (acc + l >= dist || i === this.moveSegLengths.length - 1) {
        const localT = l > 1e-5 ? clamp((dist - acc) / l, 0, 1) : 1;
        return new THREE.Vector3().lerpVectors(this.movePath[i], this.movePath[i + 1], localT);
      }
      acc += l;
    }
    return this.movePath[this.movePath.length - 1].clone();
  }

  _bindEvents() {
    const el = this.domElement;

    el.addEventListener('pointerdown', (e) => {
      if (this.activePointerId !== null) return; // Ignorar segundo dedo (evita saltos pinch)
      this.activePointerId = e.pointerId;
      this.isDragging = true;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.pointerDownTime = performance.now();
      this.totalDragDist = 0;
      this.velYaw = 0;
      this.velPitch = 0;
      this.moveAutoYaw = null; // El usuario retoma control de giro al instante
      try { el.setPointerCapture(e.pointerId); } catch {}
    });

    el.addEventListener('pointermove', (e) => {
      if (this.isDragging && e.pointerId === this.activePointerId) {
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer = { x: e.clientX, y: e.clientY };
        this.totalDragDist += Math.hypot(dx, dy);

        // Sensibilidad calibrada para pantalla táctil y ratón (arrastrar mundo estilo Matterport)
        const sens = e.pointerType === 'touch' ? 0.0044 : 0.0032;
        const dYaw = dx * sens;
        const dPitch = dy * sens;

        this.targetYaw += dYaw;
        this.targetPitch = clamp(this.targetPitch + dPitch, CAMERA.pitchMin, CAMERA.pitchMax);
        this.velYaw = dYaw * 0.75;
        this.velPitch = dPitch * 0.65;
      } else if (e.pointerType === 'mouse') {
        this._updateHover(e.clientX, e.clientY);
      }
    });

    const endPointer = (e) => {
      if (e.pointerId !== this.activePointerId) return;
      const elapsed = performance.now() - this.pointerDownTime;
      const isTap = this.totalDragDist < 12 && elapsed < 360;

      this.isDragging = false;
      this.activePointerId = null;
      try { el.releasePointerCapture(e.pointerId); } catch {}

      if (isTap) {
        this._handleTap(e.clientX, e.clientY);
      }
    };

    el.addEventListener('pointerup', endPointer);
    el.addEventListener('pointercancel', endPointer);

    // Atajos discretos de teclado para escritorio (sin interferir con móvil)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.targetYaw += 0.35;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.targetYaw -= 0.35;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this._stepInLookDirection();
      }
    });
  }

  _pickHotspot(clientX, clientY) {
    const rect = this.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    const visibleHits = this.hitMeshes.filter((m) => m.visible);
    const hits = this.raycaster.intersectObjects(visibleHits, false);
    if (hits.length > 0) {
      return hits[0].object.userData.waypointId;
    }
    return null;
  }

  _updateHover(clientX, clientY) {
    const hitId = this._pickHotspot(clientX, clientY);
    if (hitId !== this.hoveredId) {
      this.hoveredId = hitId;
      this.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      const wp = hitId ? WAYPOINT_MAP.get(hitId) : null;
      this.onHoverChange(wp, clientX, clientY);
    } else if (hitId) {
      this.onHoverChange(WAYPOINT_MAP.get(hitId), clientX, clientY);
    }
  }

  _handleTap(clientX, clientY) {
    const hitId = this._pickHotspot(clientX, clientY);
    if (hitId) {
      this.hoveredId = null;
      this.onHoverChange(null, 0, 0);
      this.navigateTo(hitId);
    }
  }

  /** Avanza al punto conectado más alineado con la dirección de mirada actual (tecla W / Flecha arriba) */
  _stepInLookDirection() {
    const cur = WAYPOINT_MAP.get(this.currentId);
    if (!cur) return;
    const lookDir = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(0, this.yaw, 0));
    let bestId = null;
    let bestDot = 0.35;
    for (const nId of cur.links) {
      const nWp = WAYPOINT_MAP.get(nId);
      if (!nWp) continue;
      const v = new THREE.Vector3(nWp.pos[0] - cur.pos[0], 0, nWp.pos[2] - cur.pos[2]).normalize();
      const d = v.dot(lookDir);
      if (d > bestDot) {
        bestDot = d;
        bestId = nId;
      }
    }
    if (bestId) this.navigateTo(bestId);
  }

  /** Actualización por frame (inercia táctil, movimiento suave y animación sutil de hotspots) */
  update(dt, elapsed) {
    const safeDt = Math.min(dt, 0.05);

    // 1. Inercia táctil tras soltar el dedo
    if (!this.isDragging) {
      this.targetYaw += this.velYaw;
      this.targetPitch = clamp(this.targetPitch + this.velPitch, CAMERA.pitchMin, CAMERA.pitchMax);
      const decay = Math.exp(-safeDt * 7.5);
      this.velYaw *= decay;
      this.velPitch *= decay;
      if (Math.abs(this.velYaw) < 1e-5) this.velYaw = 0;
      if (Math.abs(this.velPitch) < 1e-5) this.velPitch = 0;
    }

    // 2. Interpolación de desplazamiento por suelo / escaleras
    if (this.isMoving && this.movePath) {
      this.moveElapsed += safeDt;
      const rawT = clamp(this.moveElapsed / this.moveDuration, 0, 1);
      const easedT = easeInOutCubic(rawT);
      const groundPos = this._samplePolyline(easedT * this.moveTotalLen);
      this.camera.position.set(groundPos.x, groundPos.y + CAMERA.eyeHeight, groundPos.z);

      // Cambio dinámico de iluminación de planta al cruzar altura de forjados
      const floorY = groundPos.y;
      const dynamicFloor =
        floorY < -0.5 ? 'P-1' : floorY > 2.6 ? 'P1' : this.currentFloor === 'EXT' && groundPos.z > 0.5 ? 'EXT' : 'P0';
      if (dynamicFloor !== this.currentFloor) {
        this.currentFloor = dynamicFloor;
        this.onFloorChange(this.currentFloor);
      }

      if (this.moveAutoYaw !== null) {
        this.targetYaw = lerpAngle(this.moveStartYaw, this.moveAutoYaw, easedT);
        this.targetPitch = THREE.MathUtils.lerp(this.moveStartPitch, this.moveEndPitch, easedT);
      }

      if (rawT >= 1) {
        this.isMoving = false;
        this.currentId = this.moveDestId;
        const wp = WAYPOINT_MAP.get(this.currentId);
        this.currentFloor = wp.floor;
        this._refreshHotspotVisibility();
        this.onWaypointChange(wp);
        this.onFloorChange(this.currentFloor);
      }
    }

    // 3. Suavizado exponencial de rotación de cámara
    const smooth = 1 - Math.exp(-safeDt * 14);
    this.yaw += (this.targetYaw - this.yaw) * smooth;
    this.pitch += (this.targetPitch - this.pitch) * smooth;
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

    // 4. Animación sobria y discreta de anillos Matterport en el suelo
    const camPos = this.camera.position;
    for (const [id, hs] of this.hotspots.entries()) {
      if (!hs.container.visible) continue;
      const dist = Math.hypot(
        camPos.x - hs.wp.pos[0],
        camPos.z - hs.wp.pos[2]
      );
      const isHovered = id === this.hoveredId;
      const targetScale = isHovered ? 1.24 : 1.0 + Math.sin(elapsed * 2.1 + hs.wp.pos[0]) * 0.035;
      hs.container.scale.setScalar(targetScale);

      const distFade = clamp(1.15 - dist / 12.0, 0.25, 1.0);
      hs.outerMat.opacity = isHovered ? 0.96 : (hs.isDirect ? 0.74 : 0.48) * distFade;
      hs.innerMat.opacity = isHovered ? 0.38 : (hs.isDirect ? 0.16 : 0.08) * distFade;
    }
  }
}
