"use client";

// CineCity: Save / Watched toggle → Supabase user_movies
import { useUserStore } from '@/store/user.store';

interface WatchlistButtonProps {
    movieId: string;
}

export function WatchlistButton({ movieId }: WatchlistButtonProps) {
    const { user, watchlist, addToWatchlist, removeFromWatchlist } = useUserStore();

    if (!user) {
        return (
            <div className="text-sm text-white/40">
                Sign in to save movies
            </div>
        );
    }

    const userMovie = watchlist.get(movieId);
    const isWatched = userMovie?.status === 'watched';
    const isSaved = userMovie?.status === 'saved';

    return (
        <div className="flex gap-2">
            <button
                onClick={() => {
                    if (isWatched) {
                        removeFromWatchlist(movieId);
                    } else {
                        addToWatchlist(movieId, 'watched');
                    }
                }}
                className={`
          flex-1 px-4 py-2 rounded-lg font-medium transition-all
          ${isWatched
                        ? 'bg-green-600 text-white'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }
        `}
            >
                {isWatched ? '✓ Watched' : 'Mark as Watched'}
            </button>

            <button
                onClick={() => {
                    if (isSaved) {
                        removeFromWatchlist(movieId);
                    } else {
                        addToWatchlist(movieId, 'saved');
                    }
                }}
                className={`
          flex-1 px-4 py-2 rounded-lg font-medium transition-all
          ${isSaved
                        ? 'bg-blue-600 text-white'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }
        `}
            >
                {isSaved ? '★ Saved' : 'Save to Watchlist'}
            </button>
        </div>
    );
}
