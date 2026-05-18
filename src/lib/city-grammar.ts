// CineCity: Building Grammar
// Converts movie data into 3D building specifications

import type { Movie } from '@/types/movie';
import type { BuildingSpec, BuildingStyle } from '@/types/building';

// Genre color mapping (from spec Section 5)
const GENRE_COLORS: Record<string, string> = {
    Drama: '#4a6fa5',
    Thriller: '#2d2d2d',
    Action: '#c0392b',
    Comedy: '#f39c12',
    Horror: '#6c1a6e',
    'Sci-Fi': '#00b4d8',
    'Science Fiction': '#00b4d8',
    Romance: '#e91e8c',
    Animation: '#27ae60',
    Documentary: '#95a5a6',
    Fantasy: '#8e44ad',
    Crime: '#1a1a2e',
    History: '#b7791f',
    Music: '#fd79a8',
    War: '#636e72',
    Western: '#d35400',
    Adventure: '#16a085',
    Mystery: '#34495e',
    Family: '#f1c40f',
    Biography: '#95a5a6',
    Sport: '#e74c3c',
};

const DEFAULT_COLOR = '#4a6fa5'; // Default to Drama blue

/**
 * Calculate building height based on vote count and rating
 * Formula: base(4) + (vote_count / 50000) * 20 + (avg_rating / 10) * 10
 * Max height: 60 units
 * Landmark multiplier: 1.5 for exceptional films
 */
export function calculateHeight(movie: Movie): number {
    const voteCount = movie.vote_count || 0;
    const rating = movie.avg_rating || 5.0;

    const base = 4;
    const voteComponent = (voteCount / 50000) * 20;
    const ratingComponent = (rating / 10) * 10;

    let height = base + voteComponent + ratingComponent;
    height = Math.min(height, 60); // Cap at 60

    // Landmark multiplier
    if (isLandmark(movie)) {
        height *= 1.5;
    }

    return Math.max(4, height); // Minimum height of 4
}

/**
 * Calculate building width based on runtime
 * Formula: 1.5 + (runtime / 300) * 2
 */
export function calculateWidth(movie: Movie): number {
    const runtime = movie.runtime || 90; // Default 90 minutes
    const width = 1.5 + (runtime / 300) * 2;
    return Math.max(1.5, Math.min(width, 5)); // Clamp between 1.5 and 5
}

/**
 * Calculate building depth with slight variation
 * Formula: width * (0.8 + random(0.4))
 */
export function calculateDepth(width: number, seed: number): number {
    // Seeded random for consistency
    const random = (Math.sin(seed) + 1) / 2; // 0-1
    const depth = width * (0.8 + random * 0.4);
    return Math.max(1.2, depth);
}

/**
 * Determine if a movie qualifies as a landmark
 * Criteria: avg_rating >= 8.5 AND vote_count >= 500000
 */
export function isLandmark(movie: Movie): boolean {
    return (movie.avg_rating || 0) >= 8.5 && (movie.vote_count || 0) >= 500000;
}

/**
 * Get building color based on primary genre
 * For multiple genres, mix primary and secondary
 */
export function getBuildingColor(movie: Movie): string {
    if (!movie.genres || movie.genres.length === 0) {
        return DEFAULT_COLOR;
    }

    const primaryGenre = movie.genres[0];
    const primaryColor = GENRE_COLORS[primaryGenre] || DEFAULT_COLOR;

    // If only one genre, return it
    if (movie.genres.length === 1) {
        return primaryColor;
    }

    // Mix primary and secondary genres
    const secondaryGenre = movie.genres[1];
    const secondaryColor = GENRE_COLORS[secondaryGenre] || primaryColor;

    return mixColors(primaryColor, secondaryColor, 0.6);
}

/**
 * Mix two hex colors with a ratio
 */
function mixColors(color1: string, color2: string, ratio: number): string {
    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);

    if (!c1 || !c2) return color1;

    const r = Math.round(c1.r * ratio + c2.r * (1 - ratio));
    const g = Math.round(c1.g * ratio + c2.g * (1 - ratio));
    const b = Math.round(c1.b * ratio + c2.b * (1 - ratio));

    return rgbToHex(r, g, b);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

function rgbToHex(r: number, g: number, b: number): string {
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

/**
 * Determine building style based on year
 */
export function getBuildingStyle(year: number): BuildingStyle {
    if (year < 1930) return 'silhouette';
    if (year < 1960) return 'art-deco';
    if (year < 1980) return 'modernist';
    if (year < 2000) return 'neon-glass';
    if (year < 2020) return 'contemporary';
    return 'hypermodern';
}

/**
 * Calculate number of floors based on height
 */
export function calculateFloors(height: number): number {
    // Assume each floor is ~3 units tall
    return Math.max(1, Math.floor(height / 3));
}

/**
 * Calculate windows per floor based on width
 */
export function calculateWindowsPerFloor(width: number): number {
    // Roughly 1 window per 0.5 units of width
    return Math.max(1, Math.floor(width / 0.5));
}

/**
 * Calculate lit percentage based on rating and popularity
 * Higher rated and more popular films have more lit windows
 */
export function calculateLitPercentage(movie: Movie): number {
    const rating = movie.avg_rating || 5.0;
    const voteCount = movie.vote_count || 0;

    // Rating component (0-1)
    const ratingFactor = rating / 10;

    // Popularity component (0-1, logarithmic scale)
    const popularityFactor = Math.min(1, Math.log10(voteCount + 1) / 6);

    // Weighted average
    const litPercentage = (ratingFactor * 0.6 + popularityFactor * 0.4);

    return Math.max(0, Math.min(1, litPercentage));
}

/**
 * Main function: Convert movie to building specification
 */
export function movieToBuildingSpec(movie: Movie): BuildingSpec {
    // Generate seed from IMDb ID for consistent randomness
    const seed = movie.imdb_id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

    const height = calculateHeight(movie);
    const width = calculateWidth(movie);
    const depth = calculateDepth(width, seed);
    const colorHex = getBuildingColor(movie);
    const style = getBuildingStyle(movie.year);
    const landmark = isLandmark(movie);
    const floors = calculateFloors(height);
    const windowsPerFloor = calculateWindowsPerFloor(width);
    const sideWindowsPerFloor = Math.max(1, Math.floor(depth / 0.5));
    const litPercentage = calculateLitPercentage(movie);

    return {
        height,
        width,
        depth,
        colorHex,
        style,
        isLandmark: landmark,
        floors,
        windowsPerFloor,
        sideWindowsPerFloor,
        litPercentage,
    };
}

/**
 * Batch convert movies to building specs
 */
export function moviesToBuildingSpecs(movies: Movie[]): Map<string, BuildingSpec> {
    const specs = new Map<string, BuildingSpec>();

    for (const movie of movies) {
        specs.set(movie.id, movieToBuildingSpec(movie));
    }

    return specs;
}
