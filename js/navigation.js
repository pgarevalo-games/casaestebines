/**
 * navigation.js — Movimiento libre fluido por toda la vivienda con flechas del teclado (y WASD),
 * giro táctil/ratón con inercia suave, escaleras continuas y altura fija de ojos a 1,70 m.
 *
 * Controles:
 *   - Flecha Arriba / W     : Avanzar suavemente
 *   - Flecha Abajo / S      : Retroceder suavemente
 *   - Flecha Izq / Der      : Girar la vista a izquierda/derecha (con Shift: desplazamiento lateral)
 *   - A / D                 : Desplazamiento lateral (strafe)
 *   - Arrastrar ratón / dedo: Mirar en 360° con inercia suave
 *   - Selector de plantas y menú de habitaciones: salto rápido limpio a cualquier estancia
 */

import * as THREE from './vendor/three.module.min.js';
import { CAMERA } from './config.js';
import { WAYPOINT_MAP } from './waypoints.js';
import { resolveWalkStep, detectCurrentRoom } from './collision.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

export class TourNavigator {
  constructor(camera, scene, domElement, callbacks = {}) {
    this.camera = camera;
    this.scene = scene;
    this.domElement = domElement;
    this.onRoomChange = callbacks.onRoomChange || (() => {});
    this.onFloorChange = callbacks.onFloorChange || (() => {});
    this.onFadeOverlay = callbacks.onFadeOverlay || (() => {});

    this.camera.rotation.order = 'YXZ';

    // Orientación de cámara (con suavizado e inercia)
    this.yaw = 0;
    this.pitch = 0;
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.velYaw = 0;
    this.velPitch = 0;

    // Posición sobre el suelo real (la cámara siempre va a visualFloorY + 1.70 m)
    this.posX = 2.25;
    this.posZ = 12.60;
    this.floorY = 0.0;
    this.visualFloorY = 0.0;
    this.currentFloor = 'EXT';
    this.currentRoomLabel = 'Fachada y Urbanización';
    this.currentWaypointId = 'ext_street';

    // Velocidad de caminata suavizada (aceleración/frenado natural sin tirones)
    this.moveVelX = 0;
    this.moveVelZ = 0;

    // Estado de teclas y joystick virtual móvil (analógico forward + strafe)
    this.keys = new Set();
    this.touchInput = { forward: 0, strafe: 0 };

    // Puntero / arrastre para mirar alrededor
    this.activePointerId = null;
    this.isDragging = false;
    this.lastPointer = { x: 0, y: 0 };

    this._bindEvents();
    this.teleportInstant('ext_street', true);
  }

  /** Coloca la cámara instantáneamente en una estancia de referencia (altura exacta floorY + 1.70 m) */
  teleportInstant(id, applyDefaultLook = true) {
    const wp = WAYPOINT_MAP.get(id);
    if (!wp) return;

    this.posX = wp.pos[0];
    this.floorY = wp.pos[1];
    this.visualFloorY = wp.pos[1];
    this.posZ = wp.pos[2];
    this.moveVelX = 0;
    this.moveVelZ = 0;
    this.currentWaypointId = id;

    this.camera.position.set(this.posX, this.visualFloorY + CAMERA.eyeHeight, this.posZ);

    if (applyDefaultLook && wp.look) {
      this.yaw = this.targetYaw = wp.look[0];
      this.pitch = this.targetPitch = wp.look[1];
      this.velYaw = 0;
      this.velPitch = 0;
    }

    this.currentFloor = wp.floor;
    this.currentRoomLabel = wp.label;
    this.onRoomChange({ id: wp.id, floor: wp.floor, label: wp.label });
    this.onFloorChange(this.currentFloor);
  }

  /** Salto rápido con fundido sutil al elegir una planta o estancia en el menú */
  navigateTo(destId) {
    const destWp = WAYPOINT_MAP.get(destId);
    if (!destWp) return;

    this.onFadeOverlay(true);
    window.setTimeout(() => {
      this.teleportInstant(destId, true);
      window.setTimeout(() => this.onFadeOverlay(false), 60);
    }, 180);
  }

  /** Conecta el joystick virtual móvil (valores analógicos en [-1, 1]) */
  setJoystick(forward, strafe) {
    this.touchInput.forward = clamp(forward, -1, 1);
    this.touchInput.strafe = clamp(strafe, -1, 1);
  }

  _bindEvents() {
    const el = this.domElement;

    // 1. Arrastrar 1 dedo o ratón para mirar alrededor en 360°
    el.addEventListener('pointerdown', (e) => {
      if (this.activePointerId !== null) return;
      this.activePointerId = e.pointerId;
      this.isDragging = true;
      this.lastPointer = { x: e.clientX, y: e.clientY };
      this.velYaw = 0;
      this.velPitch = 0;
      try { el.setPointerCapture(e.pointerId); } catch {}
    });

    el.addEventListener('pointermove', (e) => {
      if (!this.isDragging || e.pointerId !== this.activePointerId) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer = { x: e.clientX, y: e.clientY };

      const sens = e.pointerType === 'touch' ? 0.0044 : 0.0032;
      const dYaw = dx * sens;
      const dPitch = dy * sens;

      this.targetYaw += dYaw;
      this.targetPitch = clamp(this.targetPitch + dPitch, CAMERA.pitchMin, CAMERA.pitchMax);
      this.velYaw = dYaw * 0.72;
      this.velPitch = dPitch * 0.62;
    });

    const endPointer = (e) => {
      if (e.pointerId !== this.activePointerId) return;
      this.isDragging = false;
      this.activePointerId = null;
      try { el.releasePointerCapture(e.pointerId); } catch {}
    };
    el.addEventListener('pointerup', endPointer);
    el.addEventListener('pointercancel', endPointer);

    // 2. Flechas del teclado y WASD para caminar libremente por toda la casa
    const handledCodes = new Set([
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyQ', 'KeyE', 'ShiftLeft', 'ShiftRight',
    ]);

    window.addEventListener('keydown', (e) => {
      if (handledCodes.has(e.code)) {
        if (e.code.startsWith('Arrow')) e.preventDefault();
        this.keys.add(e.code);
      }
    }, { passive: false });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keys.clear();
      this.touchInput.forward = 0;
      this.touchInput.strafe = 0;
    });
  }

  /** Actualización por frame: caminar con colisiones suaves, escaleras y giro con inercia */
  update(dt) {
    const safeDt = Math.min(dt, 0.05);

    // 1. Lectura de teclado (Flechas + WASD) y joystick virtual móvil
    const shiftHeld = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    let forwardInput = this.touchInput.forward;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) forwardInput += 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) forwardInput -= 1;

    let strafeInput = this.touchInput.strafe;
    if (this.keys.has('KeyD') || (shiftHeld && this.keys.has('ArrowRight'))) strafeInput += 1;
    if (this.keys.has('KeyA') || (shiftHeld && this.keys.has('ArrowLeft'))) strafeInput -= 1;

    let turnInput = 0;
    if ((!shiftHeld && this.keys.has('ArrowLeft')) || this.keys.has('KeyQ')) turnInput += 1;
    if ((!shiftHeld && this.keys.has('ArrowRight')) || this.keys.has('KeyE')) turnInput -= 1;

    // 2. Giro suave con flechas izquierda/derecha + inercia de arrastre
    if (turnInput !== 0) {
      this.targetYaw += turnInput * 1.75 * safeDt;
      this.velYaw = 0;
    } else if (!this.isDragging) {
      this.targetYaw += this.velYaw;
      this.targetPitch = clamp(this.targetPitch + this.velPitch, CAMERA.pitchMin, CAMERA.pitchMax);
      const decay = Math.exp(-safeDt * 7.8);
      this.velYaw *= decay;
      this.velPitch *= decay;
      if (Math.abs(this.velYaw) < 1e-5) this.velYaw = 0;
      if (Math.abs(this.velPitch) < 1e-5) this.velPitch = 0;
    }

    const rotSmooth = 1 - Math.exp(-safeDt * 15);
    this.yaw += (this.targetYaw - this.yaw) * rotSmooth;
    this.pitch += (this.targetPitch - this.pitch) * rotSmooth;
    this.camera.rotation.set(this.pitch, this.yaw, 0, 'YXZ');

    // 3. Desplazamiento horizontal en la dirección de mirada
    const fwdX = -Math.sin(this.yaw);
    const fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw);
    const rightZ = -Math.sin(this.yaw);

    let dirX = fwdX * forwardInput + rightX * strafeInput;
    let dirZ = fwdZ * forwardInput + rightZ * strafeInput;
    const mag = Math.hypot(dirX, dirZ);
    if (mag > 1) {
      dirX /= mag;
      dirZ /= mag;
    }

    const walkSpeed = 2.55; // m/s ritmo cómodo de visita arquitectónica
    const targetVx = dirX * walkSpeed;
    const targetVz = dirZ * walkSpeed;
    const moveSmooth = 1 - Math.exp(-safeDt * 12);
    this.moveVelX += (targetVx - this.moveVelX) * moveSmooth;
    this.moveVelZ += (targetVz - this.moveVelZ) * moveSmooth;

    if (Math.abs(this.moveVelX) > 1e-4 || Math.abs(this.moveVelZ) > 1e-4) {
      const step = resolveWalkStep(
        this.posX,
        this.floorY,
        this.posZ,
        this.moveVelX * safeDt,
        this.moveVelZ * safeDt
      );
      this.posX = step.x;
      this.posZ = step.z;
      this.floorY = step.y;

      // Actualizar dinámicamente la estancia y planta activas al caminar
      const room = detectCurrentRoom(this.posX, this.floorY, this.posZ);
      if (room.label !== this.currentRoomLabel || room.floor !== this.currentFloor) {
        this.currentRoomLabel = room.label;
        const floorChanged = room.floor !== this.currentFloor;
        this.currentFloor = room.floor;
        this.onRoomChange({ id: null, floor: room.floor, label: room.label });
        if (floorChanged) {
          this.onFloorChange(this.currentFloor);
        }
      }
    }

    // 4. Suavizado vertical al subir/bajar peldaños manteniendo ojos a 1,70 m exactos
    const ySmooth = 1 - Math.exp(-safeDt * 14);
    this.visualFloorY += (this.floorY - this.visualFloorY) * ySmooth;
    this.camera.position.set(this.posX, this.visualFloorY + CAMERA.eyeHeight, this.posZ);
  }
}
