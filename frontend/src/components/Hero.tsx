"use client";

import Link from "next/link";
import { Sparkles, Compass, ShieldCheck, Zap, Database } from "lucide-react";
import SearchBar from "@/components/SearchBar";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
      {/* Background radial ambient glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-gradient-to-tr from-violet-600/20 via-indigo-600/15 to-cyan-500/10 blur-[120px] pointer-events-none -z-10 rounded-full" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Subtle Pill Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-semibold tracking-wide uppercase mb-6">
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          <span>Next-Generation Film Discovery</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.1] mb-6">
          Discover Your Next{" "}
          <span className="text-gradient-purple">Favorite Movie</span>
        </h1>

        {/* Subtitle */}
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-gray-400 leading-relaxed mb-10">
          Powered by natural language processing and high-dimensional Cosine Similarity over 4,800+ TMDB catalog titles. 
          Analyze deep narrative overviews, genres, directors, and cast to get authentic recommendations.
        </p>

        {/* Prominent Search Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <SearchBar placeholder="Search any movie (e.g. Inception, The Dark Knight, Interstellar)..." />
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/recommendations"
            className="btn-primary px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-violet-600/25"
          >
            <Sparkles className="w-4 h-4" />
            Get Recommendations
          </Link>
          <Link
            href="/discover"
            className="px-6 py-3 rounded-xl font-bold text-sm bg-gray-900 hover:bg-gray-800 text-gray-200 border border-gray-700/80 transition-all flex items-center gap-2"
          >
            <Compass className="w-4 h-4 text-gray-400" />
            Explore Movies
          </Link>
        </div>

        {/* Highlights Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl mx-auto mt-14 pt-8 border-t border-gray-800/80 text-left">
          <div className="flex items-center gap-3 p-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 flex-shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">100% Authentic Math</p>
              <p className="text-[11px] text-gray-400">Exact Cosine Similarity</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-400 flex-shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Sub-Second Speed</p>
              <p className="text-[11px] text-gray-400">&lt; 10ms Vector Lookup</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2 col-span-2 sm:col-span-1">
            <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/25 flex items-center justify-center text-violet-400 flex-shrink-0">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">4,806 Films</p>
              <p className="text-[11px] text-gray-400">Curated TMDB Metadata</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
