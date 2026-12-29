import React from 'react';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { FurnitureType, MaterialPreset } from '../types';

interface ModelProps {
  type: FurnitureType;
  dimensions: [number, number, number]; // [w, h, d]
  material: MaterialPreset;
  doorFlip?: boolean;
}

/**
 * Renders clean, architectural procedural 3D furniture models.
 * Every model occupies exactly [-w/2, w/2] in X, [0, h] in Y, and [-d/2, d/2] in Z
 * so that resizing handles and bounding boxes align with millimeter precision.
 */
export const ProceduralFurnitureModel: React.FC<ModelProps> = ({
  type,
  dimensions,
  material,
  doorFlip = false
}) => {
  const [w, h, d] = dimensions;
  const primary = material.color;
  const secondary = material.secondaryColor;
  const rough = material.roughness;
  const metal = material.metalness;

  const legMetalColor = '#2c3038';
  const chromeColor = '#cbd5e1';
  const fabricWhite = '#f4f4f2';
  const cushionCream = '#eceae4';

  switch (type) {
    // =========================================================
    // 1. STRUCTURE: DOOR
    // =========================================================
    case 'door': {
      const frameT = Math.min(0.06, w * 0.08);
      const leafW = Math.max(0.1, w - frameT * 2);
      const leafH = Math.max(0.2, h - frameT);
      const leafD = Math.min(0.045, d * 0.45);
      const dir = doorFlip ? -1 : 1;

      // Quarter circle opening arc on floor
      const arcPts: [number, number, number][] = [];
      const steps = 20;
      const hingeX = dir > 0 ? -leafW / 2 : leafW / 2;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * (Math.PI / 2);
        const px = hingeX + dir * Math.cos(a) * leafW;
        const pz = d / 2 + Math.sin(a) * leafW;
        arcPts.push([px, 0.01, pz]);
      }

      return (
        <group>
          {/* Left jamb */}
          <mesh position={[-w / 2 + frameT / 2, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[frameT, h, d]} />
            <meshStandardMaterial color={secondary} roughness={0.5} />
          </mesh>
          {/* Right jamb */}
          <mesh position={[w / 2 - frameT / 2, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[frameT, h, d]} />
            <meshStandardMaterial color={secondary} roughness={0.5} />
          </mesh>
          {/* Top lintel */}
          <mesh position={[0, h - frameT / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, frameT, d]} />
            <meshStandardMaterial color={secondary} roughness={0.5} />
          </mesh>
          {/* Slightly ajar door leaf (18 deg) to visually convey opening direction */}
          <group position={[hingeX, 0, d / 2 - leafD / 2]} rotation={[0, -dir * 0.28, 0]}>
            <mesh
              position={[dir * (leafW / 2), leafH / 2, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[leafW, leafH, leafD]} />
              <meshStandardMaterial
                color={primary}
                roughness={rough}
                metalness={metal}
              />
            </mesh>
            {/* Subtle recessed panel molding */}
            <mesh
              position={[dir * (leafW / 2), leafH * 0.56, leafD / 2 + 0.004]}
            >
              <boxGeometry args={[leafW * 0.72, leafH * 0.34, 0.008]} />
              <meshStandardMaterial color={secondary} roughness={0.55} />
            </mesh>
            {/* Lever handle both sides */}
            <mesh
              position={[dir * (leafW - 0.09), Math.min(1.02, leafH * 0.48), 0]}
              castShadow
            >
              <boxGeometry args={[0.11, 0.022, leafD + 0.08]} />
              <meshStandardMaterial
                color="#94a3b8"
                roughness={0.25}
                metalness={0.85}
              />
            </mesh>
          </group>
          {/* Floor swing arc indicator */}
          <Line
            points={arcPts}
            color="#64748b"
            lineWidth={1.1}
            dashed
            dashSize={0.07}
            gapSize={0.05}
          />
          <Line
            points={[
              [hingeX, 0.01, d / 2],
              [hingeX, 0.01, d / 2 + leafW]
            ]}
            color="#64748b"
            lineWidth={1}
            transparent
            opacity={0.45}
          />
        </group>
      );
    }

    // =========================================================
    // 2. STRUCTURE: WINDOW
    // =========================================================
    case 'window': {
      const f = Math.min(0.065, Math.min(w, h) * 0.08);
      return (
        <group>
          {/* Outer frame: bottom, top, left, right */}
          <mesh position={[0, f / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, f, d]} />
            <meshStandardMaterial color={primary} roughness={0.45} />
          </mesh>
          <mesh position={[0, h - f / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, f, d]} />
            <meshStandardMaterial color={primary} roughness={0.45} />
          </mesh>
          <mesh position={[-w / 2 + f / 2, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[f, h, d]} />
            <meshStandardMaterial color={primary} roughness={0.45} />
          </mesh>
          <mesh position={[w / 2 - f / 2, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[f, h, d]} />
            <meshStandardMaterial color={primary} roughness={0.45} />
          </mesh>
          {/* Center vertical mullion */}
          <mesh position={[0, h / 2, 0]} castShadow>
            <boxGeometry args={[f * 0.75, h - f * 2, d * 0.7]} />
            <meshStandardMaterial color={primary} roughness={0.45} />
          </mesh>
          {/* Window sill */}
          <mesh position={[0, 0.015, d * 0.25]} castShadow receiveShadow>
            <boxGeometry args={[w + 0.08, 0.03, d + 0.09]} />
            <meshStandardMaterial color={secondary} roughness={0.5} />
          </mesh>
          {/* Semi-transparent glass pane */}
          <mesh position={[0, h / 2, 0]}>
            <boxGeometry args={[w - f * 2, h - f * 2, 0.014]} />
            <meshPhysicalMaterial
              color="#bae6fd"
              transparent
              opacity={0.34}
              roughness={0.08}
              metalness={0.12}
              transmission={0.35}
            />
          </mesh>
        </group>
      );
    }

    // =========================================================
    // 3. STRUCTURE: PARTITION (CLOISON)
    // =========================================================
    case 'partition': {
      const plinthH = Math.min(0.095, h * 0.08);
      return (
        <group>
          <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={primary} roughness={0.86} />
          </mesh>
          {/* Plinths both sides */}
          <mesh position={[0, plinthH / 2, d / 2 + 0.006]} receiveShadow>
            <boxGeometry args={[w, plinthH, 0.012]} />
            <meshStandardMaterial color="#ffffff" roughness={0.45} />
          </mesh>
          <mesh position={[0, plinthH / 2, -d / 2 - 0.006]} receiveShadow>
            <boxGeometry args={[w, plinthH, 0.012]} />
            <meshStandardMaterial color="#ffffff" roughness={0.45} />
          </mesh>
        </group>
      );
    }

    // =========================================================
    // 4. SALON: STRAIGHT SOFA
    // =========================================================
    case 'sofa_straight': {
      const legH = Math.min(0.13, h * 0.16);
      const baseH = h * 0.22;
      const seatH = h * 0.19;
      const armW = Math.min(0.18, w * 0.11);
      const backD = Math.min(0.22, d * 0.26);
      const innerW = Math.max(0.2, w - armW * 2);
      const cushionCount = w > 1.7 ? 3 : 2;
      const cushW = (innerW - (cushionCount - 1) * 0.02) / cushionCount;

      return (
        <group>
          {/* 4 angled wood/dark legs */}
          {[
            [-w / 2 + 0.1, -d / 2 + 0.1],
            [w / 2 - 0.1, -d / 2 + 0.1],
            [-w / 2 + 0.1, d / 2 - 0.1],
            [w / 2 - 0.1, d / 2 - 0.1]
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, legH / 2, lz]} castShadow>
              <cylinderGeometry args={[0.022, 0.016, legH, 10]} />
              <meshStandardMaterial color="#4a3728" roughness={0.6} />
            </mesh>
          ))}

          {/* Base chassis */}
          <mesh position={[0, legH + baseH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w - 0.02, baseH, d - 0.02]} />
            <meshStandardMaterial color={secondary} roughness={rough} />
          </mesh>

          {/* Backrest */}
          <mesh
            position={[0, legH + baseH + (h - legH - baseH) / 2, -d / 2 + backD / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[w, h - legH - baseH, backD]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>

          {/* Armrests */}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[
                side * (w / 2 - armW / 2),
                legH + baseH + (h * 0.42) / 2,
                backD * 0.25
              ]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[armW, h * 0.42, d - backD * 0.5]} />
              <meshStandardMaterial color={primary} roughness={rough} />
            </mesh>
          ))}

          {/* Seat & Back Cushions */}
          {Array.from({ length: cushionCount }).map((_, idx) => {
            const cx = -innerW / 2 + cushW / 2 + idx * (cushW + 0.02);
            return (
              <group key={idx}>
                <mesh
                  position={[cx, legH + baseH + seatH / 2, backD / 2]}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[cushW, seatH, d - backD - 0.03]} />
                  <meshStandardMaterial color={primary} roughness={rough} />
                </mesh>
                <mesh
                  position={[
                    cx,
                    legH + baseH + seatH + (h - legH - baseH - seatH) * 0.48,
                    -d / 2 + backD + 0.075
                  ]}
                  rotation={[-0.12, 0, 0]}
                  castShadow
                >
                  <boxGeometry
                    args={[cushW * 0.94, (h - legH - baseH - seatH) * 0.88, 0.14]}
                  />
                  <meshStandardMaterial color={primary} roughness={rough} />
                </mesh>
              </group>
            );
          })}
        </group>
      );
    }

    // =========================================================
    // 5. SALON: CORNER SOFA (CANAPÉ D'ANGLE)
    // =========================================================
    case 'sofa_corner': {
      const legH = Math.min(0.12, h * 0.15);
      const seatTop = h * 0.48;
      const mainD = Math.min(0.92, d * 0.52);
      const chaiseW = Math.min(0.95, w * 0.38);
      const backT = 0.2;
      const armT = 0.15;

      return (
        <group>
          {/* Main horizontal section along -Z */}
          <mesh
            position={[0, legH + (seatTop - legH) / 2, -d / 2 + mainD / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[w, seatTop - legH, mainD]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Backrest along -Z */}
          <mesh
            position={[0, seatTop + (h - seatTop) / 2, -d / 2 + backT / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[w, h - seatTop, backT]} />
            <meshStandardMaterial color={secondary} roughness={rough} />
          </mesh>
          {/* Chaise lounge extending toward +Z on right side (+X) */}
          <mesh
            position={[
              w / 2 - chaiseW / 2,
              legH + (seatTop - legH) / 2,
              -d / 2 + mainD + (d - mainD) / 2
            ]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[chaiseW, seatTop - legH, d - mainD]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Left armrest */}
          <mesh
            position={[
              -w / 2 + armT / 2,
              seatTop + (h - seatTop) * 0.32,
              -d / 2 + mainD / 2
            ]}
            castShadow
          >
            <boxGeometry args={[armT, (h - seatTop) * 0.65, mainD]} />
            <meshStandardMaterial color={secondary} roughness={rough} />
          </mesh>
          {/* Right armrest */}
          <mesh
            position={[
              w / 2 - armT / 2,
              seatTop + (h - seatTop) * 0.32,
              -d / 2 + mainD * 0.65
            ]}
            castShadow
          >
            <boxGeometry args={[armT, (h - seatTop) * 0.65, mainD * 1.1]} />
            <meshStandardMaterial color={secondary} roughness={rough} />
          </mesh>
          {/* Accent throw pillows */}
          <mesh
            position={[-w / 2 + 0.35, seatTop + 0.16, -d / 2 + backT + 0.12]}
            rotation={[-0.2, 0.25, 0]}
            castShadow
          >
            <boxGeometry args={[0.34, 0.3, 0.11]} />
            <meshStandardMaterial color={cushionCream} roughness={0.9} />
          </mesh>
          <mesh
            position={[w / 2 - 0.36, seatTop + 0.16, -d / 2 + backT + 0.12]}
            rotation={[-0.2, -0.2, 0]}
            castShadow
          >
            <boxGeometry args={[0.34, 0.3, 0.11]} />
            <meshStandardMaterial color={cushionCream} roughness={0.9} />
          </mesh>
          {/* Corner legs */}
          {[
            [-w / 2 + 0.09, -d / 2 + 0.09],
            [w / 2 - 0.09, -d / 2 + 0.09],
            [-w / 2 + 0.09, -d / 2 + mainD - 0.09],
            [w / 2 - chaiseW + 0.09, d / 2 - 0.09],
            [w / 2 - 0.09, d / 2 - 0.09]
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, legH / 2, lz]} castShadow>
              <cylinderGeometry args={[0.022, 0.016, legH, 8]} />
              <meshStandardMaterial color={legMetalColor} roughness={0.4} metalness={0.5} />
            </mesh>
          ))}
        </group>
      );
    }

    // =========================================================
    // 6. SALON: COFFEE TABLE
    // =========================================================
    case 'coffee_table': {
      const topT = Math.min(0.04, h * 0.12);
      const legH = h - topT;
      return (
        <group>
          {/* Main tabletop */}
          <mesh position={[0, h - topT / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, topT, d]} />
            <meshStandardMaterial color={primary} roughness={rough} metalness={metal} />
          </mesh>
          {/* Lower display shelf */}
          <mesh position={[0, h * 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.86, topT * 0.65, d * 0.78]} />
            <meshStandardMaterial color={secondary} roughness={rough} />
          </mesh>
          {/* 4 tapered legs */}
          {[
            [-w / 2 + 0.06, -d / 2 + 0.06],
            [w / 2 - 0.06, -d / 2 + 0.06],
            [-w / 2 + 0.06, d / 2 - 0.06],
            [w / 2 - 0.06, d / 2 - 0.06]
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, legH / 2, lz]} castShadow>
              <cylinderGeometry args={[0.022, 0.014, legH, 10]} />
              <meshStandardMaterial color={legMetalColor} roughness={0.45} metalness={0.4} />
            </mesh>
          ))}
        </group>
      );
    }

    // =========================================================
    // 7. SALON: TV UNIT + TELEVISION
    // =========================================================
    case 'tv_unit': {
      const legH = 0.1;
      const cabH = Math.min(0.42, h * 0.36);
      const tvBaseY = legH + cabH;
      const tvAvailH = Math.max(0.3, h - tvBaseY);
      const tvW = Math.min(w * 0.78, tvAvailH * 1.78);
      const tvH = tvAvailH * 0.84;

      return (
        <group>
          {/* Legs */}
          {[
            [-w / 2 + 0.08, -d / 2 + 0.07],
            [w / 2 - 0.08, -d / 2 + 0.07],
            [-w / 2 + 0.08, d / 2 - 0.07],
            [w / 2 - 0.08, d / 2 - 0.07]
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, legH / 2, lz]} castShadow>
              <cylinderGeometry args={[0.018, 0.014, legH, 8]} />
              <meshStandardMaterial color={legMetalColor} metalness={0.5} roughness={0.4} />
            </mesh>
          ))}
          {/* Credenza body */}
          <mesh position={[0, legH + cabH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, cabH, d]} />
            <meshStandardMaterial color={primary} roughness={rough} metalness={metal} />
          </mesh>
          {/* Central open media niche */}
          <mesh position={[0, legH + cabH / 2, d / 2 - 0.02]}>
            <boxGeometry args={[w * 0.34, cabH * 0.72, 0.05]} />
            <meshStandardMaterial color="#1e2228" roughness={0.7} />
          </mesh>
          {/* Side drawer handles */}
          {[-w * 0.33, w * 0.33].map((hx, idx) => (
            <mesh key={idx} position={[hx, legH + cabH * 0.55, d / 2 + 0.01]}>
              <boxGeometry args={[0.14, 0.018, 0.02]} />
              <meshStandardMaterial color={chromeColor} metalness={0.7} roughness={0.3} />
            </mesh>
          ))}
          {/* TV Stand */}
          <mesh position={[0, tvBaseY + 0.012, -d * 0.08]} castShadow>
            <boxGeometry args={[tvW * 0.36, 0.024, d * 0.42]} />
            <meshStandardMaterial color="#1f2329" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, tvBaseY + tvAvailH * 0.14, -d * 0.12]} castShadow>
            <boxGeometry args={[0.06, tvAvailH * 0.28, 0.04]} />
            <meshStandardMaterial color="#1f2329" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Flat Screen TV bezel */}
          <mesh position={[0, h - tvH / 2, -d * 0.1]} castShadow>
            <boxGeometry args={[tvW, tvH, 0.036]} />
            <meshStandardMaterial color="#14171c" roughness={0.22} metalness={0.45} />
          </mesh>
          {/* Glossy screen face */}
          <mesh position={[0, h - tvH / 2, -d * 0.1 + 0.019]}>
            <planeGeometry args={[tvW - 0.03, tvH - 0.03]} />
            <meshStandardMaterial
              color="#1e293b"
              roughness={0.12}
              metalness={0.65}
            />
          </mesh>
        </group>
      );
    }

    // =========================================================
    // 8. SALON: RUG (TAPIS)
    // =========================================================
    case 'rug': {
      return (
        <group>
          <mesh position={[0, h / 2, 0]} receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={primary} roughness={0.95} />
          </mesh>
          {/* Subtle inner woven border */}
          <mesh position={[0, h + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[w * 0.86, d * 0.84]} />
            <meshStandardMaterial color={secondary} roughness={0.96} />
          </mesh>
        </group>
      );
    }

    // =========================================================
    // 9. SALON: POTTED PLANT
    // =========================================================
    case 'plant': {
      const potH = h * 0.34;
      const potR = Math.min(w, d) * 0.34;
      const foliageH = h - potH;
      const leafAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
      return (
        <group>
          {/* Ceramic pot */}
          <mesh position={[0, potH / 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[potR, potR * 0.74, potH, 20]} />
            <meshStandardMaterial color={primary} roughness={0.65} />
          </mesh>
          {/* Soil */}
          <mesh position={[0, potH - 0.02, 0]}>
            <cylinderGeometry args={[potR * 0.9, potR * 0.9, 0.03, 16]} />
            <meshStandardMaterial color="#3b2d22" roughness={0.95} />
          </mesh>
          {/* Main stem */}
          <mesh position={[0, potH + foliageH * 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.015, 0.024, foliageH * 0.7, 8]} />
            <meshStandardMaterial color="#3f6236" roughness={0.8} />
          </mesh>
          {/* Lush stylized leaves */}
          {leafAngles.map((ang, i) => {
            const tier = i % 3;
            const yPos = potH + foliageH * (0.28 + tier * 0.24);
            const spread = Math.min(w, d) * (0.24 - tier * 0.03);
            const leafScale = Math.min(w, d) * (0.34 - tier * 0.04);
            return (
              <group key={i} position={[0, yPos, 0]} rotation={[0, ang, 0]}>
                <mesh
                  position={[spread * 0.7, 0.04, 0]}
                  rotation={[0.25, 0, -0.55 - tier * 0.1]}
                  scale={[1.35, 0.22, 0.85]}
                  castShadow
                >
                  <sphereGeometry args={[leafScale, 12, 10]} />
                  <meshStandardMaterial
                    color={tier === 0 ? '#2f5e39' : tier === 1 ? '#3e7a48' : '#52945a'}
                    roughness={0.68}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      );
    }

    // =========================================================
    // 10 & 11. CHAMBRE: DOUBLE & SINGLE BED
    // =========================================================
    case 'bed_double':
    case 'bed_single': {
      const isDouble = type === 'bed_double';
      const legH = 0.14;
      const frameH = 0.16;
      const mattH = 0.22;
      const headT = 0.09;
      const bedTop = legH + frameH + mattH;

      return (
        <group>
          {/* Legs */}
          {[
            [-w / 2 + 0.07, -d / 2 + 0.07],
            [w / 2 - 0.07, -d / 2 + 0.07],
            [-w / 2 + 0.07, d / 2 - 0.07],
            [w / 2 - 0.07, d / 2 - 0.07]
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, legH / 2, lz]} castShadow>
              <cylinderGeometry args={[0.025, 0.02, legH, 8]} />
              <meshStandardMaterial color={secondary} roughness={0.6} />
            </mesh>
          ))}
          {/* Bed base frame */}
          <mesh position={[0, legH + frameH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, frameH, d]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Headboard */}
          <mesh position={[0, h / 2, -d / 2 + headT / 2]} castShadow receiveShadow>
            <boxGeometry args={[w, h, headT]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Mattress */}
          <mesh
            position={[0, legH + frameH + mattH / 2, headT / 2]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[w - 0.08, mattH, d - headT - 0.06]} />
            <meshStandardMaterial color={fabricWhite} roughness={0.85} />
          </mesh>
          {/* Folded Duvet cover */}
          <mesh
            position={[0, bedTop + 0.02, d * 0.13]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[w - 0.04, 0.075, d * 0.65]} />
            <meshStandardMaterial color="#dde3ea" roughness={0.9} />
          </mesh>
          {/* Throw blanket at foot */}
          <mesh position={[0, bedTop + 0.045, d * 0.34]} castShadow>
            <boxGeometry args={[w - 0.02, 0.04, d * 0.18]} />
            <meshStandardMaterial color={secondary} roughness={0.88} />
          </mesh>
          {/* Pillows */}
          {isDouble ? (
            <>
              <mesh
                position={[-w * 0.22, bedTop + 0.06, -d / 2 + headT + 0.24]}
                rotation={[0.14, 0, 0]}
                castShadow
              >
                <boxGeometry args={[w * 0.38, 0.12, 0.34]} />
                <meshStandardMaterial color="#ffffff" roughness={0.9} />
              </mesh>
              <mesh
                position={[w * 0.22, bedTop + 0.06, -d / 2 + headT + 0.24]}
                rotation={[0.14, 0, 0]}
                castShadow
              >
                <boxGeometry args={[w * 0.38, 0.12, 0.34]} />
                <meshStandardMaterial color="#ffffff" roughness={0.9} />
              </mesh>
            </>
          ) : (
            <mesh
              position={[0, bedTop + 0.06, -d / 2 + headT + 0.24]}
              rotation={[0.14, 0, 0]}
              castShadow
            >
              <boxGeometry args={[w * 0.62, 0.12, 0.34]} />
              <meshStandardMaterial color="#ffffff" roughness={0.9} />
            </mesh>
          )}
        </group>
      );
    }

    // =========================================================
    // 12. CHAMBRE: NIGHTSTAND
    // =========================================================
    case 'nightstand': {
      const legH = 0.08;
      const bodyH = h - legH;
      return (
        <group>
          {/* 4 slim legs */}
          {[
            [-w / 2 + 0.04, -d / 2 + 0.04],
            [w / 2 - 0.04, -d / 2 + 0.04],
            [-w / 2 + 0.04, d / 2 - 0.04],
            [w / 2 - 0.04, d / 2 - 0.04]
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, legH / 2, lz]} castShadow>
              <cylinderGeometry args={[0.015, 0.012, legH, 8]} />
              <meshStandardMaterial color={legMetalColor} roughness={0.5} />
            </mesh>
          ))}
          {/* Cabinet */}
          <mesh position={[0, legH + bodyH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, bodyH, d]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* 2 drawer fronts + knobs */}
          {[0.32, 0.72].map((frac, i) => (
            <group key={i} position={[0, legH + bodyH * frac, d / 2 + 0.008]}>
              <mesh>
                <boxGeometry args={[w * 0.88, bodyH * 0.36, 0.012]} />
                <meshStandardMaterial color={secondary} roughness={rough} />
              </mesh>
              <mesh position={[0, 0, 0.014]}>
                <boxGeometry args={[w * 0.24, 0.018, 0.018]} />
                <meshStandardMaterial color={chromeColor} metalness={0.75} roughness={0.25} />
              </mesh>
            </group>
          ))}
        </group>
      );
    }

    // =========================================================
    // 13. CHAMBRE: WARDROBE / DRESSING
    // =========================================================
    case 'wardrobe': {
      const plinthH = 0.08;
      const bodyH = h - plinthH;
      return (
        <group>
          {/* Plinth */}
          <mesh position={[0, plinthH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w - 0.04, plinthH, d - 0.04]} />
            <meshStandardMaterial color={secondary} roughness={0.6} />
          </mesh>
          {/* Main tall cabinet */}
          <mesh position={[0, plinthH + bodyH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, bodyH, d]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Center door seam */}
          <mesh position={[0, plinthH + bodyH / 2, d / 2 + 0.002]}>
            <boxGeometry args={[0.008, bodyH - 0.04, 0.006]} />
            <meshStandardMaterial color="#94a3b8" roughness={0.5} />
          </mesh>
          {/* Long vertical architectural handles */}
          {[-0.055, 0.055].map((hx, idx) => (
            <mesh key={idx} position={[hx, plinthH + bodyH * 0.5, d / 2 + 0.018]} castShadow>
              <boxGeometry args={[0.018, Math.min(0.45, bodyH * 0.24), 0.025]} />
              <meshStandardMaterial color={legMetalColor} metalness={0.65} roughness={0.3} />
            </mesh>
          ))}
        </group>
      );
    }

    // =========================================================
    // 14. BUREAU: RECTANGULAR DESK
    // =========================================================
    case 'desk': {
      const topT = 0.038;
      const legH = h - topT;
      const legW = 0.045;
      return (
        <group>
          {/* Desktop */}
          <mesh position={[0, h - topT / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, topT, d]} />
            <meshStandardMaterial color={primary} roughness={rough} metalness={metal} />
          </mesh>
          {/* Left & Right loop leg frames */}
          {[-w / 2 + 0.06, w / 2 - 0.06].map((lx, idx) => (
            <group key={idx} position={[lx, 0, 0]}>
              <mesh position={[0, legH / 2, -d / 2 + 0.05]} castShadow>
                <boxGeometry args={[legW, legH, legW]} />
                <meshStandardMaterial color={legMetalColor} metalness={0.55} roughness={0.35} />
              </mesh>
              <mesh position={[0, legH / 2, d / 2 - 0.05]} castShadow>
                <boxGeometry args={[legW, legH, legW]} />
                <meshStandardMaterial color={legMetalColor} metalness={0.55} roughness={0.35} />
              </mesh>
              <mesh position={[0, 0.022, 0]} castShadow>
                <boxGeometry args={[legW, 0.036, d - 0.08]} />
                <meshStandardMaterial color={legMetalColor} metalness={0.55} roughness={0.35} />
              </mesh>
            </group>
          ))}
          {/* Rear crossbar / modesty rail */}
          <mesh position={[0, h - 0.14, -d / 2 + 0.06]} castShadow>
            <boxGeometry args={[w - 0.14, 0.12, 0.025]} />
            <meshStandardMaterial color={secondary} roughness={rough} />
          </mesh>
        </group>
      );
    }

    // =========================================================
    // 15. BUREAU: OFFICE CHAIR
    // =========================================================
    case 'office_chair': {
      const seatY = h * 0.46;
      const seatW = w * 0.78;
      const seatD = d * 0.74;
      const baseR = Math.min(w, d) * 0.45;
      return (
        <group>
          {/* 5-star caster base */}
          {[0, 1, 2, 3, 4].map((i) => {
            const ang = (i / 5) * Math.PI * 2;
            return (
              <group key={i} rotation={[0, ang, 0]}>
                <mesh position={[baseR / 2, 0.065, 0]} castShadow>
                  <boxGeometry args={[baseR, 0.028, 0.032]} />
                  <meshStandardMaterial color={legMetalColor} metalness={0.6} roughness={0.3} />
                </mesh>
                <mesh position={[baseR - 0.02, 0.025, 0]} castShadow>
                  <cylinderGeometry args={[0.025, 0.025, 0.03, 10]} />
                  <meshStandardMaterial color="#111317" roughness={0.5} />
                </mesh>
              </group>
            );
          })}
          {/* Gas lift cylinder */}
          <mesh position={[0, seatY / 2, 0]} castShadow>
            <cylinderGeometry args={[0.026, 0.03, seatY - 0.08, 12]} />
            <meshStandardMaterial color={chromeColor} metalness={0.8} roughness={0.2} />
          </mesh>
          {/* Seat cushion */}
          <mesh position={[0, seatY, 0]} castShadow receiveShadow>
            <boxGeometry args={[seatW, 0.075, seatD]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Backrest */}
          <mesh
            position={[0, seatY + (h - seatY) * 0.55, -seatD / 2 + 0.02]}
            rotation={[-0.08, 0, 0]}
            castShadow
          >
            <boxGeometry args={[seatW * 0.9, (h - seatY) * 0.88, 0.06]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Armrests */}
          {[-seatW / 2 - 0.025, seatW / 2 + 0.025].map((ax, i) => (
            <group key={i} position={[ax, seatY + 0.11, 0]}>
              <mesh position={[0, 0.07, 0]} castShadow>
                <boxGeometry args={[0.05, 0.03, seatD * 0.58]} />
                <meshStandardMaterial color={legMetalColor} roughness={0.45} />
              </mesh>
              <mesh position={[0, -0.02, 0]} castShadow>
                <boxGeometry args={[0.025, 0.16, 0.03]} />
                <meshStandardMaterial color={legMetalColor} metalness={0.5} roughness={0.35} />
              </mesh>
            </group>
          ))}
        </group>
      );
    }

    // =========================================================
    // 16. BUREAU: PC MONITOR
    // =========================================================
    case 'pc_monitor': {
      const standH = h * 0.28;
      const screenH = h * 0.72;
      return (
        <group>
          {/* Weighted base */}
          <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.36, 0.02, d]} />
            <meshStandardMaterial color={secondary} metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Neck stand */}
          <mesh position={[0, standH / 2 + 0.05, -d * 0.22]} castShadow>
            <boxGeometry args={[0.05, standH + 0.1, 0.032]} />
            <meshStandardMaterial color={secondary} metalness={0.65} roughness={0.3} />
          </mesh>
          {/* Display chassis */}
          <mesh position={[0, h - screenH / 2, -d * 0.1]} castShadow>
            <boxGeometry args={[w, screenH, 0.026]} />
            <meshStandardMaterial color={primary} roughness={0.3} metalness={0.35} />
          </mesh>
          {/* Screen surface */}
          <mesh position={[0, h - screenH / 2, -d * 0.1 + 0.014]}>
            <planeGeometry args={[w - 0.024, screenH - 0.024]} />
            <meshStandardMaterial color="#1e293b" roughness={0.14} metalness={0.55} />
          </mesh>
        </group>
      );
    }

    // =========================================================
    // 17. SALLE À MANGER: DINING TABLE
    // =========================================================
    case 'dining_table': {
      const topT = 0.045;
      const legH = h - topT;
      return (
        <group>
          {/* Solid tabletop */}
          <mesh position={[0, h - topT / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, topT, d]} />
            <meshStandardMaterial color={primary} roughness={rough} metalness={metal} />
          </mesh>
          {/* Under-apron */}
          <mesh position={[0, h - topT - 0.03, 0]}>
            <boxGeometry args={[w - 0.14, 0.055, d - 0.14]} />
            <meshStandardMaterial color={secondary} roughness={rough} />
          </mesh>
          {/* 4 sturdy tapered legs */}
          {[
            [-w / 2 + 0.08, -d / 2 + 0.08],
            [w / 2 - 0.08, -d / 2 + 0.08],
            [-w / 2 + 0.08, d / 2 - 0.08],
            [w / 2 - 0.08, d / 2 - 0.08]
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, legH / 2, lz]} castShadow>
              <cylinderGeometry args={[0.032, 0.02, legH, 10]} />
              <meshStandardMaterial color={secondary} roughness={rough} />
            </mesh>
          ))}
        </group>
      );
    }

    // =========================================================
    // 18. SALLE À MANGER: CHAIR
    // =========================================================
    case 'chair': {
      const seatY = h * 0.52;
      const legR = 0.017;
      return (
        <group>
          {/* Front legs */}
          {[-w / 2 + 0.045, w / 2 - 0.045].map((lx, i) => (
            <mesh key={i} position={[lx, seatY / 2, d / 2 - 0.045]} castShadow>
              <cylinderGeometry args={[legR, legR * 0.78, seatY, 8]} />
              <meshStandardMaterial color={secondary} roughness={rough} />
            </mesh>
          ))}
          {/* Rear full-height legs */}
          {[-w / 2 + 0.045, w / 2 - 0.045].map((lx, i) => (
            <mesh key={i} position={[lx, h / 2, -d / 2 + 0.045]} castShadow>
              <cylinderGeometry args={[legR, legR * 0.82, h, 8]} />
              <meshStandardMaterial color={secondary} roughness={rough} />
            </mesh>
          ))}
          {/* Seat */}
          <mesh position={[0, seatY, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.042, d]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Backrest slat */}
          <mesh position={[0, h - (h - seatY) * 0.3, -d / 2 + 0.04]} castShadow>
            <boxGeometry args={[w, (h - seatY) * 0.48, 0.034]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
        </group>
      );
    }

    // =========================================================
    // 19. BUREAU: BOOKSHELF
    // =========================================================
    case 'bookshelf': {
      const t = 0.028;
      const shelves = 5;
      const bookColors = ['#3b526b', '#b8684c', '#5e7a64', '#d4a373', '#475569'];
      return (
        <group>
          {/* Left & right side panels */}
          <mesh position={[-w / 2 + t / 2, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[t, h, d]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          <mesh position={[w / 2 - t / 2, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[t, h, d]} />
            <meshStandardMaterial color={primary} roughness={rough} />
          </mesh>
          {/* Back panel */}
          <mesh position={[0, h / 2, -d / 2 + 0.008]} receiveShadow>
            <boxGeometry args={[w - t, h - t, 0.014]} />
            <meshStandardMaterial color={secondary} roughness={0.7} />
          </mesh>
          {/* Shelves + decorative books */}
          {Array.from({ length: shelves + 1 }).map((_, i) => {
            const sy = (i / shelves) * (h - t) + t / 2;
            const shelfGap = (h - t) / shelves;
            return (
              <group key={i}>
                <mesh position={[0, sy, 0]} castShadow receiveShadow>
                  <boxGeometry args={[w - t * 2, t, d]} />
                  <meshStandardMaterial color={primary} roughness={rough} />
                </mesh>
                {/* Add clean rows of books on middle shelves */}
                {i > 0 && i < shelves && (
                  <group position={[-w * 0.25 + (i % 2) * w * 0.18, sy + t / 2, 0.01]}>
                    {[0, 1, 2, 3].map((b) => {
                      const bh = Math.min(shelfGap * 0.72, 0.2 + ((b + i) % 3) * 0.035);
                      return (
                        <mesh
                          key={b}
                          position={[b * 0.048, bh / 2, 0]}
                          castShadow
                        >
                          <boxGeometry args={[0.036, bh, d * 0.65]} />
                          <meshStandardMaterial
                            color={bookColors[(b + i) % bookColors.length]}
                            roughness={0.75}
                          />
                        </mesh>
                      );
                    })}
                  </group>
                )}
              </group>
            );
          })}
        </group>
      );
    }
  }
};
