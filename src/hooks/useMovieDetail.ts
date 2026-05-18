// CineCity Hook: Fetch single movie detail
import { useEffect, useState } from 'react';
import type { MovieDetailResponse } from '@/types/movie';

export function useMovieDetail(movieId: string | null) {
    const [movie, setMovie] = useState<MovieDetailResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!movieId) {
            setMovie(null);
            return;
        }

        fetchMovie(movieId);
    }, [movieId]);

    async function fetchMovie(id: string) {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(`/api/movies/${id}`);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data: MovieDetailResponse = await response.json();
            setMovie(data);
            setIsLoading(false);

        } catch (err: any) {
            console.error('Error fetching movie:', err);
            setError(err.message || 'Failed to load movie');
            setIsLoading(false);
        }
    }

    return {
        movie,
        isLoading,
        error,
        refetch: () => movieId && fetchMovie(movieId),
    };
}
