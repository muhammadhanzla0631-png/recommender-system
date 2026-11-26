"use client";

import { useState, useEffect } from "react";
import { Bookmark } from "lucide-react";
import { api } from "@/services/api";
import { MovieSummary } from "@/types/movie";

interface WatchlistButtonProps {
  movie: MovieSummary;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function WatchlistButton({
  movie,
  className = "",
  size = "md",
}: WatchlistButtonProps) {
  const [inWatchlist, setInWatchlist] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .checkWatchlist(movie.movie_id)
      .then((res) => {
        if (mounted) setInWatchlist(res.in_watchlist);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [movie.movie_id]);

  const toggleWatchlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (loading) return;

    setLoading(true);
    try {
      if (inWatchlist) {
        await api.removeFromWatchlist(movie.movie_id);
        setInWatchlist(false);
      } else {
        await api.addToWatchlist({
          movie_id: movie.movie_id,
          title: movie.title,
          poster_path: movie.poster_url,
          backdrop_path: movie.backdrop_url,
          vote_average: movie.vote_average,
          release_year: movie.release_year,
          genres: movie.genres?.join(", "),
          overview: movie.overview,
        });
        setInWatchlist(true);
      }
    } catch (err) {
      console.error("Watchlist action failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const iconSize = size === "sm" ? "w-3.5 h-3.5" : size === "lg" ? "w-5 h-5" : "w-4 h-4";
  const btnPadding = size === "sm" ? "p-1.5" : size === "lg" ? "p-2.5" : "p-2";

  return (
    <button
      onClick={toggleWatchlist}
      disabled={loading}
      aria-label={inWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
      className={`rounded-full transition-all flex items-center justify-center ${btnPadding} ${
        inWatchlist
          ? "bg-violet-600 text-white shadow-lg shadow-violet-600/40"
          : "bg-gray-900/80 backdrop-blur-md text-gray-300 hover:text-white hover:bg-gray-800 border border-white/10"
      } ${className}`}
    >
      <Bookmark className={`${iconSize} ${inWatchlist ? "fill-current" : ""}`} />
    </button>
  );
}
