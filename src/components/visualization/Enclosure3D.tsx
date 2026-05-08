'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import * as THREE from 'three';
import type { EnclosureData } from '@/lib/types';

const COLOR_HEX: Record<string, string> = {
  gray: '#9ca3af',
  white: '#f3f4f6',
  black: '#374151',
  tan: '#fcd34d',
};

interface WallMeshProps {
  width: number;
  height: number;
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  opacity?: number;
}

function WallMesh({ width, height, position, rotation, color, opacity = 0.72 }: WallMeshProps) {
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        color={color}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
        roughness={0.6}
        metalness={0.1}
      />
    </mesh>
  );
}

interface Enclosure3DProps {
  enclosure: EnclosureData;
}

export default function Enclosure3D({ enclosure }: Enclosure3DProps) {
  const { height: H, sideLengths: s, sideCount, hasRoof, color } = enclosure;
  const hex = COLOR_HEX[color] ?? '#9ca3af';

  // Derive W (width/front-back dimension) and D (depth/side dimension)
  const W = s.front ?? s.back ?? 10;
  const D = s.left ?? s.right ?? 8;

  const walls: WallMeshProps[] = [];

  const hw = W / 2;
  const hd = D / 2;
  const hh = H / 2;

  if (sideCount === 1) {
    // Single front wall
    walls.push({ width: W, height: H, position: [0, hh, 0], rotation: [0, 0, 0], color: hex });
  } else if (sideCount === 2) {
    // L-shape: front + left
    walls.push({ width: W, height: H, position: [0, hh, hd], rotation: [0, 0, 0], color: hex });
    walls.push({ width: D, height: H, position: [-hw, hh, 0], rotation: [0, Math.PI / 2, 0], color: hex });
  } else if (sideCount === 3) {
    // U-shape: back + left + right (no front)
    walls.push({ width: W, height: H, position: [0, hh, -hd], rotation: [0, Math.PI, 0], color: hex });
    walls.push({ width: D, height: H, position: [-hw, hh, 0], rotation: [0, Math.PI / 2, 0], color: hex });
    walls.push({ width: D, height: H, position: [hw, hh, 0], rotation: [0, -Math.PI / 2, 0], color: hex });
  } else {
    // 4-sided: front + back + left + right
    walls.push({ width: W, height: H, position: [0, hh, hd], rotation: [0, 0, 0], color: hex });
    walls.push({ width: W, height: H, position: [0, hh, -hd], rotation: [0, Math.PI, 0], color: hex });
    walls.push({ width: D, height: H, position: [-hw, hh, 0], rotation: [0, Math.PI / 2, 0], color: hex });
    walls.push({ width: D, height: H, position: [hw, hh, 0], rotation: [0, -Math.PI / 2, 0], color: hex });
  }

  // Camera positioning
  const camDist = Math.max(W, D, H) * 1.8;
  const camPos: [number, number, number] = [camDist, camDist * 0.7, camDist];

  return (
    <div className="h-[420px] w-full rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
      <Canvas camera={{ position: camPos, fov: 45 }} shadows>
        <ambientLight intensity={0.7} />
        <directionalLight position={[10, 20, 10]} intensity={0.9} castShadow />
        <directionalLight position={[-8, 10, -5]} intensity={0.4} />

        {walls.map((props, i) => (
          <WallMesh key={i} {...props} />
        ))}

        {/* Roof */}
        {hasRoof && sideCount >= 3 && (
          <WallMesh
            width={W}
            height={D}
            position={[0, H, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            color={hex}
            opacity={0.6}
          />
        )}

        {/* Ground grid */}
        <Grid
          args={[40, 40]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#cbd5e1"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#94a3b8"
          fadeDistance={50}
          fadeStrength={1}
          followCamera={false}
          position={[0, 0, 0]}
        />

        <OrbitControls makeDefault enablePan enableZoom enableRotate />
      </Canvas>
    </div>
  );
}
