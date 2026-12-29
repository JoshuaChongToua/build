import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { usePlanner } from '../store/usePlannerStore';
import { RoomBuilder } from './RoomBuilder';
import { FurnitureItem } from './FurnitureItem';
import { FirstPersonControls } from './FirstPersonControls';

const CameraRigAndCapture: React.FC = () => {
  const {
    cameraMode,
    isDraggingGizmo,
    resetCameraTrigger,
    room,
    registerCaptureHandler
  } = usePlanner();

  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { gl, scene, camera } = useThree();

  // Register high-resolution clean PNG screenshot capture handler
  useEffect(() => {
    registerCaptureHandler(() => {
      gl.render(scene, camera);
      return gl.domElement.toDataURL('image/png', 1.0);
    });
  }, [gl, scene, camera, registerCaptureHandler]);

  // Reset or return to orbit camera smoothly
  useEffect(() => {
    if (cameraMode !== 'orbit') return;
    const dist = Math.max(room.width, room.length) * 1.18 + 1.2;
    camera.position.set(dist * 0.78, dist * 0.72, dist * 0.92);
    if (controlsRef.current) {
      controlsRef.current.target.set(0, room.height * 0.28, 0);
      controlsRef.current.update();
    } else {
      camera.lookAt(0, room.height * 0.28, 0);
    }
  }, [cameraMode, resetCameraTrigger]);

  if (cameraMode === 'firstPerson') {
    return <FirstPersonControls />;
  }

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isDraggingGizmo}
      enableDamping
      dampingFactor={0.07}
      minDistance={1.6}
      maxDistance={22}
      maxPolarAngle={Math.PI / 2 - 0.03}
      target={[0, 0.7, 0]}
    />
  );
};

export const Scene3D: React.FC = () => {
  const { items, selectItem, room } = usePlanner();

  return (
    <div className="w-full h-full relative bg-gradient-to-b from-[#eef2f7] via-[#f4f6f9] to-[#e9edf3]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [5.4, 5.1, 6.2], fov: 44, near: 0.08, far: 80 }}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04
        }}
        onPointerMissed={() => selectItem(null)}
      >
        <color attach="background" args={['#f1f4f8']} />
        <fog attach="fog" args={['#f1f4f8', 18, 42]} />

        {/* Architectural daylight studio lighting */}
        <hemisphereLight args={['#ffffff', '#cbd5e1', 0.85]} />
        <directionalLight
          position={[6.5, 10.5, 5.5]}
          intensity={1.35}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={28}
          shadow-camera-left={-9}
          shadow-camera-right={9}
          shadow-camera-top={9}
          shadow-camera-bottom={-9}
          shadow-bias={-0.00035}
          shadow-normalBias={0.025}
        />
        <directionalLight
          position={[-6, 5, -5]}
          intensity={0.42}
          color="#e0f2fe"
        />
        <ambientLight intensity={0.28} />

        {/* Soft ambient grounding contact shadows */}
        <ContactShadows
          position={[0, 0.002, 0]}
          opacity={0.34}
          scale={Math.max(room.width, room.length) * 1.45}
          blur={1.85}
          far={2.6}
          resolution={512}
          color="#1e293b"
        />

        {/* Room structure (floor, walls, plinths, smart cutaway, 3D cotes, handles) */}
        <RoomBuilder />

        {/* Placed procedural furniture & architectural items */}
        <group>
          {items.map((item) => (
            <FurnitureItem key={item.id} item={item} />
          ))}
        </group>

        {/* Hybrid Camera controls + screenshot capture bridge */}
        <CameraRigAndCapture />
      </Canvas>
    </div>
  );
};
