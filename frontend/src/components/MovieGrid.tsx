import MovieCard from "@/components/MovieCard";
import { MovieSummary, RecommendationItem } from "@/types/movie";

interface MovieGridProps {
  movies: (MovieSummary | RecommendationItem)[];
  emptyMessage?: string;
}

export default function MovieGrid({
  movies,
  emptyMessage = "No movies found matching your criteria.",
}: MovieGridProps) {
  if (!movies || movies.length === 0) {
    return (
      <div className="py-16 text-center border border-dashed border-gray-800 rounded-2xl bg-[#0b0e17]/50 max-w-xl mx-auto my-8">
        <p className="text-gray-400 text-sm">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
      {movies.map((movie) => (
        <MovieCard key={movie.movie_id} movie={movie} />
      ))}
    </div>
  );
}
