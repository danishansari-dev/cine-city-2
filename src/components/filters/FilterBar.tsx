"use client";

// CineCity: Top filter strip (layout mode, year, genre, language, rating)
import { useCityStore } from '@/store/city.store';
import { YearSlider } from './YearSlider';
import { GenreFilter } from './GenreFilter';

const LAYOUT_MODES = [
    { value: 'time' as const, label: 'Time', icon: '📅' },
    { value: 'genre' as const, label: 'Genre', icon: '🎭' },
    { value: 'language' as const, label: 'Language', icon: '🌍' },
];

export function FilterBar() {
    const { filters, setFilters, layoutMode, setLayoutMode, resetFilters } = useCityStore();

    return (
        <div className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-sm border-b border-white/10">
            <div className="max-w-screen-2xl mx-auto px-4 py-3">
                {/* Layout Mode Tabs */}
                <div className="flex items-center gap-6 mb-3">
                    <div className="flex gap-2">
                        {LAYOUT_MODES.map((mode) => (
                            <button
                                key={mode.value}
                                onClick={() => setLayoutMode(mode.value)}
                                className={`
                  px-4 py-2 rounded-lg font-medium transition-all
                  ${layoutMode === mode.value
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white'
                                    }
                `}
                            >
                                <span className="mr-2">{mode.icon}</span>
                                {mode.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={resetFilters}
                        className="ml-auto px-3 py-2 text-sm text-white/60 hover:text-white transition-colors"
                    >
                        Reset Filters
                    </button>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-6 flex-wrap">
                    {/* Year Range */}
                    <div className="flex-1 min-w-[300px] max-w-[400px]">
                        <YearSlider />
                    </div>

                    {/* Genre Filter */}
                    <div className="flex-1">
                        <GenreFilter />
                    </div>

                    {/* Rating Filter */}
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-white/60">Min Rating:</label>
                        <input
                            type="range"
                            min="0"
                            max="10"
                            step="0.5"
                            value={filters.ratingMin || 0}
                            onChange={(e) => setFilters({ ratingMin: parseFloat(e.target.value) })}
                            className="w-24"
                        />
                        <span className="text-sm text-white font-mono w-8">
                            {(filters.ratingMin || 0).toFixed(1)}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
