"use client";

// CineCity: Dual-thumb year range slider (commits on mouseUp, not tick)
import { useState, useRef, useEffect } from 'react';
import { useCityStore } from '@/store/city.store';

const MIN_YEAR = 1888;
const MAX_YEAR = new Date().getFullYear();

export function YearSlider() {
    const { filters, setFilters } = useCityStore();
    const [localRange, setLocalRange] = useState<[number, number]>(
        filters.yearRange || [MIN_YEAR, MAX_YEAR]
    );
    const [isDragging, setIsDragging] = useState(false);
    const trackRef = useRef<HTMLDivElement>(null);

    // Sync with store when not dragging
    useEffect(() => {
        if (!isDragging && filters.yearRange) {
            setLocalRange(filters.yearRange);
        }
    }, [filters.yearRange, isDragging]);

    const handleMouseDown = () => {
        setIsDragging(true);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        // Commit to store on release
        setFilters({ yearRange: localRange });
    };

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mouseup', handleMouseUp);
            return () => window.removeEventListener('mouseup', handleMouseUp);
        }
    }, [isDragging, localRange]);

    const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value);
        setLocalRange([Math.min(value, localRange[1]), localRange[1]]);
    };

    const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value);
        setLocalRange([localRange[0], Math.max(value, localRange[0])]);
    };

    const minPercent = ((localRange[0] - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
    const maxPercent = ((localRange[1] - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;

    return (
        <div className="relative">
            <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-white/60">Year Range</label>
                <span className="text-sm text-white font-mono">
                    {localRange[0]} – {localRange[1]}
                </span>
            </div>

            <div className="relative h-2" ref={trackRef}>
                {/* Track background */}
                <div className="absolute inset-0 bg-white/10 rounded-full" />

                {/* Active range */}
                <div
                    className="absolute h-full bg-blue-600 rounded-full"
                    style={{
                        left: `${minPercent}%`,
                        right: `${100 - maxPercent}%`,
                    }}
                />

                {/* Min thumb */}
                <input
                    type="range"
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    value={localRange[0]}
                    onChange={handleMinChange}
                    onMouseDown={handleMouseDown}
                    className="absolute inset-0 w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg"
                />

                {/* Max thumb */}
                <input
                    type="range"
                    min={MIN_YEAR}
                    max={MAX_YEAR}
                    value={localRange[1]}
                    onChange={handleMaxChange}
                    onMouseDown={handleMouseDown}
                    className="absolute inset-0 w-full appearance-none bg-transparent pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-lg"
                />
            </div>
        </div>
    );
}
