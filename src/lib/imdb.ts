// CineCity: IMDb Dataset Reader
// Parses and queries IMDb TSV datasets
// Download from: https://datasets.imdbws.com/

import { createReadStream } from 'fs';
import { createInterface } from 'readline';
import { join } from 'path';

export interface IMDBTitle {
    tconst: string;          // tt0000001
    titleType: string;       // movie, short, tvMovie, etc.
    primaryTitle: string;
    originalTitle: string;
    isAdult: string;         // "0" or "1"
    startYear: string;       // "1994" or "\\N"
    endYear: string;
    runtimeMinutes: string;  // "142" or "\\N"
    genres: string;          // "Drama,Romance" or "\\N"
}

export interface IMDBRating {
    tconst: string;
    averageRating: string;   // "8.5"
    numVotes: string;        // "2500000"
}

export interface IMDBCrew {
    tconst: string;
    directors: string;       // "nm0000123,nm0000456" or "\\N"
    writers: string;
}

export interface IMDBPerson {
    nconst: string;          // nm0000001
    primaryName: string;
    birthYear: string;
    deathYear: string;
    primaryProfession: string; // "actor,director"
    knownForTitles: string;    // "tt0000001,tt0000002"
}

/**
 * Get IMDb data directory from environment
 */
function getDataDir(): string {
    return process.env.IMDB_DATA_DIR || './data/imdb';
}

/**
 * Parse TSV line into object
 */
function parseTSVLine<T>(line: string, headers: string[]): T {
    const values = line.split('\t');
    const obj: any = {};

    for (let i = 0; i < headers.length; i++) {
        obj[headers[i]] = values[i] === '\\N' ? null : values[i];
    }

    return obj as T;
}

/**
 * Stream read IMDb title.basics.tsv
 * Filters: titleType, isAdult, startYear
 */
export async function* streamTitles(options: {
    titleTypes?: string[];
    excludeAdult?: boolean;
    yearMin?: number;
    yearMax?: number;
}): AsyncGenerator<IMDBTitle> {
    const {
        titleTypes = ['movie', 'tvMovie', 'short'],
        excludeAdult = true,
        yearMin,
        yearMax,
    } = options;

    const filePath = join(getDataDir(), 'title.basics.tsv');
    const fileStream = createReadStream(filePath);
    const rl = createInterface({ input: fileStream, crlfDelay: Infinity });

    let headers: string[] = [];
    let isFirstLine = true;

    for await (const line of rl) {
        if (isFirstLine) {
            headers = line.split('\t');
            isFirstLine = false;
            continue;
        }

        const title = parseTSVLine<IMDBTitle>(line, headers);

        // Apply filters
        if (!titleTypes.includes(title.titleType)) continue;
        if (excludeAdult && title.isAdult === '1') continue;
        if (!title.startYear || title.startYear === '\\N') continue;

        const year = parseInt(title.startYear);
        if (isNaN(year)) continue;
        if (yearMin && year < yearMin) continue;
        if (yearMax && year > yearMax) continue;

        yield title;
    }
}

/**
 * Stream read IMDb title.ratings.tsv
 */
export async function* streamRatings(): AsyncGenerator<IMDBRating> {
    const filePath = join(getDataDir(), 'title.ratings.tsv');
    const fileStream = createReadStream(filePath);
    const rl = createInterface({ input: fileStream, crlfDelay: Infinity });

    let headers: string[] = [];
    let isFirstLine = true;

    for await (const line of rl) {
        if (isFirstLine) {
            headers = line.split('\t');
            isFirstLine = false;
            continue;
        }

        yield parseTSVLine<IMDBRating>(line, headers);
    }
}

/**
 * Stream read IMDb title.crew.tsv
 */
export async function* streamCrew(): AsyncGenerator<IMDBCrew> {
    const filePath = join(getDataDir(), 'title.crew.tsv');
    const fileStream = createReadStream(filePath);
    const rl = createInterface({ input: fileStream, crlfDelay: Infinity });

    let headers: string[] = [];
    let isFirstLine = true;

    for await (const line of rl) {
        if (isFirstLine) {
            headers = line.split('\t');
            isFirstLine = false;
            continue;
        }

        yield parseTSVLine<IMDBCrew>(line, headers);
    }
}

/**
 * Stream read IMDb name.basics.tsv
 */
export async function* streamPeople(): AsyncGenerator<IMDBPerson> {
    const filePath = join(getDataDir(), 'name.basics.tsv');
    const fileStream = createReadStream(filePath);
    const rl = createInterface({ input: fileStream, crlfDelay: Infinity });

    let headers: string[] = [];
    let isFirstLine = true;

    for await (const line of rl) {
        if (isFirstLine) {
            headers = line.split('\t');
            isFirstLine = false;
            continue;
        }

        yield parseTSVLine<IMDBPerson>(line, headers);
    }
}

/**
 * Build in-memory rating lookup map
 * Use for faster access during ingestion
 */
export async function buildRatingsMap(): Promise<Map<string, IMDBRating>> {
    const map = new Map<string, IMDBRating>();

    for await (const rating of streamRatings()) {
        map.set(rating.tconst, rating);
    }

    return map;
}

/**
 * Build in-memory crew lookup map
 */
export async function buildCrewMap(): Promise<Map<string, IMDBCrew>> {
    const map = new Map<string, IMDBCrew>();

    for await (const crew of streamCrew()) {
        map.set(crew.tconst, crew);
    }

    return map;
}

/**
 * Parse genres string into array
 */
export function parseGenres(genresStr: string | null): string[] {
    if (!genresStr || genresStr === '\\N') return [];
    return genresStr.split(',');
}

/**
 * Parse person IDs string into array
 */
export function parsePersonIds(idsStr: string | null): string[] {
    if (!idsStr || idsStr === '\\N') return [];
    return idsStr.split(',');
}

/**
 * Convert IMDb title to database-ready format
 */
export function titleToMovieData(
    title: IMDBTitle,
    rating?: IMDBRating
): {
    imdb_id: string;
    title: string;
    original_title: string;
    year: number;
    runtime: number | null;
    genres: string[];
    avg_rating: number | null;
    vote_count: number | null;
    is_adult: boolean;
    title_type: string;
} {
    return {
        imdb_id: title.tconst,
        title: title.primaryTitle,
        original_title: title.originalTitle,
        year: parseInt(title.startYear),
        runtime: title.runtimeMinutes ? parseInt(title.runtimeMinutes) : null,
        genres: parseGenres(title.genres),
        avg_rating: rating ? parseFloat(rating.averageRating) : null,
        vote_count: rating ? parseInt(rating.numVotes) : null,
        is_adult: title.isAdult === '1',
        title_type: title.titleType,
    };
}
