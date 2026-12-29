import React, { useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useThree } from '@react-three/fiber';
import { FurnitureInstance } from '../types';
import { MATERIAL_PRESETS } from '../data/catalog';
import { usePlanner } from '../store/usePlannerStore';
import { ProceduralFurnitureModel } from './furnitureModels';
import { ResizeGizmo } from './ResizeGizmo';

interface FurnitureItemProps {
  item: FurnitureInstance;
}

const UP = new THREE.Vector3(0, 1, 0);

export const FurnitureItem: React.FC<FurnitureItemProps> = ({ item }) => {
  const {
    selectedId,
    selectItem,
    updateFurniture,
    commitCurrentToHistory,
    snapEnabled,
    cameraMode,
    setIsDraggingGizmo,
    isCapturingClean
  } = usePlanner();

  const { camera, raycaster, gl } = useThree();
  const [hovered, setHovered] = useState(false);

  const isSelected = selectedId === item.id;
  const material =
    MATERIAL_PRESETS[item.materialPreset] ?? MATERIAL_PRESETS.wood_light;

  const dragStateRef = useRef<{
    plane: THREE.Plane;
    offset: THREE.Vector3;
    startClientX: number;
    startClientY: number;
    hasMoved: boolean;
  } | null>(null);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (cameraMode === 'firstPerson') return;
    e.stopPropagation();

    selectItem(item.id);

    const plane = new THREE.Plane(UP, -item.position[1]);
    const hit = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, hit)) return;

    const offset = new THREE.Vector3(
      item.position[0] - hit.x,
      0,
      item.position[2] - hit.z
    );

    dragStateRef.current = {
      plane,
      offset,
      startClientX: e.nativeEvent.clientX,
      startClientY: e.nativeEvent.clientY,
      hasMoved: false
    };

    setIsDraggingGizmo(true);

    const onPointerMove = (ev: PointerEvent) => {
      const ds = dragStateRef.current;
      if (!ds) return;

      const distPx = Math.hypot(
        ev.clientX - ds.startClientX,
        ev.clientY - ds.startClientY
      );
      if (!ds.hasMoved && distPx < 4) return;
      ds.hasMoved = true;

      document.body.style.cursor = 'grabbing';

      const rect = gl.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);

      const moveHit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(ds.plane, moveHit)) return;

      let nextX = moveHit.x + ds.offset.x;
      let nextZ = moveHit.z + ds.offset.z;

      if (snapEnabled) {
        nextX = Math.round(nextX / 0.05) * 0.05;
        nextZ = Math.round(nextZ / 0.05) * 0.05;
      }

      updateFurniture(
        item.id,
        {
          position: [nextX, item.position[1], nextZ]
        },
        false
      );
    };

    const onPointerUp = () => {
      const moved = dragStateRef.current?.hasMoved ?? false;
      dragStateRef.current = null;
      setIsDraggingGizmo(false);
      document.body.style.cursor = 'auto';
      if (moved) {
        commitCurrentToHistory();
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  return (
    <group
      position={item.position}
      rotation={[0, item.rotation, 0]}
    >
      {/* Interactive model wrapper */}
      <group
        onPointerOver={(e) => {
          if (cameraMode === 'firstPerson') return;
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'grab';
        }}
        onPointerOut={() => {
          setHovered(false);
          if (!dragStateRef.current) {
            document.body.style.cursor = 'auto';
          }
        }}
        onPointerDown={handlePointerDown}
        onClick={(e) => {
          if (cameraMode === 'firstPerson') return;
          e.stopPropagation();
          selectItem(item.id);
        }}
      >
        <ProceduralFurnitureModel
          type={item.type}
          dimensions={item.dimensions}
          material={material}
          doorFlip={item.doorFlip}
        />

        {/* Subtle floor hover footprint ring */}
        {hovered && !isSelected && cameraMode === 'orbit' && !isCapturingClean && (
          <mesh
            position={[0, 0.005, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry
              args={[item.dimensions[0] + 0.06, item.dimensions[2] + 0.06]}
            />
            <meshBasicMaterial
              color="#3b82f6"
              transparent
              opacity={0.14}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {/* Windows-style 9-handle Resize Gizmo when selected */}
      {isSelected && cameraMode === 'orbit' && !isCapturingClean && (
        <ResizeGizmo item={item} />
      )}
    </group>
  );
};
