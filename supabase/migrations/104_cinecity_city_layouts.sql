-- CineCity Migration 104: City Layouts (Precomputed Building Positions)

CREATE TABLE IF NOT EXISTS city_layouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  layout_key TEXT NOT NULL, -- 'time-map-v1', 'genre-map-v1', 'language-map-v1'
  movie_id UUID REFERENCES movies(id) ON DELETE CASCADE,
  x DECIMAL(10,2) NOT NULL,
  z DECIMAL(10,2) NOT NULL,
  building_height DECIMAL(6,2) NOT NULL,
  building_width DECIMAL(4,2) NOT NULL,
  building_depth DECIMAL(4,2) NOT NULL,
  color_hex TEXT NOT NULL,
  district_id UUID, -- References districts table (created in next migration)
  is_landmark BOOLEAN DEFAULT false,
  computed_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(layout_key, movie_id)
);

-- Indexes for efficient spatial queries
CREATE INDEX idx_city_layouts_key ON city_layouts(layout_key);
CREATE INDEX idx_city_layouts_movie ON city_layouts(movie_id);
CREATE INDEX idx_city_layouts_district ON city_layouts(district_id);
CREATE INDEX idx_city_layouts_landmark ON city_layouts(is_landmark) WHERE is_landmark = true;
CREATE INDEX idx_city_layouts_spatial ON city_layouts(layout_key, x, z);

-- Enable Row Level Security
ALTER TABLE city_layouts ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "City layouts are viewable by everyone"
  ON city_layouts FOR SELECT
  USING (true);

-- Only service role can modify
CREATE POLICY "City layouts can only be modified by service role"
  ON city_layouts FOR ALL
  USING (auth.role() = 'service_role');

COMMENT ON TABLE city_layouts IS 'Precomputed 3D building positions and properties for different city layout modes';
COMMENT ON COLUMN city_layouts.layout_key IS 'Layout algorithm identifier (time-based, genre-based, etc.)';
COMMENT ON COLUMN city_layouts.is_landmark IS 'True for exceptional films (rating >= 8.5, votes >= 500k)';
