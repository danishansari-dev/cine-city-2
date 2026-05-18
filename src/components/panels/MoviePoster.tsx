"use client";

// CineCity: TMDB poster with fallback skeleton
import { useState } from 'react';
import { getPosterUrl } from '@/lib/tmdb';

interface MoviePosterProps {
    posterPath: string | null;
    title: string;
    size?: 'w185' | 'w342' | 'w500';
}

export function MoviePoster({ posterPath, title, size = 'w342' }: MoviePosterProps) {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    const posterUrl = getPosterUrl(posterPath, size);

    if (!posterUrl || hasError) {
        return (
            <div className="w-full aspect-[2/3] bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg flex items-center justify-center">
                <div className="text-center p-4">
                    <div className="text-4xl mb-2">🎬</div>
                    <div className="text-sm text-white/60">{title}</div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative w-full aspect-[2/3] bg-gray-900 rounded-lg overflow-hidden">
            {isLoading && (
                <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-gray-800 to-gray-900" />
            )}
            <img
                src={posterUrl}
                alt={`${title} poster`}
                className={`w-full h-full object-cover transition-opacity duration-300 ${isLoading ? 'opacity-0' : 'opacity-100'
                    }`}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                    setIsLoading(false);
                    setHasError(true);
                }}
            />
        </div>
    );
}
