import os
import ast
import pickle
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer
from nltk.stem.porter import PorterStemmer
from sklearn.metrics.pairwise import cosine_similarity

CACHE_SIM_PATH = os.path.join(os.path.dirname(__file__), "similarity.npz")
CACHE_DATA_PATH = os.path.join(os.path.dirname(__file__), "movies_data.pkl")

# Helper functions for data parsing
def convert(dic):
    li = []
    for i in ast.literal_eval(dic):
        li.append(i["name"])
    return li

def convert_3(dic):
    li = []
    count = 0
    for i in ast.literal_eval(dic):
        if count != 3:
            li.append(i["name"])
            count += 1
    return li

def fetch_director(dic):
    li = []
    for i in ast.literal_eval(dic):
        if i["job"] == "Director":
            li.append(i["name"])
            break
    return li

ps = PorterStemmer()
def stem(text):
    l = []
    for i in text.split():
        l.append(ps.stem(i))
    return " ".join(l)

def _build_and_cache_model():
    """Builds the recommendation model from raw datasets and caches the result."""
    # reading data
    movies_raw = pd.read_csv(os.path.join(os.path.dirname(__file__), "tmdb_5000_movies.csv"))
    credits_raw = pd.read_csv(os.path.join(os.path.dirname(__file__), "tmdb_5000_credits.csv"))

    # merging both datasets
    merged = movies_raw.merge(credits_raw, on="title")

    # subsetting data on useful features as in original algorithm
    clean_movies = merged[["genres", "movie_id", "title", "overview", "keywords", "cast", "crew"]].dropna().copy()

    # applying transformations
    clean_movies["genres_list"] = clean_movies["genres"].apply(convert)
    clean_movies["keywords_list"] = clean_movies["keywords"].apply(convert)
    clean_movies["cast_list"] = clean_movies["cast"].apply(convert_3)
    clean_movies["crew_list"] = clean_movies["crew"].apply(fetch_director)
    clean_movies["overview_list"] = clean_movies["overview"].apply(lambda x: x.split())

    clean_genres = clean_movies["genres_list"].apply(lambda x: [i.replace(" ", "") for i in x])
    clean_cast = clean_movies["cast_list"].apply(lambda x: [i.replace(" ", "") for i in x])
    clean_crew = clean_movies["crew_list"].apply(lambda x: [i.replace(" ", "") for i in x])
    clean_keywords = clean_movies["keywords_list"].apply(lambda x: [i.replace(" ", "") for i in x])

    # creating new feature "tags" by concatenating all the lists
    clean_movies["tags"] = (
        clean_movies["overview_list"] + clean_genres + clean_keywords + clean_cast + clean_crew
    )

    # creating new_df
    new_df_obj = clean_movies[["movie_id", "title", "tags"]].copy()
    new_df_obj["tags"] = new_df_obj["tags"].apply(lambda x: " ".join(x).lower())
    new_df_obj["tags"] = new_df_obj["tags"].apply(stem)

    # performing vectorization using sklearn
    cv = CountVectorizer(max_features=5000, stop_words="english")
    vectors = cv.fit_transform(new_df_obj["tags"]).toarray()

    # calculating similarities using cosine distance
    similarity_matrix = cosine_similarity(vectors).astype(np.float32)

    # building rich metadata dictionary for all movies
    merged_indexed = merged.set_index("title")
    meta_dict = {}
    for _, row in clean_movies.iterrows():
        title = row["title"]
        orig = merged_indexed.loc[title]
        if isinstance(orig, pd.DataFrame):
            orig = orig.iloc[0]

        release_date = str(orig.get("release_date", ""))
        release_year = release_date.split("-")[0] if "-" in release_date and len(release_date) >= 4 else "N/A"

        runtime = orig.get("runtime", 0)
        if pd.isna(runtime) or runtime <= 0:
            runtime_str = "N/A"
        else:
            hrs = int(runtime // 60)
            mins = int(runtime % 60)
            runtime_str = f"{hrs}h {mins}m" if hrs > 0 else f"{mins}m"

        vote_avg = round(float(orig.get("vote_average", 0.0)), 1) if not pd.isna(orig.get("vote_average", 0.0)) else 0.0
        vote_cnt = int(orig.get("vote_count", 0)) if not pd.isna(orig.get("vote_count", 0)) else 0
        pop = round(float(orig.get("popularity", 0.0)), 2) if not pd.isna(orig.get("popularity", 0.0)) else 0.0

        director = row["crew_list"][0] if row["crew_list"] else "Unknown"
        tagline = str(orig.get("tagline", "")) if not pd.isna(orig.get("tagline", "")) else ""
        overview = str(orig.get("overview", "")) if not pd.isna(orig.get("overview", "")) else ""

        meta_dict[title] = {
            "movie_id": int(row["movie_id"]),
            "title": title,
            "genres": row["genres_list"],
            "cast": row["cast_list"],
            "director": director,
            "keywords": row["keywords_list"][:6],
            "overview": overview,
            "tagline": tagline,
            "vote_average": vote_avg,
            "vote_count": vote_cnt,
            "popularity": pop,
            "release_date": release_date,
            "release_year": release_year,
            "runtime": runtime_str,
            "runtime_minutes": float(runtime) if not pd.isna(runtime) else 0.0,
            "budget": int(orig.get("budget", 0)) if not pd.isna(orig.get("budget", 0)) else 0,
            "revenue": int(orig.get("revenue", 0)) if not pd.isna(orig.get("revenue", 0)) else 0
        }

    # Save to disk
    np.savez_compressed(CACHE_SIM_PATH, similarity=similarity_matrix)
    with open(CACHE_DATA_PATH, "wb") as f:
        pickle.dump({"new_df": new_df_obj, "metadata": meta_dict}, f)

    return new_df_obj, similarity_matrix, meta_dict


# Load from cache or build on first run
if os.path.exists(CACHE_SIM_PATH) and os.path.exists(CACHE_DATA_PATH):
    try:
        similarity = np.load(CACHE_SIM_PATH)["similarity"]
        with open(CACHE_DATA_PATH, "rb") as f:
            _cache_bundle = pickle.load(f)
        new_df = _cache_bundle["new_df"]
        _metadata = _cache_bundle["metadata"]
    except Exception:
        new_df, similarity, _metadata = _build_and_cache_model()
else:
    new_df, similarity, _metadata = _build_and_cache_model()

# Keep movies variable available for backward compatibility
movies = new_df

# defining original recommender system function
def recommend(movie):
    """
    Original recommendation function:
    Fetches the 5 most similar movies based on Cosine Similarity.
    """
    if movie not in new_df["title"].values:
        return []
    movie_index = new_df[new_df["title"] == movie].index[0]
    distance = similarity[movie_index]
    movies_list = sorted(list(enumerate(distance)), reverse=True, key=lambda x: x[1])[1:6]
    recommended_movies = []
    for i in movies_list:
        recommended_movies.append(new_df.iloc[i[0]].title)
    return recommended_movies

# Rich metadata accessors for frontend UI
def get_movie_details(movie):
    """Returns rich metadata dictionary for a movie from TMDB dataset."""
    if movie in _metadata:
        return _metadata[movie]
    # Fallback if title has whitespace or case variance
    for k, v in _metadata.items():
        if k.strip().lower() == str(movie).strip().lower():
            return v
    return None

def get_recommendations_with_details(movie, n=5):
    """Returns recommendations along with their rich metadata."""
    titles = recommend(movie)
    results = []
    for title in titles[:n]:
        details = get_movie_details(title)
        if details:
            results.append(details)
        else:
            results.append({
                "title": title,
                "genres": [],
                "cast": [],
                "director": "Unknown",
                "overview": "No synopsis available.",
                "vote_average": 0.0,
                "vote_count": 0,
                "popularity": 0.0,
                "release_year": "N/A",
                "runtime": "N/A"
            })
    return results

def get_popular_movies(limit=10):
    """Returns top movies by popularity from the TMDB dataset."""
    sorted_movies = sorted(_metadata.values(), key=lambda x: x.get("popularity", 0.0), reverse=True)
    return sorted_movies[:limit]

def get_top_rated_movies(limit=10):
    """Returns top rated movies with significant vote count (>500 votes)."""
    filtered = [m for m in _metadata.values() if m.get("vote_count", 0) >= 500]
    sorted_movies = sorted(filtered, key=lambda x: x.get("vote_average", 0.0), reverse=True)
    return sorted_movies[:limit]

def get_genres_list():
    """Returns unique list of genres present in the dataset."""
    genres_set = set()
    for m in _metadata.values():
        for g in m.get("genres", []):
            if g:
                genres_set.add(g)
    return sorted(list(genres_set))

def get_movies_by_genre(genre, limit=10):
    """Returns highest popularity movies for a given genre."""
    matching = [m for m in _metadata.values() if genre.lower() in [g.lower() for g in m.get("genres", [])]]
    sorted_movies = sorted(matching, key=lambda x: x.get("popularity", 0.0), reverse=True)
    return sorted_movies[:limit]
