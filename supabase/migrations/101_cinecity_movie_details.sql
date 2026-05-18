-- CineCity Migration 101: Movie Details (TMDB-enriched data)
-- Extended information fetched from TMDB API

CREATE TABLE IF NOT EXISTS movie_details (
  movie_id UUID REFERENCES movies(id) ON DELETE CASCADE PRIMARY KEY,
  overview TEXT,
  tagline TEXT,
  poster_path TEXT, -- TMDB poster path
  backdrop_path TEXT, -- TMDB backdrop path
  trailer_key TEXT, -- YouTube video key
  budget BIGINT,
  revenue BIGINT,
  production_companies TEXT[],
  keywords TEXT[],
  mood_tags TEXT[], -- computed: ['dark','atmospheric','uplifting']
  imdb_url TEXT,
  tmdb_url TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index for quick lookups
CREATE INDEX idx_movie_details_movie_id ON movie_details(movie_id);
CREATE INDEX idx_movie_details_mood_tags ON movie_details USING GIN(mood_tags);
CREATE INDEX idx_movie_details_keywords ON movie_details USING GIN(keywords);

-- Enable Row Level Security
ALTER TABLE movie_details ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Movie details are viewable by everyone"
  ON movie_details FOR SELECT
  USING (true);

-- Only service role can modify
CREATE POLICY "Movie details can only be modified by service role"
  ON movie_details FOR ALL
  USING (auth.role() = 'service_role');

COMMENT ON TABLE movie_details IS 'Extended movie information from TMDB';
COMMENT ON COLUMN movie_details.mood_tags IS 'Computed mood/atmosphere tags for filtering';
COMMENT ON COLUMN movie_details.trailer_key IS 'YouTube video ID for trailer';
