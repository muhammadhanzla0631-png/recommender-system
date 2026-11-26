# CineMatch AI — Professional Movie Recommendation & Discovery Platform

CineMatch AI is a full-stack, cinema-grade movie discovery and recommendation platform built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS**, **FastAPI**, **Scikit-Learn**, **NLTK**, and **SQLite**.

Powered by the **TMDB 5000 Movies & Credits** datasets, CineMatch AI synthesizes narrative plot synopses, genre taxonomies, thematic keywords, cast, and directors into a 5,000-dimensional sparse vector space, using **CountVectorizer** and **Cosine Similarity** to compute authentic mathematical recommendations in sub-second latency.

---

## ✨ Features

- **Dark Cinematic Aesthetic**: Luxury streaming-grade dark theme (`#080B12`, `#111827`, `#8B5CF6`, `#06B6D4`) with glassmorphic cards and Framer Motion micro-interactions.
- **100% Authentic AI Recommendations**: Employs the original 5,000-D CountVectorizer tokenization, morphological Porter Stemmer, and Cosine Similarity matrix. Calculates exact similarity match scores (e.g., 94% Match).
- **Official TMDB HD Posters & Backdrops**: Renders official high-resolution movie artwork and cinematic widescreen backdrops.
- **Official Embedded Trailers**: Stream movie trailers directly via integrated YouTube players.
- **Comprehensive Movie Discovery**:
  - Full catalog search across 4,806 titles.
  - Genre classification filtering (Action, Sci-Fi, Crime, Drama, etc.).
  - Multi-attribute sorting (Popularity, Highest Rated, Release Year, Title A-Z).
  - Responsive pagination.
- **Detailed Movie Pages**:
  - Widescreen billboard backdrop, storyline, top cast chips, director, keywords, and box office financials (Budget vs. Revenue).
  - Directly recommends similar titles for the inspected film.
- **Persistent Watchlists**: Add or remove favorite titles stored persistently via SQLite and SQLAlchemy.
- **Sub-Second Latency**: Precomputed vector cache (`similarity.npz` and `movies_data.pkl`) ensures `< 10ms` recommendation response times without re-stemming the corpus on requests.

---

## 🛠️ Project Structure

```text
recommender-system/
├── backend/
│   ├── main.py                  # FastAPI application entrypoint & CORS config
│   ├── database/
│   │   ├── database.py          # SQLite engine & SessionLocal
│   │   └── models.py            # SQLAlchemy Watchlist ORM model
│   ├── schemas/
│   │   └── movie.py             # Pydantic request & response models
│   ├── services/
│   │   ├── recommender.py       # Core ML recommendation engine & catalog service
│   │   └── tmdb_service.py      # Cached TMDB asset provider (posters, backdrops, trailers)
│   ├── routers/
│   │   ├── movies.py            # /api/movies endpoints (pagination, search, details)
│   │   ├── recommendations.py   # /api/recommendations endpoints
│   │   └── watchlist.py         # /api/watchlist endpoints (CRUD)
│   └── requirements.txt         # Backend Python dependencies
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx       # Root layout with Navbar and Footer
│   │   │   ├── page.tsx         # Home Featured landing page
│   │   │   ├── discover/        # Movie Discovery catalog page
│   │   │   ├── recommendations/ # AI Recommendation Studio
│   │   │   ├── movies/[id]/     # Comprehensive Movie Details page
│   │   │   ├── watchlist/       # Persistent Watchlist page
│   │   │   └── about/           # Architecture & ML whitepaper page
│   │   ├── components/
│   │   │   ├── Navbar.tsx       # Glassmorphism navigation bar
│   │   │   ├── Footer.tsx       # Modern footer with system metrics
│   │   │   ├── Hero.tsx         # Cinematic hero with live search
│   │   │   ├── MovieCard.tsx    # Responsive movie card with match score
│   │   │   ├── MovieGrid.tsx    # Grid layout container
│   │   │   ├── SearchBar.tsx    # Live debounced autocomplete search bar
│   │   │   └── WatchlistButton.tsx # SQLite bookmark toggle button
│   │   ├── services/
│   │   │   └── api.ts           # Centralized typed API client
│   │   └── types/
│   │       └── movie.ts         # TypeScript definitions
│   └── package.json             # Next.js 16 & React 19 dependencies
├── tmdb_5000_movies.csv         # TMDB 5,000 movies dataset
├── tmdb_5000_credits.csv        # TMDB 5,000 movie credits dataset
├── similarity.npz               # Precomputed Cosine Similarity matrix (4,806 x 4,806 float32)
├── movies_data.pkl              # Precomputed metadata dictionary and DataFrame
├── poster_cache.json            # Persistent asset cache for posters and backdrops
├── training.py                  # Core NLP pipeline and CountVectorizer logic
├── app.py                       # Legacy Streamlit interface (also preserved)
├── requirements.txt             # Unified Python dependencies
└── README.md                    # Project documentation
```

---

## 🚀 Getting Started

### 1. Install Dependencies

#### Python Backend
```bash
pip install -r requirements.txt
```

#### Next.js Frontend
```bash
cd frontend
npm install
cd ..
```

---

### 2. Launching the Application

Run the backend and frontend in separate terminal windows:

#### Terminal 1 — Start the FastAPI Backend
```bash
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```
- API will be accessible at: `http://localhost:8000`
- Interactive Swagger API Documentation: `http://localhost:8000/api/docs`

#### Terminal 2 — Start the Next.js Frontend
```bash
cd frontend
npm run dev
```
- Web Application will be live at: **`http://localhost:3000`**

---

## 📡 API Documentation & Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health status, model verification, and catalog size |
| `GET` | `/api/movies` | Paginated catalog (`page`, `limit`, `genre`, `sort_by`, `search`) |
| `GET` | `/api/movies/search?q=` | Live title autocomplete search |
| `GET` | `/api/movies/featured` | Curated top-billing catalog highlights |
| `GET` | `/api/movies/genres` | Unique list of all catalog genres |
| `GET` | `/api/movies/{movie_id}` | Comprehensive details for a specific movie ID |
| `GET` | `/api/movies/{movie_id}/similar` | Vector recommendations for a movie ID |
| `GET` | `/api/recommendations/{title}` | Core AI recommendations with exact Cosine Similarity scores |
| `GET` | `/api/watchlist` | Retrieve saved user favorites from SQLite |
| `POST` | `/api/watchlist` | Add a title to the persistent watchlist |
| `DELETE` | `/api/watchlist/{movie_id}` | Remove a title from the watchlist |

