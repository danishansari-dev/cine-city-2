"use client";

import { useRef, useEffect, useState, useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stats, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import InstancedBuildings from "./InstancedBuildings";
import { DistrictZones } from "./DistrictZones";
import { BuildingLabel } from "./BuildingLabel";
import { CityAmbience } from "./CityAmbience";
import { useCityLayout } from "@/hooks/useCityLayout";
import { useCityStore } from "@/store/city.store";
import type { BuildingCoords } from "@/types/building";
import type { District } from "@/types/district";

// ─── Theme Definitions ───────────────────────────────────────

export const THEME_NAMES = [
    "Midnight",
    "Sunset",
    "Neon",
    "Emerald",
] as const;

export interface BuildingColors {
    windowLit: string[];
    windowOff: string;
    face: string;
    roof: string;
    accent: string;
}

interface CityTheme {
    sky: [number, string][];
    fogColor: string;
    fogNear: number;
    fogFar: number;
    ambientColor: string;
    ambientIntensity: number;
    sunColor: string;
    sunIntensity: number;
    sunPos: [number, number, number];
    fillColor: string;
    fillIntensity: number;
    fillPos: [number, number, number];
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    groundColor: string;
    grid1: string;
    grid2: string;
    roadMarkingColor: string;
    sidewalkColor: string;
    building: BuildingColors;
    waterColor: string;
    waterEmissive: string;
    dockColor: string;
}

const THEMES: CityTheme[] = [
    // 0 – Midnight
    {
        sky: [
            [0, "#000206"], [0.15, "#020814"], [0.30, "#061428"], [0.45, "#0c2040"],
            [0.55, "#102850"], [0.65, "#0c2040"], [0.80, "#061020"], [1, "#020608"],
        ],
        fogColor: "#0a1428", fogNear: 400, fogFar: 3500,
        ambientColor: "#4060b0", ambientIntensity: 0.55,
        sunColor: "#7090d0", sunIntensity: 0.75, sunPos: [300, 120, -200],
        fillColor: "#304080", fillIntensity: 0.3, fillPos: [-200, 60, 200],
        hemiSky: "#5080a0", hemiGround: "#202830", hemiIntensity: 0.5,
        groundColor: "#242c38", grid1: "#344050", grid2: "#2c3848",
        roadMarkingColor: "#8090a0",
        sidewalkColor: "#484c58",
        building: {
            windowLit: ["#a0c0f0", "#80a0e0", "#6080c8", "#c0d8f8", "#e0e8ff"],
            windowOff: "#0c0e18", face: "#101828", roof: "#2a3858",
            accent: "#6090e0",
        },
        waterColor: "#0a1830", waterEmissive: "#0a2050", dockColor: "#3a2818",
    },
    // 1 – Sunset
    {
        sky: [
            [0, "#0c0614"], [0.15, "#1c0e30"], [0.28, "#3a1850"], [0.38, "#6a3060"],
            [0.46, "#a05068"], [0.52, "#d07060"], [0.57, "#e89060"], [0.62, "#f0b070"],
            [0.68, "#f0c888"], [0.75, "#c08060"], [0.85, "#603030"], [1, "#180c10"],
        ],
        fogColor: "#80405a", fogNear: 400, fogFar: 3500,
        ambientColor: "#e0a080", ambientIntensity: 0.7,
        sunColor: "#f0b070", sunIntensity: 1.0, sunPos: [400, 120, -300],
        fillColor: "#6050a0", fillIntensity: 0.35, fillPos: [-200, 80, 200],
        hemiSky: "#d09080", hemiGround: "#4a2828", hemiIntensity: 0.55,
        groundColor: "#3a3038", grid1: "#504048", grid2: "#443838",
        roadMarkingColor: "#d0a840",
        sidewalkColor: "#585058",
        building: {
            windowLit: ["#f8d880", "#f0b860", "#e89840", "#d07830", "#f0c060"],
            windowOff: "#1a1018", face: "#281828", roof: "#604050",
            accent: "#c8e64a",
        },
        waterColor: "#1a2040", waterEmissive: "#102060", dockColor: "#4a3020",
    },
    // 2 – Neon
    {
        sky: [
            [0, "#06001a"], [0.15, "#100028"], [0.30, "#200440"], [0.42, "#380650"],
            [0.52, "#500860"], [0.60, "#380648"], [0.75, "#180230"], [0.90, "#0c0118"],
            [1, "#06000c"],
        ],
        fogColor: "#1a0830", fogNear: 400, fogFar: 3500,
        ambientColor: "#8040c0", ambientIntensity: 0.6,
        sunColor: "#c050e0", sunIntensity: 0.85, sunPos: [300, 100, -200],
        fillColor: "#00c0d0", fillIntensity: 0.4, fillPos: [-250, 60, 200],
        hemiSky: "#9040d0", hemiGround: "#201028", hemiIntensity: 0.5,
        groundColor: "#2c2038", grid1: "#3c2c50", grid2: "#342440",
        roadMarkingColor: "#c060e0",
        sidewalkColor: "#484058",
        building: {
            windowLit: ["#ff40c0", "#c040ff", "#00e0ff", "#40ff80", "#ff8040"],
            windowOff: "#0a0814", face: "#180830", roof: "#3c1858",
            accent: "#e040c0",
        },
        waterColor: "#0c0830", waterEmissive: "#1008a0", dockColor: "#2a1838",
    },
    // 3 – Emerald
    {
        sky: [
            [0, "#000804"], [0.15, "#001408"], [0.30, "#002810"], [0.42, "#003c1c"],
            [0.52, "#004828"], [0.60, "#003820"], [0.75, "#002014"], [0.90, "#001008"],
            [1, "#000604"],
        ],
        fogColor: "#0a2014", fogNear: 400, fogFar: 3500,
        ambientColor: "#40a060", ambientIntensity: 0.55,
        sunColor: "#70d090", sunIntensity: 0.75, sunPos: [300, 100, -250],
        fillColor: "#20a080", fillIntensity: 0.35, fillPos: [-200, 60, 200],
        hemiSky: "#50b068", hemiGround: "#183020", hemiIntensity: 0.5,
        groundColor: "#1e3020", grid1: "#2c4838", grid2: "#243828",
        roadMarkingColor: "#60c080",
        sidewalkColor: "#404848",
        building: {
            windowLit: ["#0e4429", "#006d32", "#26a641", "#39d353", "#c8e64a"],
            windowOff: "#060e08", face: "#0c1810", roof: "#1e4028",
            accent: "#f0c060",
        },
        waterColor: "#082018", waterEmissive: "#0a3020", dockColor: "#3a2818",
    },
];

// ─── Sky Dome ────────────────────────────────────────────────

function SkyDome({ stops }: { stops: [number, string][] }) {
    const meshRef = useRef<THREE.Mesh>(null);
    const mat = useMemo(() => {
        const c = document.createElement("canvas");
        c.width = 4;
        c.height = 512;
        const ctx = c.getContext("2d")!;
        const g = ctx.createLinearGradient(0, 0, 0, 512);
        for (const [stop, color] of stops) g.addColorStop(stop, color);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 4, 512);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false });
    }, [stops]);

    useEffect(() => {
        return () => {
            mat.map?.dispose();
            mat.dispose();
        };
    }, [mat]);

    return (
        <mesh ref={meshRef} material={mat} renderOrder={-1}>
            <sphereGeometry args={[3500, 32, 48]} />
        </mesh>
    );
}

// ─── Ground Grid ─────────────────────────────────────────────

function GroundGrid({ theme }: { theme: CityTheme }) {
    const meshRef = useRef<THREE.Mesh>(null);

    const gridTexture = useMemo(() => {
        const size = 512;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d")!;

        ctx.fillStyle = theme.groundColor;
        ctx.fillRect(0, 0, size, size);

        // Grid lines
        ctx.strokeStyle = theme.grid1;
        ctx.lineWidth = 2;
        const gridSize = 64;
        for (let i = 0; i <= size; i += gridSize) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i, size);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i);
            ctx.lineTo(size, i);
            ctx.stroke();
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(50, 50);
        return tex;
    }, [theme]);

    useEffect(() => {
        return () => {
            gridTexture.dispose();
        };
    }, [gridTexture]);

    return (
        <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
            <planeGeometry args={[10000, 10000]} />
            <meshStandardMaterial map={gridTexture} />
        </mesh>
    );
}

// ─── Scene Content ───────────────────────────────────────────

interface SceneProps {
    buildings: BuildingCoords[];
    districts: District[];
    theme: CityTheme;
    atlasTexture: THREE.CanvasTexture;
    onBuildingClick: (building: BuildingCoords) => void;
}

function Scene({ buildings, districts, theme, atlasTexture, onBuildingClick }: SceneProps) {
    const { selectedMovieId, hoveredMovieId, setHoveredMovieId } = useCityStore();

    return (
        <>
            {/* Sky */}
            <SkyDome stops={theme.sky} />

            {/* Fog */}
            <fog attach="fog" args={[theme.fogColor, theme.fogNear, theme.fogFar]} />

            {/* Lights */}
            <ambientLight color={theme.ambientColor} intensity={theme.ambientIntensity} />
            <directionalLight
                color={theme.sunColor}
                intensity={theme.sunIntensity}
                position={theme.sunPos}
                castShadow
            />
            <directionalLight
                color={theme.fillColor}
                intensity={theme.fillIntensity}
                position={theme.fillPos}
            />
            <hemisphereLight
                color={theme.hemiSky}
                groundColor={theme.hemiGround}
                intensity={theme.hemiIntensity}
            />

            {/* Ground */}
            <GroundGrid theme={theme} />

            {/* District Zones */}
            <DistrictZones districts={districts} />

            {/* Buildings */}
            <InstancedBuildings
                buildings={buildings}
                colors={theme.building}
                atlasTexture={atlasTexture}
                focusedBuilding={selectedMovieId}
                onBuildingClick={onBuildingClick}
                dimOpacity={0.3}
                dimEmissive={0.2}
                cityEnergy={1.0}
            />

            {/* Building Label (hover) */}
            {hoveredMovieId && (
                <BuildingLabel
                    movieId={hoveredMovieId}
                    buildings={buildings}
                />
            )}

            {/* Ambience (particles, etc.) */}
            <CityAmbience />
        </>
    );
}

// ─── Main Canvas Component ───────────────────────────────────

interface CityCanvasProps {
    themeIndex?: number;
    showStats?: boolean;
}

export default function CityCanvas({ themeIndex = 0, showStats = false }: CityCanvasProps) {
    const { buildings, districts, error } = useCityLayout();
    const { setSelectedMovieId, setHoveredMovieId } = useCityStore();
    const [dpr, setDpr] = useState(1);

    const theme = THEMES[themeIndex % THEMES.length];

    // Generate window atlas texture (same as Git City)
    const atlasTexture = useMemo(() => {
        const ATLAS_SIZE = 2048;
        const ATLAS_CELL = 8;
        const ATLAS_COLS = ATLAS_SIZE / ATLAS_CELL;
        const ATLAS_BAND_ROWS = 42;

        const canvas = document.createElement("canvas");
        canvas.width = ATLAS_SIZE;
        canvas.height = ATLAS_SIZE;
        const ctx = canvas.getContext("2d")!;

        // Background (building face)
        ctx.fillStyle = theme.building.face;
        ctx.fillRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

        // Draw 6 bands (0-5 lit percentage)
        for (let band = 0; band < 6; band++) {
            const litPercentage = band / 5;
            const rowOffset = band * ATLAS_BAND_ROWS;

            for (let row = 0; row < ATLAS_BAND_ROWS; row++) {
                for (let col = 0; col < ATLAS_COLS; col++) {
                    const isLit = Math.random() < litPercentage;
                    const color = isLit
                        ? theme.building.windowLit[Math.floor(Math.random() * theme.building.windowLit.length)]
                        : theme.building.windowOff;

                    ctx.fillStyle = color;
                    ctx.fillRect(
                        col * ATLAS_CELL,
                        (rowOffset + row) * ATLAS_CELL,
                        ATLAS_CELL - 1,
                        ATLAS_CELL - 1
                    );
                }
            }
        }

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.NearestFilter;
        return tex;
    }, [theme]);

    useEffect(() => {
        return () => {
            atlasTexture.dispose();
        };
    }, [atlasTexture]);

    const handleBuildingClick = (building: BuildingCoords) => {
        setSelectedMovieId(building.movieId);
    };

    if (error) {
        return (
            <div className="flex items-center justify-center h-full bg-gray-900 text-white">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2">Error Loading City</h2>
                    <p className="text-gray-400">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full">
            <Canvas
                camera={{ position: [-800, 700, -1000], fov: 50, near: 1, far: 5000 }}
                dpr={dpr}
                gl={{ antialias: true, alpha: false }}
                shadows
            >
                <PerformanceMonitor
                    onIncline={() => setDpr(2)}
                    onDecline={() => setDpr(1)}
                />

                <Scene
                    buildings={buildings}
                    districts={districts}
                    theme={theme}
                    atlasTexture={atlasTexture}
                    onBuildingClick={handleBuildingClick}
                />

                <OrbitControls
                    enableDamping
                    dampingFactor={0.05}
                    minDistance={50}
                    maxDistance={2000}
                    maxPolarAngle={Math.PI / 2.1}
                    autoRotate
                    autoRotateSpeed={0.3}
                    target={[0, 0, 0]}
                />

                {/* Bloom effect for lit windows */}
                <EffectComposer>
                    <Bloom
                        intensity={0.5}
                        luminanceThreshold={0.9}
                        luminanceSmoothing={0.9}
                        mipmapBlur
                    />
                </EffectComposer>

                {showStats && <Stats />}
            </Canvas>
        </div>
    );
}
