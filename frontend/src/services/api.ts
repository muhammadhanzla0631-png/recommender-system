import {
  MovieDetail,
  MovieSummary,
  PaginatedMovies,
  RecommendationItem,
  WatchlistItem,
  HealthResponse,
} from "@/types/movie";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options?.headers || {}),
      },
    });

    if (!res.ok) {
      let errorMessage = `API request failed with status ${res.status}`;
      try {
        const errorData = await res.json();
        if (errorData.detail) errorMessage = errorData.detail;
      } catch {
        // Fallback to default message
      }
      throw new Error(errorMessage);
    }

    return await res.json();
  } catch (error: any) {
    console.error(`Error fetching ${endpoint}:`, error);
    throw error;
  }
}

export const api = {
  getHealth: () => fetchJson<HealthResponse>("/api/health"),

  getMovies: (params?: {
    page?: number;
    limit?: number;
    genre?: string;
    sortBy?: string;
    search?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.page) query.append("page", params.page.toString());
    if (params?.limit) query.append("limit", params.limit.toString());
    if (params?.genre && params.genre !== "All") query.append("genre", params.genre);
    if (params?.sortBy) query.append("sort_by", params.sortBy);
    if (params?.search) query.append("search", params.search);
    return fetchJson<PaginatedMovies>(`/api/movies?${query.toString()}`);
  },

  getFeaturedMovies: (limit = 8) =>
    fetchJson<MovieDetail[]>(`/api/movies/featured?limit=${limit}`),

  getGenres: () => fetchJson<string[]>("/api/movies/genres"),

  getAllTitles: () => fetchJson<string[]>("/api/movies/titles"),

  searchMovies: (q: string) =>
    fetchJson<MovieSummary[]>(`/api/movies/search?q=${encodeURIComponent(q)}`),

  getMovieById: (movieId: number) =>
    fetchJson<MovieDetail>(`/api/movies/${movieId}`),

  getSimilarById: (movieId: number, limit = 5) =>
    fetchJson<RecommendationItem[]>(`/api/movies/${movieId}/similar?limit=${limit}`),

  getRecommendationsByTitle: (movieTitle: string, limit = 5) =>
    fetchJson<RecommendationItem[]>(
      `/api/recommendations/${encodeURIComponent(movieTitle)}?limit=${limit}`
    ),

  getWatchlist: () => fetchJson<WatchlistItem[]>("/api/watchlist"),

  addToWatchlist: (movie: {
    movie_id: number;
    title: string;
    poster_path?: string | null;
    backdrop_path?: string | null;
    vote_average?: number;
    release_year?: string;
    genres?: string;
    overview?: string;
  }) =>
    fetchJson<WatchlistItem>("/api/watchlist", {
      method: "POST",
      body: JSON.stringify(movie),
    }),

  removeFromWatchlist: (movieId: number) =>
    fetchJson<{ message: string; movie_id: number }>(`/api/watchlist/${movieId}`, {
      method: "DELETE",
    }),

  checkWatchlist: (movieId: number) =>
    fetchJson<{ in_watchlist: boolean }>(`/api/watchlist/check/${movieId}`),
};
