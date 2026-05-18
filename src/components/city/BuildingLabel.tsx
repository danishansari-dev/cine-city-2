"use client";

// CineCity: Floating HTML tooltip on hover (R3F Html)
import { Html } from '@react-three/drei';
import { useCityStore } from '@/store/city.store';
import { useMemo } from 'react';
import type { BuildingCoords } from '@/types/building';

interface BuildingLabelProps {
    movieId: string;
    buildings: BuildingCoords[];
}

export function BuildingLabel({ movieId, buildings }: BuildingLabelProps) {
    const { hoveredMovieId } = useCityStore();

    const building = useMemo(() => {
        return buildings.find(b => b.movieId === movieId);
    }, [buildings, movieId]);

    const isVisible = hoveredMovieId === movieId && building;

    if (!isVisible || !building) return null;

    const position: [number, number, number] = [building.x, building.height + 5, building.z];

    return (
        <Html
            position={position}
            center
            distanceFactor={10}
            style={{
                pointerEvents: 'none',
                userSelect: 'none',
            }}
        >
            <div className="bg-black/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-xl border border-white/20 whitespace-nowrap animate-in fade-in zoom-in duration-200">
                <div className="text-white font-semibold text-sm">
                    Movie {movieId}
                </div>
                <div className="text-white/60 text-xs flex items-center gap-2 mt-1">
                    <span>Height: {building.height.toFixed(1)}</span>
                    {building.isLandmark && (
                        <>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                                ⭐ Landmark
                            </span>
                        </>
                    )}
                </div>
            </div>
        </Html>
    );
}
