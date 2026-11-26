"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2, Film, Compass, Star } from "lucide-react";
import { api } from "@/services/api";
import { WatchlistItem } from "@/types/movie";

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWatchlist = () => {
    setLoading(true);
    api
      .getWatchlist()
      .then(setWatchlist)
      .catch((err) => console.error("Error loading watchlist:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadWatchlist();
  }, []);

  const handleRemove = async (movieId: number) => {
    try {
      await api.removeFromWatchlist(movieId);
      setWatchlist((prev) => prev.filter((item) => item.movie_id !== movieId));
    } catch (err) {
      console.error("Error removing from watchlist:", err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-800 pb-6">
        <div>
          <span className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Bookmark className="w-4 h-4 fill-violet-400" /> Saved Library
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            My Watchlist
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Films bookmarked for future viewing, stored persistently in SQLite.
          </p>
        </div>

        <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-gray-900 border border-gray-800 text-gray-300">
          Saved Films: <span className="text-white font-bold">{watchlist.length}</span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="aspect-[2/3] rounded-xl bg-gray-900/60 animate-pulse border border-gray-800"
            />
          ))}
        </div>
      ) : watchlist.length === 0 ? (
        /* Empty State */
        <div className="py-20 text-center max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gray-900 border border-gray-800 flex items-center justify-center mx-auto text-gray-500">
            <Bookmark className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white">Your watchlist is empty</h2>
          <p className="text-xs text-gray-400 leading-relaxed">
            You haven&apos;t added any movies yet. Browse the catalog or search for your favorite
            titles and click the bookmark icon to save them here.
          </p>
          <Link
            href="/discover"
            className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs shadow-lg shadow-violet-600/30"
          >
            <Compass className="w-4 h-4" /> Explore Catalog
          </Link>
        </div>
      ) : (
        /* Watchlist Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
          {watchlist.map((item) => (
            <div
              key={item.id}
              className="group relative rounded-xl overflow-hidden glass-card flex flex-col bg-[#111827]/80"
            >
              <Link href={`/movies/${item.movie_id}`} className="relative aspect-[2/3] w-full block bg-gray-900">
                {item.poster_path ? (
                  <img
                    src={item.poster_path}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600">
                    <Film className="w-8 h-8" />
                  </div>
                )}

                {/* Rating Badge */}
                <div className="absolute top-2.5 left-2.5 bg-black/75 backdrop-blur-md border border-amber-500/30 text-amber-400 text-[11px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-md">
                  <Star className="w-3 h-3 fill-amber-400" />
                  {item.vote_average.toFixed(1)}
                </div>

                {/* Remove button */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleRemove(item.movie_id);
                  }}
                  title="Remove from Watchlist"
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-red-600/80 hover:bg-red-600 text-white shadow-md transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </Link>

              <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                <div>
                  <span className="text-[10px] text-gray-400">{item.release_year || "N/A"}</span>
                  <Link href={`/movies/${item.movie_id}`} className="block">
                    <h3 className="font-bold text-xs text-white group-hover:text-violet-400 transition-colors truncate">
                      {item.title}
                    </h3>
                  </Link>
                </div>

                <div className="pt-2 border-t border-gray-800">
                  <Link
                    href={`/recommendations?title=${encodeURIComponent(item.title)}`}
                    className="block text-center text-[10px] font-semibold py-1 rounded bg-violet-600/20 text-violet-300 hover:bg-violet-600/30 transition-colors"
                  >
                    Find Similar
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
