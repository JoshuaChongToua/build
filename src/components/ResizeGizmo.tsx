import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { FurnitureInstance } from '../types';
import { CATALOG_MAP } from '../data/catalog';
import { usePlanner } from '../store/usePlannerStore';

type HandleId =
  | 'px'
  | 'nx'
  | 'pz'
  | 'nz'
  | 'px_pz'
  | 'nx_pz'
  | 'px_nz'
  | 'nx_nz'
  | 'py';

interface DragInfo {
  handle: HandleId;
  plane: THREE.Plane;
  startHit: THREE.Vector3;
  startPos: THREE.Vector3;
  startDims: [number, number, number];
  rotation: number;
}

interface ResizeGizmoProps {
  item: FurnitureInstance;
}

const UP = new THREE.Vector3(0, 1, 0);

export const ResizeGizmo: React.FC<ResizeGizmoProps> = ({ item }) => {
  const {
    updateFurniture,
    commitCurrentToHistory,
    snapEnabled,
    setIsDraggingGizmo,
    room
  } = usePlanner();
  const { camera, raycaster, gl } = useThree();

  const [hovered, setHovered] = useState<HandleId | null>(null);
  const [dragging, setDragging] = useState<HandleId | null>(null);
  const dragRef = useRef<DragInfo | null>(null);

  const [w, h, d] = item.dimensions;
  const hw = w / 2;
  const hd = d / 2;
  const pad = 0.025; // subtle visual offset around item

  const def = CATALOG_MAP[item.type];
  const minDims = def?.minDimensions ?? [0.2, 0.02, 0.2];
  const maxDims = def?.maxDimensions ?? [5.0, room.height, 5.0];

  // Wireframe bounding box segments
  const boxSegments = useMemo(() => {
    const x0 = -hw - pad;
    const x1 = hw + pad;
    const y0 = 0.004;
    const y1 = h + pad;
    const z0 = -hd - pad;
    const z1 = hd + pad;

    return [
      // Bottom rectangle
      [
        [x0, y0, z0],
        [x1, y0, z0],
        [x1, y0, z1],
        [x0, y0, z1],
        [x0, y0, z0]
      ],
      // Top rectangle
      [
        [x0, y1, z0],
        [x1, y1, z0],
        [x1, y1, z1],
        [x0, y1, z1],
        [x0, y1, z0]
      ],
      // 4 vertical edges
      [
        [x0, y0, z0],
        [x0, y1, z0]
      ],
      [
        [x1, y0, z0],
        [x1, y1, z0]
      ],
      [
        [x1, y0, z1],
        [x1, y1, z1]
      ],
      [
        [x0, y0, z1],
        [x0, y1, z1]
      ]
    ] as [number, number, number][][];
  }, [hw, h, hd]);

  const startHandleDrag = (handle: HandleId, e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();

    const startPos = new THREE.Vector3(...item.position);
    let plane: THREE.Plane;

    if (handle === 'py') {
      const camDir = new THREE.Vector3();
      camera.getWorldDirection(camDir);
      camDir.y = 0;
      if (camDir.lengthSq() < 0.001) camDir.set(0, 0, 1);
      camDir.normalize();
      plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
        camDir.negate(),
        new THREE.Vector3(startPos.x, startPos.y + h, startPos.z)
      );
    } else {
      plane = new THREE.Plane(UP, -(startPos.y + 0.04));
    }

    const startHit = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, startHit)) return;

    dragRef.current = {
      handle,
      plane,
      startHit,
      startPos,
      startDims: [...item.dimensions] as [number, number, number],
      rotation: item.rotation
    };

    setDragging(handle);
    setIsDraggingGizmo(true);

    const handleMove = (ev: PointerEvent) => {
      const info = dragRef.current;
      if (!info) return;

      const rect = gl.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);

      const hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(info.plane, hit)) return;

      const worldDelta = hit.clone().sub(info.startHit);
      const localDelta = worldDelta
        .clone()
        .applyAxisAngle(UP, -info.rotation);

      const [startW, startH, startD] = info.startDims;
      const snapVal = (v: number) =>
        snapEnabled ? Math.round(v / 0.05) * 0.05 : Math.round(v * 100) / 100;

      const clamp = (v: number, lo: number, hi: number) =>
        Math.min(hi, Math.max(lo, v));

      let newW = startW;
      let newH = startH;
      let newD = startD;
      let shiftLocalX = 0;
      let shiftLocalZ = 0;

      const maxAllowedW = Math.min(maxDims[0], room.width);
      const maxAllowedH = Math.min(maxDims[1], room.height - info.startPos.y);
      const maxAllowedD = Math.min(maxDims[2], room.length);

      switch (info.handle) {
        case 'px': {
          newW = clamp(snapVal(startW + localDelta.x), minDims[0], maxAllowedW);
          shiftLocalX = (newW - startW) / 2;
          break;
        }
        case 'nx': {
          newW = clamp(snapVal(startW - localDelta.x), minDims[0], maxAllowedW);
          shiftLocalX = -(newW - startW) / 2;
          break;
        }
        case 'pz': {
          newD = clamp(snapVal(startD + localDelta.z), minDims[2], maxAllowedD);
          shiftLocalZ = (newD - startD) / 2;
          break;
        }
        case 'nz': {
          newD = clamp(snapVal(startD - localDelta.z), minDims[2], maxAllowedD);
          shiftLocalZ = -(newD - startD) / 2;
          break;
        }
        case 'px_pz':
        case 'nx_pz':
        case 'px_nz':
        case 'nx_nz': {
          const sx = info.handle.startsWith('px') ? 1 : -1;
          const sz = info.handle.endsWith('pz') ? 1 : -1;
          const diag = Math.hypot(startW, startD) || 1;
          const proj = (localDelta.x * sx * startW + localDelta.z * sz * startD) / diag;
          const rawScale = (diag + proj) / diag;

          const minScale = Math.max(minDims[0] / startW, minDims[2] / startD);
          const maxScale = Math.min(
            maxAllowedW / startW,
            maxAllowedD / startD
          );
          const clampedScale = clamp(rawScale, minScale, maxScale);

          newW = clamp(snapVal(startW * clampedScale), minDims[0], maxAllowedW);
          const ratio = newW / startW;
          newD = clamp(
            Math.round(startD * ratio * 100) / 100,
            minDims[2],
            maxAllowedD
          );
          shiftLocalX = (sx * (newW - startW)) / 2;
          shiftLocalZ = (sz * (newD - startD)) / 2;
          break;
        }
        case 'py': {
          newH = clamp(snapVal(startH + worldDelta.y), minDims[1], maxAllowedH);
          break;
        }
      }

      const worldShift = new THREE.Vector3(shiftLocalX, 0, shiftLocalZ).applyAxisAngle(
        UP,
        info.rotation
      );

      updateFurniture(
        item.id,
        {
          dimensions: [newW, newH, newD],
          position: [
            info.startPos.x + worldShift.x,
            info.startPos.y,
            info.startPos.z + worldShift.z
          ]
        },
        false
      );
    };

    const handleUp = () => {
      dragRef.current = null;
      setDragging(null);
      setIsDraggingGizmo(false);
      document.body.style.cursor = 'auto';
      commitCurrentToHistory();
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleY = Math.min(0.06, Math.max(0.03, h * 0.15));
  const xEdge = hw + pad;
  const zEdge = hd + pad;

  const sideHandles: {
    id: HandleId;
    pos: [number, number, number];
    size: [number, number, number];
    cursor: string;
  }[] = [
    { id: 'px', pos: [xEdge, handleY, 0], size: [0.055, 0.055, 0.14], cursor: 'ew-resize' },
    { id: 'nx', pos: [-xEdge, handleY, 0], size: [0.055, 0.055, 0.14], cursor: 'ew-resize' },
    { id: 'pz', pos: [0, handleY, zEdge], size: [0.14, 0.055, 0.055], cursor: 'ns-resize' },
    { id: 'nz', pos: [0, handleY, -zEdge], size: [0.14, 0.055, 0.055], cursor: 'ns-resize' }
  ];

  const cornerHandles: {
    id: HandleId;
    pos: [number, number, number];
    cursor: string;
  }[] = [
    { id: 'px_pz', pos: [xEdge, handleY, zEdge], cursor: 'nwse-resize' },
    { id: 'nx_nz', pos: [-xEdge, handleY, -zEdge], cursor: 'nwse-resize' },
    { id: 'px_nz', pos: [xEdge, handleY, -zEdge], cursor: 'nesw-resize' },
    { id: 'nx_pz', pos: [-xEdge, handleY, zEdge], cursor: 'nesw-resize' }
  ];

  const wCm = Math.round(w * 100);
  const dCm = Math.round(d * 100);
  const hCm = Math.round(h * 100);

  return (
    <group>
      {/* Fine Windows/Figma style selection wireframe */}
      {boxSegments.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color="#2563eb"
          lineWidth={dragging ? 2.1 : 1.4}
          transparent
          opacity={dragging ? 0.95 : 0.72}
        />
      ))}

      {/* 4 Side Handles (independent Width or Depth) */}
      {sideHandles.map((sh) => {
        const active = dragging === sh.id || hovered === sh.id;
        return (
          <mesh
            key={sh.id}
            position={sh.pos}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(sh.id);
              document.body.style.cursor = sh.cursor;
            }}
            onPointerOut={() => {
              setHovered(null);
              if (!dragging) document.body.style.cursor = 'auto';
            }}
            onPointerDown={(e) => startHandleDrag(sh.id, e)}
          >
            <boxGeometry args={sh.size} />
            <meshStandardMaterial
              color={active ? '#1d4ed8' : '#ffffff'}
              emissive={active ? '#2563eb' : '#3b82f6'}
              emissiveIntensity={active ? 0.45 : 0.15}
              roughness={0.25}
            />
          </mesh>
        );
      })}

      {/* 4 Corner Handles (proportional Width & Depth) */}
      {cornerHandles.map((ch) => {
        const active = dragging === ch.id || hovered === ch.id;
        return (
          <mesh
            key={ch.id}
            position={ch.pos}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(ch.id);
              document.body.style.cursor = ch.cursor;
            }}
            onPointerOut={() => {
              setHovered(null);
              if (!dragging) document.body.style.cursor = 'auto';
            }}
            onPointerDown={(e) => startHandleDrag(ch.id, e)}
          >
            <sphereGeometry args={[active ? 0.056 : 0.046, 16, 16]} />
            <meshStandardMaterial
              color={active ? '#2563eb' : '#ffffff'}
              emissive={active ? '#1d4ed8' : '#2563eb'}
              emissiveIntensity={active ? 0.5 : 0.18}
              roughness={0.2}
            />
          </mesh>
        );
      })}

      {/* 1 Top Handle (Height stretching) */}
      <group position={[0, h + pad + 0.07, 0]}>
        <Line
          points={[
            [0, -0.07, 0],
            [0, 0, 0]
          ]}
          color="#2563eb"
          lineWidth={1.5}
        />
        <mesh
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered('py');
            document.body.style.cursor = 'ns-resize';
          }}
          onPointerOut={() => {
            setHovered(null);
            if (!dragging) document.body.style.cursor = 'auto';
          }}
          onPointerDown={(e) => startHandleDrag('py', e)}
        >
          <octahedronGeometry args={[dragging === 'py' || hovered === 'py' ? 0.068 : 0.055, 0]} />
          <meshStandardMaterial
            color={dragging === 'py' || hovered === 'py' ? '#1d4ed8' : '#2563eb'}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Live floating dimension tooltip in cm */}
      {(dragging || hovered) && (
        <Html position={[0, h + pad + 0.28, 0]} center zIndexRange={[20, 0]}>
          <div className="px-3 py-1.5 rounded-xl bg-slate-900/95 text-white text-xs font-semibold shadow-xl border border-white/10 whitespace-nowrap pointer-events-none flex items-center gap-1.5 tabular-nums">
            <span className="inline-block w-2 h-2 rounded-full bg-blue-400" />
            <span>
              {wCm} cm × {dCm} cm × {hCm} cm
            </span>
          </div>
        </Html>
      )}
    </group>
  );
};
