// CineCity Type Definitions: Movies

export interface Movie {
    id: string;
    imdb_id: string;
    tmdb_id: number | null;
    title: string;
    original_title: string | null;
    year: number;
    release_date: string | null;
    runtime: number | null;
    genres: string[];
    language: string | null;
    country: string | null;
    avg_rating: number | null;
    vote_count: number | null;
    popularity: number | null;
    is_adult: boolean;
    title_type: string;
    created_at: string;
    updated_at: string;
}

export interface MovieDetails {
    movie_id: string;
    overview: string | null;
    tagline: string | null;
    poster_path: string | null;
    backdrop_path: string | null;
    trailer_key: string | null;
    budget: number | null;
    revenue: number | null;
    production_companies: string[] | null;
    keywords: string[] | null;
    mood_tags: string[] | null;
    imdb_url: string | null;
    tmdb_url: string | null;
    updated_at: string;
}

export interface MovieWithDetails extends Movie {
    details?: MovieDetails;
    cast?: Person[];
    crew?: Person[];
}

export interface Person {
    id: string;
    imdb_person_id: string;
    tmdb_person_id: number | null;
    name: string;
    birth_year: number | null;
    death_year: number | null;
    known_for: string[] | null;
    profile_path: string | null;
    role?: string; // From movie_people join
    character_name?: string; // For actors
    billing_order?: number; // For actors
    job_title?: string; // For crew
}

export interface MoviePerson {
    movie_id: string;
    person_id: string;
    role: 'director' | 'writer' | 'actor' | 'cinematographer' | 'composer' | 'producer';
    character_name?: string;
    billing_order?: number;
    job_title?: string;
}

// Filter types
export interface MovieFilters {
    yearRange?: [number, number];
    genres?: string[];
    language?: string;
    country?: string;
    ratingMin?: number;
    moods?: string[];
    searchQuery?: string;
    layoutMode?: 'time' | 'genre' | 'language' | 'personal' | 'community';
    sortBy?: 'popularity' | 'rating' | 'year' | 'votes' | 'title';
    page?: number;
    limit?: number;
}

// API response types
export interface MoviesResponse {
    movies: Movie[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
}

export interface MovieDetailResponse extends MovieWithDetails {
    similar?: Movie[];
    user_status?: UserMovieStatus;
}

export interface UserMovieStatus {
    status: 'watched' | 'saved' | 'hidden' | null;
    user_rating: number | null;
    watch_count: number;
    watched_at: string | null;
    notes: string | null;
}
