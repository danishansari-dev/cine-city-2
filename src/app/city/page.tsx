"use client";

import { Suspense } from 'react';
import CityCanvas from '@/components/city/CityCanvas';
import { FilterBar } from '@/components/filters/FilterBar';
import { MoviePanel } from '@/components/panels/MoviePanel';
import { useCityStore } from '@/store/city.store';

function LoadingScreen() {
    return (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-900 text-white z-50">
            <div className="text-center">
                <div className="mb-4">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                </div>
                <h2 className="text-2xl font-bold mb-2">Loading CineCity...</h2>
                <p className="text-gray-400">Building your cinematic skyline</p>
            </div>
        </div>
    );
}

export default function CityPage() {
    const { isLoading, selectedMovieId } = useCityStore();

    return (
        <div className="relative w-full h-screen overflow-hidden bg-gray-900">
            {/* Filter Bar */}
            <div className="absolute top-0 left-0 right-0 z-10">
                <FilterBar />
            </div>

            {/* 3D City Canvas */}
            <div className="absolute inset-0">
                <Suspense fallback={<LoadingScreen />}>
                    <CityCanvas themeIndex={0} showStats={false} />
                </Suspense>
            </div>

            {/* Movie Detail Panel */}
            {selectedMovieId && (
                <div className="absolute top-20 right-4 bottom-4 w-96 z-20">
                    <MoviePanel />
                </div>
            )}

            {/* Loading Overlay */}
            {isLoading && (
                <div className="absolute top-20 left-1/2 transform -translate-x-1/2 z-30">
                    <div className="bg-gray-800 bg-opacity-90 text-white px-6 py-3 rounded-lg shadow-lg flex items-center space-x-3">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Updating city...</span>
                    </div>
                </div>
            )}
        </div>
    );
}
