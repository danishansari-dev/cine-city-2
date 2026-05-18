// CineCity API: Paginated movie list with filters
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Movie } from '@/types/movie';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;

    // Parse filters
    const yearMin = searchParams.get('year_min') ? parseInt(searchParams.get('year_min')!) : undefined;
    const yearMax = searchParams.get('year_max') ? parseInt(searchParams.get('year_max')!) : undefined;
    const genres = searchParams.get('genres')?.split(',').filter(Boolean) || [];
    const language = searchParams.get('language') || undefined;
    const country = searchParams.get('country') || undefined;
    const ratingMin = searchParams.get('rating_min') ? parseFloat(searchParams.get('rating_min')!) : undefined;
    const searchQuery = searchParams.get('search') || undefined;
    const sortBy = searchParams.get('sort_by') || 'popularity';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '200'), 1000);

    const supabase = createClient(supabaseUrl, supabaseKey);

    try {
        // Build query
        let query = supabase
            .from('movies')
            .select('*', { count: 'exact' });

        // Apply filters
        if (yearMin) query = query.gte('year', yearMin);
        if (yearMax) query = query.lte('year', yearMax);
        if (genres.length > 0) {
            query = query.overlaps('genres', genres);
        }
        if (language) query = query.eq('language', language);
        if (country) query = query.eq('country', country);
        if (ratingMin) query = query.gte('avg_rating', ratingMin);
        if (searchQuery) {
            query = query.textSearch('title', searchQuery, {
                type: 'websearch',
                config: 'english',
            });
        }

        // Sorting
        switch (sortBy) {
            case 'rating':
                query = query.order('avg_rating', { ascending: false, nullsFirst: false });
                break;
            case 'year':
                query = query.order('year', { ascending: false });
                break;
            case 'votes':
                query = query.order('vote_count', { ascending: false, nullsFirst: false });
                break;
            case 'title':
                query = query.order('title', { ascending: true });
                break;
            case 'popularity':
            default:
                query = query.order('popularity', { ascending: false, nullsFirst: false });
                break;
        }

        // Pagination
        const offset = (page - 1) * limit;
        query = query.range(offset, offset + limit - 1);

        const { data, error, count } = await query;

        if (error) {
            console.error('Database error:', error);
            return NextResponse.json(
                { error: 'Failed to fetch movies' },
                { status: 500 }
            );
        }

        return NextResponse.json({
            movies: data || [],
            total: count || 0,
            page,
            limit,
            hasMore: count ? offset + limit < count : false,
        });

    } catch (error) {
        console.error('Unexpected error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
