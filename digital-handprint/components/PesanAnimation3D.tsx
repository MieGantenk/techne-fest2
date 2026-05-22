"use client";

import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

function FloatingParticles({ count = 20 }) {
  const points = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 4;
      p[i * 3 + 1] = Math.random() * 2;
      p[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    return p;
  }, [count]);
  
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={points} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#2dd4bf" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

export default function VibrantIsland() {
  const groupRef = useRef<THREE.Group>(null);
  const flagRef = useRef<THREE.Mesh>(null);
  
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) groupRef.current.rotation.y = t * 0.1;
    if (flagRef.current) flagRef.current.rotation.x = Math.sin(t * 3) * 0.2;
  });
  
  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[2.2, 2.4, 0.5, 6]} />
        <meshStandardMaterial color="#cbd5e1" flatShading />
      </mesh>
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.1, 0.2, 6]} />
        <meshStandardMaterial color="#059669" roughness={0.8} />
      </mesh>
      <group position={[0, 0.3, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.12, 0.8, 0.12]} />
          <meshStandardMaterial color="#451a03" />
        </mesh>
        <mesh position={[0, 0.8, 0]} castShadow>
          <boxGeometry args={[0.5, 0.45, 0.7]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh ref={flagRef} position={[0.26, 0.9, 0]} castShadow>
          <boxGeometry args={[0.02, 0.35, 0.12]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={0.2} />
        </mesh>
      </group>
      {[...Array(5)].map((_, i) => (
        <group key={i} position={[Math.cos(i * 1.2) * 1.4, 0.3, Math.sin(i * 1.2) * 1.4]}>
          <mesh castShadow>
            <sphereGeometry args={[0.1, 4, 4]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#fde047" : "#fb7185"} />
          </mesh>
        </group>
      ))}
      <Float speed={3} rotationIntensity={0.2} floatIntensity={0.5}>
        <mesh position={[-1.2, 1.8, 0.5]}>
          <sphereGeometry args={[0.3, 7, 7]} />
          <meshStandardMaterial color="white" transparent opacity={0.9} flatShading />
        </mesh>
        <mesh position={[-1.5, 1.7, 0.5]}>
          <sphereGeometry args={[0.2, 7, 7]} />
          <meshStandardMaterial color="white" transparent opacity={0.9} flatShading />
        </mesh>
      </Float>
      <FloatingParticles count={30} />
    </group>
  );
}