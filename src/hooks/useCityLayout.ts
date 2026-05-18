// CineCity Hook: Fetch city layout with debounced filters
import { useEffect, useState, useRef } from 'react';
import { useCityStore } from '@/store/city.store';
import type { BuildingCoords } from '@/types/building';
import type { District } from '@/types/district';

interface LayoutResponse {
    buildings: BuildingCoords[];
    districts: District[];
    total: number;
    layout_key: string;
}

export function useCityLayout() {
    const { filters, layoutMode, setIsLoading } = useCityStore();
    const [buildings, setBuildings] = useState<BuildingCoords[]>([]);
    const [districts, setDistricts] = useState<District[]>([]);
    const [error, setError] = useState<string | null>(null);

    const abortControllerRef = useRef<AbortController | null>(null);
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Debounce filter changes (300ms)
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = setTimeout(() => {
            fetchLayout();
        }, 300);

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [filters, layoutMode]);

    async function fetchLayout() {
        // Abort previous request
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        abortControllerRef.current = new AbortController();
        setIsLoading(true);
        setError(null);

        try {
            // Build query params
            const params = new URLSearchParams();
            params.set('layout_key', `${layoutMode}-map-v1`);

            if (filters.yearRange) {
                params.set('year_min', filters.yearRange[0].toString());
                params.set('year_max', filters.yearRange[1].toString());
            }
            if (filters.genres && filters.genres.length > 0) {
                params.set('genres', filters.genres.join(','));
            }
            if (filters.language) {
                params.set('language', filters.language);
            }
            if (filters.ratingMin) {
                params.set('rating_min', filters.ratingMin.toString());
            }
            if (filters.limit) {
                params.set('limit', filters.limit.toString());
            }

            const response = await fetch(`/api/city/layout?${params.toString()}`, {
                signal: abortControllerRef.current.signal,
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data: LayoutResponse = await response.json();

            setBuildings(data.buildings);
            setDistricts(data.districts);
            setIsLoading(false);

        } catch (err: any) {
            if (err.name === 'AbortError') {
                // Request was aborted, ignore
                return;
            }

            console.error('Error fetching layout:', err);
            setError(err.message || 'Failed to load city');
            setIsLoading(false);
        }
    }

    return {
        buildings,
        districts,
        error,
        refetch: fetchLayout,
    };
}
