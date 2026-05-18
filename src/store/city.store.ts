// CineCity Store: City state (filters, layout, selection)
import { create } from 'zustand';
import type { MovieFilters } from '@/types/movie';
import type { LayoutMode } from '@/types/city-layout';

interface CityState {
    // Filters
    filters: MovieFilters;
    setFilters: (filters: Partial<MovieFilters>) => void;
    resetFilters: () => void;

    // Layout mode
    layoutMode: LayoutMode;
    setLayoutMode: (mode: LayoutMode) => void;

    // Selection
    selectedMovieId: string | null;
    setSelectedMovieId: (id: string | null) => void;

    // Hover
    hoveredMovieId: string | null;
    setHoveredMovieId: (id: string | null) => void;

    // Loading
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
}

const DEFAULT_FILTERS: MovieFilters = {
    yearRange: [1888, new Date().getFullYear()],
    genres: [],
    language: undefined,
    country: undefined,
    ratingMin: 0,
    moods: [],
    searchQuery: '',
    layoutMode: 'time',
    sortBy: 'popularity',
    page: 1,
    limit: 2000,
};

export const useCityStore = create<CityState>((set) => ({
    // Filters
    filters: DEFAULT_FILTERS,
    setFilters: (newFilters) =>
        set((state) => ({
            filters: { ...state.filters, ...newFilters },
        })),
    resetFilters: () => set({ filters: DEFAULT_FILTERS }),

    // Layout mode
    layoutMode: 'time',
    setLayoutMode: (mode) => set({ layoutMode: mode }),

    // Selection
    selectedMovieId: null,
    setSelectedMovieId: (id) => set({ selectedMovieId: id }),

    // Hover
    hoveredMovieId: null,
    setHoveredMovieId: (id) => set({ hoveredMovieId: id }),

    // Loading
    isLoading: false,
    setIsLoading: (loading) => set({ isLoading: loading }),
}));
