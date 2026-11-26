import os
import pickle
import numpy as np
import pandas as pd
from typing import List, Dict, Optional, Any
from backend.services.tmdb_service import get_movie_assets

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE_SIM_PATH = os.path.join(ROOT_DIR, "similarity.npz")
CACHE_DATA_PATH = os.path.join(ROOT_DIR, "movies_data.pkl")

class RecommenderService:
    def __init__(self):
        self.new_df = None
        self.similarity = None
        self.metadata = {}
        self.metadata_by_id = {}
        self.title_to_index = {}
        self.is_loaded = False
        self._load_model()

    def _load_model(self):
        """Loads cached similarity matrix and metadata from root directory."""
        if os.path.exists(CACHE_SIM_PATH) and os.path.exists(CACHE_DATA_PATH):
            try:
                self.similarity = np.load(CACHE_SIM_PATH)["similarity"]
                with open(CACHE_DATA_PATH, "rb") as f:
                    bundle = pickle.load(f)
                self.new_df = bundle["new_df"]
                self.metadata = bundle["metadata"]
            except Exception as e:
                print(f"Error loading cache, falling back to training module: {e}")
                import training
                self.new_df = training.new_df
                self.similarity = training.similarity
                self.metadata = training._metadata
        else:
            import training
            self.new_df = training.new_df
            self.similarity = training.similarity
            self.metadata = training._metadata

        # Build index lookups for fast retrieval
        for idx, title in enumerate(self.new_df["title"].values):
            self.title_to_index[str(title).strip().lower()] = idx
            self.title_to_index[str(title)] = idx

        for title, data in self.metadata.items():
            mid = data.get("movie_id")
            if mid:
                self.metadata_by_id[int(mid)] = data

        self.is_loaded = True
        print(f"RecommenderService loaded {len(self.new_df)} catalog movies.")

    def get_catalog_size(self) -> int:
        return len(self.new_df) if self.new_df is not None else 0

    def get_all_titles(self) -> List[str]:
        return sorted(list(self.metadata.keys()))

    def get_genres(self) -> List[str]:
        genres_set = set()
        for m in self.metadata.values():
            for g in m.get("genres", []):
                if g:
                    genres_set.add(g)
        return sorted(list(genres_set))

    def get_movie_by_id(self, movie_id: int) -> Optional[Dict[str, Any]]:
        meta = self.metadata_by_id.get(int(movie_id))
        if not meta:
            return None
        res = dict(meta)
        assets = get_movie_assets(int(movie_id))
        res["poster_url"] = assets.get("poster")
        res["backdrop_url"] = assets.get("backdrop")
        res["trailer_url"] = assets.get("trailer")
        return res

    def get_movie_by_title(self, title: str) -> Optional[Dict[str, Any]]:
        clean = str(title).strip()
        meta = self.metadata.get(clean)
        if not meta:
            # Case-insensitive lookup
            for k, v in self.metadata.items():
                if k.lower() == clean.lower():
                    meta = v
                    break
        if not meta:
            return None
        res = dict(meta)
        mid = res.get("movie_id")
        if mid:
            assets = get_movie_assets(int(mid))
            res["poster_url"] = assets.get("poster")
            res["backdrop_url"] = assets.get("backdrop")
            res["trailer_url"] = assets.get("trailer")
        return res

    def recommend_by_title(self, movie_title: str, top_n: int = 5) -> List[Dict[str, Any]]:
        """
        Original Cosine Similarity recommendation algorithm.
        Returns top_n matches with exact similarity scores and match percentages.
        """
        clean_title = str(movie_title).strip()
        idx = self.title_to_index.get(clean_title)
        if idx is None:
            idx = self.title_to_index.get(clean_title.lower())
        
        if idx is None:
            # Try fuzzy substring match
            for t, i in self.title_to_index.items():
                if clean_title.lower() in t.lower():
                    idx = i
                    break

        if idx is None:
            return []

        # Extract distances from precomputed Cosine Similarity matrix
        distance = self.similarity[idx]
        movies_list = sorted(list(enumerate(distance)), reverse=True, key=lambda x: x[1])[1:top_n + 1]

        results = []
        for i in movies_list:
            rec_idx = i[0]
            sim_score = float(i[1])
            rec_title = self.new_df.iloc[rec_idx].title
            
            meta = self.get_movie_by_title(rec_title)
            if not meta:
                meta = {
                    "movie_id": int(self.new_df.iloc[rec_idx].get("id", 0)),
                    "title": rec_title,
                    "genres": [],
                    "release_year": "N/A",
                    "runtime": "N/A",
                    "vote_average": 0.0,
                    "vote_count": 0,
                    "popularity": 0.0,
                    "director": "Unknown",
                    "overview": ""
                }
            
            # Format match percentage
            pct = int(round(sim_score * 100))
            meta["similarity_score"] = round(sim_score, 4)
            meta["match_percentage"] = max(1, min(100, pct))
            results.append(meta)

        return results

    def recommend_by_id(self, movie_id: int, top_n: int = 5) -> List[Dict[str, Any]]:
        movie = self.get_movie_by_id(movie_id)
        if not movie:
            return []
        return self.recommend_by_title(movie["title"], top_n=top_n)

    def search_movies(self, query: str, limit: int = 10) -> List[Dict[str, Any]]:
        clean_q = str(query).strip().lower()
        if not clean_q:
            return []
        matches = []
        for m in self.metadata.values():
            if clean_q in m["title"].lower():
                item = dict(m)
                mid = item.get("movie_id")
                if mid:
                    assets = get_movie_assets(int(mid))
                    item["poster_url"] = assets.get("poster")
                    item["backdrop_url"] = assets.get("backdrop")
                matches.append(item)
                if len(matches) >= limit:
                    break
        return matches

    def get_paginated_movies(
        self,
        page: int = 1,
        limit: int = 12,
        genre: Optional[str] = None,
        sort_by: str = "popularity",
        search: Optional[str] = None
    ) -> Dict[str, Any]:
        movies = list(self.metadata.values())

        # Search filter
        if search and search.strip():
            sq = search.strip().lower()
            movies = [m for m in movies if sq in m["title"].lower()]

        # Genre filter
        if genre and genre.strip() and genre.lower() != "all":
            g_target = genre.strip().lower()
            movies = [m for m in movies if any(g.lower() == g_target for g in m.get("genres", []))]

        # Sorting
        if sort_by == "title":
            movies.sort(key=lambda x: x["title"].lower())
        elif sort_by == "vote_average":
            movies.sort(key=lambda x: (x.get("vote_count", 0) > 200, x.get("vote_average", 0.0)), reverse=True)
        elif sort_by == "release_year":
            movies.sort(key=lambda x: str(x.get("release_year", "0")), reverse=True)
        else: # popularity default
            movies.sort(key=lambda x: x.get("popularity", 0.0), reverse=True)

        total = len(movies)
        start = (page - 1) * limit
        end = start + limit
        sliced = movies[start:end]

        items = []
        for m in sliced:
            item = dict(m)
            mid = item.get("movie_id")
            if mid:
                assets = get_movie_assets(int(mid))
                item["poster_url"] = assets.get("poster")
                item["backdrop_url"] = assets.get("backdrop")
            items.append(item)

        total_pages = (total + limit - 1) // limit if limit > 0 else 1

        return {
            "items": items,
            "total": total,
            "page": page,
            "limit": limit,
            "total_pages": total_pages
        }

    def get_featured_movies(self, limit: int = 8) -> List[Dict[str, Any]]:
        # High popularity + high rating
        filtered = [m for m in self.metadata.values() if m.get("vote_count", 0) >= 1000]
        sorted_m = sorted(filtered, key=lambda x: x.get("popularity", 0.0), reverse=True)[:limit]
        res = []
        for m in sorted_m:
            item = dict(m)
            mid = item.get("movie_id")
            if mid:
                assets = get_movie_assets(int(mid))
                item["poster_url"] = assets.get("poster")
                item["backdrop_url"] = assets.get("backdrop")
                item["trailer_url"] = assets.get("trailer")
            res.append(item)
        return res

# Global Singleton Recommender Service instance
recommender_service = RecommenderService()
