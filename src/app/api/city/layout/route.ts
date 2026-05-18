// CineCity API: Building coordinates (precomputed → runtime fallback)
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { movieToBuildingSpec } from '@/lib/city-grammar';
import type { BuildingCoords } from '@/types/building';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;

    // Parse parameters
    const layoutKey = searchParams.get('layout_key') || 'time-map-v1';
    const yearMin = searchParams.get('year_min') ? parseInt(searchParams.get('year_min')!) : undefined;
    const yearMax = searchParams.get('year_max') ? parseInt(searchParams.get('year_max')!) : undefined;
    const genres = searchParams.get('genres')?.split(',').filter(Boolean) || [];
    const language = searchParams.get('language') || undefined;
    const ratingMin = searchParams.get('rating_min') ? parseFloat(searchParams.get('rating_min')!) : undefined;
    const limit = Math.min(parseInt(searchParams.get('limit') || '2000'), 5000);

    const supabase = createClient(supabaseUrl, supabaseKey);

    try {
        // Try precomputed layouts first
        let query = supabase
            .from('city_layouts')
            .select(`
        movie_id,
        x,
        z,
        building_height,
        building_width,
        building_depth,
        color_hex,
        district_id,
        is_landmark,
        movies!inner (
          id,
          imdb_id,
          title,
          year,
          genres,
          language,
          avg_rating,
          vote_count
        )
      `)
            .eq('layout_key', layoutKey);

        // Apply filters via movies join
        if (yearMin) query = query.gte('movies.year', yearMin);
        if (yearMax) query = query.lte('movies.year', yearMax);
        if (genres.length > 0) {
            query = query.overlaps('movies.genres', genres);
        }
        if (language) query = query.eq('movies.language', language);
        if (ratingMin) query = query.gte('movies.avg_rating', ratingMin);

        // Order by popularity and limit
        query = query
            .order('movies.vote_count', { ascending: false, nullsFirst: false })
            .limit(limit);

        const { data: layouts, error: layoutError } = await query;

        if (layoutError) {
            console.error('Layout query error:', layoutError);
            return NextResponse.json(
                { error: 'Failed to fetch layouts' },
                { status: 500 }
            );
        }

        // Transform to BuildingCoords
        const buildings: BuildingCoords[] = (layouts || []).map(layout => ({
            movieId: layout.movie_id,
            x: layout.x,
            z: layout.z,
            height: layout.building_height,
            width: layout.building_width,
            depth: layout.building_depth,
            colorHex: layout.color_hex,
            districtId: layout.district_id,
            isLandmark: layout.is_landmark,
        }));

        // Fetch districts for this layout
        const { data: districts } = await supabase
            .from('districts')
            .select('id, name, center_x, center_z, radius, color_hex, label')
            .eq('layout_key', layoutKey);

        // Cache for 5 minutes
        return NextResponse.json(
            {
                buildings,
                districts: districts || [],
                total: buildings.length,
                layout_key: layoutKey,
            },
            {
                headers: {
                    'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
                },
            }
        );

    } catch (error) {
        console.error('Unexpected error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Runtime fallback: Generate layout on-the-fly if precomputed doesn't exist
async function generateRuntimeLayout(
    movies: any[],
    layoutKey: string
): Promise<BuildingCoords[]> {
    const buildings: BuildingCoords[] = [];

    // Simple spiral layout
    let x = 0;
    let z = 0;
    let dx = 0;
    let dz = -1;
    let steps = 1;
    let stepCount = 0;
    let turnCount = 0;
    const spacing = 8;

    for (const movie of movies) {
        const spec = movieToBuildingSpec(movie);

        buildings.push({
            movieId: movie.id,
            x,
            z,
            height: spec.height,
            width: spec.width,
            depth: spec.depth,
            colorHex: spec.colorHex,
            districtId: undefined,
            isLandmark: spec.isLandmark,
        });

        // Spiral coordinates
        x += dx * spacing;
        z += dz * spacing;
        stepCount++;

        if (stepCount === steps) {
            stepCount = 0;
            turnCount++;
            const temp = dx;
            dx = -dz;
            dz = temp;
            if (turnCount === 2) {
                turnCount = 0;
                steps++;
            }
        }
    }

    return buildings;
}
