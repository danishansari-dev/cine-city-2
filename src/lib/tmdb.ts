// CineCity: TMDB API Client
// Fetches movie details, posters, trailers, and cast information

const TMDB_API_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export interface TMDBMovie {
    id: number;
    imdb_id: string;
    title: string;
    original_title: string;
    overview: string;
    tagline: string;
    poster_path: string | null;
    backdrop_path: string | null;
    release_date: string;
    runtime: number;
    genres: Array<{ id: number; name: string }>;
    budget: number;
    revenue: number;
    production_companies: Array<{ id: number; name: string }>;
    keywords?: { keywords: Array<{ id: number; name: string }> };
    videos?: { results: Array<{ key: string; type: string; site: string }> };
    popularity: number;
    vote_average: number;
    vote_count: number;
    original_language: string;
    production_countries: Array<{ iso_3166_1: string; name: string }>;
}

export interface TMDBCredits {
    cast: Array<{
        id: number;
        name: string;
        character: string;
        order: number;
        profile_path: string | null;
    }>;
    crew: Array<{
        id: number;
        name: string;
        job: string;
        department: string;
        profile_path: string | null;
    }>;
}

export interface TMDBSearchResult {
    page: number;
    results: Array<{
        id: number;
        title: string;
        original_title: string;
        release_date: string;
        poster_path: string | null;
        vote_average: number;
        vote_count: number;
    }>;
    total_pages: number;
    total_results: number;
}

/**
 * Get TMDB API key from environment
 */
function getApiKey(): string {
    const key = process.env.TMDB_API_KEY;
    if (!key) {
        throw new Error('TMDB_API_KEY environment variable is not set');
    }
    return key;
}

/**
 * Fetch movie details by TMDB ID
 */
export async function getMovieDetails(tmdbId: number): Promise<TMDBMovie> {
    const apiKey = getApiKey();
    const url = `${TMDB_API_BASE}/movie/${tmdbId}?api_key=${apiKey}&append_to_response=keywords,videos`;

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

/**
 * Fetch movie credits (cast and crew)
 */
export async function getMovieCredits(tmdbId: number): Promise<TMDBCredits> {
    const apiKey = getApiKey();
    const url = `${TMDB_API_BASE}/movie/${tmdbId}/credits?api_key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

/**
 * Find TMDB movie by IMDb ID
 */
export async function findMovieByImdbId(imdbId: string): Promise<TMDBMovie | null> {
    const apiKey = getApiKey();
    const url = `${TMDB_API_BASE}/find/${imdbId}?api_key=${apiKey}&external_source=imdb_id`;

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (data.movie_results && data.movie_results.length > 0) {
        const tmdbId = data.movie_results[0].id;
        return getMovieDetails(tmdbId);
    }

    return null;
}

/**
 * Search for movies by title
 */
export async function searchMovies(query: string, year?: number): Promise<TMDBSearchResult> {
    const apiKey = getApiKey();
    let url = `${TMDB_API_BASE}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}`;

    if (year) {
        url += `&year=${year}`;
    }

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`TMDB API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

/**
 * Get poster URL for a given size
 * Sizes: w92, w154, w185, w342, w500, w780, original
 */
export function getPosterUrl(posterPath: string | null, size: string = 'w500'): string | null {
    if (!posterPath) return null;
    return `${TMDB_IMAGE_BASE}/${size}${posterPath}`;
}

/**
 * Get backdrop URL for a given size
 * Sizes: w300, w780, w1280, original
 */
export function getBackdropUrl(backdropPath: string | null, size: string = 'w1280'): string | null {
    if (!backdropPath) return null;
    return `${TMDB_IMAGE_BASE}/${size}${backdropPath}`;
}

/**
 * Get profile image URL for cast/crew
 * Sizes: w45, w185, h632, original
 */
export function getProfileUrl(profilePath: string | null, size: string = 'w185'): string | null {
    if (!profilePath) return null;
    return `${TMDB_IMAGE_BASE}/${size}${profilePath}`;
}

/**
 * Extract YouTube trailer key from videos
 */
export function getTrailerKey(movie: TMDBMovie): string | null {
    if (!movie.videos || !movie.videos.results) return null;

    // Find first YouTube trailer
    const trailer = movie.videos.results.find(
        v => v.site === 'YouTube' && v.type === 'Trailer'
    );

    return trailer?.key || null;
}

/**
 * Extract keywords as string array
 */
export function getKeywords(movie: TMDBMovie): string[] {
    if (!movie.keywords || !movie.keywords.keywords) return [];
    return movie.keywords.keywords.map(k => k.name);
}

/**
 * Rate limiter for TMDB API (40 requests per 10 seconds)
 */
export class TMDBRateLimiter {
    private queue: Array<() => Promise<any>> = [];
    private processing = false;
    private requestTimes: number[] = [];
    private readonly maxRequests = 40;
    private readonly timeWindow = 10000; // 10 seconds

    async add<T>(fn: () => Promise<T>): Promise<T> {
        return new Promise((resolve, reject) => {
            this.queue.push(async () => {
                try {
                    const result = await fn();
                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            });

            if (!this.processing) {
                this.process();
            }
        });
    }

    private async process() {
        this.processing = true;

        while (this.queue.length > 0) {
            // Clean up old request times
            const now = Date.now();
            this.requestTimes = this.requestTimes.filter(t => now - t < this.timeWindow);

            // Wait if we've hit the rate limit
            if (this.requestTimes.length >= this.maxRequests) {
                const oldestRequest = this.requestTimes[0];
                const waitTime = this.timeWindow - (now - oldestRequest);
                await new Promise(resolve => setTimeout(resolve, waitTime));
                continue;
            }

            // Execute next request
            const fn = this.queue.shift();
            if (fn) {
                this.requestTimes.push(Date.now());
                await fn();
            }
        }

        this.processing = false;
    }
}

// Export singleton rate limiter
export const tmdbRateLimiter = new TMDBRateLimiter();
