// CineCity Type Definitions: City Layout

export interface CityLayout {
    id: string;
    layout_key: string;
    movie_id: string;
    x: number;
    z: number;
    building_height: number;
    building_width: number;
    building_depth: number;
    color_hex: string;
    district_id: string | null;
    is_landmark: boolean;
    computed_at: string;
}

export type LayoutMode = 'time' | 'genre' | 'language' | 'personal' | 'community';

export interface LayoutRequest {
    layout_key: string;
    filters?: {
        year_min?: number;
        year_max?: number;
        genres?: string[];
        language?: string;
        country?: string;
        rating_min?: number;
        moods?: string[];
    };
    limit?: number;
}

export interface LayoutResponse {
    buildings: CityLayout[];
    districts: Array<{
        id: string;
        name: string;
        center_x: number;
        center_z: number;
        radius: number;
        color_hex: string;
        label: string;
    }>;
    total: number;
}

// For generating new layouts
export interface LayoutGenerationOptions {
    layout_key: string;
    algorithm: 'spiral' | 'grid' | 'clustered' | 'organic';
    district_mode: 'time' | 'genre' | 'language';
    max_buildings?: number;
}
