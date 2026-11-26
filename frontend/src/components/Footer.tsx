import Link from "next/link";
import { Film } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-800/80 bg-[#07090f] text-gray-400 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2 text-white font-extrabold text-lg">
              <div className="w-7 h-7 rounded-md bg-gradient-to-br from-violet-600 to-indigo-700 flex items-center justify-center text-white">
                <Film className="w-4 h-4" />
              </div>
              CineMatch <span className="text-violet-400">AI</span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Cinema-grade recommendation and discovery platform powered by TMDB 5000 datasets,
              natural language processing, and mathematical Cosine Similarity.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Navigation</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-violet-400 transition-colors">
                  Home Featured
                </Link>
              </li>
              <li>
                <Link href="/discover" className="hover:text-violet-400 transition-colors">
                  Discover Catalog
                </Link>
              </li>
              <li>
                <Link href="/recommendations" className="hover:text-violet-400 transition-colors">
                  AI Recommendation Studio
                </Link>
              </li>
              <li>
                <Link href="/watchlist" className="hover:text-violet-400 transition-colors">
                  My Watchlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Architecture */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Tech Architecture</h4>
            <ul className="space-y-2 text-xs text-gray-400">
              <li>Next.js 16 • React 19 • TypeScript</li>
              <li>Tailwind CSS • Framer Motion</li>
              <li>FastAPI • Python Recommender</li>
              <li>CountVectorizer • Cosine Similarity</li>
              <li>SQLite Persistent Watchlists</li>
            </ul>
          </div>

          {/* Col 4: Platform Metrics */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">System Metrics</h4>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between border-b border-gray-800 pb-1">
                <span>Catalog Titles:</span>
                <span className="text-white font-semibold">4,806</span>
              </div>
              <div className="flex justify-between border-b border-gray-800 pb-1">
                <span>Vector Dimensions:</span>
                <span className="text-white font-semibold">5,000-D</span>
              </div>
              <div className="flex justify-between border-b border-gray-800 pb-1">
                <span>Query Response:</span>
                <span className="text-emerald-400 font-semibold">&lt; 10ms</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800/60 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} CineMatch AI. Built for cinema lovers and film exploration.</p>
          <div className="flex items-center gap-1 mt-2 sm:mt-0">
            <span>Powered by TMDB 5000 Movies & Credits</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
