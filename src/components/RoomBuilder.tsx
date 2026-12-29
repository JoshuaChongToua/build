import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import { usePlanner } from '../store/usePlannerStore';
import { getFloorTexture } from '../utils/textures';

const WALL_THICKNESS = 0.12;
const PLINTH_HEIGHT = 0.095;
const PLINTH_DEPTH = 0.018;

type WallHandleAxis = 'width_pos' | 'width_neg' | 'length_pos' | 'length_neg' | 'height';

interface WallDragState {
  axis: WallHandleAxis;
  startPoint: THREE.Vector3;
  startValue: number;
  plane: THREE.Plane;
}

export const RoomBuilder: React.FC = () => {
  const {
    room,
    updateRoom,
    commitCurrentToHistory,
    smartCutaway,
    cameraMode,
    snapEnabled,
    showDimensions,
    selectItem,
    setIsDraggingGizmo,
    isCapturingClean
  } = usePlanner();

  const { camera, raycaster, gl } = useThree();
  const [hoveredHandle, setHoveredHandle] = useState<WallHandleAxis | null>(null);
  const [activeDragAxis, setActiveDragAxis] = useState<WallHandleAxis | null>(null);
  const dragRef = useRef<WallDragState | null>(null);

  // Wall group refs for smooth Sims-style cutaway animation
  const northWallRef = useRef<THREE.Group>(null);
  const southWallRef = useRef<THREE.Group>(null);
  const eastWallRef = useRef<THREE.Group>(null);
  const westWallRef = useRef<THREE.Group>(null);

  const wallFactors = useRef({ north: 1, south: 1, east: 1, west: 1 });

  const floorTexture = useMemo(
    () => getFloorTexture(room.floorType, room.width, room.length),
    [room.floorType, room.width, room.length]
  );

  const halfW = room.width / 2;
  const halfL = room.length / 2;
  const area = room.width * room.length;

  // Smart cutaway logic per frame
  useFrame((_, delta) => {
    const camPos = camera.position;
    const isOrbitCutaway = smartCutaway && cameraMode === 'orbit';
    const cutFactor = 0.13; // ~32cm cutaway height (Sims style)

    const targetNorth =
      isOrbitCutaway && camPos.z < -halfL * 0.28 ? cutFactor : 1;
    const targetSouth =
      isOrbitCutaway && camPos.z > halfL * 0.28 ? cutFactor : 1;
    const targetEast =
      isOrbitCutaway && camPos.x > halfW * 0.28 ? cutFactor : 1;
    const targetWest =
      isOrbitCutaway && camPos.x < -halfW * 0.28 ? cutFactor : 1;

    // Snap immediately to full walls in First-Person mode so no corner gap appears
    const speed = cameraMode === 'firstPerson' ? 1 : Math.min(1, delta * 11);
    const f = wallFactors.current;
    f.north = THREE.MathUtils.lerp(f.north, targetNorth, speed);
    f.south = THREE.MathUtils.lerp(f.south, targetSouth, speed);
    f.east = THREE.MathUtils.lerp(f.east, targetEast, speed);
    f.west = THREE.MathUtils.lerp(f.west, targetWest, speed);

    if (northWallRef.current) northWallRef.current.scale.y = f.north;
    if (southWallRef.current) southWallRef.current.scale.y = f.south;
    if (eastWallRef.current) eastWallRef.current.scale.y = f.east;
    if (westWallRef.current) westWallRef.current.scale.y = f.west;
  });

  // Floor grid lines (subtle 50cm architectural grid when snap enabled)
  const gridLines = useMemo(() => {
    const lines: [number, number, number][][] = [];
    const step = 0.5;
    for (let x = -halfW + step; x < halfW - 0.01; x += step) {
      lines.push([
        [x, 0.003, -halfL],
        [x, 0.003, halfL]
      ]);
    }
    for (let z = -halfL + step; z < halfL - 0.01; z += step) {
      lines.push([
        [-halfW, 0.003, z],
        [halfW, 0.003, z]
      ]);
    }
    return lines;
  }, [halfW, halfL]);

  // 3D Wall resize handle dragging via window pointer events
  const startWallDrag = (axis: WallHandleAxis, e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const plane =
      axis === 'height'
        ? new THREE.Plane(
            new THREE.Vector3(camera.position.x, 0, camera.position.z).normalize(),
            0
          )
        : new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3);

    const startPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(plane, startPoint);

    const startValue =
      axis === 'height'
        ? room.height
        : axis.startsWith('width')
          ? room.width
          : room.length;

    dragRef.current = { axis, startPoint, startValue, plane };
    setActiveDragAxis(axis);
    setIsDraggingGizmo(true);

    const handlePointerMove = (ev: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const rect = gl.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (!raycaster.ray.intersectPlane(drag.plane, hit)) return;

      const snap = (val: number) =>
        snapEnabled ? Math.round(val / 0.1) * 0.1 : Math.round(val * 100) / 100;

      if (drag.axis === 'width_pos') {
        const delta = (hit.x - drag.startPoint.x) * 2;
        updateRoom({ width: snap(drag.startValue + delta) }, false);
      } else if (drag.axis === 'width_neg') {
        const delta = -(hit.x - drag.startPoint.x) * 2;
        updateRoom({ width: snap(drag.startValue + delta) }, false);
      } else if (drag.axis === 'length_pos') {
        const delta = (hit.z - drag.startPoint.z) * 2;
        updateRoom({ length: snap(drag.startValue + delta) }, false);
      } else if (drag.axis === 'length_neg') {
        const delta = -(hit.z - drag.startPoint.z) * 2;
        updateRoom({ length: snap(drag.startValue + delta) }, false);
      } else if (drag.axis === 'height') {
        const delta = hit.y - drag.startPoint.y;
        updateRoom({ height: snap(drag.startValue + delta) }, false);
      }
    };

    const handlePointerUp = () => {
      dragRef.current = null;
      setActiveDragAxis(null);
      setIsDraggingGizmo(false);
      commitCurrentToHistory();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  };

  const showHandles = cameraMode === 'orbit' && !isCapturingClean;
  const showCotes = showDimensions && cameraMode === 'orbit' && !isCapturingClean;
  const wallOuterColor = '#e4e7ec';
  const plinthColor = '#ffffff';

  const dimOffset = 0.48;
  const tick = 0.09;

  const formatM = (v: number) => `${v.toFixed(2).replace('.', ',')} m`;

  return (
    <group>
      {/* Subtle architectural plinth / foundation slab */}
      <mesh
        position={[0, -0.055, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          selectItem(null);
        }}
      >
        <boxGeometry
          args={[
            room.width + WALL_THICKNESS * 2 + 0.04,
            0.09,
            room.length + WALL_THICKNESS * 2 + 0.04
          ]}
        />
        <meshStandardMaterial color="#d8dde6" roughness={0.85} metalness={0.02} />
      </mesh>

      {/* Main textured floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          selectItem(null);
        }}
      >
        <planeGeometry args={[room.width, room.length]} />
        <meshStandardMaterial
          map={floorTexture}
          roughness={room.floorType.startsWith('tile') ? 0.38 : 0.62}
          metalness={0.04}
        />
      </mesh>

      {/* Subtle floor grid when snap is active */}
      {snapEnabled && !isCapturingClean && (
        <group>
          {gridLines.map((pts, idx) => (
            <Line
              key={idx}
              points={pts}
              color="#64748b"
              lineWidth={0.6}
              transparent
              opacity={0.14}
            />
          ))}
        </group>
      )}

      {/* === NORTH WALL (-Z) === */}
      <group
        ref={northWallRef}
        position={[0, 0, -halfL - WALL_THICKNESS / 2]}
      >
        <mesh
          position={[0, room.height / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry
            args={[room.width + WALL_THICKNESS * 2, room.height, WALL_THICKNESS]}
          />
          <meshStandardMaterial
            color={room.wallColor}
            roughness={0.86}
            metalness={0.0}
          />
        </mesh>
        {/* Exterior backing trim */}
        <mesh position={[0, room.height / 2, -WALL_THICKNESS / 2 - 0.002]}>
          <planeGeometry args={[room.width + WALL_THICKNESS * 2, room.height]} />
          <meshStandardMaterial
            color={wallOuterColor}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Interior baseboard (plinthe) */}
        <mesh
          position={[
            0,
            PLINTH_HEIGHT / 2,
            WALL_THICKNESS / 2 + PLINTH_DEPTH / 2
          ]}
          receiveShadow
        >
          <boxGeometry args={[room.width, PLINTH_HEIGHT, PLINTH_DEPTH]} />
          <meshStandardMaterial color={plinthColor} roughness={0.45} />
        </mesh>
      </group>

      {/* === SOUTH WALL (+Z) === */}
      <group
        ref={southWallRef}
        position={[0, 0, halfL + WALL_THICKNESS / 2]}
      >
        <mesh
          position={[0, room.height / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry
            args={[room.width + WALL_THICKNESS * 2, room.height, WALL_THICKNESS]}
          />
          <meshStandardMaterial
            color={room.wallColor}
            roughness={0.86}
            metalness={0.0}
          />
        </mesh>
        <mesh position={[0, room.height / 2, WALL_THICKNESS / 2 + 0.002]}>
          <planeGeometry args={[room.width + WALL_THICKNESS * 2, room.height]} />
          <meshStandardMaterial
            color={wallOuterColor}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          position={[
            0,
            PLINTH_HEIGHT / 2,
            -WALL_THICKNESS / 2 - PLINTH_DEPTH / 2
          ]}
          receiveShadow
        >
          <boxGeometry args={[room.width, PLINTH_HEIGHT, PLINTH_DEPTH]} />
          <meshStandardMaterial color={plinthColor} roughness={0.45} />
        </mesh>
      </group>

      {/* === WEST WALL (-X) === */}
      <group
        ref={westWallRef}
        position={[-halfW - WALL_THICKNESS / 2, 0, 0]}
      >
        <mesh
          position={[0, room.height / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[WALL_THICKNESS, room.height, room.length]} />
          <meshStandardMaterial
            color={room.wallColor}
            roughness={0.86}
            metalness={0.0}
          />
        </mesh>
        <mesh
          position={[-WALL_THICKNESS / 2 - 0.002, room.height / 2, 0]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <planeGeometry args={[room.length, room.height]} />
          <meshStandardMaterial
            color={wallOuterColor}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          position={[
            WALL_THICKNESS / 2 + PLINTH_DEPTH / 2,
            PLINTH_HEIGHT / 2,
            0
          ]}
          receiveShadow
        >
          <boxGeometry args={[PLINTH_DEPTH, PLINTH_HEIGHT, room.length]} />
          <meshStandardMaterial color={plinthColor} roughness={0.45} />
        </mesh>
      </group>

      {/* === EAST WALL (+X) === */}
      <group
        ref={eastWallRef}
        position={[halfW + WALL_THICKNESS / 2, 0, 0]}
      >
        <mesh
          position={[0, room.height / 2, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[WALL_THICKNESS, room.height, room.length]} />
          <meshStandardMaterial
            color={room.wallColor}
            roughness={0.86}
            metalness={0.0}
          />
        </mesh>
        <mesh
          position={[WALL_THICKNESS / 2 + 0.002, room.height / 2, 0]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <planeGeometry args={[room.length, room.height]} />
          <meshStandardMaterial
            color={wallOuterColor}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          position={[
            -WALL_THICKNESS / 2 - PLINTH_DEPTH / 2,
            PLINTH_HEIGHT / 2,
            0
          ]}
          receiveShadow
        >
          <boxGeometry args={[PLINTH_DEPTH, PLINTH_HEIGHT, room.length]} />
          <meshStandardMaterial color={plinthColor} roughness={0.45} />
        </mesh>
      </group>

      {/* Ceiling subtle ambient frame in first-person mode */}
      {cameraMode === 'firstPerson' && (
        <mesh
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, room.height, 0]}
        >
          <planeGeometry args={[room.width, room.length]} />
          <meshStandardMaterial color="#fbfbfa" roughness={0.95} />
        </mesh>
      )}

      {/* === 3D INTERACTIVE WALL RESIZE HANDLES === */}
      {showHandles && (
        <group>
          {/* East handle (+X width) */}
          <WallHandle
            position={[halfW + WALL_THICKNESS + 0.16, 0.25, 0]}
            rotation={[0, 0, 0]}
            axis="width_pos"
            active={activeDragAxis === 'width_pos'}
            hovered={hoveredHandle === 'width_pos'}
            onHover={setHoveredHandle}
            onStartDrag={startWallDrag}
            label={`Largeur: ${formatM(room.width)}`}
          />
          {/* West handle (-X width) */}
          <WallHandle
            position={[-halfW - WALL_THICKNESS - 0.16, 0.25, 0]}
            rotation={[0, 0, 0]}
            axis="width_neg"
            active={activeDragAxis === 'width_neg'}
            hovered={hoveredHandle === 'width_neg'}
            onHover={setHoveredHandle}
            onStartDrag={startWallDrag}
            label={`Largeur: ${formatM(room.width)}`}
          />
          {/* South handle (+Z length) */}
          <WallHandle
            position={[0, 0.25, halfL + WALL_THICKNESS + 0.16]}
            rotation={[0, Math.PI / 2, 0]}
            axis="length_pos"
            active={activeDragAxis === 'length_pos'}
            hovered={hoveredHandle === 'length_pos'}
            onHover={setHoveredHandle}
            onStartDrag={startWallDrag}
            label={`Longueur: ${formatM(room.length)}`}
          />
          {/* North handle (-Z length) */}
          <WallHandle
            position={[0, 0.25, -halfL - WALL_THICKNESS - 0.16]}
            rotation={[0, Math.PI / 2, 0]}
            axis="length_neg"
            active={activeDragAxis === 'length_neg'}
            hovered={hoveredHandle === 'length_neg'}
            onHover={setHoveredHandle}
            onStartDrag={startWallDrag}
            label={`Longueur: ${formatM(room.length)}`}
          />
          {/* Height handle on Back-Left corner */}
          <group
            position={[
              -halfW - WALL_THICKNESS / 2,
              room.height + 0.16,
              -halfL - WALL_THICKNESS / 2
            ]}
          >
            <mesh
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredHandle('height');
                document.body.style.cursor = 'ns-resize';
              }}
              onPointerOut={() => {
                setHoveredHandle(null);
                if (!activeDragAxis) document.body.style.cursor = 'auto';
              }}
              onPointerDown={(e) => startWallDrag('height', e)}
            >
              <octahedronGeometry args={[0.095, 0]} />
              <meshStandardMaterial
                color={
                  activeDragAxis === 'height' || hoveredHandle === 'height'
                    ? '#2563eb'
                    : '#0f172a'
                }
                roughness={0.3}
                metalness={0.2}
              />
            </mesh>
            {(activeDragAxis === 'height' || hoveredHandle === 'height') && (
              <Html position={[0, 0.22, 0]} center distanceFactor={10}>
                <div className="px-2.5 py-1 rounded-full bg-slate-900/95 text-white text-[11px] font-medium whitespace-nowrap shadow-lg pointer-events-none">
                  Hauteur : {formatM(room.height)} ({Math.round(room.height * 100)} cm)
                </div>
              </Html>
            )}
          </group>
        </group>
      )}

      {/* === 3D FLOOR DIMENSION LINES (COTES AU SOL) === */}
      {showCotes && (
        <group>
          {/* Width line (South front) */}
          <Line
            points={[
              [-halfW, 0.015, halfL + dimOffset],
              [halfW, 0.015, halfL + dimOffset]
            ]}
            color="#334155"
            lineWidth={1.25}
          />
          <Line
            points={[
              [-halfW, 0.015, halfL + dimOffset - tick],
              [-halfW, 0.015, halfL + dimOffset + tick]
            ]}
            color="#334155"
            lineWidth={1.25}
          />
          <Line
            points={[
              [halfW, 0.015, halfL + dimOffset - tick],
              [halfW, 0.015, halfL + dimOffset + tick]
            ]}
            color="#334155"
            lineWidth={1.25}
          />
          <Html
            position={[0, 0.04, halfL + dimOffset + 0.16]}
            center
            zIndexRange={[1, 0]}
          >
            <div className="px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-sm border border-slate-200/90 text-[11px] font-semibold text-slate-700 shadow-sm whitespace-nowrap pointer-events-none tabular-nums">
              {formatM(room.width)}{' '}
              <span className="text-slate-400 font-normal">
                ({Math.round(room.width * 100)} cm)
              </span>
            </div>
          </Html>

          {/* Length line (East side) */}
          <Line
            points={[
              [halfW + dimOffset, 0.015, -halfL],
              [halfW + dimOffset, 0.015, halfL]
            ]}
            color="#334155"
            lineWidth={1.25}
          />
          <Line
            points={[
              [halfW + dimOffset - tick, 0.015, -halfL],
              [halfW + dimOffset + tick, 0.015, -halfL]
            ]}
            color="#334155"
            lineWidth={1.25}
          />
          <Line
            points={[
              [halfW + dimOffset - tick, 0.015, halfL],
              [halfW + dimOffset + tick, 0.015, halfL]
            ]}
            color="#334155"
            lineWidth={1.25}
          />
          <Html
            position={[halfW + dimOffset + 0.3, 0.04, 0]}
            center
            zIndexRange={[1, 0]}
          >
            <div className="px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-sm border border-slate-200/90 text-[11px] font-semibold text-slate-700 shadow-sm whitespace-nowrap pointer-events-none tabular-nums">
              {formatM(room.length)}{' '}
              <span className="text-slate-400 font-normal">
                ({Math.round(room.length * 100)} cm)
              </span>
            </div>
          </Html>

          {/* Surface & Height badge at outer corner */}
          <Html
            position={[halfW + dimOffset + 0.2, 0.04, halfL + dimOffset + 0.16]}
            center
            zIndexRange={[1, 0]}
          >
            <div className="px-2.5 py-0.5 rounded-full bg-slate-900/85 text-white text-[10.5px] font-medium shadow-sm whitespace-nowrap pointer-events-none tabular-nums">
              {area.toFixed(1).replace('.', ',')} m² · H {formatM(room.height)}
            </div>
          </Html>
        </group>
      )}
    </group>
  );
};

interface WallHandleProps {
  position: [number, number, number];
  rotation: [number, number, number];
  axis: WallHandleAxis;
  active: boolean;
  hovered: boolean;
  onHover: (a: WallHandleAxis | null) => void;
  onStartDrag: (a: WallHandleAxis, e: ThreeEvent<PointerEvent>) => void;
  label: string;
}

const WallHandle: React.FC<WallHandleProps> = ({
  position,
  rotation,
  axis,
  active,
  hovered,
  onHover,
  onStartDrag,
  label
}) => {
  const isHighlighted = active || hovered;
  return (
    <group position={position} rotation={rotation}>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(axis);
          document.body.style.cursor = 'ew-resize';
        }}
        onPointerOut={() => {
          onHover(null);
          if (!active) document.body.style.cursor = 'auto';
        }}
        onPointerDown={(e) => onStartDrag(axis, e)}
      >
        <boxGeometry args={[0.07, 0.14, 0.42]} />
        <meshStandardMaterial
          color={isHighlighted ? '#2563eb' : '#475569'}
          roughness={0.35}
          metalness={0.15}
        />
      </mesh>
      {/* White accent strip */}
      <mesh position={[0, 0.072, 0]}>
        <boxGeometry args={[0.025, 0.01, 0.24]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {isHighlighted && (
        <Html position={[0, 0.24, 0]} center distanceFactor={10}>
          <div className="px-2.5 py-1 rounded-full bg-slate-900/95 text-white text-[11px] font-medium whitespace-nowrap shadow-lg pointer-events-none">
            {label}
          </div>
        </Html>
      )}
    </group>
  );
};
