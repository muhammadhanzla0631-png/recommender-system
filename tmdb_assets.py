"""
Enhanced TMDB Assets Service for CineMatch AI.
Provides cached fetching of:
- Official HD posters & backdrops
- Multi-image gallery stills
- Top cast profile photos and character names
- Director profile photo
- YouTube trailer stream URLs
"""

import os
import json
import urllib.request
import streamlit as st

CACHE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "poster_cache.json")
TMDB_API_KEY = "8265bd1679663a7ea12ac168da84d2e8"
POSTER_BASE_URL = "https://image.tmdb.org/t/p/w500"
BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w1280"
STILL_BASE_URL = "https://image.tmdb.org/t/p/w780"
PROFILE_BASE_URL = "https://image.tmdb.org/t/p/w185"

_memory_cache = {}

def _load_disk_cache():
    global _memory_cache
    if os.path.exists(CACHE_FILE):
        try:
            with open(CACHE_FILE, "r", encoding="utf-8") as f:
                _memory_cache = json.load(f)
        except Exception:
            _memory_cache = {}
    return _memory_cache

def _save_disk_cache():
    try:
        with open(CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(_memory_cache, f, indent=2)
    except Exception:
        pass

_load_disk_cache()


@st.cache_data(show_spinner=False, ttl=86400 * 7)
def get_movie_assets(movie_id):
    """
    Retrieves complete visual package for a movie:
    - poster
    - backdrop
    - gallery (stills)
    - trailer
    - cast_profiles (list of {name, char, pic})
    - director_profile
    """
    if not movie_id:
        return {
            "poster": None,
            "backdrop": None,
            "gallery": [],
            "trailer": None,
            "cast_profiles": [],
            "director_profile": None,
        }

    mid_str = str(movie_id)
    if mid_str in _memory_cache:
        cached = _memory_cache[mid_str]
        if "gallery" in cached and "cast_profiles" in cached:
            return cached

    poster_url = None
    backdrop_url = None
    gallery_urls = []
    trailer_url = None
    cast_profiles = []
    director_profile = None

    # 1. Movie Details (Poster & Backdrop)
    try:
        url = f"https://api.themoviedb.org/3/movie/{movie_id}?api_key={TMDB_API_KEY}"
        req = urllib.request.Request(url, headers={"User-Agent": "CineMatchAI/3.0"})
        with urllib.request.urlopen(req, timeout=3.5) as response:
            data = json.loads(response.read().decode("utf-8"))
        p = data.get("poster_path")
        b = data.get("backdrop_path")
        if p:
            poster_url = f"{POSTER_BASE_URL}{p}"
        if b:
            backdrop_url = f"{BACKDROP_BASE_URL}{b}"
    except Exception:
        pass

    # 2. Movie Images / Gallery Stills
    try:
        img_url = f"https://api.themoviedb.org/3/movie/{movie_id}/images?api_key={TMDB_API_KEY}"
        req = urllib.request.Request(img_url, headers={"User-Agent": "CineMatchAI/3.0"})
        with urllib.request.urlopen(req, timeout=3.0) as response:
            img_data = json.loads(response.read().decode("utf-8"))
        backdrops = img_data.get("backdrops", [])
        for item in backdrops[:4]:
            fp = item.get("file_path")
            if fp:
                gallery_urls.append(f"{STILL_BASE_URL}{fp}")
    except Exception:
        pass

    # Fallback gallery if none returned
    if not gallery_urls and backdrop_url:
        gallery_urls = [backdrop_url]

    # 3. Credits (Cast photos and Director)
    try:
        c_url = f"https://api.themoviedb.org/3/movie/{movie_id}/credits?api_key={TMDB_API_KEY}"
        req = urllib.request.Request(c_url, headers={"User-Agent": "CineMatchAI/3.0"})
        with urllib.request.urlopen(req, timeout=3.0) as response:
            c_data = json.loads(response.read().decode("utf-8"))
        
        for c in c_data.get("cast", [])[:4]:
            pic = f"{PROFILE_BASE_URL}{c.get('profile_path')}" if c.get("profile_path") else None
            cast_profiles.append({
                "name": c.get("name", "Unknown"),
                "char": c.get("character", "Actor"),
                "pic": pic
            })

        for crew in c_data.get("crew", []):
            if crew.get("job") == "Director":
                if crew.get("profile_path"):
                    director_profile = f"{PROFILE_BASE_URL}{crew.get('profile_path')}"
                break
    except Exception:
        pass

    # 4. Videos (Official YouTube Trailer)
    try:
        v_url = f"https://api.themoviedb.org/3/movie/{movie_id}/videos?api_key={TMDB_API_KEY}"
        req = urllib.request.Request(v_url, headers={"User-Agent": "CineMatchAI/3.0"})
        with urllib.request.urlopen(req, timeout=3.0) as response:
            v_data = json.loads(response.read().decode("utf-8"))
        
        results = v_data.get("results", [])
        for v in results:
            if v.get("site") == "YouTube" and v.get("type") == "Trailer":
                trailer_url = f"https://www.youtube.com/watch?v={v.get('key')}"
                break
        if not trailer_url:
            for v in results:
                if v.get("site") == "YouTube" and v.get("type") in ["Teaser", "Clip"]:
                    trailer_url = f"https://www.youtube.com/watch?v={v.get('key')}"
                    break
    except Exception:
        pass

    result = {
        "poster": poster_url,
        "backdrop": backdrop_url,
        "gallery": gallery_urls,
        "trailer": trailer_url,
        "cast_profiles": cast_profiles,
        "director_profile": director_profile,
    }

    _memory_cache[mid_str] = result
    if len(_memory_cache) % 5 == 0:
        _save_disk_cache()

    return result
