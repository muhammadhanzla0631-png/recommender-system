export interface MovieBase {
  movie_id: number;
  title: string;
  genres: string[];
  release_year?: string;
  runtime?: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  poster_url?: string | null;
  backdrop_url?: string | null;
  director?: string;
}

export interface MovieSummary extends MovieBase {
  overview?: string;
}

export interface MovieDetail extends MovieBase {
  overview?: string;
  tagline?: string;
  cast: string[];
  keywords: string[];
  budget: number;
  revenue: number;
  trailer_url?: string | null;
}

export interface RecommendationItem extends MovieBase {
  overview?: string;
  similarity_score: number;
  match_percentage: number;
}

export interface PaginatedMovies {
  items: MovieSummary[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface WatchlistItem {
  id: number;
  movie_id: number;
  title: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average: number;
  release_year?: string;
  genres?: string;
  overview?: string;
  added_at: string;
}

export interface HealthResponse {
  status: string;
  catalog_size: number;
  model_loaded: boolean;
  version: string;
}
