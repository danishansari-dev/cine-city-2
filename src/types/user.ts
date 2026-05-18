// CineCity Type Definitions: User profiles and preferences

export interface UserProfile {
    user_id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    bio: string | null;
    taste_dna: TasteDNA | null;
    total_watched: number;
    total_rated: number;
    total_saved: number;
    favorite_genre: string | null;
    favorite_decade: string | null;
    language_diversity: number | null;
    mainstream_score: number | null;
    city_theme: string;
    is_public: boolean;
    created_at: string;
    updated_at: string;
}

export interface TasteDNA {
    // Genre weights (0–1)
    genre_weights: Record<string, number>;

    // Era preferences
    decade_weights: Record<string, number>;

    // Style axes (–1 to 1)
    pace: number;           // slow ← → fast
    darkness: number;       // light ← → dark
    optimism: number;       // bleak ← → hopeful
    complexity: number;     // simple ← → complex

    // Behavior signals
    mainstream_score: number;    // 0=niche, 1=mainstream
    language_openness: number;   // 0=English only, 1=all languages
    rewatch_ratio: number;       // rewatched / total watched
    auteur_affinity: number;     // follows directors vs broad

    // Computed from user_movies
    favorite_directors: string[];
    favorite_actors: string[];
    avg_personal_rating: number;
    rating_strictness: number;   // vs global avg
}

export interface UserMovie {
    user_id: string;
    movie_id: string;
    status: 'watched' | 'saved' | 'hidden';
    user_rating: number | null;
    watch_count: number;
    watched_at: string | null;
    saved_at: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export interface UserStats {
    total_watched: number;
    total_rated: number;
    total_saved: number;
    unique_genres: number;
    unique_countries: number;
    unique_decades: number;
    avg_rating: number;
    favorite_genre: string | null;
    favorite_decade: string | null;
}
