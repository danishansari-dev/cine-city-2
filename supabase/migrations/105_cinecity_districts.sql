-- CineCity Migration 105: Districts (City Zones)

CREATE TABLE IF NOT EXISTS districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  layout_key TEXT NOT NULL,
  center_x DECIMAL(10,2),
  center_z DECIMAL(10,2),
  radius DECIMAL(10,2),
  color_hex TEXT,
  label TEXT,
  description TEXT,
  rules JSONB, -- {genre:'Thriller', year_min:1990, year_max:1999}
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(layout_key, name)
);

-- Indexes
CREATE INDEX idx_districts_layout_key ON districts(layout_key);
CREATE INDEX idx_districts_rules ON districts USING GIN(rules);

-- Enable Row Level Security
ALTER TABLE districts ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Districts are viewable by everyone"
  ON districts FOR SELECT
  USING (true);

-- Only service role can modify
CREATE POLICY "Districts can only be modified by service role"
  ON districts FOR ALL
  USING (auth.role() = 'service_role');

-- Add foreign key constraint to city_layouts now that districts table exists
ALTER TABLE city_layouts 
  ADD CONSTRAINT fk_city_layouts_district 
  FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE SET NULL;

COMMENT ON TABLE districts IS 'Named zones in the city (e.g., "1990s Thriller Quarter", "Silent Era Ruins")';
COMMENT ON COLUMN districts.rules IS 'JSON rules defining which movies belong to this district';
