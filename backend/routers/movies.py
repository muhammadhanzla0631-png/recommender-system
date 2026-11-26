from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from backend.services.recommender import recommender_service
from backend.schemas.movie import MovieSummary, MovieDetail, PaginatedMovies, RecommendationItem

router = APIRouter(prefix="/api/movies", tags=["Movies"])

@router.get("", response_model=PaginatedMovies)
def get_movies(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(12, ge=1, le=100, description="Items per page"),
    genre: Optional[str] = Query(None, description="Filter by genre"),
    sort_by: str = Query("popularity", description="Sort by: popularity, title, vote_average, release_year"),
    search: Optional[str] = Query(None, description="Search query string")
):
    """Retrieves paginated movies with optional genre filter, sorting, and search."""
    return recommender_service.get_paginated_movies(
        page=page,
        limit=limit,
        genre=genre,
        sort_by=sort_by,
        search=search
    )

@router.get("/featured", response_model=List[MovieDetail])
def get_featured_movies(limit: int = Query(8, ge=1, le=20)):
    """Retrieves top curated featured movies with full details and trailers."""
    return recommender_service.get_featured_movies(limit=limit)

@router.get("/genres", response_model=List[str])
def get_genres():
    """Returns list of all unique genres in the catalog."""
    return recommender_service.get_genres()

@router.get("/titles", response_model=List[str])
def get_all_titles():
    """Returns list of all 4,806 catalog titles for autocomplete."""
    return recommender_service.get_all_titles()

@router.get("/search", response_model=List[MovieSummary])
def search_movies(q: str = Query(..., min_length=1, description="Search query")):
    """Fast search for movie titles."""
    return recommender_service.search_movies(query=q, limit=15)

@router.get("/{movie_id}", response_model=MovieDetail)
def get_movie_by_id(movie_id: int):
    """Retrieves comprehensive details for a specific movie ID."""
    movie = recommender_service.get_movie_by_id(movie_id)
    if not movie:
        raise HTTPException(status_code=404, detail=f"Movie with ID {movie_id} not found")
    return movie

@router.get("/{movie_id}/similar", response_model=List[RecommendationItem])
def get_similar_by_id(movie_id: int, limit: int = Query(5, ge=1, le=10)):
    """Returns top mathematically similar movies using Cosine Similarity."""
    recommendations = recommender_service.recommend_by_id(movie_id, top_n=limit)
    if not recommendations:
        # Check if movie exists
        if not recommender_service.get_movie_by_id(movie_id):
            raise HTTPException(status_code=404, detail=f"Movie with ID {movie_id} not found")
    return recommendations
