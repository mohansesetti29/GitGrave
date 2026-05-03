'use client';

import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import { DeadRepo } from '@/types';
import { useGraveyardStore } from '@/store/graveyard';

interface TombstoneProps {
  repo: DeadRepo;
  position: [number, number, number];
  rotationY: number;
  rotationZ: number;
  scale: number;
}

function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export default function Tombstone({ repo, position, rotationY, rotationZ, scale }: TombstoneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const stoneRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.PointLight>(null);
  const [hovered, setHovered] = useState(false);
  const { setSelectedRepo, triggerGlitch } = useGraveyardStore();

  const shortName = repo.name.length > 10 ? repo.name.slice(0, 9) + '…' : repo.name;
  const dob = formatDateShort(repo.createdAt);
  const dod = formatDateShort(repo.pushedAt);

  const stoneWidth  = 1.2 * scale;
  const stoneHeight = 1.8 * scale;
  const stoneDepth  = 0.25 * scale;
  const baseHeight  = 0.25 * scale;

  const stoneMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#1e2e1e',
    roughness: 0.92,
    metalness: 0.05,
    emissive: new THREE.Color('#001100'),
    emissiveIntensity: 0.15,
  }), []);

  const hoverMat = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#1a3a1a',
    roughness: 0.7,
    metalness: 0.1,
    emissive: new THREE.Color('#003300'),
    emissiveIntensity: 0.6,
  }), []);

  useFrame((state) => {
    if (!groupRef.current) return;

    // Hover float
    const targetY = hovered ? 0.25 : 0;
    groupRef.current.position.y += (targetY - groupRef.current.position.y) * 0.1;

    // Idle sway
    const sway = Math.sin(state.clock.elapsedTime * 0.25 + position[0]) * 0.003;
    groupRef.current.rotation.z = rotationZ + sway;

    // Material swap + glow pulse
    if (stoneRef.current) {
      (stoneRef.current as THREE.Mesh).material = hovered ? hoverMat : stoneMat;
      if (hovered) {
        const pulse = (Math.sin(state.clock.elapsedTime * 3) + 1) * 0.2 + 0.4;
        (hoverMat as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
      }
    }
    if (glowRef.current) {
      glowRef.current.intensity = hovered
        ? (Math.sin(state.clock.elapsedTime * 4) + 1) * 0.4 + 0.3
        : 0;
    }
  });

  const handleClick = () => {
    triggerGlitch();
    setSelectedRepo(repo);
  };

  const textColor = hovered ? '#00ff41' : '#88bb88';
  const dimColor  = hovered ? '#44aa44' : '#446644';

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, rotationZ]}
      onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'crosshair'; }}
      onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
      onClick={(e) => { e.stopPropagation(); handleClick(); }}
    >
      {/* Base slab */}
      <mesh position={[0, baseHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[stoneWidth * 1.15, baseHeight, stoneDepth * 1.3]} />
        <primitive object={stoneMat} />
      </mesh>

      {/* Main body */}
      <mesh ref={stoneRef} position={[0, baseHeight + stoneHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[stoneWidth, stoneHeight, stoneDepth]} />
        <primitive object={stoneMat} />
      </mesh>

      {/* Arch top — half cylinder */}
      <mesh position={[0, baseHeight + stoneHeight, 0]} rotation={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[stoneWidth / 2, stoneWidth / 2, stoneDepth, 12, 1, false, 0, Math.PI]} />
        <primitive object={stoneMat} />
      </mesh>

      {/* Cross vertical */}
      <mesh position={[0, baseHeight + stoneHeight + stoneWidth * 0.55 + 0.12 * scale, 0]} castShadow>
        <boxGeometry args={[0.06 * scale, 0.38 * scale, 0.07 * scale]} />
        <meshStandardMaterial color="#1e3a1e" emissive="#003300" emissiveIntensity={hovered ? 0.8 : 0.15} />
      </mesh>

      {/* Cross horizontal */}
      <mesh position={[0, baseHeight + stoneHeight + stoneWidth * 0.55 + 0.2 * scale, 0]} castShadow>
        <boxGeometry args={[0.24 * scale, 0.06 * scale, 0.07 * scale]} />
        <meshStandardMaterial color="#1e3a1e" emissive="#003300" emissiveIntensity={hovered ? 0.8 : 0.15} />
      </mesh>

      {/* Repo name */}
      <Text
        position={[0, baseHeight + stoneHeight * 0.72, stoneDepth / 2 + 0.02]}
        fontSize={0.12 * scale}
        color={textColor}
        maxWidth={stoneWidth * 0.85}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.002}
        outlineColor="#000"
      >
        {shortName}
      </Text>

      {/* R.I.P. */}
      <Text
        position={[0, baseHeight + stoneHeight * 0.54, stoneDepth / 2 + 0.02]}
        fontSize={0.095 * scale}
        color={dimColor}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
      >
        {'R.I.P.'}
      </Text>

      {/* Dates */}
      <Text
        position={[0, baseHeight + stoneHeight * 0.36, stoneDepth / 2 + 0.02]}
        fontSize={0.072 * scale}
        color="#335533"
        maxWidth={stoneWidth * 0.9}
        textAlign="center"
        anchorX="center"
        anchorY="middle"
        lineHeight={1.3}
      >
        {`${dob}\n${dod}`}
      </Text>

      {/* Green ground glow */}
      <pointLight
        ref={glowRef}
        position={[0, 0.3, 0.4]}
        color="#00ff41"
        distance={3}
        intensity={0}
      />
    </group>
  );
}
