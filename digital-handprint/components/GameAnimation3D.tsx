"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// --- KOMPONEN UTILITAS ---
function PopUp3D({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (groupRef.current) {
      const smoothScale = THREE.MathUtils.damp(groupRef.current.scale.x, 1, 12, delta);
      groupRef.current.scale.set(smoothScale, smoothScale, smoothScale);
    }
  });
  return <group ref={groupRef} scale={[0, 0, 0]}>{children}</group>;
}

// --- MODEL BANGUNAN (Y-Fixed & Level Transformation) ---
function SolarPanel3D({ position, level }: { position: [number, number, number], level: number }) {
  const isAdvanced = level >= 3;
  const panelColor = isAdvanced ? "#fbbf24" : "#0284c7"; // Berubah emas di lv 3

  return (
    <group position={position} scale={[0.8, 0.8, 0.8]}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.05, 0.3]} />
        <meshStandardMaterial color="#94a3b8" />
      </mesh>
      <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 4, 0, 0]} castShadow>
        <boxGeometry args={[0.4, 0.02, 0.3]} />
        <meshStandardMaterial color={panelColor} metalness={isAdvanced ? 1 : 0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function WindTurbine3D({ position, level }: { position: [number, number, number], level: number }) {
  const bladeRef = useRef<THREE.Group>(null);
  const isAdvanced = level >= 3;
  const speedMultiplier = isAdvanced ? 2 : 1;

  useFrame(() => {
    if (bladeRef.current) bladeRef.current.rotation.z -= 0.05 * speedMultiplier;
  });

  return (
    <group position={position} scale={[1, 1, 1]}>
      {/* Tiang Y-fixed: tinggi 1, titik tengah di 0.5 */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.08, 1]} />
        <meshStandardMaterial color={isAdvanced ? "#cbd5e1" : "#f8fafc"} metalness={isAdvanced ? 0.5 : 0} />
      </mesh>
      <mesh position={[0, 1, 0]} castShadow>
        <boxGeometry args={[0.15, 0.15, 0.2]} />
        <meshStandardMaterial color={isAdvanced ? "#3b82f6" : "#e2e8f0"} />
      </mesh>
      <group ref={bladeRef} position={[0, 1, 0.12]}>
        {[0, Math.PI/2, Math.PI, (3*Math.PI)/2].map((rot, i) => (
          <mesh key={i} position={[Math.sin(rot)*0.3, Math.cos(rot)*0.3, 0]} rotation={[0, 0, -rot]} castShadow>
            <boxGeometry args={[0.04, 0.6, 0.02]} />
            <meshStandardMaterial color={isAdvanced ? "#60a5fa" : "#f1f5f9"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Factory3D({ position, color, level }: { position: [number, number, number], color: string, level: number }) {
  const isAdvanced = level >= 3;
  const buildingColor = isAdvanced ? "#ffffff" : color;

  return (
    <group position={position}>
      {/* Kotak Y-fixed: tinggi 0.3, titik tengah di 0.15 */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.3, 0.3, 0.3]} />
        <meshStandardMaterial color={buildingColor} roughness={isAdvanced ? 0.2 : 0.8} />
      </mesh>
      {/* Cerobong Y-fixed: tinggi 0.2, diletakkan di atas kotak (0.3 + 0.1) */}
      <mesh position={[0.1, 0.4, 0.1]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 0.2]} />
        <meshStandardMaterial color={isAdvanced ? "#3b82f6" : "#334155"} emissive={isAdvanced ? "#3b82f6" : "#000"} emissiveIntensity={isAdvanced ? 0.5 : 0} />
      </mesh>
    </group>
  );
}

// --- FUNGSI DISTRIBUSI POSISI DINAMIS ---
function getPositions(count: number, startRadius: number, angleOffset: number = 0) {
  return Array.from({ length: count }).map((_, i) => {
    const radius = startRadius + Math.floor(i / 8) * 0.4;
    const angle = (i % 8) * (Math.PI / 4) + angleOffset;
    return [Math.cos(angle) * radius, 0.4, Math.sin(angle) * radius] as [number, number, number];
  });
}

// --- KESELURUHAN PULAU 3D ---
export default function FloatingIsland3D({ gameState, envState }: { gameState: any, envState: string }) {
  const islandRef = useRef<THREE.Group>(null);
  useFrame(() => {
    if (islandRef.current) islandRef.current.rotation.y += 0.0005;
  });

  const groundColor = envState === "lush" ? "#10b981" : envState === "struggling" ? "#d97706" : "#475569";

  const serverPositions = getPositions(gameState.servers, 0.5, 0);
  const dataCenterPositions = getPositions(gameState.data_centers, 1.2, Math.PI / 4);
  const solarPositions = getPositions(gameState.solar_panels, 0.8, Math.PI);
  const windPositions = getPositions(gameState.wind_turbines, 1.6, Math.PI / 2);

  return (
    <group ref={islandRef} position={[0, -0.5, 0]}>
      {/* Tanah Dasar */}
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[2.4, 2.8, 0.8, 16]} />
        <meshStandardMaterial color={groundColor} roughness={1} flatShading />
      </mesh>

      {/* RENDER BANGUNAN */}
      {serverPositions.map((pos, i) => (
        <PopUp3D key={`server-${i}`}><Factory3D position={pos} color="#64748b" level={gameState.server_level} /></PopUp3D>
      ))}
      {dataCenterPositions.map((pos, i) => (
        <PopUp3D key={`dc-${i}`}><Factory3D position={pos} color="#1e293b" level={gameState.dc_level} /></PopUp3D>
      ))}
      {solarPositions.map((pos, i) => (
        <PopUp3D key={`solar-${i}`}><SolarPanel3D position={pos} level={gameState.solar_level} /></PopUp3D>
      ))}
      {windPositions.map((pos, i) => (
        <PopUp3D key={`wind-${i}`}><WindTurbine3D position={pos} level={gameState.wind_level} /></PopUp3D>
      ))}
    </group>
  );
}