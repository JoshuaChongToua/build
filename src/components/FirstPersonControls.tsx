import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { usePlanner } from '../store/usePlannerStore';

/**
 * First-person interior navigation at 1.70m eye height.
 * Supports ZQSD / WASD / Arrow keys for smooth movement clamped inside room walls,
 * and click-and-drag mouse look (plus optional pointer lock on double-click).
 */
export const FirstPersonControls: React.FC = () => {
  const { room, cameraMode } = usePlanner();
  const { camera, gl } = useThree();

  const keys = useRef<Set<string>>(new Set());
  const yaw = useRef(0);
  const pitch = useRef(-0.08);
  const isLooking = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });

  // Place camera cleanly inside the room at 1.70m eye height on entering FP mode
  useEffect(() => {
    if (cameraMode !== 'firstPerson') return;

    const eyeHeight = Math.min(1.7, room.height - 0.25);
    camera.position.set(0, eyeHeight, Math.min(room.length * 0.34, room.length / 2 - 0.45));
    yaw.current = 0;
    pitch.current = -0.08;
    camera.rotation.order = 'YXZ';
    camera.rotation.set(pitch.current, yaw.current, 0);

    const dom = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      keys.current.add(e.key.toLowerCase());
      keys.current.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.current.delete(e.key.toLowerCase());
      keys.current.delete(e.code);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      isLooking.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      dom.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (document.pointerLockElement === dom) {
        yaw.current -= e.movementX * 0.0022;
        pitch.current = THREE.MathUtils.clamp(
          pitch.current - e.movementY * 0.0022,
          -Math.PI * 0.42,
          Math.PI * 0.42
        );
        return;
      }
      if (!isLooking.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      yaw.current -= dx * 0.0042;
      pitch.current = THREE.MathUtils.clamp(
        pitch.current - dy * 0.0036,
        -Math.PI * 0.42,
        Math.PI * 0.42
      );
    };

    const onPointerUp = () => {
      isLooking.current = false;
      dom.style.cursor = 'grab';
    };

    dom.style.cursor = 'grab';
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      dom.style.cursor = 'auto';
      keys.current.clear();
      if (document.pointerLockElement === dom) {
        document.exitPointerLock?.();
      }
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [cameraMode, camera, gl, room.length, room.height]);

  useFrame((_, delta) => {
    if (cameraMode !== 'firstPerson') return;

    camera.rotation.order = 'YXZ';
    camera.rotation.set(pitch.current, yaw.current, 0);

    const k = keys.current;
    const forwardInput =
      (k.has('z') || k.has('w') || k.has('ArrowUp') ? 1 : 0) -
      (k.has('s') || k.has('ArrowDown') ? 1 : 0);
    const strafeInput =
      (k.has('d') || k.has('ArrowRight') ? 1 : 0) -
      (k.has('q') || k.has('a') || k.has('ArrowLeft') ? 1 : 0);

    if (forwardInput !== 0 || strafeInput !== 0) {
      const speed = 2.35 * Math.min(delta, 0.05);
      const forward = new THREE.Vector3(-Math.sin(yaw.current), 0, -Math.cos(yaw.current));
      const right = new THREE.Vector3(Math.cos(yaw.current), 0, -Math.sin(yaw.current));

      const move = new THREE.Vector3()
        .addScaledVector(forward, forwardInput)
        .addScaledVector(right, strafeInput);

      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(speed);
        camera.position.add(move);
      }
    }

    // Clamp player smoothly inside interior room walls at 1.70m eye height
    const margin = 0.28;
    const maxX = Math.max(0.1, room.width / 2 - margin);
    const maxZ = Math.max(0.1, room.length / 2 - margin);
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -maxX, maxX);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -maxZ, maxZ);
    camera.position.y = Math.min(1.7, room.height - 0.25);
  });

  return null;
};
