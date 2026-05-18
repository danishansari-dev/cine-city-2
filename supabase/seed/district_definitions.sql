-- Seed data: District definitions for different layout modes

-- Time Map Districts
INSERT INTO districts (name, layout_key, center_x, center_z, radius, color_hex, label, description, rules) VALUES
('Silent Era Ruins', 'time-map-v1', -800, -800, 300, '#2c2c2c', 'Pre-1930', 'The birthplace of cinema', '{"year_max":1930}'),
('Classic Hollywood Boulevards', 'time-map-v1', -400, -600, 350, '#8b7355', '1930-1959', 'The golden age of Hollywood', '{"year_min":1930,"year_max":1959}'),
('New Wave Quarter', 'time-map-v1', 0, -400, 300, '#4a6fa5', '1960-1979', 'Revolutionary cinema movements', '{"year_min":1960,"year_max":1979}'),
('Neon Arcade District', 'time-map-v1', 400, -200, 350, '#ff1493', '1980-1989', 'The decade of excess', '{"year_min":1980,"year_max":1989}'),
('Grunge Towers', 'time-map-v1', 600, 200, 300, '#556b2f', '1990-1999', 'Independent spirit rises', '{"year_min":1990,"year_max":1999}'),
('Digital Downtown', 'time-map-v1', 400, 600, 350, '#00bfff', '2000-2009', 'The digital revolution', '{"year_min":2000,"year_max":2009}'),
('Streaming Sprawl', 'time-map-v1', 0, 800, 400, '#9370db', '2010-2019', 'The streaming era begins', '{"year_min":2010,"year_max":2019}'),
('New Frontier Zone', 'time-map-v1', -400, 600, 300, '#00ff7f', '2020+', 'The future of cinema', '{"year_min":2020}')

ON CONFLICT (layout_key, name) DO NOTHING;

-- Genre Map Districts
INSERT INTO districts (name, layout_key, center_x, center_z, radius, color_hex, label, description, rules) VALUES
('Drama District', 'genre-map-v1', 0, 0, 400, '#4a6fa5', 'Drama', 'The heart of storytelling', '{"genres":["Drama"]}'),
('Action Quarter', 'genre-map-v1', 600, 0, 300, '#c0392b', 'Action', 'High-octane thrills', '{"genres":["Action"]}'),
('Comedy Commons', 'genre-map-v1', 300, 500, 300, '#f39c12', 'Comedy', 'Laughter central', '{"genres":["Comedy"]}'),
('Horror Heights', 'genre-map-v1', -600, 0, 250, '#6c1a6e', 'Horror', 'Enter if you dare', '{"genres":["Horror"]}'),
('Sci-Fi Sector', 'genre-map-v1', 0, -600, 350, '#00b4d8', 'Sci-Fi', 'Future visions', '{"genres":["Sci-Fi","Science Fiction"]}'),
('Romance Row', 'genre-map-v1', -300, 500, 250, '#e91e8c', 'Romance', 'Love stories', '{"genres":["Romance"]}'),
('Thriller Towers', 'genre-map-v1', 600, -400, 300, '#2d2d2d', 'Thriller', 'Suspense central', '{"genres":["Thriller"]}'),
('Fantasy Fields', 'genre-map-v1', -600, -400, 300, '#8e44ad', 'Fantasy', 'Magical realms', '{"genres":["Fantasy"]}'),
('Animation Avenue', 'genre-map-v1', 0, 600, 250, '#27ae60', 'Animation', 'Animated wonders', '{"genres":["Animation"]}'),
('Documentary District', 'genre-map-v1', -300, -500, 200, '#95a5a6', 'Documentary', 'Real stories', '{"genres":["Documentary"]}')

ON CONFLICT (layout_key, name) DO NOTHING;

-- Language Map Districts
INSERT INTO districts (name, layout_key, center_x, center_z, radius, color_hex, label, description, rules) VALUES
('Central Metropolis', 'language-map-v1', 0, 0, 500, '#4a6fa5', 'English', 'Hollywood & beyond', '{"languages":["en"]}'),
('Gangnam Spire', 'language-map-v1', 700, 300, 250, '#ff1493', 'Korean', 'K-cinema rises', '{"languages":["ko"]}'),
('Left Bank Quarter', 'language-map-v1', -500, 400, 300, '#8b7355', 'French', 'Nouvelle Vague', '{"languages":["fr"]}'),
('Akihabara Ward', 'language-map-v1', 600, -400, 300, '#ff6347', 'Japanese', 'Land of the rising cinema', '{"languages":["ja"]}'),
('Sol District', 'language-map-v1', -600, -300, 350, '#ffa500', 'Spanish', 'Hispanic cinema', '{"languages":["es"]}'),
('Bollywood Heights', 'language-map-v1', 400, 600, 300, '#ff4500', 'Hindi', 'Bollywood magic', '{"languages":["hi"]}'),
('Cinecittà Piazza', 'language-map-v1', -400, -600, 250, '#228b22', 'Italian', 'Italian neorealism', '{"languages":["it"]}'),
('World Cinema Arcade', 'language-map-v1', 0, -700, 400, '#9370db', 'Other', 'Global voices', '{"languages":["other"]}')

ON CONFLICT (layout_key, name) DO NOTHING;
