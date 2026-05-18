-- Seed data: Achievement catalog
-- Insert initial achievements for CineCity

INSERT INTO achievements (slug, name, description, icon, category, rarity, is_hidden, unlock_logic) VALUES

-- Explorer tier (common)
('first_building', 'First Steps', 'Watch your first movie', '🎬', 'explorer', 'common', false, '{"type":"watch_count","min":1}'),
('district_10', 'City Explorer', 'Visit 10 different buildings', '🏙️', 'explorer', 'common', false, '{"type":"unique_movies","min":10}'),
('district_50', 'Urban Navigator', 'Visit 50 different buildings', '🗺️', 'explorer', 'rare', false, '{"type":"unique_movies","min":50}'),
('world_traveler', 'World Traveler', 'Watch movies from 20 countries', '🌍', 'explorer', 'rare', false, '{"type":"country_diversity","min":20}'),
('century_club', 'Century Club', 'Watch 100 movies', '💯', 'explorer', 'rare', false, '{"type":"watch_count","min":100}'),
('time_tourist', 'Time Tourist', 'Watch a movie from every decade', '⏰', 'explorer', 'rare', false, '{"type":"decade_coverage","min":10}'),

-- Curator tier
('first_rating', 'Critic Emerges', 'Rate your first movie', '⭐', 'curator', 'common', false, '{"type":"rating_count","min":1}'),
('first_route', 'Route Pioneer', 'Create your first city route', '🛤️', 'curator', 'common', false, '{"type":"route_created","min":1}'),
('route_master', 'Route Master', 'Your route followed by 10+ users', '👥', 'curator', 'rare', false, '{"type":"route_followers","min":10}'),
('taste_arbiter', 'Taste Arbiter', 'Rate 200+ movies', '🎭', 'curator', 'rare', false, '{"type":"rating_count","min":200}'),
('hidden_gem', 'Hidden Gem Hunter', 'Be first 100 to watch a film before it trends', '💎', 'curator', 'legendary', false, '{"type":"early_adopter","threshold":100}'),

-- Historian tier
('silent_era', 'Silent Era Scholar', 'Watch 5 films from pre-1930', '🎞️', 'historian', 'rare', false, '{"type":"year_range","max":1930,"min_count":5}'),
('criterion_core', 'Criterion Connoisseur', 'Watch 20 films from 1960s European cinema', '🎨', 'historian', 'legendary', false, '{"type":"era_region","decade":1960,"regions":["FR","IT","SE","DE"],"min_count":20}'),
('auteur_temple', 'Auteur Devotee', 'Watch 10 films by same director', '🎬', 'historian', 'rare', false, '{"type":"director_complete","min":10}'),
('decade_complete', 'Decade Master', 'Watch top 10 of any decade', '📅', 'historian', 'rare', false, '{"type":"decade_top_10","any_decade":true}'),
('golden_age', 'Golden Age Enthusiast', 'Watch 25 films from 1940-1960', '🏆', 'historian', 'rare', false, '{"type":"year_range","min":1940,"max":1960,"min_count":25}'),

-- Secret / Easter egg tier
('midnight_cinema', 'Midnight Cinephile', 'Use the app between 2-4 AM for 5 sessions', '🌙', 'secret', 'secret', true, '{"type":"time_range","hour_start":2,"hour_end":4,"sessions":5}'),
('film_noir_code', 'Rosebud', 'Discover the hidden code', '🌹', 'secret', 'secret', true, '{"type":"search_query","query":"rosebud"}'),
('auteur_god', 'Auteur God', 'Complete 3 full directorographies', '👑', 'secret', 'legendary', true, '{"type":"director_complete_multiple","min_directors":3,"min_films_each":10}'),
('lost_highway', 'Lost Highway', 'Find the hidden Lynch district', '🛣️', 'secret', 'secret', true, '{"type":"district_discovered","district":"lynch_underground"}'),
('new_wave_underground', 'New Wave Underground', 'Watch 5 films connected by the same cinematographer', '📽️', 'secret', 'secret', true, '{"type":"cinematographer_chain","count":5}'),
('the_criterion_key', 'The Criterion Key', 'Unlock all films in the Criterion shadow zone', '🔑', 'secret', 'legendary', true, '{"type":"special_collection","collection":"criterion_shadow"}'),
('konami_city', 'Cheat Code', 'Discover the secret input', '🎮', 'secret', 'secret', true, '{"type":"keyboard_sequence","sequence":"konami"}'),
('binge_master', 'Binge Master', 'Watch 10 movies in 24 hours', '🍿', 'secret', 'rare', true, '{"type":"watch_streak","count":10,"hours":24}'),
('polyglot', 'Polyglot Cinephile', 'Watch movies in 10 different languages', '🗣️', 'explorer', 'rare', false, '{"type":"language_diversity","min":10}'),
('marathon_runner', 'Marathon Runner', 'Watch 5 movies over 3 hours each', '🏃', 'explorer', 'rare', false, '{"type":"runtime_threshold","min_runtime":180,"count":5}')

ON CONFLICT (slug) DO NOTHING;
