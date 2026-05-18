-- CineCity Migration 109: Social Features

CREATE TABLE IF NOT EXISTS friendships (
  user_a UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  user_b UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending', -- 'pending','accepted','blocked'
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_a, user_b),
  CHECK (user_a < user_b) -- Ensure consistent ordering
);

CREATE TABLE IF NOT EXISTS city_routes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  movie_ids UUID[], -- Ordered array of movie IDs
  is_public BOOLEAN DEFAULT false,
  play_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS activity_feed (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL, -- 'watched','rated','route_created','achievement_unlocked'
  activity_data JSONB, -- Flexible data for different activity types
  is_public BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_friendships_user_a ON friendships(user_a);
CREATE INDEX idx_friendships_user_b ON friendships(user_b);
CREATE INDEX idx_friendships_status ON friendships(status);
CREATE INDEX idx_city_routes_creator ON city_routes(creator_id);
CREATE INDEX idx_city_routes_public ON city_routes(is_public) WHERE is_public = true;
CREATE INDEX idx_city_routes_play_count ON city_routes(play_count DESC);
CREATE INDEX idx_activity_feed_user ON activity_feed(user_id);
CREATE INDEX idx_activity_feed_created ON activity_feed(created_at DESC);
CREATE INDEX idx_activity_feed_public ON activity_feed(is_public) WHERE is_public = true;

-- Enable Row Level Security
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE city_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_feed ENABLE ROW LEVEL SECURITY;

-- Friendships policies
CREATE POLICY "Users can view own friendships"
  ON friendships FOR SELECT
  USING (auth.uid() = user_a OR auth.uid() = user_b);

CREATE POLICY "Users can manage own friendships"
  ON friendships FOR ALL
  USING (auth.uid() = user_a OR auth.uid() = user_b);

-- Routes policies
CREATE POLICY "Public routes are viewable by everyone"
  ON city_routes FOR SELECT
  USING (is_public = true OR auth.uid() = creator_id);

CREATE POLICY "Users can manage own routes"
  ON city_routes FOR ALL
  USING (auth.uid() = creator_id);

-- Activity feed policies
CREATE POLICY "Public activity is viewable by everyone"
  ON activity_feed FOR SELECT
  USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "Users can manage own activity"
  ON activity_feed FOR ALL
  USING (auth.uid() = user_id);

COMMENT ON TABLE friendships IS 'User friendship connections';
COMMENT ON TABLE city_routes IS 'User-created movie discovery routes';
COMMENT ON TABLE activity_feed IS 'Social activity stream';
