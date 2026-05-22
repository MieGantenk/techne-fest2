"use client";

import { useState, useEffect } from "react";
import { Server, Sun, RefreshCw, Coins, Factory, Wind, Cpu, ArrowUpCircle } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Float, Sky } from "@react-three/drei";
import FloatingIsland3D from "../../../components/GameAnimation3D"; 

const API_URL = "http://localhost:8000/api";

export default function DigitalTycoonGame() {
  const [gameState, setGameState] = useState({
    coins: 0, co2: 0, 
    servers: 0, data_centers: 0, solar_panels: 0, wind_turbines: 0,
    server_cost: 0, data_center_cost: 0, solar_cost: 0, wind_cost: 0,
    server_level: 1, dc_level: 1, solar_level: 1, wind_level: 1, 
    server_up_cost: 0, dc_up_cost: 0, solar_up_cost: 0, wind_up_cost: 0,
    co2_gen_rate: 0, co2_red_rate: 0
  });

  useEffect(() => {
    const tickInterval = setInterval(async () => {
      try {
        const res = await fetch(`${API_URL}/tick`, { method: "POST" });
        setGameState(await res.json());
      } catch (error) {
        console.error("Gagal terhubung ke server", error);
      }
    }, 1000);
    return () => clearInterval(tickInterval);
  }, []);

  const buyItem = async (itemType: string) => {
    const res = await fetch(`${API_URL}/buy/${itemType}`, { method: "POST" });
    setGameState(await res.json());
  };

  const upgradeItem = async (upgradeType: string) => {
    const res = await fetch(`${API_URL}/upgrade/${upgradeType}`, { method: "POST" });
    setGameState(await res.json());
  };

  const getEnvState = () => {
    if (gameState.co2 < 300) return "lush";
    if (gameState.co2 < 1000) return "struggling";
    return "damaged";
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* PANEL KIRI: UI GAME & STATISTIK */}
        <div className="lg:col-span-5 flex flex-col gap-6 max-h-screen overflow-y-auto pr-4">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <h1 className="text-3xl font-black mb-2">Digital Tycoon</h1>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex flex-col items-center justify-center">
                <Coins size={24} className="text-amber-500 mb-1"/>
                <span className="text-3xl font-bold text-amber-600">{gameState.coins}</span>
              </div>
              <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center
                ${gameState.co2 > 1000 ? "bg-rose-50 border-rose-100 text-rose-600" : "bg-slate-50 border-slate-200"}`}>
                <Factory size={24} className="mb-1"/>
                <span className="text-3xl font-bold">{gameState.co2}</span>
                <div className="flex gap-2 text-[10px] font-bold mt-1">
                  <span className="text-rose-500 bg-rose-100 px-2 py-0.5 rounded-full">+{gameState.co2_gen_rate}/s</span>
                  <span className="text-emerald-500 bg-emerald-100 px-2 py-0.5 rounded-full">-{gameState.co2_red_rate}/s</span>
                </div>
              </div>
            </div>

            {/* UPGRADE SYSTEM LENGKAP */}
            <h2 className="font-bold mb-3 text-slate-700 bg-slate-100 py-1 px-3 rounded-md inline-block">Upgrade Gedung (Lv. 3 Visual Berubah)</h2>
            <div className="grid grid-cols-2 gap-3 mb-6">
              <UpgradeBtn title="Server" level={gameState.server_level} cost={gameState.server_up_cost} coins={gameState.coins} color="blue" onClick={() => upgradeItem("server")} />
              <UpgradeBtn title="Data Ctr" level={gameState.dc_level} cost={gameState.dc_up_cost} coins={gameState.coins} color="indigo" onClick={() => upgradeItem("data_center")} />
              <UpgradeBtn title="Solar" level={gameState.solar_level} cost={gameState.solar_up_cost} coins={gameState.coins} color="emerald" onClick={() => upgradeItem("solar")} />
              <UpgradeBtn title="Wind" level={gameState.wind_level} cost={gameState.wind_up_cost} coins={gameState.coins} color="teal" onClick={() => upgradeItem("wind")} />
            </div>

            {/* SHOP SYSTEM */}
            <h2 className="font-bold mb-3 text-slate-700 bg-slate-100 py-1 px-3 rounded-md inline-block">Toko Infrastruktur</h2>
            <ShopBtn icon={<Server/>} title="Server Biasa" count={gameState.servers} cost={gameState.server_cost} desc={`+${5 * gameState.server_level} Koin/s | +10 CO2/s`} coins={gameState.coins} onClick={() => buyItem("server")} color="blue" />
            <ShopBtn icon={<Cpu/>} title="Data Center" count={gameState.data_centers} cost={gameState.data_center_cost} desc={`+${60 * gameState.dc_level} Koin/s | +80 CO2/s`} coins={gameState.coins} onClick={() => buyItem("data_center")} color="indigo" />
            <ShopBtn icon={<Sun/>} title="Panel Surya" count={gameState.solar_panels} cost={gameState.solar_cost} desc={`-${15 * gameState.solar_level} CO2/s`} coins={gameState.coins} onClick={() => buyItem("solar")} color="emerald" />
            <ShopBtn icon={<Wind/>} title="Kincir Angin" count={gameState.wind_turbines} cost={gameState.wind_cost} desc={`-${100 * gameState.wind_level} CO2/s`} coins={gameState.coins} onClick={() => buyItem("wind")} color="teal" />

          </div>
        </div>

        {/* PANEL KANAN: 3D VISUALIZATION + SKY */}
        <div className="lg:col-span-7 bg-sky-100 rounded-3xl overflow-hidden relative min-h-[600px] border-4 border-slate-200">
          <Canvas camera={{ position: [0, 4, 7], fov: 45 }} shadows>
            {/* Langit interaktif bawaan Drei */}
            <Sky distance={450000} sunPosition={[5, 10, 5]} inclination={0} azimuth={0.25} />
            <ambientLight intensity={0.6} />
            <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
            <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.1}>
              <FloatingIsland3D gameState={gameState} envState={getEnvState()} />
            </Float>
            <OrbitControls enableZoom={true} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2.2} />
          </Canvas>
        </div>

      </div>
    </div>
  );
}

// Komponen Tombol Reusable
function ShopBtn({ icon, title, count, cost, desc, coins, onClick, color }: any) {
  return (
    <button onClick={onClick} disabled={coins < cost}
      className={`w-full flex items-center justify-between p-3 mb-3 bg-white border-2 border-slate-100 rounded-xl hover:border-${color}-400 disabled:opacity-50 disabled:cursor-not-allowed text-left transition-all`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 bg-${color}-50 text-${color}-500 rounded-lg`}>{icon}</div>
        <div>
          <div className="font-bold text-slate-700 text-sm">{title} <span className="text-slate-400 font-normal">({count})</span></div>
          <div className="text-[10px] text-slate-500">{desc}</div>
        </div>
      </div>
      <div className="font-bold text-amber-500 text-sm">{cost} <Coins size={12} className="inline"/></div>
    </button>
  )
}

function UpgradeBtn({ title, level, cost, coins, color, onClick }: any) {
  return (
    <button onClick={onClick} disabled={coins < cost}
      className={`p-3 bg-${color}-50 border border-${color}-100 hover:border-${color}-300 rounded-xl text-left disabled:opacity-50 transition-all`}>
      <div className={`text-xs font-bold text-${color}-700 flex items-center gap-1`}>
        <ArrowUpCircle size={14}/> {title} Lvl {level}
      </div>
      <div className="text-xs font-bold text-amber-500 mt-2">{cost} Koin</div>
    </button>
  )
}