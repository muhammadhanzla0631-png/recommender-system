from fastapi import APIRouter, HTTPException, Query
from typing import List
from pydantic import BaseModel
from backend.services.recommender import recommender_service
from backend.schemas.movie import RecommendationItem

router = APIRouter(prefix="/api/recommendations", tags=["Recommendations"])

class RecommendationRequest(BaseModel):
    title: str
    limit: int = 5

@router.get("/{movie_title}", response_model=List[RecommendationItem])
def get_recommendations_by_title(
    movie_title: str,
    limit: int = Query(5, ge=1, le=10, description="Number of recommendations to return")
):
    """
    Core AI Recommendation Engine:
    Accepts a movie title and returns top similar movies calculated via
    CountVectorizer tokenization and Cosine Similarity over the TMDB dataset.
    """
    recommendations = recommender_service.recommend_by_title(movie_title, top_n=limit)
    if not recommendations:
        # Check if movie exists
        movie = recommender_service.get_movie_by_title(movie_title)
        if not movie:
            raise HTTPException(
                status_code=404,
                detail=f"Movie '{movie_title}' was not found in the 4,806 catalog titles."
            )
        return []
    return recommendations

@router.post("", response_model=List[RecommendationItem])
def post_recommendations(req: RecommendationRequest):
    """Alternative POST endpoint for requesting recommendations."""
    return get_recommendations_by_title(movie_title=req.title, limit=req.limit)
