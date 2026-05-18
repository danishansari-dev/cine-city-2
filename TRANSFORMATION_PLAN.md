# CineCity Transformation Plan

## Current Status: Starting Week 1 - Skeleton

### Phase 1: Foundation (Week 1)
- [x] Read and understand Git City codebase
- [ ] Set up Supabase schema (migrations 001-006)
- [ ] Create IMDb ingest script
- [ ] Create TMDB enrichment script
- [ ] Replace GitHub data source with movie data
- [ ] Basic filters (year + genre)
- [ ] Click building → MoviePanel

### Phase 2: City Aesthetics (Week 2)
- [ ] District zones
- [ ] Building grammar (color/height rules)
- [ ] Landmark buildings
- [ ] Search functionality
- [ ] Filter animations
- [ ] Mobile responsive

### Phase 3: User Identity (Week 3)
- [ ] User authentication
- [ ] Watchlist/ratings
- [ ] Personal city mode
- [ ] Taste DNA
- [ ] Profile pages

### Phase 4: Engagement (Week 4)
- [ ] Achievement system
- [ ] Easter eggs
- [ ] AI recommendations
- [ ] Share cards
- [ ] Monthly recap

## Files to Keep (DO NOT DELETE)
- src/components/CityCanvas.tsx
- src/components/InstancedBuildings.tsx
- src/components/CityScene.tsx (if exists)
- src/lib/supabase*.ts
- next.config.ts
- tailwind.config.ts
- .env.example (extend it)

## Files to Delete/Replace
- src/lib/github.ts → src/lib/tmdb.ts + src/lib/imdb.ts
- src/lib/raids.ts, dailies.ts, items.ts, xp.ts
- src/app/api/github/ → src/app/api/movies/
- All GitHub OAuth specific code

## Next Steps
1. Create database migrations
2. Set up data ingestion scripts
3. Create new API routes for movies
4. Adapt 3D rendering to use movie data
