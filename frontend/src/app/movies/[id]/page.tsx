"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Star,
  Film,
  Sparkles,
  ArrowLeft,
  DollarSign,
  Calendar,
  Clock,
  Play,
  Share2,
} from "lucide-react";
import MovieCard from "@/components/MovieCard";
import WatchlistButton from "@/components/WatchlistButton";
import { api } from "@/services/api";
import { MovieDetail, RecommendationItem } from "@/types/movie";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function MovieDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const movieId = parseInt(resolvedParams.id, 10);
  const router = useRouter();

  const [movie, setMovie] = useState<MovieDetail | null>(null);
  const [similarMovies, setSimilarMovies] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    if (!movieId) return;

    setLoading(true);
    setError(null);

    Promise.all([
      api.getMovieById(movieId),
      api.getSimilarById(movieId, 6),
    ])
      .then(([movieRes, similarRes]) => {
        setMovie(movieRes);
        setSimilarMovies(similarRes);
      })
      .catch((err) => {
        console.error("Failed to load movie details:", err);
        setError("Movie details could not be retrieved from the catalog.");
      })
      .finally(() => setLoading(false));
  }, [movieId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center text-gray-400">
        <div className="w-12 h-12 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-xs uppercase tracking-wider font-semibold">Loading Movie Metadata...</p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <p className="text-sm text-red-400 font-semibold">{error || "Movie not found"}</p>
        <Link
          href="/discover"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gray-800 text-xs text-white"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Discover
        </Link>
      </div>
    );
  }

  const budgetStr = movie.budget > 0 ? `$${movie.budget.toLocaleString()}` : "Undisclosed";
  const revenueStr = movie.revenue > 0 ? `$${movie.revenue.toLocaleString()}` : "Undisclosed";

  // Extract YouTube ID if trailer_url exists
  let youtubeEmbedUrl: string | null = null;
  if (movie.trailer_url) {
    const match = movie.trailer_url.match(/(?:v=|youtu\.be\/)([\w-]+)/);
    if (match && match[1]) {
      youtubeEmbedUrl = `https://www.youtube.com/embed/${match[1]}?autoplay=1`;
    }
  }

  return (
    <div className="space-y-12 pb-16">
      {/* Back Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Previous
        </button>
      </div>

      {/* Cinematic Widescreen Billboard */}
      <section className="relative overflow-hidden border-y border-gray-800 bg-[#0a0d17]">
        {/* Backdrop Image */}
        {movie.backdrop_url && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-30 filter brightness-70"
            style={{ backgroundImage: `url(${movie.backdrop_url})` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#080B12] via-[#080B12]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080B12] via-transparent to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">
            {/* Poster Card */}
            <div className="w-56 sm:w-64 aspect-[2/3] rounded-2xl overflow-hidden bg-gray-900 flex-shrink-0 shadow-2xl border border-white/10">
              {movie.poster_url ? (
                <img src={movie.poster_url} alt={movie.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-600">
                  <Film className="w-12 h-12" />
                </div>
              )}
            </div>

            {/* Movie Header Info */}
            <div className="flex-1 space-y-4 text-center md:text-left">
              {movie.tagline && (
                <p className="text-xs sm:text-sm italic text-violet-300 font-medium">
                  &ldquo;{movie.tagline}&rdquo;
                </p>
              )}

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
                {movie.title}
              </h1>

              {/* Badges Row */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <span className="flex items-center gap-1 text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded-md shadow-sm">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  {movie.vote_average.toFixed(1)}{" "}
                  <span className="text-[10px] text-gray-400 font-normal">
                    ({movie.vote_count.toLocaleString()} votes)
                  </span>
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-gray-800 text-gray-300 border border-gray-700 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-gray-400" /> {movie.release_year || "N/A"}
                </span>
                {movie.runtime && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-gray-800 text-gray-300 border border-gray-700 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-gray-400" /> {movie.runtime}
                  </span>
                )}
              </div>

              {/* Genres */}
              {movie.genres && (
                <div className="flex flex-wrap justify-center md:justify-start gap-1.5 pt-1">
                  {movie.genres.map((g) => (
                    <Link
                      key={g}
                      href={`/discover?genre=${encodeURIComponent(g)}`}
                      className="text-xs font-medium px-2.5 py-1 rounded-full bg-violet-600/15 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 transition-colors"
                    >
                      {g}
                    </Link>
                  ))}
                </div>
              )}

              {/* Storyline Overview */}
              <div className="pt-2">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                  Storyline Synopsis
                </h3>
                <p className="text-sm text-gray-200 leading-relaxed max-w-3xl">
                  {movie.overview || "No synopsis recorded in TMDB dataset."}
                </p>
              </div>

              {/* Primary Actions */}
              <div className="pt-4 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <Link
                  href={`/recommendations?title=${encodeURIComponent(movie.title)}`}
                  className="btn-primary px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-violet-600/30"
                >
                  <Sparkles className="w-4 h-4" /> Find Similar Movies
                </Link>

                {youtubeEmbedUrl && (
                  <button
                    onClick={() => setShowTrailer(!showTrailer)}
                    className="px-5 py-2.5 rounded-xl font-bold text-xs bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 transition-all flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    {showTrailer ? "Close Trailer" : "Watch Official Trailer"}
                  </button>
                )}

                <WatchlistButton movie={movie} size="lg" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Embedded YouTube Trailer Modal/Section */}
      {showTrailer && youtubeEmbedUrl && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl overflow-hidden border border-red-500/30 bg-black aspect-video shadow-2xl">
            <iframe
              src={youtubeEmbedUrl}
              title={`${movie.title} Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </section>
      )}

      {/* Production Details & Meta Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Director & Cast */}
          <div className="glass-card p-6 rounded-2xl md:col-span-2 space-y-4">
            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                Director
              </span>
              <p className="text-base font-bold text-white mt-0.5">{movie.director || "Unknown"}</p>
            </div>

            <div>
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                Top Billing Cast
              </span>
              <div className="flex flex-wrap gap-2 mt-2">
                {movie.cast && movie.cast.length > 0 ? (
                  movie.cast.map((actor) => (
                    <span
                      key={actor}
                      className="text-xs px-2.5 py-1 rounded-lg bg-gray-800/80 text-gray-300 border border-gray-700/60"
                    >
                      {actor}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-gray-500">Cast information not listed.</p>
                )}
              </div>
            </div>

            {movie.keywords && movie.keywords.length > 0 && (
              <div>
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Thematic Tags
                </span>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {movie.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="text-[11px] text-gray-400 font-medium px-2 py-0.5 rounded bg-gray-900 border border-gray-800"
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Financials & Catalog Meta */}
          <div className="glass-card p-6 rounded-2xl md:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Box Office & Dataset Record
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Budget
                </span>
                <p className="text-sm font-bold text-white mt-0.5">{budgetStr}</p>
              </div>

              <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Revenue
                </span>
                <p className="text-sm font-bold text-emerald-400 mt-0.5">{revenueStr}</p>
              </div>

              <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  TMDB ID
                </span>
                <p className="text-sm font-bold text-white mt-0.5">{movie.movie_id}</p>
              </div>

              <div className="p-3 rounded-xl bg-gray-900/60 border border-gray-800">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                  Popularity Score
                </span>
                <p className="text-sm font-bold text-violet-400 mt-0.5">
                  {movie.popularity.toFixed(1)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Similar Movie Recommendations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6 border-b border-gray-800 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-400" />
              Similar Titles by Vector Math
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Mathematically closest titles evaluated via CountVectorizer and Cosine Similarity.
            </p>
          </div>
        </div>

        {similarMovies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-5">
            {similarMovies.map((sim) => (
              <MovieCard key={sim.movie_id} movie={sim} />
            ))}
          </div>
        ) : (
          <p className="text-xs text-gray-500">No similar movies recorded.</p>
        )}
      </section>
    </div>
  );
}
