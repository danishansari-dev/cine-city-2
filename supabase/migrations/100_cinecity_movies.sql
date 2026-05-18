-- CineCity Migration 100: Core Movies Table
-- This migration creates the foundation for the movie database

CREATE TABLE IF NOT EXISTS movies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  imdb_id TEXT UNIQUE NOT NULL,
  tmdb_id INTEGER UNIQUE,
  title TEXT NOT NULL,
  original_title TEXT,
  year INTEGER NOT NULL,
  release_date DATE,
  runtime INTEGER, -- minutes
  genres TEXT[], -- ['Drama','Thriller']
  language TEXT, -- primary language code (ISO 639-1)
  country TEXT, -- primary country code (ISO 3166-1)
  avg_rating DECIMAL(3,1), -- 0.0–10.0
  vote_count INTEGER,
  popularity DECIMAL(10,2), -- TMDB popularity score
  is_adult BOOLEAN DEFAULT false,
  title_type TEXT DEFAULT 'movie', -- movie/short/tvMovie
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes for efficient filtering
CREATE INDEX idx_movies_year ON movies(year);
CREATE INDEX idx_movies_genres ON movies USING GIN(genres);
CREATE INDEX idx_movies_language ON movies(language);
CREATE INDEX idx_movies_country ON movies(country);
CREATE INDEX idx_movies_rating ON movies(avg_rating DESC);
CREATE INDEX idx_movies_popularity ON movies(popularity DESC);
CREATE INDEX idx_movies_vote_count ON movies(vote_count DESC);
CREATE INDEX idx_movies_title ON movies USING GIN(to_tsvector('english', title));

-- Full-text search index
CREATE INDEX idx_movies_search ON movies USING GIN(
  to_tsvector('english', coalesce(title, '') || ' ' || coalesce(original_title, ''))
);

-- Enable Row Level Security
ALTER TABLE movies ENABLE ROW LEVEL SECURITY;

-- Public read access (everyone can view movies)
CREATE POLICY "Movies are viewable by everyone"
  ON movies FOR SELECT
  USING (true);

-- Only service role can insert/update movies (via data ingestion scripts)
CREATE POLICY "Movies can only be modified by service role"
  ON movies FOR ALL
  USING (auth.role() = 'service_role');

COMMENT ON TABLE movies IS 'Core movie catalog from IMDb and TMDB';
COMMENT ON COLUMN movies.imdb_id IS 'IMDb identifier (e.g., tt0120737)';
COMMENT ON COLUMN movies.tmdb_id IS 'The Movie Database identifier';
COMMENT ON COLUMN movies.genres IS 'Array of genre names';
COMMENT ON COLUMN movies.avg_rating IS 'Average user rating from IMDb (0-10 scale)';
COMMENT ON COLUMN movies.popularity IS 'TMDB popularity metric';
