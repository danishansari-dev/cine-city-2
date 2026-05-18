# CineCity

**Your taste builds a city.**

CineCity is a 3D explorable movie city where every film ever made becomes a building. Discover movies by flying through a living skyline, filtered by year, genre, language, country, rating, and mood. Each building opens a rich movie panel with details, trailers, and recommendations.

> **Forked from:** [Git City](https://github.com/srizzon/git-city) by Samuel Rizzon (AGPL-3.0)

## ✨ Features

- **3D Movie City** — Every movie is a building. Height = popularity + rating. Color = genre. Style = era.
- **Free Flight Mode** — Fly through decades, genres, and languages with smooth camera controls
- **Smart Filters** — Year range, genres, languages, countries, ratings, and mood tags
- **District Zones** — Explore themed neighborhoods: Silent Era Ruins, Neon Arcade District, Bollywood Heights
- **Landmark Buildings** — Exceptional films (rating ≥ 8.5, votes ≥ 500k) stand taller with golden rims
- **Personal City** — Your watched/saved movies build your unique skyline
- **Taste DNA** — AI-computed taste genome based on your viewing history
- **AI Recommendations** — Comfort, Explorer, Deep Cut, and Challenge modes
- **Achievements** — Unlock badges for exploration, curation, and hidden discoveries
- **Social Features** — Share your city, compare with friends, create discovery routes
- **Easter Eggs** — Hidden districts, secret codes, and special unlocks

## 🎬 How It Works

### Building Grammar

| Movie Attribute | Affects | Formula |
|---|---|---|
| Vote count + Rating | Height | `base(4) + (votes/50k)*20 + (rating/10)*10` |
| Runtime | Width | `1.5 + (runtime/300)*2` |
| Genre | Color | Drama=blue, Action=red, Horror=purple, etc. |
| Year | Style | Pre-1930=silhouette, 1980s=neon-glass, 2020+=hypermodern |
| Rating + Popularity | Lit windows | Higher rated films have more glowing windows |

### Districts

**Time Map:**
- Silent Era Ruins (pre-1930)
- Classic Hollywood Boulevards (1930-1959)
- New Wave Quarter (1960-1979)
- Neon Arcade District (1980-1989)
- Grunge Towers (1990-1999)
- Digital Downtown (2000-2009)
- Streaming Sprawl (2010-2019)
- New Frontier Zone (2020+)

**Genre Map:**
- Drama District, Action Quarter, Comedy Commons, Horror Heights, Sci-Fi Sector, etc.

**Language Map:**
- Central Metropolis (English), Gangnam Spire (Korean), Left Bank Quarter (French), Akihabara Ward (Japanese), etc.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account (free tier works)
- TMDB API key (free, get from [themoviedb.org](https://www.themoviedb.org/settings/api))
- IMDb datasets (free, download from [datasets.imdbws.com](https://datasets.imdbws.com/))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/cinecity.git
cd cinecity

# Install dependencies
npm install

# Set up environment variables
copy .env.example .env.local  # Windows
# OR
cp .env.example .env.local    # macOS/Linux

# Edit .env.local with your keys
```

### Database Setup

1. Create a Supabase project
2. Run migrations in order:

```bash
# In Supabase SQL Editor, run migrations 100-109 in order
# Or use Supabase CLI:
supabase db push
```

3. Seed initial data:

```bash
# Run seed files in Supabase SQL Editor
# - supabase/seed/achievements_catalog.sql
# - supabase/seed/district_definitions.sql
```

### Data Ingestion

#### Step 1: Download IMDb Datasets

```bash
# Create data directory
mkdir -p data/imdb
cd data/imdb

# Download datasets (Windows: use browser or curl)
curl -O https://datasets.imdbws.com/title.basics.tsv.gz
curl -O https://datasets.imdbws.com/title.ratings.tsv.gz
curl -O https://datasets.imdbws.com/title.crew.tsv.gz
curl -O https://datasets.imdbws.com/name.basics.tsv.gz

# Extract
gunzip *.gz
cd ../..
```

#### Step 2: Ingest IMDb Data

```bash
# Run the ingestion script
npm run ingest:imdb

# This will:
# - Parse IMDb TSV files
# - Filter movies (exclude adult, require year)
# - Insert into movies table
# - Takes ~30-60 minutes for full dataset
```

#### Step 3: Enrich with TMDB

```bash
# Enrich top movies with TMDB data
npm run enrich:tmdb

# This will:
# - Fetch posters, overviews, trailers
# - Rate-limited to 40 req/10s
# - Prioritizes high vote-count movies
# - Takes several hours for 10k+ movies
```

#### Step 4: Generate City Layouts

```bash
# Precompute building positions
npm run generate:layouts

# This will:
# - Apply building grammar rules
# - Assign districts
# - Compute x,z coordinates
# - Store in city_layouts table
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001)

## 📁 Project Structure

```
cinecity/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── city/              # Main 3D city view
│   │   ├── movie/[id]/        # Movie detail pages
│   │   ├── profile/[username]/ # User profiles
│   │   └── api/               # API routes
│   ├── components/
│   │   ├── city/              # 3D rendering (from Git City)
│   │   ├── filters/           # Filter UI
│   │   ├── panels/            # Movie panels
│   │   └── ui/                # Shared UI
│   ├── lib/
│   │   ├── city-grammar.ts    # Building rules
│   │   ├── tmdb.ts            # TMDB API client
│   │   ├── imdb.ts            # IMDb dataset reader
│   │   └── supabase*.ts       # Database client
│   └── types/                 # TypeScript definitions
├── supabase/
│   ├── migrations/            # Database schema
│   └── seed/                  # Initial data
├── scripts/
│   ├── ingest-imdb.ts         # IMDb ingestion
│   ├── enrich-tmdb.ts         # TMDB enrichment
│   └── generate-layouts.ts    # Layout generation
└── public/                    # Static assets
```

## 🎨 Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **3D Engine:** Three.js via React Three Fiber + Drei
- **Database:** Supabase (PostgreSQL, Auth, RLS)
- **Data Sources:** IMDb Datasets + TMDB API
- **Styling:** Tailwind CSS v4
- **Deployment:** Vercel

## 🔧 Scripts

```bash
npm run dev              # Start dev server
npm run build            # Production build
npm run ingest:imdb      # Import IMDb datasets
npm run enrich:tmdb      # Fetch TMDB details
npm run generate:layouts # Precompute city layouts
npm run seed:achievements # Seed achievement catalog
npm run seed:districts   # Seed district definitions
```

## 🎯 Roadmap

### MVP (Week 1-4)
- [x] Database schema
- [x] IMDb + TMDB ingestion
- [ ] 3D city rendering
- [ ] Basic filters
- [ ] Movie panels
- [ ] User authentication
- [ ] Watchlist/ratings
- [ ] Achievement system

### Post-Launch
- [ ] Social features (friends, compatibility)
- [ ] Advanced AI routes
- [ ] Compare mode
- [ ] Seasonal events
- [ ] Mobile app (React Native + R3F)
- [ ] Creator/curator tools

## 📝 License

AGPL-3.0 — You can use and modify CineCity, but any public deployment must share the source code.

Forked from [Git City](https://github.com/srizzon/git-city) by Samuel Rizzon.

## 🙏 Credits

- **Original Concept:** Git City by [@samuelrizzondev](https://x.com/samuelrizzondev)
- **Data Sources:** IMDb Datasets, The Movie Database (TMDB)
- **3D Engine:** Three.js, React Three Fiber
- **Inspiration:** Every cinephile who's ever dreamed of walking through film history

---

**Built with ❤️ for movie lovers**
