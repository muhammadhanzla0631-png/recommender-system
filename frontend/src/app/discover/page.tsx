"use client";

import { useEffect, useState, useTransition, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Compass, Filter, ArrowUpDown, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import MovieGrid from "@/components/MovieGrid";
import { api } from "@/services/api";
import { MovieSummary } from "@/types/movie";

function DiscoverContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [movies, setMovies] = useState<MovieSummary[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Filters state
  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const currentGenre = searchParams.get("genre") || "All";
  const currentSort = searchParams.get("sort_by") || "popularity";
  const currentSearch = searchParams.get("search") || "";

  const [searchInput, setSearchInput] = useState(currentSearch);

  // Load genres once
  useEffect(() => {
    api.getGenres().then((res) => setGenres(["All", ...res])).catch(() => {});
  }, []);

  // Sync searchInput with query param
  useEffect(() => {
    setSearchInput(currentSearch);
  }, [currentSearch]);

  // Fetch paginated movies
  useEffect(() => {
    setLoading(true);
    api
      .getMovies({
        page: currentPage,
        limit: 18,
        genre: currentGenre,
        sortBy: currentSort,
        search: currentSearch,
      })
      .then((res) => {
        setMovies(res.items);
        setTotal(res.total);
        setTotalPages(res.total_pages);
      })
      .catch((err) => console.error("Error fetching discover movies:", err))
      .finally(() => setLoading(false));
  }, [currentPage, currentGenre, currentSort, currentSearch]);

  // Update query params
  const updateQuery = (updates: Record<string, string | number | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null || v === "" || v === "All") {
        params.delete(k);
      } else {
        params.set(k, String(v));
      }
    });
    router.push(`/discover?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuery({ search: searchInput.trim(), page: 1 });
  };

  const clearSearch = () => {
    setSearchInput("");
    updateQuery({ search: null, page: 1 });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-800 pb-6">
        <div>
          <span className="text-xs font-bold text-violet-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Compass className="w-4 h-4" /> Comprehensive Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Discover Cinema
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 mt-1">
            Browse 4,806 TMDB records filtered by genre taxonomy, critical reception, and title.
          </p>
        </div>

        {/* Search in catalog */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder="Search catalog titles..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-10 pr-9 py-2 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-violet-500"
          />
          {searchInput && (
            <button
              type="button"
              onClick={clearSearch}
              className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>
      </div>

      {/* Control Strip: Genres & Sorting */}
      <div className="space-y-4">
        {/* Genre Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-bold text-gray-400 flex items-center gap-1 flex-shrink-0 pr-2">
            <Filter className="w-3.5 h-3.5" /> Genres:
          </span>
          {genres.map((g) => {
            const isSelected = currentGenre === g || (g === "All" && !searchParams.get("genre"));
            return (
              <button
                key={g}
                onClick={() => updateQuery({ genre: g, page: 1 })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? "bg-violet-600 text-white shadow-md shadow-violet-600/30"
                    : "bg-gray-900/90 text-gray-300 hover:bg-gray-800 hover:text-white border border-gray-800"
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>

        {/* Sort & Results Count */}
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div>
            Showing <span className="font-bold text-white">{movies.length}</span> of{" "}
            <span className="font-bold text-white">{total.toLocaleString()}</span> titles
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-gray-400">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
            </span>
            <select
              value={currentSort}
              onChange={(e) => updateQuery({ sort_by: e.target.value, page: 1 })}
              className="bg-gray-900 border border-gray-700 rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none focus:border-violet-500 cursor-pointer"
            >
              <option value="popularity">Most Popular</option>
              <option value="vote_average">Highest Rated</option>
              <option value="release_year">Release Year</option>
              <option value="title">Title (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Movie Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
          {[...Array(18)].map((_, i) => (
            <div
              key={i}
              className="aspect-[2/3] rounded-xl bg-gray-900/60 animate-pulse border border-gray-800"
            />
          ))}
        </div>
      ) : (
        <MovieGrid movies={movies} emptyMessage="No movies match the selected filters or search." />
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6 border-t border-gray-800">
          <button
            onClick={() => updateQuery({ page: Math.max(1, currentPage - 1) })}
            disabled={currentPage <= 1 || loading}
            className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold bg-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:hover:bg-gray-900 text-white border border-gray-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          <span className="text-xs text-gray-400 font-medium">
            Page <span className="font-bold text-white">{currentPage}</span> of{" "}
            <span className="font-bold text-white">{totalPages}</span>
          </span>

          <button
            onClick={() => updateQuery({ page: Math.min(totalPages, currentPage + 1) })}
            disabled={currentPage >= totalPages || loading}
            className="flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-semibold bg-gray-900 hover:bg-gray-800 disabled:opacity-40 disabled:hover:bg-gray-900 text-white border border-gray-700 transition-colors"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center text-gray-400">
          Loading catalog...
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
