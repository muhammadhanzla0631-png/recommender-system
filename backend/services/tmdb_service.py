import os
import json
import urllib.request
from typing import Dict, Optional

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE_FILE = os.path.join(ROOT_DIR, "poster_cache.json")
TMDB_API_KEY = "8265bd1679663a7ea12ac168da84d2e8"
POSTER_BASE_URL = "https://image.tmdb.org/t/p/w500"
BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w1280"

_asset_cache: Dict[str, Dict[str, Optional[str]]] = {}

def load_cache():
    global _asset_cache
    if os.path.exists(CACHE_FILE):
        try:
            with open(CACHE_FILE, "r", encoding="utf-8") as f:
                _asset_cache = json.load(f)
        except Exception:
            _asset_cache = {}
    return _asset_cache

def save_cache():
    try:
        with open(CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(_asset_cache, f, indent=2)
    except Exception:
        pass

load_cache()

def get_movie_assets(movie_id: int) -> Dict[str, Optional[str]]:
    """
    Returns {'poster': url, 'backdrop': url, 'trailer': url}
    Cached in memory and synchronized to disk.
    """
    if not movie_id:
        return {"poster": None, "backdrop": None, "trailer": None}

    mid_str = str(movie_id)
    if mid_str in _asset_cache:
        cached = _asset_cache[mid_str]
        if "poster" in cached and "backdrop" in cached and "trailer" in cached:
            return cached

    poster = None
    backdrop = None
    trailer = None

    # Fetch poster and backdrop
    try:
        url = f"https://api.themoviedb.org/3/movie/{movie_id}?api_key={TMDB_API_KEY}"
        req = urllib.request.Request(url, headers={"User-Agent": "CineMatchAI/1.0"})
        with urllib.request.urlopen(req, timeout=3.0) as res:
            data = json.loads(res.read().decode("utf-8"))
        p = data.get("poster_path")
        b = data.get("backdrop_path")
        if p:
            poster = f"{POSTER_BASE_URL}{p}"
        if b:
            backdrop = f"{BACKDROP_BASE_URL}{b}"
    except Exception:
        pass

    # Fetch YouTube trailer
    try:
        v_url = f"https://api.themoviedb.org/3/movie/{movie_id}/videos?api_key={TMDB_API_KEY}"
        req = urllib.request.Request(v_url, headers={"User-Agent": "CineMatchAI/1.0"})
        with urllib.request.urlopen(req, timeout=2.5) as res:
            v_data = json.loads(res.read().decode("utf-8"))
        for v in v_data.get("results", []):
            if v.get("site") == "YouTube" and v.get("type") == "Trailer":
                trailer = f"https://www.youtube.com/watch?v={v.get('key')}"
                break
        if not trailer:
            for v in v_data.get("results", []):
                if v.get("site") == "YouTube" and v.get("type") in ["Teaser", "Clip"]:
                    trailer = f"https://www.youtube.com/watch?v={v.get('key')}"
                    break
    except Exception:
        pass

    result = {"poster": poster, "backdrop": backdrop, "trailer": trailer}
    _asset_cache[mid_str] = result
    
    # Batch save every 5 additions
    if len(_asset_cache) % 5 == 0:
        save_cache()

    return result
