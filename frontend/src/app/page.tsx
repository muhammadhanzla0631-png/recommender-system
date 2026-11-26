"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, TrendingUp, Layers, Cpu, Compass, Film, Star } from "lucide-react";
import Hero from "@/components/Hero";
import MovieCard from "@/components/MovieCard";
import { api } from "@/services/api";
import { MovieDetail, MovieSummary } from "@/types/movie";

export default function HomePage() {
  const [featuredMovies, setFeaturedMovies] = useState<MovieDetail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getFeaturedMovies(6)
      .then((res) => setFeaturedMovies(res))
      .catch((err) => console.error("Error fetching featured movies:", err))
      .finally(() => setLoading(false));
  }, []);

  const trendingQuickPicks = [
    "The Dark Knight",
    "Inception",
    "Interstellar",
    "Pulp Fiction",
    "Avatar",
    "Gladiator",
    "The Matrix",
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Section */}
      <Hero />

      {/* Quick Trending AI Match Selector */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 rounded-2xl glass-card border border-violet-500/20 bg-gradient-to-r from-violet-950/20 via-gray-900/40 to-cyan-950/15">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold text-violet-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5" /> Quick AI Match
              </span>
              <h2 className="text-xl font-black text-white">Instant Similar Titles</h2>
              <p className="text-xs text-gray-400">
                Select a landmark film to immediately jump into verified vector recommendations.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              {trendingQuickPicks.map((title) => (
                <Link
                  key={title}
                  href={`/recommendations?title=${encodeURIComponent(title)}`}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-800/80 hover:bg-violet-600 hover:text-white text-gray-300 border border-gray-700/60 transition-all hover:scale-105 shadow-sm"
                >
                  {title}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured / Trending Movies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-violet-400 text-xs font-bold uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4" />
              Curated Highlights
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Trending Cinema Masterpieces
            </h2>
          </div>
          <Link
            href="/discover"
            className="text-xs font-bold text-violet-400 hover:text-violet-300 flex items-center gap-1 group"
          >
            Explore All 4,800+
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="aspect-[2/3] rounded-xl bg-gray-900/60 animate-pulse border border-gray-800"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
            {featuredMovies.map((movie) => (
              <MovieCard key={movie.movie_id} movie={movie} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-violet-400">
            Algorithmic Precision
          </span>
          <h2 className="text-3xl font-black text-white mt-1 mb-3">How CineMatch AI Works</h2>
          <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
            Unlike simple tag matchers, our recommendation engine leverages CountVectorizer and
            Cosine Distance over morphological word stems to calculate authentic narrative similarity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="text-3xl font-black text-violet-500/30 mb-2">01</div>
            <h3 className="font-bold text-base text-white mb-2">Corpus Synthesis</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Synthesizes overview synopses, genre taxonomies, keywords, director credentials, and
              the top 3 cast members into a dense narrative document.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="text-3xl font-black text-violet-500/30 mb-2">02</div>
            <h3 className="font-bold text-base text-white mb-2">Porter Stemming</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Morphological stems reduce words to root meanings (e.g., &quot;director&quot;, &quot;directing&quot; &rarr; &quot;direct&quot;) while merging multi-word names to eliminate ambiguity.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="text-3xl font-black text-violet-500/30 mb-2">03</div>
            <h3 className="font-bold text-base text-white mb-2">5,000-D Space</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Scikit-Learn&apos;s CountVectorizer maps each title to a discrete 5,000-dimensional frequency
              vector, filtering common English stop words.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
            <div className="text-3xl font-black text-violet-500/30 mb-2">04</div>
            <h3 className="font-bold text-base text-white mb-2">Cosine Metric</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Calculates geometric angular separation in sub-second latency. Closest vectors form
              your top 5 mathematical recommendations.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden p-8 sm:p-12 text-center bg-gradient-to-r from-violet-900/40 via-purple-900/30 to-indigo-900/40 border border-violet-500/30">
          <h2 className="text-2xl sm:text-4xl font-black text-white mb-4">
            Ready to Find Your Next Cinematic Obsession?
          </h2>
          <p className="max-w-xl mx-auto text-sm text-gray-300 mb-8 leading-relaxed">
            Jump into our interactive recommendation studio or browse over 4,800 catalog entries
            across 20 unique genres.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/recommendations"
              className="btn-primary px-7 py-3 rounded-xl font-bold text-sm shadow-xl shadow-violet-600/30"
            >
              Launch Recommendation Studio
            </Link>
            <Link
              href="/discover"
              className="px-7 py-3 rounded-xl font-bold text-sm bg-gray-900 hover:bg-gray-800 text-white border border-gray-700"
            >
              Browse Catalog
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
