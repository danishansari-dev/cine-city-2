// CineCity API: Single movie detail with live TMDB enrichment
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { findMovieByImdbId, getMovieCredits } from '@/lib/tmdb';
import type { MovieDetailResponse } from '@/types/movie';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function GET(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    const { id } = params;
    const supabase = createClient(supabaseUrl, supabaseKey);

    try {
        // Fetch movie
        const { data: movie, error: movieError } = await supabase
            .from('movies')
            .select('*')
            .eq('id', id)
            .single();

        if (movieError || !movie) {
            return NextResponse.json(
                { error: 'Movie not found' },
                { status: 404 }
            );
        }

        // Fetch movie details
        const { data: details } = await supabase
            .from('movie_details')
            .select('*')
            .eq('movie_id', id)
            .single();

        // Fetch cast (top 10)
        const { data: cast } = await supabase
            .from('movie_people')
            .select(`
        person_id,
        role,
        character_name,
        billing_order,
        people (
          id,
          name,
          profile_path
        )
      `)
            .eq('movie_id', id)
            .eq('role', 'actor')
            .order('billing_order', { ascending: true, nullsFirst: false })
            .limit(10);

        // Fetch crew (directors, writers)
        const { data: crew } = await supabase
            .from('movie_people')
            .select(`
        person_id,
        role,
        job_title,
        people (
          id,
          name,
          profile_path
        )
      `)
            .eq('movie_id', id)
            .in('role', ['director', 'writer'])
            .limit(10);

        // Fetch similar movies (same primary genre, similar year)
        const primaryGenre = movie.genres?.[0];
        const { data: similar } = primaryGenre
            ? await supabase
                .from('movies')
                .select('id, imdb_id, title, year, genres, avg_rating, vote_count, poster_path:movie_details(poster_path)')
                .contains('genres', [primaryGenre])
                .gte('year', movie.year - 5)
                .lte('year', movie.year + 5)
                .neq('id', id)
                .order('vote_count', { ascending: false, nullsFirst: false })
                .limit(6)
            : { data: [] };

        // Get user status if authenticated
        const authHeader = request.headers.get('authorization');
        let userStatus = null;

        if (authHeader) {
            const token = authHeader.replace('Bearer ', '');
            const { data: { user } } = await supabase.auth.getUser(token);

            if (user) {
                const { data: status } = await supabase
                    .from('user_movies')
                    .select('status, user_rating, watch_count, watched_at, notes')
                    .eq('user_id', user.id)
                    .eq('movie_id', id)
                    .single();

                userStatus = status;
            }
        }

        // Live TMDB enrichment if missing details
        if (!details && movie.imdb_id && process.env.TMDB_API_KEY) {
            try {
                const tmdbMovie = await findMovieByImdbId(movie.imdb_id);
                if (tmdbMovie) {
                    // Background insert (don't await)
                    supabase.from('movie_details').upsert({
                        movie_id: id,
                        overview: tmdbMovie.overview,
                        tagline: tmdbMovie.tagline,
                        poster_path: tmdbMovie.poster_path,
                        backdrop_path: tmdbMovie.backdrop_path,
                        trailer_key: tmdbMovie.videos?.results?.find(v => v.type === 'Trailer')?.key,
                    }).then();
                }
            } catch (error) {
                console.error('TMDB enrichment failed:', error);
            }
        }

        const response: MovieDetailResponse = {
            ...movie,
            details: details || undefined,
            cast: cast?.map(c => ({
                ...c.people,
                role: c.role,
                character_name: c.character_name,
                billing_order: c.billing_order,
            })) || [],
            crew: crew?.map(c => ({
                ...c.people,
                role: c.role,
                job_title: c.job_title,
            })) || [],
            similar: similar || [],
            user_status: userStatus,
        };

        return NextResponse.json(response);

    } catch (error) {
        console.error('Unexpected error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
