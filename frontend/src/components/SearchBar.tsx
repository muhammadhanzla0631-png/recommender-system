"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, Film, X } from "lucide-react";
import { api } from "@/services/api";
import { MovieSummary } from "@/types/movie";

interface SearchBarProps {
  initialValue?: string;
  placeholder?: string;
  onSelectMovie?: (title: string) => void;
  className?: string;
}

export default function SearchBar({
  initialValue = "",
  placeholder = "Search among 4,800+ titles...",
  onSelectMovie,
  className = "",
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState<MovieSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounced search
  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await api.searchMovies(query);
        setSuggestions(results.slice(0, 7));
        setIsOpen(true);
      } catch (err) {
        console.error("Search error:", err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (title: string) => {
    setQuery(title);
    setIsOpen(false);
    if (onSelectMovie) {
      onSelectMovie(title);
    } else {
      router.push(`/recommendations?title=${encodeURIComponent(title)}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      if (onSelectMovie) {
        onSelectMovie(query.trim());
      } else {
        router.push(`/discover?search=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <div ref={dropdownRef} className={`relative w-full ${className}`}>
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <Search className="w-5 h-5 text-gray-400 absolute left-4 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-gray-900/90 border border-gray-700/80 rounded-xl pl-12 pr-10 py-3.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 shadow-xl transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSuggestions([]);
              setIsOpen(false);
            }}
            className="absolute right-3.5 text-gray-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {/* Dropdown Suggestions */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#111827] border border-gray-700/80 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-gray-800">
          {suggestions.map((m) => (
            <div
              key={m.movie_id}
              onClick={() => handleSelect(m.title)}
              className="px-4 py-2.5 flex items-center gap-3 hover:bg-violet-600/15 cursor-pointer transition-colors"
            >
              {m.poster_url ? (
                <img
                  src={m.poster_url}
                  alt={m.title}
                  className="w-8 h-12 object-cover rounded bg-gray-800 flex-shrink-0"
                />
              ) : (
                <div className="w-8 h-12 rounded bg-gray-800 flex items-center justify-center flex-shrink-0">
                  <Film className="w-4 h-4 text-gray-500" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{m.title}</p>
                <p className="text-xs text-gray-400">
                  {m.release_year || "N/A"} {m.director ? `• Dir: ${m.director}` : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
