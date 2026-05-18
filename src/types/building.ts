// CineCity Type Definitions: Buildings (3D representation of movies)

import type { Movie } from './movie';

export interface BuildingData {
    // Movie reference
    movieId: string;
    imdbId: string;
    title: string;
    year: number;

    // 3D position
    position: [number, number, number]; // [x, y, z]

    // Building dimensions
    width: number;
    height: number;
    depth: number;

    // Visual properties
    colorHex: string;
    floors: number;
    windowsPerFloor: number;
    sideWindowsPerFloor: number;
    litPercentage: number; // 0-1, based on rating/popularity

    // Metadata
    isLandmark: boolean;
    districtId?: string;
    style: BuildingStyle;

    // For instanced rendering
    instanceId?: number;
}

export type BuildingStyle =
    | 'silhouette'      // pre-1930
    | 'art-deco'        // 1930-1959
    | 'modernist'       // 1960-1979
    | 'neon-glass'      // 1980-1999
    | 'contemporary'    // 2000-2019
    | 'hypermodern';    // 2020+

export interface BuildingSpec {
    height: number;
    width: number;
    depth: number;
    colorHex: string;
    style: BuildingStyle;
    isLandmark: boolean;
    floors: number;
    windowsPerFloor: number;
    sideWindowsPerFloor: number;
    litPercentage: number;
}

// For city layout API responses
export interface BuildingCoords {
    movieId: string;
    x: number;
    z: number;
    height: number;
    width: number;
    depth: number;
    colorHex: string;
    districtId?: string;
    isLandmark: boolean;
}

// Convert movie to building data
export interface MovieToBuildingOptions {
    layoutKey: string;
    position: [number, number, number];
    districtId?: string;
}
