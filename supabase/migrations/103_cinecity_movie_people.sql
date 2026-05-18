-- CineCity Migration 103: Movie-People Relationships

CREATE TABLE IF NOT EXISTS movie_people (
  movie_id UUID REFERENCES movies(id) ON DELETE CASCADE,
  person_id UUID REFERENCES people(id) ON DELETE CASCADE,
  role TEXT NOT NULL, -- 'director','writer','actor','cinematographer','composer'
  character_name TEXT, -- For actors: character they played
  billing_order INTEGER, -- For actors: order in credits (1 = lead)
  job_title TEXT, -- For crew: specific job (e.g., 'Director of Photography')
  PRIMARY KEY (movie_id, person_id, role)
);

-- Indexes for efficient queries
CREATE INDEX idx_movie_people_movie ON movie_people(movie_id);
CREATE INDEX idx_movie_people_person ON movie_people(person_id);
CREATE INDEX idx_movie_people_role ON movie_people(role);
CREATE INDEX idx_movie_people_billing ON movie_people(billing_order) WHERE billing_order IS NOT NULL;

-- Enable Row Level Security
ALTER TABLE movie_people ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Movie-people relationships are viewable by everyone"
  ON movie_people FOR SELECT
  USING (true);

-- Only service role can modify
CREATE POLICY "Movie-people relationships can only be modified by service role"
  ON movie_people FOR ALL
  USING (auth.role() = 'service_role');

COMMENT ON TABLE movie_people IS 'Junction table linking movies to cast and crew';
COMMENT ON COLUMN movie_people.role IS 'Type of contribution (director, actor, writer, etc.)';
COMMENT ON COLUMN movie_people.billing_order IS 'Order in credits (lower = more prominent)';
