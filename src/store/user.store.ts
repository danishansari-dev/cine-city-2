// CineCity Store: User state (auth, watchlist)
import { create } from 'zustand';
import { createClient } from '@supabase/supabase-js';
import type { User } from '@supabase/supabase-js';
import type { UserProfile, UserMovie } from '@/types/user';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

interface UserState {
    // Auth
    user: User | null;
    profile: UserProfile | null;
    isLoading: boolean;

    // Actions
    fetchUser: () => Promise<void>;
    signOut: () => Promise<void>;

    // Watchlist
    watchlist: Map<string, UserMovie>;
    fetchWatchlist: () => Promise<void>;
    addToWatchlist: (movieId: string, status: 'watched' | 'saved') => Promise<void>;
    removeFromWatchlist: (movieId: string) => Promise<void>;
    rateMovie: (movieId: string, rating: number) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
    // Auth
    user: null,
    profile: null,
    isLoading: true,

    // Fetch user and profile
    fetchUser: async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (user) {
                const { data: profile } = await supabase
                    .from('user_profiles')
                    .select('*')
                    .eq('user_id', user.id)
                    .single();

                set({ user, profile, isLoading: false });

                // Fetch watchlist
                get().fetchWatchlist();
            } else {
                set({ user: null, profile: null, isLoading: false });
            }
        } catch (error) {
            console.error('Error fetching user:', error);
            set({ isLoading: false });
        }
    },

    // Sign out
    signOut: async () => {
        await supabase.auth.signOut();
        set({ user: null, profile: null, watchlist: new Map() });
    },

    // Watchlist
    watchlist: new Map(),

    fetchWatchlist: async () => {
        const { user } = get();
        if (!user) return;

        try {
            const { data } = await supabase
                .from('user_movies')
                .select('*')
                .eq('user_id', user.id);

            const watchlistMap = new Map<string, UserMovie>();
            data?.forEach((item) => {
                watchlistMap.set(item.movie_id, item);
            });

            set({ watchlist: watchlistMap });
        } catch (error) {
            console.error('Error fetching watchlist:', error);
        }
    },

    addToWatchlist: async (movieId: string, status: 'watched' | 'saved') => {
        const { user } = get();
        if (!user) return;

        try {
            const now = new Date().toISOString();
            const { data, error } = await supabase
                .from('user_movies')
                .upsert({
                    user_id: user.id,
                    movie_id: movieId,
                    status,
                    watched_at: status === 'watched' ? now : null,
                    saved_at: status === 'saved' ? now : null,
                }, { onConflict: 'user_id,movie_id' })
                .select()
                .single();

            if (error) throw error;

            // Update local state
            set((state) => {
                const newWatchlist = new Map(state.watchlist);
                newWatchlist.set(movieId, data);
                return { watchlist: newWatchlist };
            });
        } catch (error) {
            console.error('Error adding to watchlist:', error);
        }
    },

    removeFromWatchlist: async (movieId: string) => {
        const { user } = get();
        if (!user) return;

        try {
            await supabase
                .from('user_movies')
                .delete()
                .eq('user_id', user.id)
                .eq('movie_id', movieId);

            // Update local state
            set((state) => {
                const newWatchlist = new Map(state.watchlist);
                newWatchlist.delete(movieId);
                return { watchlist: newWatchlist };
            });
        } catch (error) {
            console.error('Error removing from watchlist:', error);
        }
    },

    rateMovie: async (movieId: string, rating: number) => {
        const { user } = get();
        if (!user) return;

        try {
            const { data, error } = await supabase
                .from('user_movies')
                .upsert({
                    user_id: user.id,
                    movie_id: movieId,
                    user_rating: rating,
                    status: 'watched',
                    watched_at: new Date().toISOString(),
                }, { onConflict: 'user_id,movie_id' })
                .select()
                .single();

            if (error) throw error;

            // Update local state
            set((state) => {
                const newWatchlist = new Map(state.watchlist);
                newWatchlist.set(movieId, data);
                return { watchlist: newWatchlist };
            });
        } catch (error) {
            console.error('Error rating movie:', error);
        }
    },
}));
