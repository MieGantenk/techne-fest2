"use client";

import React, { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import {
  RoundedBox,
  Sparkles,
  Sphere,
  MeshDistortMaterial,
  Torus
} from "@react-three/drei";
import * as THREE from "three";

// ==========================================
// KINETIC DATA STREAM PARTICLES (Vortex Mode)
// ==========================================
export function DataStreamParticles({ color, speedFactor = 1.0 }: { color: string; speedFactor?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 120;
  
  const [positions, initialAngles, radii, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const angles = new Float32Array(count);
    const rads = new Float32Array(count);
    const spds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      angles[i] = Math.random() * Math.PI * 2;
      rads[i] = 0.9 + Math.random() * 1.1;
      spds[i] = (0.5 + Math.random() * 0.8) * speedFactor;

      pos[i * 3] = Math.cos(angles[i]) * rads[i];
      pos[i * 3 + 1] = (Math.random() - 0.5) * 2.4;
      pos[i * 3 + 2] = Math.sin(angles[i]) * rads[i];
    }
    return [pos, angles, rads, spds];
  }, [count, speedFactor]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    const posAttr = pointsRef.current.geometry.attributes.position;
    
    for (let i = 0; i < count; i++) {
      initialAngles[i] += speeds[i] * 0.015;
      const yWave = Math.sin(t * speeds[i] + initialAngles[i]) * 0.1;
      
      posAttr.setX(i, Math.cos(initialAngles[i]) * radii[i]);
      posAttr.setY(i, posAttr.getY(i) + yWave * 0.05); 
      posAttr.setZ(i, Math.sin(initialAngles[i]) * radii[i]);
    }
    posAttr.needsUpdate = true;
    pointsRef.current.rotation.y = t * 0.05;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.055}
        transparent
        opacity={0.8}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// ==========================================
// BACKGROUND CYBER FLOOR
// ==========================================
export function AmbientEnvironment() {
  const gridRef = useRef<THREE.GridHelper>(null);
  
  useFrame(({ clock }) => {
    if (gridRef.current) {
      gridRef.current.position.z = (clock.getElapsedTime() * 0.18) % 1;
    }
  });

  return (
    <group position={[0, -1.8, 0]}>
      <gridHelper ref={gridRef} args={[28, 28, "#14b8a6", "#f1f5f9"]} />
      <Sparkles count={70} scale={[8, 4, 8]} size={2.2} speed={0.5} color="#14b8a6" opacity={0.3} />
    </group>
  );
}

// ==========================================
// HIGH-FIDELITY DYNAMIC CANVAS TEXTURE ENGINE
// ==========================================
export function useCageurTexture() {
  return useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.Texture();

    // 1. Background Gradient Base
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, "#090f1e");
    gradient.addColorStop(0.5, "#050914");
    gradient.addColorStop(1, "#02040a");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Top Status Bar Operasi Siber
    ctx.fillStyle = "rgba(6, 182, 212, 0.4)";
    ctx.font = "bold 18px monospace";
    ctx.fillText("SYS.OP // v2.0", 40, 75);
    ctx.fillText("BAT // 99%", 370, 75);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, []);
}

// ==========================================
// MODEL 3D STAGE 1: PREMIUM SMARTPHONE NODE (FLAWLESS FULL DISPLAY)
// ==========================================
export function DeviceNode() {
  const groupRef = useRef<THREE.Group>(null);
  const screenTex = useCageurTexture();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 1.8) * 0.12;
      groupRef.current.rotation.y = t * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]}>
        <ringGeometry args={[1.0, 1.35, 32]} />
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>

      <RoundedBox args={[1.15, 2.15, 0.12]} radius={0.12} smoothness={8}>
        <meshPhysicalMaterial
          color="#0d1527"
          roughness={0.18}
          metalness={0.85}
          clearcoat={0.7}
          clearcoatRoughness={0.15}
        />
      </RoundedBox>

      <RoundedBox args={[1.07, 2.07, 0.124]} radius={0.09} smoothness={8} position={[0, 0, 0.001]}>
        <meshPhysicalMaterial
          map={screenTex}
          roughness={0.1}
          metalness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
        />
      </RoundedBox>

      <group position={[-0.2, 0.5, -0.065]} rotation={[0, Math.PI, 0]}>
        <RoundedBox args={[0.3, 0.3, 0.01]} radius={0.04} smoothness={4}>
          <meshStandardMaterial color="#1e293b" roughness={0.3} metalness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0.06, 0.006]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.01, 24]} />
          <meshStandardMaterial color="#020617" roughness={0.1} />
        </mesh>
      </group>

      <DataStreamParticles color="#22d3ee" speedFactor={1.1} />
    </group>
  );
}

// ==========================================
// MODEL 3D STAGE 2: QUANTUM VORTEX SERVER CORE
// ==========================================
export function ServerNode() {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.8) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x = clock.getElapsedTime() * 0.6;
      ringRef.current.rotation.y = clock.getElapsedTime() * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
        <ringGeometry args={[1.2, 1.5, 32]} />
        <meshBasicMaterial color="#2dd4bf" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>

      <Sphere args={[0.85, 64, 64]}>
        <MeshDistortMaterial
          color="#e0f2fe"
          emissive="#06b6d4"
          emissiveIntensity={1.8}
          roughness={0.05}
          distort={0.45}
          speed={3.5}
        />
      </Sphere>

      <Torus ref={ringRef} args={[1.35, 0.04, 16, 100]}>
        <meshStandardMaterial color="#2dd4bf" emissive="#2dd4bf" emissiveIntensity={1.5} />
      </Torus>

      <DataStreamParticles color="#2dd4bf" speedFactor={1.6} />
    </group>
  );
}

// ==========================================
// MODEL 3D STAGE 3: ECO GLASS METAMORPHOSIS
// ==========================================
export function CarbonNode() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.8) * 0.12;
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
        <ringGeometry args={[1.1, 1.4, 32]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0.25} side={THREE.DoubleSide} />
      </mesh>

      <group position={[0, 0, 0]}>
        <Sphere args={[0.75, 32, 32]}>
          <meshPhysicalMaterial 
            color="#f0fdf4" 
            roughness={0.1} 
            transmission={0.8} 
            thickness={1.2} 
            clearcoat={1}
          />
        </Sphere>
        <Sphere args={[0.55, 32, 32]} position={[-0.55, -0.15, 0.25]}>
          <meshPhysicalMaterial color="#ffffff" roughness={0.2} transmission={0.4} />
        </Sphere>
        <Sphere args={[0.55, 32, 32]} position={[0.55, 0.15, -0.25]}>
          <meshPhysicalMaterial color="#d1fae5" roughness={0.2} transmission={0.4} />
        </Sphere>
      </group>

      <DataStreamParticles color="#34d399" speedFactor={0.9} />
    </group>
  );
}