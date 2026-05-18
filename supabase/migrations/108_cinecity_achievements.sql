-- CineCity Migration 108: Achievements System

CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  category TEXT, -- 'explorer','curator','historian','secret'
  rarity TEXT, -- 'common','rare','legendary','secret'
  is_hidden BOOLEAN DEFAULT false,
  unlock_logic JSONB, -- Rules for server-side unlock check
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_achievements (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, achievement_id)
);

-- Indexes
CREATE INDEX idx_achievements_category ON achievements(category);
CREATE INDEX idx_achievements_rarity ON achievements(rarity);
CREATE INDEX idx_user_achievements_user ON user_achievements(user_id);
CREATE INDEX idx_user_achievements_unlocked ON user_achievements(unlocked_at DESC);

-- Enable Row Level Security
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;

-- Public read access to achievements (except hidden ones)
CREATE POLICY "Public achievements are viewable by everyone"
  ON achievements FOR SELECT
  USING (is_hidden = false OR auth.uid() IS NOT NULL);

-- Users can view their own unlocked achievements
CREATE POLICY "Users can view own achievements"
  ON user_achievements FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can unlock achievements (via API)
CREATE POLICY "Achievements can only be unlocked by service role"
  ON user_achievements FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

COMMENT ON TABLE achievements IS 'Achievement catalog with unlock conditions';
COMMENT ON TABLE user_achievements IS 'Achievements unlocked by users';
COMMENT ON COLUMN achievements.unlock_logic IS 'JSON rules defining unlock conditions';
