"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  Search,
  Star,
  Film,
  Zap,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import MovieCard from "@/components/MovieCard";
import WatchlistButton from "@/components/WatchlistButton";
import { api } from "@/services/api";
import { MovieDetail, RecommendationItem } from "@/types/movie";

function RecommendationsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const titleParam = searchParams.get("title") || "The Dark Knight";

  const [selectedTitle, setSelectedTitle] = useState(titleParam);
  const [searchInput, setSearchInput] = useState(titleParam);
  const [allTitles, setAllTitles] = useState<string[]>([]);
  const [titleSuggestions, setTitleSuggestions] = useState<string[]>([]);

  const [currentMovie, setCurrentMovie] = useState<MovieDetail | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load all titles for autocomplete
  useEffect(() => {
    api.getAllTitles().then(setAllTitles).catch(() => {});
  }, []);

  // Update suggestions on input change
  useEffect(() => {
    if (!searchInput.trim() || searchInput.length < 2) {
      setTitleSuggestions([]);
      return;
    }
    const clean = searchInput.trim().toLowerCase();
    const matched = allTitles.filter((t) => t.toLowerCase().includes(clean)).slice(0, 8);
    setTitleSuggestions(matched);
  }, [searchInput, allTitles]);

  // Sync titleParam
  useEffect(() => {
    if (titleParam && titleParam !== selectedTitle) {
      setSelectedTitle(titleParam);
      setSearchInput(titleParam);
    }
  }, [titleParam]);

  // Load movie details & recommendations
  useEffect(() => {
    if (!selectedTitle) return;

    setLoading(true);
    setError(null);

    Promise.all([
      api.searchMovies(selectedTitle).then((res) => {
        if (res.length > 0) {
          return api.getMovieById(res[0].movie_id);
        }
        return null;
      }),
      api.getRecommendationsByTitle(selectedTitle, 5),
    ])
      .then(([movieRes, recsRes]) => {
        setCurrentMovie(movieRes);
        setRecommendations(recsRes);
      })
      .catch((err: any) => {
        console.error("Recommendation error:", err);
        setError(err.message || "Failed to generate recommendations for this title.");
      })
      .finally(() => setLoading(false));
  }, [selectedTitle]);

  const handleSelectMovie = (title: string) => {
    setSearchInput(title);
    setTitleSuggestions([]);
    setSelectedTitle(title);
    router.push(`/recommendations?title=${encodeURIComponent(title)}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      handleSelectMovie(searchInput.trim());
    }
  };

  const popularQuickPicks = [
    "The Dark Knight",
    "Inception",
    "Interstellar",
    "Pulp Fiction",
    "Avatar",
    "Gladiator",
    "The Matrix",
    "Fight Club",
    "The Godfather",
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-violet-600/15 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          <span>Vector Similarity Engine</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          AI Recommendation Studio
        </h1>
        <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
          Select or search any movie across 4,800+ catalog titles to compute high-dimensional
          Cosine Similarity distances and uncover the closest narrative matches.
        </p>
      </div>

      {/* Movie Search & Autocomplete Box */}
      <div className="max-w-2xl mx-auto relative">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Type any movie title (e.g. Avatar, Inception, Gladiator)..."
            className="w-full bg-gray-900 border border-gray-700/80 rounded-2xl pl-12 pr-32 py-3.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 shadow-xl"
          />
          <button
            type="submit"
            className="btn-primary absolute right-2 top-2 bottom-2 px-5 rounded-xl font-bold text-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" /> Find Similar
          </button>
        </form>

        {/* Autocomplete Dropdown */}
        {titleSuggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-[#111827] border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-gray-800">
            {titleSuggestions.map((t) => (
              <div
                key={t}
                onClick={() => handleSelectMovie(t)}
                className="px-4 py-2.5 text-sm text-gray-200 hover:bg-violet-600/20 hover:text-white cursor-pointer transition-colors flex items-center gap-2"
              >
                <Film className="w-4 h-4 text-gray-500" />
                {t}
              </div>
            ))}
          </div>
        )}

        {/* Quick Pick Trending Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
          <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mr-1">
            Trending:
          </span>
          {popularQuickPicks.map((qp) => (
            <button
              key={qp}
              onClick={() => handleSelectMovie(qp)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                selectedTitle.toLowerCase() === qp.toLowerCase()
                  ? "bg-violet-600 text-white font-bold"
                  : "bg-gray-900/80 hover:bg-gray-800 text-gray-300 border border-gray-800"
              }`}
            >
              {qp}
            </button>
          ))}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="max-w-xl mx-auto p-4 rounded-xl bg-red-950/40 border border-red-500/30 text-center">
          <p className="text-xs text-red-300 font-semibold">{error}</p>
        </div>
      )}

      {/* Selected Movie Billboard Spotlight */}
      {currentMovie && !loading && (
        <div className="relative rounded-2xl overflow-hidden border border-gray-800 bg-[#0e121c] shadow-2xl">
          {/* Backdrop Image with gradient overlay */}
          {currentMovie.backdrop_url && (
            <div
              className="absolute inset-0 bg-cover bg-center opacity-30 filter brightness-75 -z-0"
              style={{ backgroundImage: `url(${currentMovie.backdrop_url})` }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#080B12] via-[#080B12]/90 to-transparent -z-0" />

          <div className="relative z-10 p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-center md:items-start">
            {/* Poster */}
            <div className="w-40 sm:w-48 aspect-[2/3] rounded-xl overflow-hidden bg-gray-900 flex-shrink-0 shadow-2xl border border-white/10">
              {currentMovie.poster_url ? (
                <img
                  src={currentMovie.poster_url}
                  alt={currentMovie.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-600">
                  <Film className="w-10 h-10" />
                </div>
              )}
            </div>

            {/* Movie Info */}
            <div className="flex-1 space-y-3 text-center md:text-left">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-violet-600/30 border border-violet-500/40 text-violet-300 text-xs font-bold uppercase tracking-wider">
                  Active Reference Title
                </span>
                <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                  <Star className="w-3 h-3 fill-amber-400" />
                  {currentMovie.vote_average.toFixed(1)}
                </span>
                <span className="text-xs text-gray-400">{currentMovie.release_year}</span>
                {currentMovie.runtime && (
                  <span className="text-xs text-gray-400">• {currentMovie.runtime}</span>
                )}
              </div>

              {currentMovie.tagline && (
                <p className="text-xs italic text-gray-400">&ldquo;{currentMovie.tagline}&rdquo;</p>
              )}

              <h2 className="text-2xl sm:text-3xl font-black text-white">{currentMovie.title}</h2>

              {currentMovie.genres && (
                <div className="flex flex-wrap justify-center md:justify-start gap-1.5">
                  {currentMovie.genres.map((g) => (
                    <span
                      key={g}
                      className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700"
                    >
                      {g}
                    </span>
                  ))}
                </div>
              )}

              <p className="text-xs sm:text-sm text-gray-300 line-clamp-3 leading-relaxed max-w-3xl">
                {currentMovie.overview || "No synopsis available."}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-gray-400">
                {currentMovie.director && (
                  <p>
                    <strong className="text-white">Director:</strong> {currentMovie.director}
                  </p>
                )}
                {currentMovie.cast && currentMovie.cast.length > 0 && (
                  <p>
                    <strong className="text-white">Starring:</strong>{" "}
                    {currentMovie.cast.slice(0, 3).join(", ")}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <Link
                  href={`/movies/${currentMovie.movie_id}`}
                  className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-xs font-bold text-white transition-colors"
                >
                  Full Movie Details
                </Link>
                <WatchlistButton movie={currentMovie} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recommendations Results Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-400" />
              Top 5 Vector Recommendations
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Ranked in descending order of Cosine Similarity calculated over 5,000 morphological
              tokens.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="aspect-[2/3] rounded-xl bg-gray-900/60 animate-pulse border border-gray-800"
              />
            ))}
          </div>
        ) : recommendations.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-5">
            {recommendations.map((rec) => (
              <MovieCard key={rec.movie_id} movie={rec} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center border border-dashed border-gray-800 rounded-2xl bg-gray-900/30">
            <p className="text-xs text-gray-400">No similar movies found for this selection.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function RecommendationsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-400">
          Loading recommendations...
        </div>
      }
    >
      <RecommendationsContent />
    </Suspense>
  );
}
