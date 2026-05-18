-- CineCity Migration 102: People (Directors, Actors, Crew)

CREATE TABLE IF NOT EXISTS people (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  imdb_person_id TEXT UNIQUE NOT NULL,
  tmdb_person_id INTEGER UNIQUE,
  name TEXT NOT NULL,
  birth_year INTEGER,
  death_year INTEGER,
  known_for TEXT[], -- Array of notable work
  profile_path TEXT, -- TMDB profile image
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_people_name ON people USING GIN(to_tsvector('english', name));
CREATE INDEX idx_people_imdb_id ON people(imdb_person_id);

-- Enable Row Level Security
ALTER TABLE people ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "People are viewable by everyone"
  ON people FOR SELECT
  USING (true);

-- Only service role can modify
CREATE POLICY "People can only be modified by service role"
  ON people FOR ALL
  USING (auth.role() = 'service_role');

COMMENT ON TABLE people IS 'Directors, actors, and crew members';
