"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Sparkles as DreiSparkles } from "@react-three/drei";
import * as THREE from "three";

interface InteractiveEarth3DProps {
  healthRatio: number;
}

export default function InteractiveEarth3D({ healthRatio }: InteractiveEarth3DProps) {
  const earthGroupRef = useRef<THREE.Group>(null);
  const cloudsGroupRef = useRef<THREE.Group>(null);
  const waterMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const landMatRefs = useRef<THREE.MeshStandardMaterial[]>([]);
  const cloudMatRefs = useRef<THREE.MeshStandardMaterial[]>([]);
  const treesGroupRef = useRef<THREE.Group>(null);

  // Nilai kesehatan bumi saat ini untuk animasi (damped)
  const currentHealth = useRef(0);

  // Warna transisi (Buruk/Gersang -> Baik/Asri)
  const colors = useMemo(() => ({
    waterBad: new THREE.Color("#4a4f44"), // Air keruh/tercemar
    waterGood: new THREE.Color("#0ea5e9"), // Biru samudra
    landBad: new THREE.Color("#78716c"), // Tanah gersang berbatu
    landGood: new THREE.Color("#22c55e"), // Hijau subur
    cloudBad: new THREE.Color("#52525b"), // Polusi / Smog
    cloudGood: new THREE.Color("#ffffff"), // Awan putih bersih
  }), []);

  // Data koordinat pulau dan pohon (Distribusi bola pseudo-acak)
  const landmasses = useMemo(() => [
    { pos: [1.2, 0.8, 1.2], size: 1.1 },
    { pos: [-1.2, 0.5, 1.4], size: 0.9 },
    { pos: [0.5, -1.3, 1.2], size: 1.3 },
    { pos: [-1.4, -0.8, -1], size: 1.0 },
    { pos: [1.3, -0.5, -1.2], size: 1.2 },
    { pos: [0, 1.6, -0.8], size: 0.8 },
  ], []);

  const trees = useMemo(() => {
    const treeData = [];
    for (let i = 0; i < 20; i++) {
      const phi = Math.acos(-1 + (2 * i) / 20);
      const theta = Math.sqrt(20 * Math.PI) * phi;
      const r = 1.95; 
      const x = r * Math.cos(theta) * Math.sin(phi);
      const y = r * Math.sin(theta) * Math.sin(phi);
      const z = r * Math.cos(phi);
      treeData.push({ pos: [x, y, z], threshold: Math.random() * 0.8 });
    }
    return treeData;
  }, []);

  const clouds = useMemo(() => {
    return Array.from({ length: 8 }).map(() => {
      const phi = Math.random() * Math.PI;
      const theta = Math.random() * Math.PI * 2;
      const r = 2.6;
      return {
        pos: [r * Math.cos(theta) * Math.sin(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(phi)],
        size: 0.3 + Math.random() * 0.3
      };
    });
  }, []);

  useFrame((_, delta) => {
    // 1. Smooth interpolation untuk Health Ratio
    currentHealth.current = THREE.MathUtils.damp(currentHealth.current, healthRatio, 4, delta);
    const h = currentHealth.current;

    // 2. Rotasi Otomatis Bumi & Awan
    if (earthGroupRef.current) earthGroupRef.current.rotation.y += delta * 0.1;
    if (cloudsGroupRef.current) {
      cloudsGroupRef.current.rotation.y += delta * 0.15;
      cloudsGroupRef.current.rotation.z += delta * 0.05;
    }

    // 3. Transisi Warna Material
    if (waterMatRef.current) {
      waterMatRef.current.color.lerpColors(colors.waterBad, colors.waterGood, h);
    }
    landMatRefs.current.forEach(mat => {
      if (mat) mat.color.lerpColors(colors.landBad, colors.landGood, h);
    });
    cloudMatRefs.current.forEach(mat => {
      if (mat) mat.color.lerpColors(colors.cloudBad, colors.cloudGood, h);
    });

    // 4. Skala Pohon (Tumbuh seiring naiknya health)
    if (treesGroupRef.current) {
      treesGroupRef.current.children.forEach((treeMesh, index) => {
        const threshold = trees[index].threshold;
        let targetScale = 0;
        if (h > threshold) {
          targetScale = THREE.MathUtils.clamp((h - threshold) * 3, 0, 1);
        }
        const currentScale = treeMesh.scale.x;
        const smoothScale = THREE.MathUtils.damp(currentScale, targetScale, 6, delta);
        treeMesh.scale.set(smoothScale, smoothScale, smoothScale);
      });
    }
  });

  return (
    <group position={[0, -0.5, 0]}>
      {/* KELOMPOK BUMI */}
      <group ref={earthGroupRef}>
        {/* Lautan (Base Sphere) */}
        <mesh castShadow receiveShadow>
          <icosahedronGeometry args={[1.8, 3]} />
          <meshStandardMaterial ref={waterMatRef} roughness={0.2} metalness={0.1} flatShading />
        </mesh>

        {/* Daratan (Pulau / Benua) */}
        {landmasses.map((land, i) => (
          <mesh key={`land-${i}`} position={land.pos as [number, number, number]} castShadow receiveShadow>
            <icosahedronGeometry args={[land.size, 1]} />
            <meshStandardMaterial 
              ref={(el) => { if(el) landMatRefs.current[i] = el; }} 
              roughness={0.9} 
              flatShading 
            />
          </mesh>
        ))}

        {/* Pohon & Pegunungan */}
        <group ref={treesGroupRef}>
          {trees.map((tree, i) => {
            const vec = new THREE.Vector3(...tree.pos).normalize();
            const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vec);
            const euler = new THREE.Euler().setFromQuaternion(quaternion);

            return (
              <group key={`tree-${i}`} position={tree.pos as [number, number, number]} rotation={euler} scale={[0, 0, 0]}>
                {/* Batang */}
                <mesh castShadow position={[0, 0.1, 0]}>
                  <cylinderGeometry args={[0.04, 0.06, 0.2, 5]} />
                  <meshStandardMaterial color="#713f12" roughness={1} />
                </mesh>
                {/* Daun */}
                <mesh castShadow position={[0, 0.3, 0]}>
                  <coneGeometry args={[0.15, 0.4, 5]} />
                  <meshStandardMaterial color="#16a34a" roughness={0.8} flatShading />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* KELOMPOK AWAN & ATMOSFER */}
      <group ref={cloudsGroupRef}>
        {clouds.map((cloud, i) => (
          <mesh key={`cloud-${i}`} position={cloud.pos as [number, number, number]} castShadow>
            <dodecahedronGeometry args={[cloud.size, 0]} />
            <meshStandardMaterial 
              ref={(el) => { if(el) cloudMatRefs.current[i] = el; }} 
              transparent 
              opacity={0.8} 
              flatShading 
            />
          </mesh>
        ))}
      </group>

      {/* PARTIKEL */}
      {healthRatio > 0.2 && (
        <DreiSparkles 
          count={Math.floor(healthRatio * 150)} 
          scale={3} 
          size={4} 
          speed={0.4} 
          color="#a7f3d0" 
        />
      )}

      {/* Bayangan Dasar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
        <planeGeometry args={[15, 15]} />
        <shadowMaterial opacity={0.2} />
      </mesh>
    </group>
  );
}