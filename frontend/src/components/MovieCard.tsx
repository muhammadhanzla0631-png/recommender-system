"use client";

import Link from "next/link";
import { Star, Sparkles, Film, ArrowRight } from "lucide-react";
import { MovieSummary, RecommendationItem } from "@/types/movie";
import WatchlistButton from "@/components/WatchlistButton";

interface MovieCardProps {
  movie: MovieSummary | RecommendationItem;
  priority?: boolean;
}

export default function MovieCard({ movie, priority = false }: MovieCardProps) {
  const isRecommendation = "similarity_score" in movie;
  const recItem = isRecommendation ? (movie as RecommendationItem) : null;
  const voteStr = movie.vote_average > 0 ? movie.vote_average.toFixed(1) : "NR";

  return (
    <div className="group relative rounded-xl overflow-hidden glass-card flex flex-col h-full bg-[#111827]/80">
      {/* Poster Image Container */}
      <Link href={`/movies/${movie.movie_id}`} className="relative aspect-[2/3] w-full overflow-hidden block bg-gray-900">
        {movie.poster_url ? (
          <img
            src={movie.poster_url}
            alt={movie.title}
            loading={priority ? "eager" : "lazy"}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-between p-4 bg-gradient-to-br from-gray-900 to-gray-950 text-center">
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
              {movie.genres?.[0] || "Cinema"}
            </span>
            <div className="space-y-1">
              <Film className="w-8 h-8 text-gray-600 mx-auto" />
              <p className="font-bold text-sm text-gray-200 line-clamp-2">{movie.title}</p>
            </div>
            <span className="text-[10px] text-gray-500">{movie.release_year || "TMDB"}</span>
          </div>
        )}

        {/* Rating Badge Top-Left */}
        <div className="absolute top-2.5 left-2.5 bg-black/75 backdrop-blur-md border border-amber-500/30 text-amber-400 text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md">
          <Star className="w-3 h-3 fill-amber-400" />
          {voteStr}
        </div>

        {/* Watchlist Bookmark Button Top-Right */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <WatchlistButton movie={movie} size="sm" />
        </div>

        {/* AI Similarity Match Pill (if on Recommendation Page) */}
        {recItem && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-violet-950/90 backdrop-blur-md border border-violet-500/40 text-violet-200 text-[11px] font-bold px-2.5 py-1 rounded-md flex items-center justify-between shadow-lg">
            <span className="flex items-center gap-1 text-violet-400">
              <Sparkles className="w-3 h-3" />
              AI Match
            </span>
            <span className="text-white font-extrabold">{recItem.match_percentage}%</span>
          </div>
        )}
      </Link>

      {/* Card Content & Details */}
      <div className="p-3.5 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mb-1">
            <span>{movie.release_year || "N/A"}</span>
            {movie.runtime && movie.runtime !== "N/A" && (
              <>
                <span>•</span>
                <span>{movie.runtime}</span>
              </>
            )}
          </div>

          <Link href={`/movies/${movie.movie_id}`} className="block">
            <h3
              className="font-bold text-sm text-white group-hover:text-violet-400 transition-colors line-clamp-1"
              title={movie.title}
            >
              {movie.title}
            </h3>
          </Link>

          {movie.director && (
            <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">
              <span className="text-gray-500">Dir:</span> {movie.director}
            </p>
          )}

          {movie.genres && movie.genres.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {movie.genres.slice(0, 2).map((g) => (
                <span
                  key={g}
                  className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-gray-800 text-gray-300 border border-gray-700/50"
                >
                  {g}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Actions */}
        <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-gray-800/80">
          <Link
            href={`/movies/${movie.movie_id}`}
            className="text-center text-[11px] font-semibold py-1 px-2 rounded bg-gray-800/90 hover:bg-gray-700 text-gray-200 transition-colors"
          >
            Details
          </Link>
          <Link
            href={`/recommendations?title=${encodeURIComponent(movie.title)}`}
            className="text-center text-[11px] font-semibold py-1 px-2 rounded bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 transition-colors flex items-center justify-center gap-1"
          >
            Similar
          </Link>
        </div>
      </div>
    </div>
  );
}
