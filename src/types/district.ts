// CineCity Type Definitions: Districts

export interface District {
    id: string;
    name: string;
    layout_key: string;
    center_x: number;
    center_z: number;
    radius: number;
    color_hex: string;
    label: string;
    description?: string;
    rules: DistrictRules;
    created_at: string;
}

export interface DistrictRules {
    // Year-based rules
    year_min?: number;
    year_max?: number;

    // Genre-based rules
    genres?: string[];

    // Language-based rules
    languages?: string[];

    // Rating-based rules
    rating_min?: number;

    // Custom rules
    [key: string]: any;
}

export interface DistrictWithCount extends District {
    movie_count: number;
}

// For rendering district zones
export interface DistrictZone {
    id: string;
    name: string;
    centerX: number;
    centerZ: number;
    radius: number;
    colorHex: string;
    label: string;
}
