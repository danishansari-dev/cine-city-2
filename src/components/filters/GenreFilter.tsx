"use client";

// CineCity: Genre chip toggle (color per genre, multi-select)
import { useCityStore } from '@/store/city.store';

const GENRES = [
    { name: 'Drama', color: '#4a6fa5' },
    { name: 'Action', color: '#c0392b' },
    { name: 'Comedy', color: '#f39c12' },
    { name: 'Horror', color: '#6c1a6e' },
    { name: 'Sci-Fi', color: '#00b4d8' },
    { name: 'Romance', color: '#e91e8c' },
    { name: 'Thriller', color: '#2d2d2d' },
    { name: 'Animation', color: '#27ae60' },
    { name: 'Fantasy', color: '#8e44ad' },
    { name: 'Crime', color: '#1a1a2e' },
    { name: 'Documentary', color: '#95a5a6' },
    { name: 'History', color: '#b7791f' },
];

export function GenreFilter() {
    const { filters, setFilters } = useCityStore();
    const selectedGenres = filters.genres || [];

    const toggleGenre = (genre: string) => {
        const newGenres = selectedGenres.includes(genre)
            ? selectedGenres.filter((g) => g !== genre)
            : [...selectedGenres, genre];

        setFilters({ genres: newGenres });
    };

    return (
        <div>
            <label className="text-sm text-white/60 mb-2 block">Genres</label>
            <div className="flex flex-wrap gap-2">
                {GENRES.map((genre) => {
                    const isSelected = selectedGenres.includes(genre.name);

                    return (
                        <button
                            key={genre.name}
                            onClick={() => toggleGenre(genre.name)}
                            className={`
                px-3 py-1.5 rounded-full text-sm font-medium transition-all
                ${isSelected
                                    ? 'text-white shadow-lg scale-105'
                                    : 'text-white/60 hover:text-white hover:scale-105'
                                }
              `}
                            style={{
                                backgroundColor: isSelected ? genre.color : `${genre.color}20`,
                                borderWidth: '1px',
                                borderColor: isSelected ? genre.color : `${genre.color}40`,
                            }}
                        >
                            {genre.name}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
