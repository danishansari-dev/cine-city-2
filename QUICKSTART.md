# CineCity Quick Start Guide

Get CineCity running in 30 minutes (excluding data download time).

## Prerequisites

- Node.js 18+ installed
- Supabase account (free tier: [supabase.com](https://supabase.com))
- TMDB API key (free: [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api))
- ~5GB disk space for IMDb datasets

## Step 1: Clone and Install (2 minutes)

```bash
cd git-city
npm install
```

## Step 2: Environment Setup (3 minutes)

```bash
# Windows
copy .env.example .env.local

# macOS/Linux
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Supabase (from Project Settings → API)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...

# TMDB (from themoviedb.org/settings/api)
TMDB_API_KEY=your_api_key_here

# IMDb data path
IMDB_DATA_DIR=./data/imdb
```

## Step 3: Database Setup (5 minutes)

### Option A: Supabase Dashboard (Recommended)

1. Go to your Supabase project → SQL Editor
2. Run migrations in order (100-109):
   - Copy content from `supabase/migrations/100_cinecity_movies.sql`
   - Click "Run"
   - Repeat for 101-109

3. Run seed files:
   - `supabase/seed/achievements_catalog.sql`
   - `supabase/seed/district_definitions.sql`

### Option B: Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

## Step 4: Download IMDb Data (10 minutes)

```bash
# Create directory
mkdir -p data/imdb
cd data/imdb

# Download datasets (Windows: use browser or curl)
curl -O https://datasets.imdbws.com/title.basics.tsv.gz
curl -O https://datasets.imdbws.com/title.ratings.tsv.gz
curl -O https://datasets.imdbws.com/title.crew.tsv.gz
curl -O https://datasets.imdbws.com/name.basics.tsv.gz

# Extract (Windows: use 7-Zip or WinRAR)
gunzip *.gz

cd ../..
```

**File sizes:**
- title.basics.tsv: ~800MB
- title.ratings.tsv: ~25MB
- title.crew.tsv: ~300MB
- name.basics.tsv: ~700MB

## Step 5: Ingest Data (30-60 minutes)

```bash
# Import IMDb data
npm run ingest:imdb

# Expected output:
# ✅ Inserted: 500,000+ movies
# ⏱️  Time: 30-60 minutes
```

**What it does:**
- Parses IMDb TSV files
- Filters movies (excludes adult content, requires ratings)
- Inserts into Supabase `movies` table

## Step 6: Enrich with TMDB (2-4 hours)

```bash
# Enrich top 10,000 movies
npm run enrich:tmdb -- --limit=10000

# For faster testing, start with 100:
npm run enrich:tmdb -- --limit=100
```

**What it does:**
- Fetches posters, overviews, trailers from TMDB
- Rate-limited to 40 requests/10 seconds
- Prioritizes high vote-count movies

**Time estimates:**
- 100 movies: ~3 minutes
- 1,000 movies: ~30 minutes
- 10,000 movies: ~4 hours

## Step 7: Generate City Layouts (5-10 minutes)

```bash
npm run generate:layouts
```

**What it does:**
- Applies building grammar rules
- Assigns movies to districts
- Computes x,z coordinates
- Stores in `city_layouts` table

## Step 8: Run Development Server (1 minute)

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001)

## 🎉 You're Done!

You should now see:
- A 3D city with buildings representing movies
- Buildings colored by genre
- Buildings sized by rating + popularity
- Districts organized by decade/genre/language

## Quick Testing Checklist

- [ ] City loads with buildings visible
- [ ] Can fly through the city with mouse
- [ ] Buildings have different colors (genres)
- [ ] Buildings have different heights (ratings)
- [ ] Can click a building (movie panel opens)
- [ ] Movie panel shows title, year, poster
- [ ] Filters work (year slider, genre chips)

## Troubleshooting

### "No buildings visible"
- Check browser console for errors
- Verify `city_layouts` table has data: `SELECT COUNT(*) FROM city_layouts;`
- Try regenerating layouts: `npm run generate:layouts`

### "TMDB enrichment failing"
- Verify TMDB_API_KEY is correct
- Check rate limit (40 req/10s)
- Try with smaller limit: `npm run enrich:tmdb -- --limit=10`

### "IMDb ingestion slow"
- Normal! Processing 500k+ movies takes time
- Check progress in console
- Can interrupt and resume (uses upsert)

### "Database connection error"
- Verify Supabase credentials in `.env.local`
- Check project is not paused (free tier auto-pauses after 7 days inactivity)
- Verify service role key (not anon key) for scripts

## Next Steps

1. **Customize building colors**: Edit `src/lib/city-grammar.ts`
2. **Add more districts**: Insert into `districts` table
3. **Create achievements**: Add to `achievements` table
4. **Build UI components**: Start with `src/components/filters/`
5. **Add authentication**: Enable Supabase Auth providers

## Performance Tips

### For Development
- Start with 100-1000 movies enriched
- Use `--limit` flag on scripts
- Test with single layout mode: `npm run generate:layouts -- --mode=time`

### For Production
- Enrich 10k-50k movies (most popular)
- Enable Supabase connection pooling
- Use Vercel Edge Functions for API routes
- Add Redis caching for layout queries

## Data Pipeline Summary

```
IMDb Datasets (TSV)
    ↓ (ingest-imdb.ts)
Supabase movies table
    ↓ (enrich-tmdb.ts)
Supabase movie_details table
    ↓ (generate-layouts.ts)
Supabase city_layouts table
    ↓ (API routes)
3D City Rendering
```

## Estimated Total Time

- **Minimal setup** (100 movies): ~45 minutes
- **Standard setup** (10k movies): ~5 hours
- **Full setup** (500k movies): ~8-12 hours

Most time is spent on TMDB enrichment (rate-limited). You can start developing with just 100 movies enriched!

---

**Need help?** Check `CINECITY_README.md` for detailed documentation.
