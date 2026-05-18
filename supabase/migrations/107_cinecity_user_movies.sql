-- CineCity Migration 107: User-Movie Interactions

CREATE TABLE IF NOT EXISTS user_movies (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  movie_id UUID REFERENCES movies(id) ON DELETE CASCADE,
  status TEXT NOT NULL, -- 'watched','saved','hidden'
  user_rating DECIMAL(3,1), -- 0.0–10.0
  watch_count INTEGER DEFAULT 1,
  watched_at TIMESTAMPTZ,
  saved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, movie_id)
);

-- Indexes
CREATE INDEX idx_user_movies_user ON user_movies(user_id);
CREATE INDEX idx_user_movies_movie ON user_movies(movie_id);
CREATE INDEX idx_user_movies_status ON user_movies(user_id, status);
CREATE INDEX idx_user_movies_rating ON user_movies(user_id, user_rating DESC) WHERE user_rating IS NOT NULL;
CREATE INDEX idx_user_movies_watched_at ON user_movies(user_id, watched_at DESC) WHERE watched_at IS NOT NULL;

-- Enable Row Level Security
ALTER TABLE user_movies ENABLE ROW LEVEL SECURITY;

-- Users can only see their own movie interactions
CREATE POLICY "Users can view own movie interactions"
  ON user_movies FOR SELECT
  USING (auth.uid() = user_id);

-- Users can manage their own movie interactions
CREATE POLICY "Users can manage own movie interactions"
  ON user_movies FOR ALL
  USING (auth.uid() = user_id);

-- Function to update user profile stats when movies are added/updated
CREATE OR REPLACE FUNCTION update_user_movie_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Update user profile stats
  UPDATE user_profiles
  SET
    total_watched = (
      SELECT COUNT(*) FROM user_movies 
      WHERE user_id = NEW.user_id AND status = 'watched'
    ),
    total_rated = (
      SELECT COUNT(*) FROM user_movies 
      WHERE user_id = NEW.user_id AND user_rating IS NOT NULL
    ),
    total_saved = (
      SELECT COUNT(*) FROM user_movies 
      WHERE user_id = NEW.user_id AND status = 'saved'
    ),
    updated_at = now()
  WHERE user_id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update stats
DROP TRIGGER IF EXISTS on_user_movie_change ON user_movies;
CREATE TRIGGER on_user_movie_change
  AFTER INSERT OR UPDATE ON user_movies
  FOR EACH ROW EXECUTE FUNCTION update_user_movie_stats();

COMMENT ON TABLE user_movies IS 'User interactions with movies (watched, saved, rated)';
COMMENT ON COLUMN user_movies.status IS 'Current status: watched, saved, or hidden';
COMMENT ON COLUMN user_movies.watch_count IS 'Number of times user has watched this movie';
