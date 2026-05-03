'use client';

import { Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { EffectComposer, Bloom, DepthOfField, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { useGraveyardStore } from '@/store/graveyard';
import Tombstone from './Tombstone';
import GraveyardHUD from './GraveyardHUD';

function Ground() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#0a1a08';
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 8000; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      const b = Math.random() * 18 + 4;
      ctx.fillStyle = `rgb(${b},${b + 8},${b})`;
      ctx.fillRect(x, y, Math.random() * 2 + 0.5, Math.random() * 2 + 0.5);
    }
    for (let i = 0; i < 25; i++) {
      const x = Math.random() * 512, y = Math.random() * 512;
      ctx.fillStyle = `rgba(15,50,10,${Math.random() * 0.35 + 0.1})`;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.random() * 28 + 8, Math.random() * 18 + 5, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    return tex;
  }, []);

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[120, 120, 32, 32]} />
      <meshStandardMaterial map={texture} roughness={0.95} metalness={0} color="#0d1f0b" />
    </mesh>
  );
}

function FogPlanes() {
  const data = useMemo(() =>
    Array.from({ length: 10 }, (_, i) => ({
      pos: [(Math.random() - 0.5) * 40, 0.3 + Math.random() * 0.6, (Math.random() - 0.5) * 40] as [number, number, number],
      rot: Math.random() * Math.PI,
      sx: 9 + Math.random() * 11, sz: 5 + Math.random() * 8,
      speed: 0.002 + Math.random() * 0.003,
      opacity: 0.04 + Math.random() * 0.05,
    })), []);

  const refs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    data.forEach((m, i) => {
      const mesh = refs.current[i];
      if (!mesh) return;
      mesh.position.x += Math.sin(state.clock.elapsedTime * m.speed + i) * 0.002;
      mesh.position.z += Math.cos(state.clock.elapsedTime * m.speed + i) * 0.002;
      mesh.rotation.y += m.speed * 0.08;
    });
  });

  return (
    <>
      {data.map((m, i) => (
        <mesh key={i} ref={(el) => { refs.current[i] = el; }}
          position={m.pos} rotation={[0, m.rot, 0]} scale={[m.sx, 1, m.sz]}>
          <planeGeometry />
          <meshBasicMaterial color="#b0d4b0" transparent opacity={m.opacity}
            side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

function DustParticles() {
  const count = 250;
  const ref = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sp  = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i*3]   = (Math.random() - 0.5) * 55;
      pos[i*3+1] = Math.random() * 4;
      pos[i*3+2] = (Math.random() - 0.5) * 55;
      sp[i] = Math.random() * 0.008 + 0.002;
    }
    return { positions: pos, speeds: sp };
  }, []);

  useFrame((state) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i*3]   += Math.sin(state.clock.elapsedTime * speeds[i] + i) * 0.004;
      pos[i*3+1] += speeds[i] * 0.25;
      pos[i*3+2] += Math.cos(state.clock.elapsedTime * speeds[i] + i) * 0.003;
      if (pos[i*3+1] > 4.5) pos[i*3+1] = 0;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#88cc88" transparent opacity={0.35} depthWrite={false} sizeAttenuation />
    </points>
  );
}

function CameraRig() {
  const { camera, mouse } = useThree();
  const base = useMemo(() => new THREE.Vector3(0, 4.5, 15), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    camera.position.lerp(
      new THREE.Vector3(
        base.x + mouse.x * 2 + Math.cos(t * 0.2) * 0.1,
        base.y + Math.sin(t * 0.3) * 0.18 + mouse.y * 0.4,
        base.z,
      ), 0.03,
    );
    camera.lookAt(0, 0.5, -2);
  });
  return null;
}

function Moon() {
  return (
    <group position={[14, 18, -28]}>
      <mesh>
        <sphereGeometry args={[2.8, 16, 16]} />
        <meshBasicMaterial color="#e8e8c0" />
      </mesh>
      <pointLight color="#e8e8c0" intensity={1.2} distance={120} />
    </group>
  );
}

export default function GraveyardScene() {
  const repos = useGraveyardStore((s) => s.repos);

  const tombData = useMemo(() =>
    repos.map((repo, i) => {
      const angle  = (i / repos.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.8;
      const radius = 4 + (i % 5) * 2.2 + Math.random() * 3;
      return {
        x: Math.cos(angle) * radius + (Math.random() - 0.5) * 2.5,
        z: Math.sin(angle) * radius + (Math.random() - 0.5) * 2.5 - 2,
        rotY: (Math.random() - 0.5) * 0.5,
        rotZ: (Math.random() - 0.5) * 0.07,
        scale: 0.75 + Math.min((repo.stars || 0) / 25, 1) * 0.5,
      };
    }), [repos]);

  return (
    <div className="w-full h-screen">
      <Canvas
        shadows
        camera={{ position: [0, 4.5, 15], fov: 58, near: 0.1, far: 200 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        style={{ background: '#000408' }}
      >
        <color attach="background" args={['#000408']} />
        <fogExp2 attach="fog" args={['#060e06', 0.032]} />

        <ambientLight intensity={0.1} color="#112211" />
        <directionalLight position={[14, 18, -28]} intensity={0.7} color="#e0e0c0"
          castShadow shadow-mapSize={[1024, 1024]}
          shadow-camera-far={80} shadow-camera-left={-30} shadow-camera-right={30}
          shadow-camera-top={30} shadow-camera-bottom={-30} />
        <pointLight position={[0, 3, 0]} intensity={0.12} color="#00ff41" distance={18} />

        <CameraRig />
        <Stars radius={80} depth={50} count={2500} factor={3} fade speed={0.4} />
        <Moon />

        <Suspense fallback={null}>
          <Ground />
          <FogPlanes />
          <DustParticles />

          {repos.map((repo, i) => (
            <Tombstone
              key={repo.id}
              repo={repo}
              position={[tombData[i].x, 0, tombData[i].z]}
              rotationY={tombData[i].rotY}
              rotationZ={tombData[i].rotZ}
              scale={tombData[i].scale}
            />
          ))}

          <EffectComposer>
            <DepthOfField focusDistance={0.008} focalLength={0.05} bokehScale={2.5} height={480} />
            <Bloom intensity={0.5} luminanceThreshold={0.25} luminanceSmoothing={0.9}
              blendFunction={BlendFunction.ADD} />
            <ChromaticAberration offset={[0.0004, 0.0004]}
              blendFunction={BlendFunction.NORMAL} radialModulation={false} modulationOffset={0} />
            <Vignette eskil={false} offset={0.3} darkness={0.95} />
          </EffectComposer>
        </Suspense>
      </Canvas>

      <GraveyardHUD />
    </div>
  );
}
