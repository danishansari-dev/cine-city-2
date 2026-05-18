// CineCity Type Definitions: Achievements

export interface Achievement {
    id: string;
    slug: string;
    name: string;
    description: string | null;
    icon: string | null;
    category: 'explorer' | 'curator' | 'historian' | 'secret';
    rarity: 'common' | 'rare' | 'legendary' | 'secret';
    is_hidden: boolean;
    unlock_logic: UnlockLogic;
    created_at: string;
}

export interface UserAchievement {
    user_id: string;
    achievement_id: string;
    unlocked_at: string;
    achievement?: Achievement; // Joined data
}

export type UnlockLogic =
    | { type: 'watch_count'; min: number }
    | { type: 'rating_count'; min: number }
    | { type: 'unique_movies'; min: number }
    | { type: 'country_diversity'; min: number }
    | { type: 'decade_coverage'; min: number }
    | { type: 'route_created'; min: number }
    | { type: 'route_followers'; min: number }
    | { type: 'early_adopter'; threshold: number }
    | { type: 'year_range'; min?: number; max?: number; min_count: number }
    | { type: 'era_region'; decade: number; regions: string[]; min_count: number }
    | { type: 'director_complete'; min: number }
    | { type: 'director_complete_multiple'; min_directors: number; min_films_each: number }
    | { type: 'decade_top_10'; any_decade: boolean }
    | { type: 'time_range'; hour_start: number; hour_end: number; sessions: number }
    | { type: 'search_query'; query: string }
    | { type: 'district_discovered'; district: string }
    | { type: 'cinematographer_chain'; count: number }
    | { type: 'special_collection'; collection: string }
    | { type: 'keyboard_sequence'; sequence: string }
    | { type: 'watch_streak'; count: number; hours: number }
    | { type: 'language_diversity'; min: number }
    | { type: 'runtime_threshold'; min_runtime: number; count: number };

export interface AchievementCheckPayload {
    user_id: string;
    event_type: 'watch' | 'rate' | 'save' | 'route_complete' | 'search' | 'login' | 'district_visit';
    payload: Record<string, any>;
}

export interface AchievementCheckResponse {
    unlocked: Achievement[];
}
