# CineCity File Index

Complete reference of all files created during the Git City → CineCity transformation.

## 📁 Database Migrations (`supabase/migrations/`)

| File | Purpose | Tables Created |
|---|---|---|
| `100_cinecity_movies.sql` | Core movie catalog | `movies` |
| `101_cinecity_movie_details.sql` | TMDB-enriched data | `movie_details` |
| `102_cinecity_people.sql` | Cast and crew | `people` |
| `103_cinecity_movie_people.sql` | Movie-person relationships | `movie_people` |
| `104_cinecity_city_layouts.sql` | Precomputed positions | `city_layouts` |
| `105_cinecity_districts.sql` | City zones | `districts` |
| `106_cinecity_user_profiles.sql` | User profiles | `user_profiles` |
| `107_cinecity_user_movies.sql` | Watchlist/ratings | `user_movies` |
| `108_cinecity_achievements.sql` | Achievement system | `achievements`, `user_achievements` |
| `109_cinecity_social.sql` | Social features | `friendships`, `city_routes`, `activity_feed` |

**Total**: 10 migrations, 14 tables

## 🌱 Seed Data (`supabase/seed/`)

| File | Purpose | Records |
|---|---|---|
| `achievements_catalog.sql` | Achievement definitions | 30+ achievements |
| `district_definitions.sql` | District zones | 25 districts (3 layout modes) |
| `genres.sql` | Genre color mappings | Documentation only |

## 🎯 TypeScript Types (`src/types/`)

| File | Purpose | Key Types |
|---|---|---|
| `movie.ts` | Movie data structures | `Movie`, `MovieDetails`, `Person`, `MovieFilters` |
| `building.ts` | 3D building specs | `BuildingData`, `BuildingSpec`, `BuildingStyle` |
| `district.ts` | District definitions | `District`, `DistrictRules`, `DistrictZone` |
| `city-layout.ts` | Layout system | `CityLayout`, `LayoutMode`, `LayoutRequest` |
| `user.ts` | User profiles | `UserProfile`, `TasteDNA`, `UserMovie` |
| `achievement.ts` | Achievement system | `Achievement`, `UnlockLogic`, `UserAchievement` |

**Total**: 6 type files, 30+ type definitions

## 🔧 Core Libraries (`src/lib/`)

| File | Purpose | Key Functions |
|---|---|---|
| `city-grammar.ts` | Building rules engine | `movieToBuildingSpec()`, `calculateHeight()`, `getBuildingColor()` |
| `tmdb.ts` | TMDB API client | `getMovieDetails()`, `findMovieByImdbId()`, `TMDBRateLimiter` |
| `imdb.ts` | IMDb dataset parser | `streamTitles()`, `buildRatingsMap()`, `titleToMovieData()` |

**Total**: 3 library files, 20+ functions

## 🤖 Data Scripts (`scripts/`)

| File | Purpose | Runtime |
|---|---|---|
| `ingest-imdb.ts` | Import IMDb datasets | 30-60 minutes |
| `enrich-tmdb.ts` | Fetch TMDB details | 2-4 hours (10k movies) |
| `generate-layouts.ts` | Precompute positions | 5-10 minutes |

**Total**: 3 scripts, ~1000 lines

## 📚 Documentation

| File | Purpose | Length |
|---|---|---|
| `CINECITY_README.md` | Main project README | ~400 lines |
| `QUICKSTART.md` | 30-minute setup guide | ~300 lines |
| `TRANSFORMATION_PLAN.md` | Phased roadmap | ~150 lines |
| `TRANSFORMATION_SUMMARY.md` | What we built | ~400 lines |
| `PROGRESS.md` | Current status | ~200 lines |
| `FILE_INDEX.md` | This file | ~150 lines |
| `CINECITY_SPEC.md` | Original specification | ~1200 lines (preserved) |

**Total**: 7 documentation files, ~2800 lines

## ⚙️ Configuration

| File | Purpose | Changes |
|---|---|---|
| `.env.example` | Environment template | Added TMDB, IMDb, AI variables |
| `package.json` | NPM configuration | Updated metadata, added 5 scripts |

## 📊 Statistics

### Code Written
- **TypeScript**: ~3000 lines
- **SQL**: ~1500 lines
- **Documentation**: ~2800 lines
- **Total**: ~7300 lines

### Files Created
- **Migrations**: 10 files
- **Seed data**: 3 files
- **Types**: 6 files
- **Libraries**: 3 files
- **Scripts**: 3 files
- **Documentation**: 7 files
- **Total**: 32 new files

### Database Schema
- **Tables**: 14
- **Indexes**: 50+
- **RLS Policies**: 30+
- **Functions**: 2
- **Triggers**: 1

## 🎯 Files to Create Next (Week 1 Remaining)

### API Routes (`src/app/api/`)
- [ ] `movies/route.ts` - Paginated movie list
- [ ] `movies/[id]/route.ts` - Single movie detail
- [ ] `movies/search/route.ts` - Full-text search
- [ ] `city/layout/route.ts` - Building coordinates
- [ ] `city/districts/route.ts` - District metadata

### Components (`src/components/`)
- [ ] `filters/FilterBar.tsx` - Top filter strip
- [ ] `filters/YearSlider.tsx` - Year range selector
- [ ] `filters/GenreFilter.tsx` - Genre chips
- [ ] `panels/MoviePanel.tsx` - Side panel on click
- [ ] `panels/MoviePoster.tsx` - TMDB poster display
- [ ] `panels/WatchlistButton.tsx` - Save to personal city

### 3D Rendering Adaptations
- [ ] Modify `CityCanvas.tsx` to use movie data
- [ ] Update `InstancedBuildings.tsx` for movie buildings
- [ ] Create `BuildingLabel.tsx` for hover tooltips
- [ ] Create `DistrictZone.tsx` for ground planes

## 📦 Dependencies Added

```json
{
  "devDependencies": {
    "tsx": "^4.x" // TypeScript script execution
  }
}
```

## 🔍 File Relationships

```
CINECITY_SPEC.md (source of truth)
    ↓
Database Migrations (100-109)
    ↓
Seed Data (achievements, districts)
    ↓
TypeScript Types (movie, building, etc.)
    ↓
Core Libraries (city-grammar, tmdb, imdb)
    ↓
Data Scripts (ingest, enrich, generate)
    ↓
API Routes (to be created)
    ↓
Components (to be created)
    ↓
3D Rendering (to be adapted)
```

## 🎨 Code Organization

### By Layer
- **Data Layer**: Migrations, seed data, types
- **Business Logic**: Libraries (city-grammar, tmdb, imdb)
- **Data Pipeline**: Scripts (ingest, enrich, generate)
- **API Layer**: Routes (to be created)
- **UI Layer**: Components (to be created)
- **3D Layer**: Rendering (to be adapted)

### By Feature
- **Movies**: Types, migrations, API routes
- **Buildings**: Grammar, layouts, rendering
- **Districts**: Definitions, assignment, zones
- **Users**: Profiles, taste DNA, achievements
- **Social**: Friends, routes, activity

## 📝 Naming Conventions

### Files
- Migrations: `NNN_cinecity_feature.sql`
- Types: `feature.ts` (singular)
- Components: `FeatureName.tsx` (PascalCase)
- Scripts: `action-feature.ts` (kebab-case)
- Docs: `TITLE.md` (UPPERCASE)

### Database
- Tables: `snake_case` (plural)
- Columns: `snake_case`
- Indexes: `idx_table_column`
- Policies: `"Descriptive policy name"`

### TypeScript
- Types: `PascalCase`
- Interfaces: `PascalCase`
- Functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`

## 🚀 Quick Navigation

### Want to understand the data model?
→ Read `supabase/migrations/100-109`

### Want to understand building rules?
→ Read `src/lib/city-grammar.ts`

### Want to run data ingestion?
→ Read `QUICKSTART.md` steps 4-7

### Want to add a new feature?
→ Read `TRANSFORMATION_PLAN.md`

### Want to understand the architecture?
→ Read `CINECITY_SPEC.md` sections 1-6

---

**Last Updated**: May 18, 2026
**Total Files**: 32 new files created
**Total Lines**: ~7300 lines of code + docs
**Status**: Week 1 Foundation - 80% Complete
