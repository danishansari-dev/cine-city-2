"use client";

// CineCity: Slide-in side panel (poster, cast, trailer, actions)
import { useEffect } from 'react';
import { useCityStore } from '@/store/city.store';
import { useMovieDetail } from '@/hooks/useMovieDetail';
import { MoviePoster } from './MoviePoster';
import { WatchlistButton } from './WatchlistButton';
import { X } from 'lucide-react';

export function MoviePanel() {
    const { selectedMovieId, setSelectedMovieId } = useCityStore();
    const { movie, isLoading, error } = useMovieDetail(selectedMovieId);

    // Close on Escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedMovieId(null);
            }
        };

        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [setSelectedMovieId]);

    if (!selectedMovieId) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-in fade-in duration-300"
                onClick={() => setSelectedMovieId(null)}
            />

            {/* Panel */}
            <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-gray-900 z-50 overflow-y-auto animate-in slide-in-from-right duration-300">
                {/* Close button */}
                <button
                    onClick={() => setSelectedMovieId(null)}
                    className="absolute top-4 right-4 p-2 rounded-lg bg-black/50 hover:bg-black/70 transition-colors z-10"
                >
                    <X className="w-5 h-5 text-white" />
                </button>

                {isLoading && (
                    <div className="p-6">
                        <div className="animate-pulse space-y-4">
                            <div className="w-full aspect-[2/3] bg-gray-800 rounded-lg" />
                            <div className="h-8 bg-gray-800 rounded w-3/4" />
                            <div className="h-4 bg-gray-800 rounded w-1/2" />
                        </div>
                    </div>
                )}

                {error && (
                    <div className="p-6">
                        <div className="text-red-400">Error: {error}</div>
                    </div>
                )}

                {movie && (
                    <div className="p-6 space-y-6">
                        {/* Poster */}
                        <MoviePoster
                            posterPath={movie.details?.poster_path || null}
                            title={movie.title}
                        />

                        {/* Title & Year */}
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-1">
                                {movie.title}
                            </h2>
                            <div className="flex items-center gap-3 text-sm text-white/60">
                                <span>{movie.year}</span>
                                {movie.runtime && <span>{movie.runtime} min</span>}
                                {movie.avg_rating && (
                                    <span className="flex items-center gap-1">
                                        ⭐ {movie.avg_rating.toFixed(1)}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Genres */}
                        {movie.genres && movie.genres.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {movie.genres.map((genre) => (
                                    <span
                                        key={genre}
                                        className="px-2 py-1 bg-white/10 rounded text-xs text-white/80"
                                    >
                                        {genre}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Tagline */}
                        {movie.details?.tagline && (
                            <p className="text-sm italic text-white/60">
                                "{movie.details.tagline}"
                            </p>
                        )}

                        {/* Overview */}
                        {movie.details?.overview && (
                            <div>
                                <h3 className="text-sm font-semibold text-white/60 mb-2">
                                    Overview
                                </h3>
                                <p className="text-sm text-white/80 leading-relaxed">
                                    {movie.details.overview}
                                </p>
                            </div>
                        )}

                        {/* Director */}
                        {movie.crew && movie.crew.filter(c => c.role === 'director').length > 0 && (
                            <div>
                                <h3 className="text-sm font-semibold text-white/60 mb-2">
                                    Director
                                </h3>
                                <div className="text-sm text-white">
                                    {movie.crew
                                        .filter(c => c.role === 'director')
                                        .map(d => d.name)
                                        .join(', ')}
                                </div>
                            </div>
                        )}

                        {/* Cast */}
                        {movie.cast && movie.cast.length > 0 && (
                            <div>
                                <h3 className="text-sm font-semibold text-white/60 mb-2">
                                    Cast
                                </h3>
                                <div className="space-y-1">
                                    {movie.cast.slice(0, 5).map((actor) => (
                                        <div key={actor.id} className="text-sm text-white/80">
                                            <span className="font-medium">{actor.name}</span>
                                            {actor.character_name && (
                                                <span className="text-white/50"> as {actor.character_name}</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Trailer */}
                        {movie.details?.trailer_key && (
                            <div>
                                <h3 className="text-sm font-semibold text-white/60 mb-2">
                                    Trailer
                                </h3>
                                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                                    <iframe
                                        src={`https://www.youtube.com/embed/${movie.details.trailer_key}`}
                                        className="w-full h-full"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <WatchlistButton movieId={movie.id} />

                        {/* Links */}
                        <div className="flex gap-3 pt-4 border-t border-white/10">
                            {movie.details?.imdb_url && (
                                <a
                                    href={movie.details.imdb_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-blue-400 hover:text-blue-300"
                                >
                                    IMDb →
                                </a>
                            )}
                            {movie.details?.tmdb_url && (
                                <a
                                    href={movie.details.tmdb_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm text-blue-400 hover:text-blue-300"
                                >
                                    TMDB →
                                </a>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
